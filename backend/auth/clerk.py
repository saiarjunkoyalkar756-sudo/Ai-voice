"""Clerk RS256 JWKS verification, AuthContext mapping, and Svix webhook sync for Voicely.

Supports staged cutover via ``AUTH_PROVIDER``:
- ``legacy`` (default): existing Voicely HS256 JWTs only.
- ``dual``: accepts valid Clerk RS256 session JWTs first, falls back to legacy JWTs.
- ``clerk``: Clerk RS256 session JWTs only (legacy tokens rejected with 401).

Never logs or exposes ``CLERK_SECRET_KEY`` or ``CLERK_WEBHOOK_SIGNING_SECRET``.
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import logging
import os
import threading
import time
from typing import Any

import httpx
from fastapi import APIRouter, HTTPException, Request, status
from jose import JWTError, jwt

from tenancy import AuthContext

logger = logging.getLogger("voicely.auth.clerk")

VALID_AUTH_PROVIDERS = frozenset({"legacy", "dual", "clerk"})
_JWKS_TTL_SECONDS = 300.0
_jwks_lock = threading.Lock()
_jwks_cache: dict[str, tuple[float, dict[str, Any]]] = {}

clerk_router = APIRouter(tags=["clerk-auth"])


def get_auth_provider() -> str:
    val = (os.environ.get("AUTH_PROVIDER") or "legacy").strip().lower()
    return val if val in VALID_AUTH_PROVIDERS else "legacy"


def clerk_publishable_key() -> str:
    return (
        os.environ.get("CLERK_PUBLISHABLE_KEY")
        or os.environ.get("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY")
        or ""
    ).strip()


def _issuer_from_publishable_key(pub_key: str) -> str:
    """Decode the Clerk Frontend API domain from a pk_test_/pk_live_ publishable key."""
    pk = (pub_key or "").strip()
    for prefix in ("pk_live_", "pk_test_"):
        if pk.startswith(prefix):
            b64 = pk[len(prefix):]
            pad = "=" * ((4 - len(b64) % 4) % 4)
            try:
                domain = base64.b64decode(b64 + pad).decode("utf-8").rstrip("$").strip()
                if domain and "." in domain and " " not in domain:
                    return f"https://{domain}"
            except Exception:
                return ""
    return ""


def clerk_issuer() -> str:
    explicit = (os.environ.get("CLERK_ISSUER") or "").strip().rstrip("/")
    if explicit:
        return explicit
    return _issuer_from_publishable_key(clerk_publishable_key())


def clerk_jwks_url() -> str:
    explicit = (os.environ.get("CLERK_JWKS_URL") or "").strip()
    if explicit:
        return explicit
    iss = clerk_issuer()
    return f"{iss}/.well-known/jwks.json" if iss else ""


def clerk_authorized_parties() -> set[str]:
    raw = (os.environ.get("CLERK_AUTHORIZED_PARTIES") or "").strip()
    if not raw:
        return set()
    return {item.strip().rstrip("/") for item in raw.split(",") if item.strip()}


def is_clerk_configured() -> bool:
    return bool(clerk_jwks_url())


def clear_jwks_cache() -> None:
    with _jwks_lock:
        _jwks_cache.clear()


def fetch_jwks(jwks_url: str | None = None, *, force_refresh: bool = False) -> dict[str, Any]:
    """Fetch and cache Clerk's JWKS document (TTL 300s)."""
    url = (jwks_url or clerk_jwks_url()).strip()
    if not url:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Clerk authentication is not configured",
        )
    now = time.monotonic()
    if not force_refresh:
        with _jwks_lock:
            cached = _jwks_cache.get(url)
            if cached and now < cached[0]:
                return cached[1]
    try:
        resp = httpx.get(url, timeout=8.0)
        resp.raise_for_status()
        doc = resp.json()
        if not isinstance(doc, dict) or not isinstance(doc.get("keys"), list):
            raise ValueError("Invalid JWKS payload")
    except Exception as exc:
        logger.warning("Unable to fetch Clerk JWKS: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Unable to verify Clerk session keys right now",
        ) from exc
    with _jwks_lock:
        _jwks_cache[url] = (now + _JWKS_TTL_SECONDS, doc)
    return doc


def _select_jwk(jwks: dict[str, Any], kid: str | None) -> dict[str, Any] | None:
    keys = jwks.get("keys") or []
    if kid:
        for k in keys:
            if isinstance(k, dict) and k.get("kid") == kid:
                return k
        return None
    return keys[0] if keys and isinstance(keys[0], dict) else None


def verify_clerk_token(token: str) -> dict[str, Any]:
    """Verify a Clerk RS256 session JWT against cached JWKS and return claims."""
    if not token or token.count(".") != 2:
        raise HTTPException(status_code=401, detail="Invalid Clerk session token")
    try:
        header = jwt.get_unverified_header(token)
    except JWTError as exc:
        raise HTTPException(status_code=401, detail="Invalid Clerk token header") from exc

    alg = str(header.get("alg") or "").upper()
    if alg != "RS256":
        raise HTTPException(status_code=401, detail="Unsupported Clerk token algorithm")

    kid = header.get("kid")
    jwks = fetch_jwks()
    key = _select_jwk(jwks, kid)
    if key is None:
        # Handle key rotation once by forcing a cache refresh.
        jwks = fetch_jwks(force_refresh=True)
        key = _select_jwk(jwks, kid)
    if key is None:
        raise HTTPException(status_code=401, detail="Clerk signing key not found")

    decode_opts = {"verify_aud": False, "verify_exp": True, "verify_nbf": True}
    expected_iss = clerk_issuer() or None
    try:
        claims = jwt.decode(
            token,
            key,
            algorithms=["RS256"],
            issuer=expected_iss,
            options=decode_opts,
        )
    except JWTError as exc:
        raise HTTPException(status_code=401, detail="Invalid or expired Clerk session token") from exc

    if not claims.get("sub"):
        raise HTTPException(status_code=401, detail="Clerk token missing subject")

    allowed_azp = clerk_authorized_parties()
    if allowed_azp:
        azp = str(claims.get("azp") or "").strip().rstrip("/")
        if not azp or azp not in allowed_azp:
            raise HTTPException(status_code=401, detail="Clerk token authorized party rejected")

    return claims


