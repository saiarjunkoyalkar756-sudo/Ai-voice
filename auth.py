"""JWT authentication middleware for dashboard API endpoints."""
import os
import uuid
from dataclasses import dataclass
from datetime import datetime, timezone, timedelta
from typing import Any

from fastapi import HTTPException, Depends, Request, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from secrets_manager import get_secret
from tenancy import AuthContext, DEFAULT_ORG_ID, set_request_org

bearer = HTTPBearer(auto_error=False)
ALGORITHM = "HS256"
TOKEN_EXPIRE_HOURS = 24
API_SETTINGS_TOKEN_MINUTES = 60

AUTH_COOKIE_NAME = "voicely_auth"
AUTH_ADMIN_COOKIE_NAME = "voicely_admin_auth"
AUTH_REFRESH_COOKIE_NAME = "voicely_refresh"
AUTH_ADMIN_REFRESH_COOKIE_NAME = "voicely_admin_refresh"
REFRESH_COOKIE_MAX_AGE = 30 * 24 * 3600


def is_admin_host(request: Request | None) -> bool:
    """Return True when the request targets the Admin Portal host or explicitly declares X-Voicely-App: admin."""
    if request is None:
        return False
    app_hdr = (request.headers.get("x-voicely-app") or "").strip().lower()
    if app_hdr == "admin":
        return True
    if app_hdr == "customer":
        return False
    host = (
        request.headers.get("x-forwarded-host")
        or request.headers.get("host")
        or request.url.hostname
        or ""
    ).split(":", 1)[0].strip().lower()
    return host.startswith("admin.")


def resolve_app_context(request: Request | None, explicit: str | None = None) -> str:
    """Resolve whether the request belongs to 'admin', 'customer', or 'default'."""
    val = (explicit or "").strip().lower()
    if val in {"admin", "customer"}:
        return val
    if is_admin_host(request):
        return "admin"
    if request is not None:
        host = (
            request.headers.get("x-forwarded-host")
            or request.headers.get("host")
            or request.url.hostname
            or ""
        ).split(":", 1)[0].strip().lower()
        if host.startswith(("app.", "crm.", "clients.", "billing.")):
            return "customer"
    return "default"


def auth_cookie_domain(request: Request | None = None, *, is_admin_scope: bool = False) -> str | None:
    """Return optional cross-subdomain session cookie domain for customer hosts; admin cookies are always host-only."""
    if is_admin_scope or is_admin_host(request):
        return None
    val = os.environ.get("AUTH_COOKIE_DOMAIN", "").strip()
    if not val:
        return None
    if request is not None:
        host = (request.headers.get("host") or request.url.hostname or "").split(":", 1)[0].lower()
        root = val.lstrip(".").lower()
        if host and host != root and not host.endswith("." + root):
            return None
    return val


def _is_secure_cookie(request: Request | None = None) -> bool:
    is_prod = os.environ.get("ENVIRONMENT", "development").strip().lower() == "production"
    if request is not None:
        proto = (request.headers.get("x-forwarded-proto") or request.url.scheme or "").split(",")[0].strip().lower()
        host = (request.headers.get("host") or request.url.hostname or "").split(":", 1)[0].lower()
        if host in {"localhost", "127.0.0.1", "::1"} and proto != "https":
            return False
        if proto == "https":
            return True
    return is_prod


def set_auth_cookie(
    response: Any,
    token: str,
    request: Request | None = None,
    *,
    is_admin_scope: bool | None = None,
) -> None:
    """Attach a hardened session cookie scoped strictly to either Admin (host-only) or Customer."""
    admin_mode = is_admin_host(request) if is_admin_scope is None else bool(is_admin_scope)
    cookie_name = AUTH_ADMIN_COOKIE_NAME if admin_mode else AUTH_COOKIE_NAME
    kwargs: dict[str, Any] = {
        "key": cookie_name,
        "value": token,
        "httponly": True,
        "secure": _is_secure_cookie(request),
        "samesite": "lax",
        "max_age": TOKEN_EXPIRE_HOURS * 3600,
        "path": "/",
    }
    domain = auth_cookie_domain(request, is_admin_scope=admin_mode)
    if domain:
        kwargs["domain"] = domain
    response.set_cookie(**kwargs)


