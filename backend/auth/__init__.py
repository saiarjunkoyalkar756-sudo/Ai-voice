"""Refresh token, session revocation, and scoped/expiring API keys service + FastAPI router."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
import hashlib
import json
import os
import secrets
import threading
import time
import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from auth import create_access_token, decode_token_payload, require_auth_context, set_auth_cookie
from backend.supabase_store import get_saas_supabase, rows as sb_rows
from backend.tenancy import require_org_context, require_org_roles
from tenancy import AuthContext


def _hash_token(raw: str) -> str:
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


_REFRESH_TTL_S = 30 * 24 * 3600
_JTI_TTL_S = 25 * 3600
_USER_REVOKE_TTL_S = 31 * 24 * 3600


_REDIS_CLIENT = None
_REDIS_URL_CACHED = ""
_REDIS_COOLDOWN_UNTIL = 0.0


def _shared_redis():
    global _REDIS_CLIENT, _REDIS_URL_CACHED, _REDIS_COOLDOWN_UNTIL
    if os.environ.get("PYTEST_CURRENT_TEST") or os.environ.get("ENVIRONMENT", "").strip().lower() == "test":
        return None
    if time.monotonic() < _REDIS_COOLDOWN_UNTIL:
        return None
    url = os.environ.get("REDIS_URL", "").strip()
    if not url:
        return None
    if _REDIS_CLIENT is not None and _REDIS_URL_CACHED == url:
        return _REDIS_CLIENT
    try:
        import redis  # type: ignore

        client = redis.Redis.from_url(
            url,
            socket_connect_timeout=1,
            socket_timeout=1,
            retry_on_timeout=False,
            decode_responses=True,
        )
        client.ping()
        _REDIS_CLIENT = client
        _REDIS_URL_CACHED = url
        return _REDIS_CLIENT
    except Exception:
        _REDIS_COOLDOWN_UNTIL = time.monotonic() + 60.0
        _REDIS_CLIENT = None
        return None


class SessionManager:
    """In-memory + DB-compatible session, JTI revocation, & refresh-token store."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._refresh_tokens: dict[str, dict[str, Any]] = {}
        self._revoked_jtis: set[str] = set()
        self._user_revoked_before: dict[str, int] = {}

    def issue_refresh_token(
        self,
        user_id: str,
        email: str,
        org_id: str | None,
        role: str,
        is_superadmin: bool,
        scope: str | None = None,
    ) -> str:
        raw = secrets.token_urlsafe(36)
        digest = _hash_token(raw)
        rec = {
            "user_id": user_id,
            "email": email,
            "org_id": org_id,
            "role": role,
            "is_superadmin": is_superadmin,
            "scope": scope or ("admin" if is_superadmin else "customer"),
            "expires_at": datetime.now(timezone.utc) + timedelta(days=30),
            "revoked": False,
        }
        with self._lock:
            self._refresh_tokens[digest] = rec
        r = _shared_redis()
        if r is not None:
            try:
                r.setex(
                    f"voicely:sess:refresh:{digest}",
                    _REFRESH_TTL_S,
                    json.dumps({**rec, "expires_at": rec["expires_at"].isoformat()}),
                )
            except Exception:
                pass
        return raw

    def rotate_refresh_token(self, raw_refresh: str) -> tuple[str, str]:
        digest = _hash_token(raw_refresh)
        redis_client = _shared_redis()
        with self._lock:
            rec = self._refresh_tokens.get(digest)
            if not rec and redis_client is not None:
                try:
                    raw = redis_client.get(f"voicely:sess:refresh:{digest}")
                    if raw:
                        rec = json.loads(raw)
                        rec["expires_at"] = datetime.fromisoformat(str(rec["expires_at"]))
                except Exception:
                    rec = None
            if not rec or rec["revoked"] or rec["expires_at"] < datetime.now(timezone.utc):
                raise HTTPException(status_code=401, detail="Invalid or expired refresh token")
            rec["revoked"] = True
            token_scope = rec.get("scope") or ("admin" if rec["is_superadmin"] else "customer")
            access = create_access_token(
                rec["email"],
                user_id=rec["user_id"],
                org_id=rec["org_id"],
                role=rec["role"],
                is_superadmin=rec["is_superadmin"],
                scope=token_scope,
            )
            new_refresh = secrets.token_urlsafe(36)
            new_rec = {
                **rec,
                "scope": token_scope,
                "expires_at": datetime.now(timezone.utc) + timedelta(days=30),
                "revoked": False,
            }
            self._refresh_tokens[_hash_token(new_refresh)] = new_rec
        if redis_client is not None:
            try:
                redis_client.delete(f"voicely:sess:refresh:{digest}")
                redis_client.setex(
                    f"voicely:sess:refresh:{_hash_token(new_refresh)}",
                    _REFRESH_TTL_S,
                    json.dumps({**new_rec, "expires_at": new_rec["expires_at"].isoformat()}),
                )
            except Exception:
                pass
        return access, new_refresh

    def revoke_jti(self, jti: str) -> None:
        if jti:
            with self._lock:
                self._revoked_jtis.add(jti)
            r = _shared_redis()
            if r is not None:
                try:
                    r.setex(f"voicely:sess:jti:{jti}", _JTI_TTL_S, "1")
                except Exception:
                    pass

    def is_jti_revoked(self, jti: str) -> bool:
        with self._lock:
            if jti in self._revoked_jtis:
                return True
        r = _shared_redis()
        if r is not None:
            try:
                return bool(r.exists(f"voicely:sess:jti:{jti}"))
            except Exception:
                return False
        return False

    def revoke_user(self, user_id: str) -> None:
        if not user_id:
            return
        now_ts = int(datetime.now(timezone.utc).timestamp()) + 1
        with self._lock:
            self._user_revoked_before[str(user_id)] = now_ts
            for rec in self._refresh_tokens.values():
                if str(rec.get("user_id") or "") == str(user_id):
                    rec["revoked"] = True
        r = _shared_redis()
        if r is not None:
            try:
                r.setex(f"voicely:sess:user_rev:{user_id}", _USER_REVOKE_TTL_S, str(now_ts))
            except Exception:
                pass

    def is_user_revoked_before(self, user_id: str, token_iat: int) -> bool:
        with self._lock:
            cutoff = self._user_revoked_before.get(str(user_id))
        if cutoff:
            return bool(cutoff and int(token_iat) < cutoff)
        r = _shared_redis()
        if r is not None:
            try:
                shared = r.get(f"voicely:sess:user_rev:{user_id}")
                if shared:
                    return bool(int(token_iat) < int(shared))
            except Exception:
                pass
        return False


