"""Organisation and client management API routes."""

from __future__ import annotations

import logging

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field, field_validator

from auth import (
    AUTH_COOKIE_NAME,
    TOKEN_EXPIRE_HOURS,
    create_access_token,
    require_auth_context,
)
from org_portal import PORTAL_FEATURES, org_features, workspace_portal_path
from org_store import (
    ROLES,
    add_org_member,
    authenticate,
    create_org_workspace,
    create_organization,
    ensure_bootstrap,
    get_organization,
    get_organization_by_slug,
    get_user_by_email,
    list_org_members,
    list_org_workspaces,
    list_organizations,
    list_user_orgs,
    register_user_with_org,
    remove_org_member,
    resolve_auth_org,
    update_member_role,
    update_org_workspace_features,
    update_organization,
    update_user_password,
)
from secrets_manager import get_secret
from tenancy import AuthContext

logger = logging.getLogger("org_routes")

router = APIRouter(prefix="/api", tags=["organisations"])


class LoginBody(BaseModel):
    email: str | None = None
    username: str | None = None
    password: str
    org_id: str | None = None
    org_code: str | None = None
    app_context: str | None = None


class RegisterBody(BaseModel):
    email: str
    password: str = Field(min_length=8, max_length=72)
    display_name: str = ""
    org_name: str | None = None
    referral_code: str | None = None
    app_context: str | None = None

    @field_validator("email")
    @classmethod
    def _validate_email(cls, v: str) -> str:
        v = v.strip().lower()
        if "@" not in v or "." not in v.split("@")[-1]:
            raise ValueError("Invalid email address")
        return v

    @field_validator("password")
    @classmethod
    def _validate_password_strength(cls, v: str) -> str:
        if len(v.encode("utf-8")) > 72:
            raise ValueError("Password exceeds maximum length of 72 bytes")
        if not any(ch.isalpha() for ch in v) or not any(ch.isdigit() for ch in v):
            raise ValueError("Password must contain at least one letter and one number")
        return v


class SwitchOrgBody(BaseModel):
    org_id: str | None = None
    org_code: str | None = None


class CreateOrgBody(BaseModel):
    name: str = Field(min_length=2, max_length=120)