def clear_auth_cookie(
    response: Any,
    request: Request | None = None,
    *,
    is_admin_scope: bool | None = None,
) -> None:
    """Delete session cookie for the active application scope (admin vs customer)."""
    admin_mode = is_admin_host(request) if is_admin_scope is None else bool(is_admin_scope)
    if admin_mode:
        response.delete_cookie(key=AUTH_ADMIN_COOKIE_NAME, path="/")
        return
    response.delete_cookie(key=AUTH_COOKIE_NAME, path="/")
    domain = auth_cookie_domain(request, is_admin_scope=False)
    if domain:
        response.delete_cookie(key=AUTH_COOKIE_NAME, path="/", domain=domain)


def set_refresh_cookie(
    response: Any,
    token: str,
    request: Request | None = None,
    *,
    is_admin_scope: bool | None = None,
) -> None:
    """Attach an HttpOnly refresh cookie scoped strictly to path='/api' (never sent on page loads)."""
    admin_mode = is_admin_host(request) if is_admin_scope is None else bool(is_admin_scope)
    cookie_name = AUTH_ADMIN_REFRESH_COOKIE_NAME if admin_mode else AUTH_REFRESH_COOKIE_NAME
    kwargs: dict[str, Any] = {
        "key": cookie_name,
        "value": token,
        "httponly": True,
        "secure": _is_secure_cookie(request),
        "samesite": "lax",
        "max_age": REFRESH_COOKIE_MAX_AGE,
        "path": "/api",
    }
    domain = auth_cookie_domain(request, is_admin_scope=admin_mode)
    if domain:
        kwargs["domain"] = domain
    response.set_cookie(**kwargs)


def clear_refresh_cookie(
    response: Any,
    request: Request | None = None,
    *,
    is_admin_scope: bool | None = None,
) -> None:
    """Delete the path='/api'-scoped refresh cookie for the active scope."""
    admin_mode = is_admin_host(request) if is_admin_scope is None else bool(is_admin_scope)
    if admin_mode:
        response.delete_cookie(key=AUTH_ADMIN_REFRESH_COOKIE_NAME, path="/api")
        return
    response.delete_cookie(key=AUTH_REFRESH_COOKIE_NAME, path="/api")
    domain = auth_cookie_domain(request, is_admin_scope=False)
    if domain:
        response.delete_cookie(key=AUTH_REFRESH_COOKIE_NAME, path="/api", domain=domain)


def is_auth_enabled() -> bool:
    return not _is_auth_disabled()


def _is_auth_disabled() -> bool:
    if os.environ.get("ENVIRONMENT", "").strip().lower() == "production":
        return False
    return os.environ.get("DISABLE_AUTH", "").lower() == "true"


def _jwt_secret() -> str:
    secret = get_secret("jwt_secret")
    if not secret or secret == "dev-secret-change-in-prod":
        import sys
        print("FATAL: JWT_SECRET is not set or is still the default placeholder. "
              "Set a strong random value in .env before starting.", file=sys.stderr)
        raise RuntimeError("JWT_SECRET must be configured before starting the server.")
    return secret


def create_access_token(
    subject: str,
    *,
    user_id: str | None = None,
    org_id: str | None = None,
    role: str = "member",
    is_superadmin: bool = False,
    impersonated_by: str | None = None,
    expires_minutes: int | None = None,
    scope: str | None = None,
) -> str:
    now = datetime.now(timezone.utc)
    delta = timedelta(minutes=expires_minutes) if expires_minutes else timedelta(hours=TOKEN_EXPIRE_HOURS)
    expire = now + delta
    payload: dict[str, Any] = {
        "sub": subject,
        "jti": uuid.uuid4().hex,
        "iat": int(now.timestamp()),
        "exp": expire,
    }
    if user_id:
        payload["uid"] = user_id
    if org_id:
        payload["oid"] = org_id
    if role:
        payload["role"] = role
    if is_superadmin:
        payload["sa"] = True
    if impersonated_by:
        payload["imp_by"] = impersonated_by
    if scope:
        payload["scope"] = scope
    return jwt.encode(payload, _jwt_secret(), algorithm=ALGORITHM)