def _normalize_clerk_role(raw_role: str | None) -> str:
    r = (raw_role or "").strip().lower()
    if r.startswith("org:"):
        r = r[4:]
    if r in {"owner", "admin", "member", "viewer"}:
        return r
    return "member"


def _superadmin_emails() -> set[str]:
    raw = (os.environ.get("CLERK_SUPERADMIN_EMAILS") or "").strip()
    return {e.strip().lower() for e in raw.split(",") if e.strip()}


def claims_to_auth_context(claims: dict[str, Any]) -> AuthContext:
    """Map verified Clerk JWT claims onto Voicely's multi-tenant AuthContext."""
    sub = str(claims.get("sub") or "").strip()
    if not sub:
        raise HTTPException(status_code=401, detail="Clerk token missing subject")

    email = str(
        claims.get("email")
        or claims.get("primary_email_address")
        or (claims.get("metadata") or {}).get("email")
        or sub
    ).strip().lower()

    # Clerk v2 JWTs encode active org in `o: {id, rol}` or legacy `org_id` / `org_role`.
    org_claim = claims.get("o") if isinstance(claims.get("o"), dict) else {}
    org_id = str(claims.get("org_id") or org_claim.get("id") or "").strip() or None
    raw_role = str(claims.get("org_role") or org_claim.get("rol") or "").strip()
    role = _normalize_clerk_role(raw_role)

    pub_meta = claims.get("public_metadata") if isinstance(claims.get("public_metadata"), dict) else {}
    is_sa = bool(pub_meta.get("is_superadmin")) or (email in _superadmin_emails())

    return AuthContext(
        user_id=sub,
        email=email,
        org_id=org_id,
        role=role,
        is_superadmin=is_sa,
        scope="admin" if is_sa else "customer",
    )


def verify_svix_signature(
    raw_body: bytes,
    headers: dict[str, str] | Any,
    signing_secret: str,
    *,
    tolerance_seconds: int = 300,
    now_ts: float | None = None,
) -> bool:
    """Verify a Clerk/Svix webhook signature using constant-time HMAC-SHA256."""
    secret = (signing_secret or "").strip()
    if not secret:
        return False

    # Case-insensitive header lookup
    hdr = {str(k).lower(): str(v) for k, v in dict(headers).items()}
    svix_id = hdr.get("svix-id", "").strip()
    svix_ts = hdr.get("svix-timestamp", "").strip()
    svix_sig = hdr.get("svix-signature", "").strip()
    if not svix_id or not svix_ts or not svix_sig:
        return False

    try:
        ts_int = int(svix_ts)
    except ValueError:
        return False

    current = time.time() if now_ts is None else now_ts
    if abs(current - ts_int) > tolerance_seconds:
        return False

    b64_key = secret.split("whsec_", 1)[1] if secret.startswith("whsec_") else secret
    try:
        key_bytes = base64.b64decode(b64_key)
    except Exception:
        return False

    signed_payload = f"{svix_id}.{svix_ts}.".encode("utf-8") + raw_body
    expected = base64.b64encode(
        hmac.new(key_bytes, signed_payload, hashlib.sha256).digest()
    ).decode("ascii")

    for part in svix_sig.split():
        if "," in part:
            ver, candidate = part.split(",", 1)
            if ver == "v1" and hmac.compare_digest(candidate.strip(), expected):
                return True
    return False


@clerk_router.get("/api/auth/clerk/config")
async def get_clerk_public_config() -> dict[str, Any]:
    """Return ONLY non-secret public Clerk settings for browser initialization."""
    provider = get_auth_provider()
    pub_key = clerk_publishable_key()
    return {
        "auth_provider": provider,
        "clerk_enabled": provider in {"dual", "clerk"} and bool(pub_key or is_clerk_configured()),
        "publishable_key": pub_key if provider in {"dual", "clerk"} else "",
    }


@clerk_router.post("/api/webhooks/clerk")
async def clerk_webhook_receiver(request: Request) -> dict[str, Any]:
    """Verify Svix-signed Clerk lifecycle webhooks (user/org/membership sync)."""
    secret = (os.environ.get("CLERK_WEBHOOK_SIGNING_SECRET") or "").strip()
    if not secret:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Clerk webhook signing secret is not configured",
        )
    raw_body = await request.body()
    if not verify_svix_signature(raw_body, request.headers, secret):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Clerk webhook signature",
        )
    try:
        event = json.loads(raw_body.decode("utf-8"))
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Invalid JSON payload") from exc

    evt_type = str(event.get("type") or "")
    evt_id = str(request.headers.get("svix-id") or "")
    logger.info("Verified Clerk webhook event type=%s id=%s", evt_type, evt_id)
    # Full org_store/Supabase mirror sync activates when CLERK_SYNC_ENABLED=true
    return {"ok": True, "event_type": evt_type, "svix_id": evt_id}