class CreateWorkspaceBody(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    role_slug: str = Field(min_length=2, max_length=48)
    features: list[str] = Field(min_length=1)


class UpdateWorkspaceFeaturesBody(BaseModel):
    features: list[str] = Field(min_length=1)


class UpdateOrgBody(BaseModel):
    name: str | None = None
    status: str | None = None


class AddMemberBody(BaseModel):
    email: str

    @field_validator("email")
    @classmethod
    def _validate_email(cls, v: str) -> str:
        v = v.strip().lower()
        if "@" not in v:
            raise ValueError("Invalid email address")
        return v
    password: str | None = None
    role: str = "member"
    display_name: str = ""


class UpdateMemberRoleBody(BaseModel):
    role: str


def _login_identifier(body: LoginBody) -> str:
    raw = (body.email or body.username or "").strip()
    if not raw:
        raise HTTPException(status_code=401, detail="Email and password required")
    if "@" not in raw:
        return f"{raw}@local.voicely"
    return raw.lower()


def _issue_token_for_user(
    user: dict,
    org_id: str | None = None,
    *,
    scope: str | None = None,
) -> tuple[str, str, str]:
    resolved_org_id, role = resolve_auth_org(
        user["id"],
        org_id,
        is_superadmin=user.get("is_superadmin", False),
    )
    token = create_access_token(
        user["email"],
        user_id=user["id"],
        org_id=resolved_org_id,
        role=role,
        is_superadmin=user.get("is_superadmin", False),
        scope=scope,
    )
    return token, resolved_org_id, role


def _auth_me_payload(ctx: AuthContext) -> dict:
    orgs = list_user_orgs(ctx.user_id) if ctx.user_id and ctx.user_id != "dev-user" else []
    if ctx.is_superadmin:
        platform_orgs = list_organizations(include_all=True)
    else:
        platform_orgs = orgs
    current_org = get_organization(ctx.org_id) if ctx.org_id else None
    user = None
    if ctx.user_id and ctx.user_id != "dev-user":
        from org_store import get_user_by_id

        user = get_user_by_id(ctx.user_id)
    feats = org_features(current_org)
    if ctx.is_superadmin:
        from org_portal import FULL_VK_FEATURES

        feats = list(FULL_VK_FEATURES)
    return {
        "email": ctx.email,
        "user_id": ctx.user_id,
        "org_id": ctx.org_id,
        "role": ctx.role,
        "is_superadmin": ctx.is_superadmin,
        "display_name": (user or {}).get("display_name") or ctx.email.split("@")[0],
        "organizations": orgs,
        "current_organization": current_org,
        "can_manage_platform": ctx.can_manage_platform(),
        "can_manage_org": ctx.can_manage_org(),
        "platform_organizations": platform_orgs if ctx.is_superadmin else None,
        "features": feats,
        "portal_features": PORTAL_FEATURES,
    }


def _require_org_admin(ctx: AuthContext, org_id: str) -> None:
    if ctx.is_superadmin:
        return
    if ctx.org_id != org_id or not ctx.can_manage_org():
        raise HTTPException(status_code=403, detail="Organisation admin access required")


def _email_verification_required() -> bool:
    import os

    return os.environ.get("REQUIRE_EMAIL_VERIFICATION", "false").strip().lower() in {"1", "true", "yes"}


def _verification_base_url(request: Request) -> str:
    origin = (request.headers.get("origin") or "").strip().rstrip("/")
    if origin.startswith(("http://", "https://")):
        return origin
    proto = (request.headers.get("x-forwarded-proto") or request.url.scheme or "https").split(",")[0].strip()
    host = (request.headers.get("x-forwarded-host") or request.headers.get("host") or request.url.netloc or "app.voicelyai.in").split(",")[0].strip()
    return f"{proto}://{host}"


@router.post("/auth/register")
def api_register(body: RegisterBody, request: Request):
    import os
    from auth import is_admin_host, create_email_verify_token
    from backend.security import auth_rate_limiter
    from org_store import set_user_email_verified
    from email_service import send_verification_email

    client_ip = (request.headers.get("X-Real-IP") or (request.client.host if request.client else "unknown")).strip()
    auth_rate_limiter.check_or_raise(f"register:{client_ip}", limit=50, window_seconds=300)

    if is_admin_host(request) or (body.app_context or "").strip().lower() == "admin":
        raise HTTPException(
            status_code=403,
            detail="Public registration is disabled on Admin Portal.",
        )
    # Self-service SaaS registration is enabled unless explicitly disabled
    allow_reg = os.getenv("ALLOW_PUBLIC_REGISTRATION", "true").lower() in ("true", "1", "yes")
    if not allow_reg:
        raise HTTPException(
            status_code=403,
            detail="Public registration is disabled. Contact an administrator for access.",
        )
    ensure_bootstrap()
    try:
        user, org = register_user_with_org(
            email=body.email,
            password=body.password,
            display_name=body.display_name,
            org_name=body.org_name,
        )
        if body.referral_code:
            try:
                from backend.partners import partner_store

                partner_store.record_referral(body.referral_code, str(org.get("id") or ""))
            except Exception:
                pass
        if _email_verification_required():
            set_user_email_verified(user["id"], False)
            v_tok = create_email_verify_token(user["id"], user["email"])
            verify_url = f"{_verification_base_url(request)}/api/auth/verify-email?token={v_tok}"
            sent = send_verification_email(user["email"], verify_url)
            return {
                "verification_required": True,
                "email_sent": sent,
                "email": user["email"],
                "message": "Verification link sent! Check your Gmail/inbox and click the link to activate your account.",
            }
        token, org_id, role = _issue_token_for_user(user, org.get("id"), scope="customer")
        from backend.auth import session_manager
        refresh_tok = session_manager.issue_refresh_token(user["id"], user["email"], org_id, role, bool(user.get("is_superadmin", False)))
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    from fastapi.responses import JSONResponse
    from auth import set_auth_cookie

    response = JSONResponse(
        {
            "access_token": token,
            "refresh_token": refresh_tok,
            "token_type": "bearer",
            "user": {"id": user["id"], "email": user["email"], "display_name": user.get("display_name")},
            "organization": org,
            "org_id": org_id,
            "role": role,
        }
    )
    set_auth_cookie(response, token, request=request, is_admin_scope=False)
    return response


@router.get("/auth/verify-email")
def api_verify_email(token: str, request: Request):
    """Verify email link clicked from inbox, activate account, and redirect into app."""
    from fastapi.responses import RedirectResponse
    from auth import verify_email_verify_token, set_auth_cookie
    from org_store import get_user_by_id, set_user_email_verified

    info = verify_email_verify_token(token)
    user = get_user_by_id(info["user_id"])
    if not user or user.get("email", "").lower() != info["email"]:
        raise HTTPException(status_code=404, detail="Account not found")
    set_user_email_verified(user["id"], True)
    access_tok, _org_id, _role = _issue_token_for_user(user, scope="customer")
    host = (request.headers.get("x-forwarded-host") or request.headers.get("host") or "").split(":")[0].lower()
    dest = "https://app.voicelyai.in/" if host.endswith("voicelyai.in") else "/crm"
    resp = RedirectResponse(url=dest, status_code=302)
    set_auth_cookie(resp, access_tok, request=request, is_admin_scope=False)
    return resp


@router.post("/auth/verify-email/resend")
def api_resend_verification(body: ForgotPasswordRequestBody, request: Request):
    """Resend email verification link for an unverified account."""
    from auth import create_email_verify_token
    from backend.security import auth_rate_limiter
    from email_service import send_verification_email

    ensure_bootstrap()
    email = body.email
    auth_rate_limiter.check_or_raise(f"verify_resend:{email}", limit=3, window_seconds=120)
    user = get_user_by_email(email)
    if not user or user.get("email_verified", True):
        return {"success": True, "message": "If your account requires verification, a new link has been sent."}
    v_tok = create_email_verify_token(user["id"], user["email"])
    verify_url = f"{_verification_base_url(request)}/api/auth/verify-email?token={v_tok}"
    sent = send_verification_email(user["email"], verify_url)
    return {
        "success": sent,
        "message": "Verification link resent! Please check your inbox and spam folder." if sent else "Email delivery is not configured yet; contact administrator.",
    }


@router.post("/auth/sync-cookie")
def api_sync_cookie(request: Request, ctx: AuthContext = Depends(require_auth_context)):
    """Synchronize the scoped auth cookie from a valid Bearer token."""
    from fastapi.responses import JSONResponse
    from auth import AUTH_ADMIN_COOKIE_NAME, AUTH_COOKIE_NAME, resolve_app_context, set_auth_cookie

    app_context = resolve_app_context(request)
    if app_context == "admin" and (not ctx.is_superadmin or ctx.scope == "customer"):
        raise HTTPException(status_code=403, detail="Superadmin access required for Admin Portal.")
    admin_mode = app_context == "admin"
    cookie_name = AUTH_ADMIN_COOKIE_NAME if admin_mode else AUTH_COOKIE_NAME
    auth_header = request.headers.get("Authorization", "")
    token = auth_header[7:].strip() if auth_header.lower().startswith("bearer ") else request.cookies.get(cookie_name, "").strip()
    resp = JSONResponse({"synced": True, "user_id": ctx.user_id, "org_id": ctx.org_id, "app_context": app_context})
    if token:
        set_auth_cookie(resp, token, request=request, is_admin_scope=admin_mode)
    return resp


@router.post("/auth/switch-org")
def api_switch_org(body: SwitchOrgBody, request: Request, ctx: AuthContext = Depends(require_auth_context)):
    ensure_bootstrap()
    user = None
    from org_store import get_user_by_id

    user = get_user_by_id(ctx.user_id)
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    org_id = body.org_id
    if body.org_code and not org_id:
        org = get_organization_by_slug(body.org_code)
        if not org:
            raise HTTPException(status_code=404, detail="Organisation not found")
        org_id = org["id"]
    if not org_id:
        raise HTTPException(status_code=400, detail="org_id or org_code required")
    from auth import is_admin_host, set_auth_cookie
    preserved_scope = ctx.scope or ("admin" if ctx.is_superadmin and is_admin_host(request) else "customer")
    try:
        token, org_id, role = _issue_token_for_user(user, org_id, scope=preserved_scope)
    except ValueError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from exc

    from fastapi.responses import JSONResponse
    from backend.auth import session_manager

    refresh_tok = session_manager.issue_refresh_token(
        user["id"],
        user["email"],
        org_id,
        role,
        bool(user.get("is_superadmin", False)),
        scope=preserved_scope,
    )
    response = JSONResponse(
        {
            "access_token": token,
            "refresh_token": refresh_tok,
            "token_type": "bearer",
            "org_id": org_id,
            "role": role,
            "organization": get_organization(org_id),
        }
    )
    set_auth_cookie(response, token, request=request, is_admin_scope=(preserved_scope == "admin"))
    return response


@router.get("/auth/me")
def api_auth_me(ctx: AuthContext = Depends(require_auth_context)):
    ensure_bootstrap()
    return _auth_me_payload(ctx)


@router.get("/organizations")
def api_list_organizations(ctx: AuthContext = Depends(require_auth_context)):
    ensure_bootstrap()
    if ctx.is_superadmin:
        orgs = list_organizations(include_all=True)
        for org in orgs:
            org["member_count"] = len(list_org_members(org["id"]))
        return {"organizations": orgs}
    return {"organizations": list_user_orgs(ctx.user_id)}


@router.get("/portal/features")
def api_portal_features():
    return {"features": PORTAL_FEATURES}


def _can_access_org(ctx: AuthContext, org_id: str) -> bool:
    if ctx.is_superadmin:
        return True
    if ctx.org_id == org_id:
        return True
    return any(o["id"] == org_id for o in list_user_orgs(ctx.user_id))


@router.get("/organizations/{org_id}/workspaces")
def api_list_workspaces(org_id: str, ctx: AuthContext = Depends(require_auth_context)):
    ensure_bootstrap()
    if not _can_access_org(ctx, org_id):
        raise HTTPException(status_code=403, detail="Access denied")
    workspaces = list_org_workspaces(org_id)
    for ws in workspaces:
        ws["portal_path"] = workspace_portal_path(ws["slug"])
        ws["features"] = org_features(ws)
    return {"workspaces": workspaces}


@router.post("/organizations/{org_id}/workspaces")
def api_create_workspace(
    org_id: str,
    body: CreateWorkspaceBody,
    ctx: AuthContext = Depends(require_auth_context),
):
    ensure_bootstrap()
    _require_org_admin(ctx, org_id)
    invalid = [f for f in body.features if f not in PORTAL_FEATURES]
    if invalid:
        raise HTTPException(status_code=400, detail=f"Unknown features: {', '.join(invalid)}")
    try:
        ws = create_org_workspace(
            parent_org_id=org_id,
            name=body.name,
            role_slug=body.role_slug,
            features=body.features,
            created_by_user_id=ctx.user_id,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    ws["portal_path"] = workspace_portal_path(ws["slug"])
    ws["features"] = org_features(ws)
    logger.info("Workspace %s created under %s by %s", ws["slug"], org_id, ctx.email)
    return {"workspace": ws}


@router.patch("/organizations/{org_id}/workspaces/{workspace_id}")
def api_update_workspace(
    org_id: str,
    workspace_id: str,
    body: UpdateWorkspaceFeaturesBody,
    ctx: AuthContext = Depends(require_auth_context),
):
    ensure_bootstrap()
    _require_org_admin(ctx, org_id)
    ws = get_organization(workspace_id)
    if not ws or ws.get("parent_org_id") != org_id:
        raise HTTPException(status_code=404, detail="Workspace not found")
    try:
        updated = update_org_workspace_features(workspace_id, body.features)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    updated["portal_path"] = workspace_portal_path(updated["slug"])
    updated["features"] = org_features(updated)
    return {"workspace": updated}


@router.post("/organizations")
def api_create_organization(body: CreateOrgBody, ctx: AuthContext = Depends(require_auth_context)):
    ensure_bootstrap()
    if not ctx.is_superadmin:
        raise HTTPException(status_code=403, detail="Platform admin required to create clients")
    org = create_organization(name=body.name, created_by_user_id=ctx.user_id)
    logger.info("Organisation created: %s by %s", org["id"], ctx.email)
    return {"organization": org}


@router.get("/organizations/{org_id}")
def api_get_organization(org_id: str, ctx: AuthContext = Depends(require_auth_context)):
    ensure_bootstrap()
    org = get_organization(org_id)
    if not org:
        raise HTTPException(status_code=404, detail="Organisation not found")
    if not ctx.is_superadmin:
        memberships = list_user_orgs(ctx.user_id)
        if not any(o["id"] == org_id for o in memberships):
            raise HTTPException(status_code=403, detail="Access denied")
    members = list_org_members(org_id)
    return {"organization": org, "members": members}


@router.patch("/organizations/{org_id}")
def api_update_organization(
    org_id: str,
    body: UpdateOrgBody,
    ctx: AuthContext = Depends(require_auth_context),
):
    ensure_bootstrap()
    if not ctx.is_superadmin:
        _require_org_admin(ctx, org_id)
    org = update_organization(org_id, name=body.name, status=body.status)
    if not org:
        raise HTTPException(status_code=404, detail="Organisation not found")
    return {"organization": org}


@router.get("/organizations/{org_id}/members")
def api_list_members(org_id: str, ctx: AuthContext = Depends(require_auth_context)):
    ensure_bootstrap()
    if not ctx.is_superadmin and ctx.org_id != org_id:
        raise HTTPException(status_code=403, detail="Access denied")
    return {"members": list_org_members(org_id)}


@router.post("/organizations/{org_id}/members")
def api_add_member(
    org_id: str,
    body: AddMemberBody,
    ctx: AuthContext = Depends(require_auth_context),
):
    ensure_bootstrap()
    _require_org_admin(ctx, org_id)
    if body.role not in ROLES:
        raise HTTPException(status_code=400, detail=f"Invalid role. Choose from: {', '.join(sorted(ROLES))}")
    try:
        result = add_org_member(
            org_id=org_id,
            email=body.email,
            password=body.password,
            role=body.role,
            display_name=body.display_name,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return result


@router.patch("/organizations/{org_id}/members/{user_id}")
def api_update_member(
    org_id: str,
    user_id: str,
    body: UpdateMemberRoleBody,
    ctx: AuthContext = Depends(require_auth_context),
):
    ensure_bootstrap()
    _require_org_admin(ctx, org_id)
    if body.role not in ROLES:
        raise HTTPException(status_code=400, detail=f"Invalid role. Choose from: {', '.join(sorted(ROLES))}")
    if not update_member_role(org_id, user_id, body.role):
        raise HTTPException(status_code=404, detail="Member not found")
    return {"success": True, "role": body.role}


@router.delete("/organizations/{org_id}/members/{user_id}")
def api_remove_member(
    org_id: str,
    user_id: str,
    ctx: AuthContext = Depends(require_auth_context),
):
    ensure_bootstrap()
    _require_org_admin(ctx, org_id)
    if user_id == ctx.user_id:
        raise HTTPException(status_code=400, detail="Cannot remove yourself")
    if not remove_org_member(org_id, user_id):
        raise HTTPException(status_code=404, detail="Member not found")
    return {"success": True}


def perform_login(body: LoginBody, *, client_key: str = "global", request: Request | None = None) -> dict:
    """Shared login logic for ui_server route with brute-force rate limiting and app-context enforcement."""
    from auth import resolve_app_context
    from backend.security import auth_rate_limiter
    from backend.auth import session_manager

    ensure_bootstrap()
    app_context = resolve_app_context(request, getattr(body, "app_context", None))
    identifier = _login_identifier(body)
    password = body.password
    auth_rate_limiter.check_or_raise(f"login:{identifier or client_key}", limit=10, window_seconds=60)

    user = authenticate(identifier, password)
    if not user:
        expected_user = (get_secret("dashboard_username") or "admin").strip()
        expected_pass = get_secret("dashboard_password") or "change-me-now"
        legacy_email = expected_user if "@" in expected_user else f"{expected_user}@local.voicely"
        if identifier == legacy_email and password == expected_pass:
            user = get_user_by_email(legacy_email)
        if not user:
            raise HTTPException(status_code=401, detail="Invalid credentials")

    if app_context == "admin" and not user.get("is_superadmin", False):
        raise HTTPException(
            status_code=403,
            detail="Superadmin access required. Customer accounts must sign in at https://app.voicelyai.in.",
        )

    if _email_verification_required() and not user.get("email_verified", True):
        raise HTTPException(
            status_code=403,
            detail="Please verify your email address using the link sent to your inbox before signing in.",
        )

    auth_rate_limiter.clear(f"login:{identifier or client_key}")
    org_id = body.org_id
    if body.org_code and not org_id:
        org = get_organization_by_slug(body.org_code)
        if not org:
            raise HTTPException(status_code=401, detail="Invalid organisation code")
        org_id = org["id"]

    scope = app_context if app_context in {"admin", "customer"} else None
    try:
        token, org_id, role = _issue_token_for_user(user, org_id, scope=scope)
    except ValueError as exc:
        raise HTTPException(status_code=403, detail=str(exc)) from exc

    refresh_tok = session_manager.issue_refresh_token(user["id"], user["email"], org_id, role, bool(user.get("is_superadmin", False)))
    orgs = list_user_orgs(user["id"])
    return {
        "access_token": token,
        "refresh_token": refresh_tok,
        "token_type": "bearer",
        "email": user["email"],
        "user_id": user["id"],
        "org_id": org_id,
        "role": role,
        "is_superadmin": user.get("is_superadmin", False),
        "organizations": orgs,
        "organization": get_organization(org_id),
    }


class ForgotPasswordRequestBody(BaseModel):
    email: str

    @field_validator("email")
    @classmethod
    def _validate_email(cls, v: str) -> str:
        v = v.strip().lower()
        if "@" not in v:
            raise ValueError("Invalid email address")
        return v


class ForgotPasswordResetBody(BaseModel):
    email: str
    otp: str = Field(min_length=6, max_length=6)
    new_password: str = Field(min_length=8, max_length=72)

    @field_validator("email")
    @classmethod
    def _validate_email(cls, v: str) -> str:
        return v.strip().lower()

    @field_validator("new_password")
    @classmethod
    def _validate_new_password(cls, v: str) -> str:
        if len(v.encode("utf-8")) > 72:
            raise ValueError("Password exceeds maximum length of 72 bytes")
        if not any(ch.isalpha() for ch in v) or not any(ch.isdigit() for ch in v):
            raise ValueError("Password must contain at least one letter and one number")
        return v


class OtpLoginRequestBody(BaseModel):
    email: str

    @field_validator("email")
    @classmethod
    def _validate_email(cls, v: str) -> str:
        return v.strip().lower()


class OtpLoginVerifyBody(BaseModel):
    email: str
    otp: str = Field(min_length=6, max_length=6)

    @field_validator("email")
    @classmethod
    def _validate_email(cls, v: str) -> str:
        return v.strip().lower()


@router.post("/auth/forgot-password/request")
def api_forgot_password_request(body: ForgotPasswordRequestBody):
    ensure_bootstrap()
    from otp_service import create_and_send_otp

    email = body.email
    user = get_user_by_email(email)
    if not user:
        # Prevent email enumeration while appearing successful to client
        return {"success": True, "message": "If this email is registered, a verification code has been sent."}

    success, msg = create_and_send_otp(email, purpose="Password Reset")
    if not success:
        raise HTTPException(status_code=429 if "wait" in msg.lower() else 500, detail=msg)

    return {"success": True, "message": "Verification code has been sent to your email."}


@router.post("/auth/forgot-password/reset")
def api_forgot_password_reset(body: ForgotPasswordResetBody):
    ensure_bootstrap()
    from backend.auth import session_manager
    from backend.security import auth_rate_limiter
    from otp_service import verify_otp

    email = body.email
    auth_rate_limiter.check_or_raise(f"reset:{email}", limit=8, window_seconds=300)
    valid, msg = verify_otp(email, body.otp, purpose="Password Reset", mark_used=True)
    if not valid:
        raise HTTPException(status_code=400, detail=msg)

    user = get_user_by_email(email)
    if not user:
        raise HTTPException(status_code=404, detail="User account not found.")

    updated = update_user_password(email, body.new_password)
    if not updated:
        raise HTTPException(status_code=500, detail="Failed to update password. Please try again.")

    session_manager.revoke_user(str(user["id"]))
    auth_rate_limiter.clear(f"reset:{email}")
    return {"success": True, "message": "Password reset successfully. Existing sessions were signed out."}


@router.post("/auth/otp-login/request")
def api_otp_login_request(body: OtpLoginRequestBody):
    ensure_bootstrap()
    from otp_service import create_and_send_otp

    email = body.email
    user = get_user_by_email(email)
    if not user:
        # Generic 200 prevents email enumeration
        return {"success": True, "message": "If this email is registered, a sign-in verification code has been sent."}

    success, msg = create_and_send_otp(email, purpose="Sign In")
    if not success:
        raise HTTPException(status_code=429 if "wait" in msg.lower() else 500, detail=msg)

    return {"success": True, "message": "If this email is registered, a sign-in verification code has been sent."}


@router.post("/auth/otp-login/verify")
def api_otp_login_verify(body: OtpLoginVerifyBody, request: Request):
    ensure_bootstrap()
    from auth import is_admin_host, resolve_app_context, set_auth_cookie
    from backend.auth import session_manager
    from backend.security import auth_rate_limiter
    from otp_service import verify_otp
    from fastapi.responses import JSONResponse

    if is_admin_host(request):
        raise HTTPException(status_code=403, detail="Email OTP sign-in is disabled on Admin Portal.")

    email = body.email
    auth_rate_limiter.check_or_raise(f"otp_verify:{email}", limit=8, window_seconds=300)
    valid, msg = verify_otp(email, body.otp, purpose="Sign In", mark_used=True)
    if not valid:
        raise HTTPException(status_code=400, detail=msg)

    user = get_user_by_email(email)
    if not user:
        raise HTTPException(status_code=404, detail="User not found.")
    if not user.get("is_active", True):
        raise HTTPException(status_code=403, detail="Account is suspended. Contact your administrator.")

    auth_rate_limiter.clear(f"otp_verify:{email}")
    app_context = resolve_app_context(request)
    scope = app_context if app_context in {"admin", "customer"} else None
    token, org_id, role = _issue_token_for_user(user, scope=scope)
    refresh_tok = session_manager.issue_refresh_token(user["id"], user["email"], org_id, role, bool(user.get("is_superadmin", False)))
    orgs = list_user_orgs(user["id"])

    payload = {
        "access_token": token,
        "refresh_token": refresh_tok,
        "token_type": "bearer",
        "email": user["email"],
        "user_id": user["id"],
        "org_id": org_id,
        "role": role,
        "is_superadmin": user.get("is_superadmin", False),
        "organizations": orgs,
        "organization": get_organization(org_id),
    }

    response = JSONResponse(payload)
    set_auth_cookie(response, token, request=request, is_admin_scope=False)
    return response