def decode_token_payload(token: str) -> dict[str, Any]:
    try:
        payload = jwt.decode(token, _jwt_secret(), algorithms=[ALGORITHM])
    except JWTError as exc:
        raise HTTPException(status_code=401, detail="Invalid or expired token") from exc
    try:
        from backend.auth import session_manager

        jti = str(payload.get("jti") or "")
        if jti and session_manager.is_jti_revoked(jti):
            raise HTTPException(status_code=401, detail="Session has been revoked")
        uid = str(payload.get("uid") or "")
        iat = payload.get("iat")
        if uid and iat is not None and session_manager.is_user_revoked_before(uid, int(iat)):
            raise HTTPException(status_code=401, detail="Session invalidated; please sign in again")
    except HTTPException:
        raise
    except Exception:
        pass
    return payload


def payload_to_auth_context(payload: dict[str, Any]) -> AuthContext:
    subject = payload.get("sub") or ""
    if not subject:
        raise HTTPException(status_code=401, detail="Invalid token")
    return AuthContext(
        user_id=payload.get("uid") or subject,
        email=subject,
        org_id=payload.get("oid"),
        role=payload.get("role") or "member",
        is_superadmin=bool(payload.get("sa")),
        scope=payload.get("scope"),
    )


def _dev_auth_context() -> AuthContext:
    return AuthContext(
        user_id="dev-user",
        email="dev@local.voicely",
        org_id=DEFAULT_ORG_ID,
        role="owner",
        is_superadmin=True,
    )


def _token_from_request(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None,
) -> str | None:
    if credentials and credentials.credentials:
        return credentials.credentials
    auth_header = request.headers.get("Authorization", "").strip()
    if auth_header.lower().startswith("bearer "):
        return auth_header[7:].strip()
    cookie_name = AUTH_ADMIN_COOKIE_NAME if is_admin_host(request) else AUTH_COOKIE_NAME
    cookie_token = request.cookies.get(cookie_name, "").strip()
    if cookie_token:
        return cookie_token
    from backend.auth.clerk import get_auth_provider

    if get_auth_provider() in {"dual", "clerk"}:
        clerk_cookie = request.cookies.get("__session", "").strip()
        if clerk_cookie:
            return clerk_cookie
    return None


def get_auth_context_from_request(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = None,
) -> AuthContext:
    from backend.auth.clerk import claims_to_auth_context, get_auth_provider, verify_clerk_token

    provider = get_auth_provider()
    token = _token_from_request(request, credentials)
    if token:
        if provider == "clerk":
            try:
                ctx = claims_to_auth_context(verify_clerk_token(token))
                set_request_org(ctx.org_id)
                return ctx
            except HTTPException:
                if not _is_auth_disabled():
                    raise
        elif provider == "dual":
            try:
                ctx = claims_to_auth_context(verify_clerk_token(token))
                set_request_org(ctx.org_id)
                return ctx
            except HTTPException:
                # Fall through to legacy HS256 JWT verification during migration.
                try:
                    ctx = payload_to_auth_context(decode_token_payload(token))
                    set_request_org(ctx.org_id)
                    return ctx
                except HTTPException:
                    if not _is_auth_disabled():
                        raise
        else:
            try:
                ctx = payload_to_auth_context(decode_token_payload(token))
                set_request_org(ctx.org_id)
                return ctx
            except HTTPException:
                if not _is_auth_disabled():
                    raise
    if _is_auth_disabled():
        ctx = _dev_auth_context()
        set_request_org(ctx.org_id)
        return ctx
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Not authenticated",
    )


