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


def auth_cookie_domain(request: Request | None = None) -> str | None:
    """Return optional cross-subdomain session cookie domain (e.g. '.voicelyai.in') when host matches."""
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


def set_auth_cookie(response: Any, token: str, request: Request | None = None) -> None:
    """Attach a hardened session cookie consistently across auth endpoints."""
    kwargs: dict[str, Any] = {
        "key": AUTH_COOKIE_NAME,
        "value": token,
        "httponly": True,
        "secure": _is_secure_cookie(request),
        "samesite": "lax",
        "max_age": TOKEN_EXPIRE_HOURS * 3600,
        "path": "/",
    }
    domain = auth_cookie_domain(request)
    if domain:
        kwargs["domain"] = domain
    response.set_cookie(**kwargs)


def clear_auth_cookie(response: Any, request: Request | None = None) -> None:
    """Delete session cookie for both host-only and configured cross-subdomain scope."""
    response.delete_cookie(key=AUTH_COOKIE_NAME, path="/")
    domain = auth_cookie_domain(request)
    if domain:
        response.delete_cookie(key=AUTH_COOKIE_NAME, path="/", domain=domain)


def is_auth_enabled() -> bool:
    return not _is_auth_disabled()


def _is_auth_disabled() -> bool:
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
    cookie_token = request.cookies.get(AUTH_COOKIE_NAME, "").strip()
    if cookie_token:
        return cookie_token
    return None


def get_auth_context_from_request(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = None,
) -> AuthContext:
    token = _token_from_request(request, credentials)
    if token:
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
    """Require is_superadmin=True; raises 403 otherwise."""
    ctx = get_auth_context_from_request(request, credentials)
    if not ctx.is_superadmin:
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
    token = request.query_params.get("token", "").strip() or request.cookies.get(AUTH_COOKIE_NAME, "").strip()
    if token:
        ctx = payload_to_auth_context(decode_token_payload(token))
        set_request_org(ctx.org_id)
        return ctx.email
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")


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