def _is_strict_persistence() -> bool:
    env = os.environ.get("ENVIRONMENT", "").strip().lower()
    backend = os.environ.get("SAAS_STORAGE_BACKEND", "").strip().lower()
    if backend == "memory":
        return False
    return env in {"prod", "production"} or bool(os.environ.get("STRICT_PERSISTENCE", "").strip().lower() in {"1", "true", "yes"})


class ApiKeyStore:
    """Tenant-scoped API keys (SHA-256 hashed at rest) with scopes, expiration, and IP restrictions."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._keys: dict[str, dict[str, Any]] = {}

    def create_key(
        self,
        org_id: str,
        name: str,
        *,
        scopes: list[str] | None = None,
        expires_in_days: int | None = None,
        ip_allowlist: list[str] | None = None,
    ) -> dict[str, Any]:
        raw = f"vk_live_{secrets.token_urlsafe(24)}"
        now = datetime.now(timezone.utc)
        expires_at = (now + timedelta(days=expires_in_days)).isoformat() if expires_in_days and expires_in_days > 0 else None
        rec = {
            "id": str(uuid.uuid4()),
            "org_id": org_id,
            "name": (name or "Default Key").strip(),
            "prefix": raw[:14],
            "key_hash": _hash_token(raw),
            "scopes": [s.strip() for s in (scopes or ["leads:write", "calls:write", "read:basic"]) if s.strip()],
            "ip_allowlist": [ip.strip() for ip in (ip_allowlist or []) if ip.strip()],
            "expires_at": expires_at,
            "last_used_at": None,
            "created_at": now.isoformat(),
            "revoked": False,
        }
        sb = get_saas_supabase()
        if sb:
            try:
                sb.table("api_keys").insert(rec).execute()
            except Exception as exc:
                if _is_strict_persistence():
                    raise RuntimeError("API key persistence failed; refusing to report success") from exc
        with self._lock:
            self._keys[rec["id"]] = rec
        return {**{k: v for k, v in rec.items() if k != "key_hash"}, "api_key": raw}

    def list_keys(self, org_id: str) -> list[dict[str, Any]]:
        merged: dict[str, dict[str, Any]] = {}
        sb = get_saas_supabase()
        if sb:
            try:
                res = sb.table("api_keys").select("id,org_id,name,prefix,scopes,ip_allowlist,expires_at,last_used_at,created_at,revoked").eq("org_id", org_id).eq("revoked", False).execute()
                for r in sb_rows(res):
                    merged[str(r["id"])] = r
            except Exception:
                pass
        with self._lock:
            for r in self._keys.values():
                if r["org_id"] == org_id:
                    if r["revoked"]:
                        merged.pop(r["id"], None)
                    else:
                        merged[r["id"]] = {k: v for k, v in r.items() if k != "key_hash"}
        return list(merged.values())

    def revoke_key(self, org_id: str, key_id: str) -> bool:
        found = False
        sb = get_saas_supabase()
        if sb:
            try:
                res = sb.table("api_keys").update({"revoked": True}).eq("org_id", org_id).eq("id", key_id).execute()
                if sb_rows(res):
                    found = True
            except Exception as exc:
                if _is_strict_persistence():
                    raise RuntimeError("API key revocation persistence failed") from exc
        with self._lock:
            rec = self._keys.get(key_id)
            if rec and rec["org_id"] == org_id:
                rec["revoked"] = True
                found = True
        return found

    def verify_key(
        self,
        org_id: str,
        raw_key: str,
        *,
        required_scope: str | None = None,
        client_ip: str | None = None,
    ) -> bool:
        digest = _hash_token(raw_key or "")
        now = datetime.now(timezone.utc)
        candidates: list[dict[str, Any]] = []
        with self._lock:
            candidates = [
                r for r in self._keys.values()
                if r["org_id"] == org_id
                and not r["revoked"]
                and secrets.compare_digest(str(r.get("key_hash") or ""), digest)
            ]
        if not candidates:
            sb = get_saas_supabase()
            if sb:
                try:
                    res = sb.table("api_keys").select("*").eq("org_id", org_id).eq("key_hash", digest).eq("revoked", False).limit(1).execute()
                    candidates = sb_rows(res)
                except Exception:
                    candidates = []
        for r in candidates:
            if r.get("expires_at"):
                try:
                    exp = datetime.fromisoformat(str(r["expires_at"]))
                    if exp < now:
                        return False
                except Exception:
                    return False
            if required_scope and required_scope not in (r.get("scopes") or []):
                return False
            allowlist = r.get("ip_allowlist") or []
            if allowlist and client_ip and client_ip not in allowlist:
                return False
            now_iso = now.isoformat()
            with self._lock:
                if r["id"] in self._keys:
                    self._keys[r["id"]]["last_used_at"] = now_iso
            sb = get_saas_supabase()
            if sb:
                try:
                    sb.table("api_keys").update({"last_used_at": now_iso}).eq("org_id", org_id).eq("id", r["id"]).execute()
                except Exception:
                    pass
            return True
        return False


session_manager = SessionManager()
api_key_store = ApiKeyStore()
router = APIRouter(prefix="/api/v2/auth", tags=["auth-v2"])


class RefreshBody(BaseModel):
    refresh_token: str
    app_context: str | None = None


class RevokeBody(BaseModel):
    token: str | None = None


class CreateApiKeyBody(BaseModel):
    name: str = "Lead Ingest Key"
    scopes: list[str] = ["leads:write", "calls:write", "read:basic"]
    expires_in_days: int | None = None
    ip_allowlist: list[str] = []


@router.post("/refresh")
async def refresh_session(body: RefreshBody, request: Request):
    from backend.security import auth_rate_limiter

    client_ip = (request.headers.get("X-Real-IP") or (request.client.host if request.client else "unknown")).strip()
    auth_rate_limiter.check_or_raise(f"refresh:{client_ip}", limit=30, window_seconds=60)

    access, new_refresh = session_manager.rotate_refresh_token(body.refresh_token)
    decoded = decode_token_payload(access)
    token_scope = str(decoded.get("scope") or "customer")
    if token_scope == "admin" and not decoded.get("sa"):
        raise HTTPException(status_code=403, detail="Superadmin access required for Admin Portal.")
    resp = JSONResponse({"access_token": access, "refresh_token": new_refresh, "token_type": "bearer"})
    set_auth_cookie(resp, access, request=request, is_admin_scope=(token_scope == "admin"))
    return resp


@router.post("/revoke")
async def revoke_session(body: RevokeBody, ctx: AuthContext = Depends(require_auth_context)):
    if body.token:
        payload = decode_token_payload(body.token)
        if payload and payload.get("jti"):
            session_manager.revoke_jti(str(payload["jti"]))
    return {"revoked": True, "user_id": ctx.user_id}


@router.get("/api-keys")
async def list_api_keys(ctx: AuthContext = Depends(require_org_context)):
    return {"api_keys": api_key_store.list_keys(str(ctx.org_id or ""))}


@router.post("/api-keys", status_code=201)
async def create_api_key(
    body: CreateApiKeyBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    try:
        return {
            "api_key": api_key_store.create_key(
                str(ctx.org_id or ""),
                body.name,
                scopes=body.scopes,
                expires_in_days=body.expires_in_days,
                ip_allowlist=body.ip_allowlist,
            )
        }
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@router.delete("/api-keys/{key_id}")
async def delete_api_key(
    key_id: str,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    try:
        revoked = api_key_store.revoke_key(str(ctx.org_id or ""), key_id)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    if not revoked:
        raise HTTPException(status_code=404, detail="API key not found")
    return {"revoked": True}