def require_auth_context(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(bearer),
) -> AuthContext:
    return get_auth_context_from_request(request, credentials)


def require_auth(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(bearer),
) -> str:
    """Backward-compatible: returns email/username string."""
    return get_auth_context_from_request(request, credentials).email


def require_superadmin(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(bearer),
) -> AuthContext:
    """Require is_superadmin=True and reject customer-scoped sessions; raises 403 otherwise."""
    ctx = get_auth_context_from_request(request, credentials)
    if not ctx.is_superadmin or ctx.scope == "customer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Superadmin access required",
        )
    return ctx


def _decode_access_token(token: str) -> str:
    return payload_to_auth_context(decode_token_payload(token)).email


def verify_token(
    credentials: HTTPAuthorizationCredentials = Depends(bearer),
) -> str:
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
        )
    return _decode_access_token(credentials.credentials)


def require_auth_media(request: Request, credentials: HTTPAuthorizationCredentials = Depends(bearer)) -> str:
    """Auth for browser media tags — accepts Bearer header or ?token= JWT query param."""
    if _is_auth_disabled():
        set_request_org(DEFAULT_ORG_ID)
        return "dev-user"
    if credentials:
        ctx = payload_to_auth_context(decode_token_payload(credentials.credentials))
        set_request_org(ctx.org_id)
        return ctx.email
    cookie_name = AUTH_ADMIN_COOKIE_NAME if is_admin_host(request) else AUTH_COOKIE_NAME
    token = request.query_params.get("token", "").strip() or request.cookies.get(cookie_name, "").strip()
    if token:
        ctx = payload_to_auth_context(decode_token_payload(token))
        set_request_org(ctx.org_id)
        return ctx.email
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")


def create_email_verify_token(user_id: str, email: str) -> str:
    """Create a 24-hour signed token for verifying a newly registered email address."""
    expire = datetime.now(timezone.utc) + timedelta(hours=24)
    return jwt.encode(
        {"uid": user_id, "sub": email.strip().lower(), "scope": "email_verify", "exp": expire},
        _jwt_secret(),
        algorithm=ALGORITHM,
    )


def verify_email_verify_token(token: str) -> dict[str, str]:
    """Verify an email-verification JWT and return {'user_id', 'email'}."""
    try:
        payload = jwt.decode(token, _jwt_secret(), algorithms=[ALGORITHM])
        if payload.get("scope") != "email_verify":
            raise HTTPException(status_code=400, detail="Invalid verification token")
        uid = str(payload.get("uid") or "").strip()
        email = str(payload.get("sub") or "").strip().lower()
        if not uid or not email:
            raise HTTPException(status_code=400, detail="Invalid verification token")
        return {"user_id": uid, "email": email}
    except JWTError as exc:
        raise HTTPException(status_code=400, detail="Verification link is invalid or expired") from exc


def create_api_settings_token(username: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=API_SETTINGS_TOKEN_MINUTES)
    return jwt.encode(
        {"sub": username, "scope": "api_settings", "exp": expire},
        _jwt_secret(),
        algorithm=ALGORITHM,
    )


def verify_api_settings_token(token: str | None) -> str:
    if not token:
        raise HTTPException(status_code=401, detail="API settings access required")
    try:
        payload = jwt.decode(token, _jwt_secret(), algorithms=[ALGORITHM])
        if payload.get("scope") != "api_settings":
            raise HTTPException(status_code=403, detail="Invalid API settings token")
        username = payload.get("sub")
        if not username:
            raise HTTPException(status_code=401, detail="Invalid API settings token")
        return username
    except JWTError:
        raise HTTPException(status_code=401, detail="API settings session expired")


def require_api_settings_access(
    request: Request,
    user: str = Depends(require_auth),
) -> str:
    token = request.headers.get("X-API-Settings-Token", "").strip()
    if not token:
        raise HTTPException(status_code=401, detail="Unlock API settings with panel password")
    verify_api_settings_token(token)
    return user


