"""Tenant-scoped Integration Hub with Fernet-encrypted credentials."""
from __future__ import annotations

import base64
from datetime import datetime, timezone
import hashlib
import json
import os
import threading
import uuid
from typing import Any

from cryptography.fernet import Fernet
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from backend.tenancy import require_org_context, require_org_roles
from backend.supabase_store import get_saas_supabase as get_supabase_client
from tenancy import AuthContext

SUPPORTED_PROVIDERS = {
    "sarvam": "Sarvam Samvaad Telephony",
    "livekit": "LiveKit WebRTC & SIP",
    "twilio": "Twilio Voice & SMS",
    "telnyx": "Telnyx SIP",
    "sip": "Custom SIP Trunk",
    "cal_com": "Cal.com",
    "calendly": "Calendly",
    "google_calendar": "Google Calendar",
    "hubspot": "HubSpot",
    "salesforce": "Salesforce",
    "zoho_crm": "Zoho CRM",
    "twenty": "Twenty CRM",
    "exotel": "Exotel Telephony",
    "meta_whatsapp": "Meta WhatsApp Cloud",
    "whatsapp": "WhatsApp Business",
    "twilio_sms": "Twilio SMS",
    "slack": "Slack",
    "telegram": "Telegram",
    "email_smtp": "Email SMTP",
    "google_sheets": "Google Sheets",
    "airtable": "Airtable",
    "custom_webhook": "Custom API / Webhook",
}


def _mask_creds(creds: dict[str, Any]) -> dict[str, str]:
    masked: dict[str, str] = {}
    for k, v in (creds or {}).items():
        s = str(v or "")
        masked[str(k)] = ("••••" + s[-4:]) if len(s) >= 6 else ("••••" if s else "")
    return masked


def _get_fernet() -> Fernet:
    raw_key = (
        os.environ.get("INTEGRATION_ENCRYPTION_KEY")
        or os.environ.get("JWT_SECRET")
        or os.environ.get("DASHBOARD_JWT_SECRET")
    )
    if not raw_key:
        if os.environ.get("ENVIRONMENT", "development").strip().lower() == "production":
            raise RuntimeError("INTEGRATION_ENCRYPTION_KEY or JWT_SECRET is required in production")
        raw_key = "voicely-dev-integration-key"
    digest = hashlib.sha256(raw_key.encode("utf-8")).digest()
    return Fernet(base64.urlsafe_b64encode(digest))


def encrypt_credentials(creds: dict[str, Any]) -> str:
    payload = json.dumps(creds or {}).encode("utf-8")
    return _get_fernet().encrypt(payload).decode("utf-8")


def decrypt_credentials(token: str) -> dict[str, Any]:
    if not token:
        return {}
    raw = _get_fernet().decrypt(token.encode("utf-8")).decode("utf-8")
    return json.loads(raw)


class IntegrationStore:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._items: dict[tuple[str, str], dict[str, Any]] = {}
        self._audit: list[dict[str, Any]] = []

    def _log_audit(self, org_id: str, provider: str, action: str, actor: str) -> None:
        with self._lock:
            self._audit.insert(
                0,
                {
                    "id": str(uuid.uuid4()),
                    "org_id": org_id,
                    "provider": provider,
                    "action": action,
                    "actor": actor,
                    "created_at": datetime.now(timezone.utc).isoformat(),
                },
            )
            del self._audit[500:]

    def list_audit(self, org_id: str) -> list[dict[str, Any]]:
        with self._lock:
            return [dict(a) for a in self._audit if a["org_id"] == org_id]

    def list_for_org(self, org_id: str) -> list[dict[str, Any]]:
        persisted: dict[str, dict[str, Any]] = {}
        supabase = get_supabase_client()
        if supabase and org_id:
            result = supabase.table("crm_integrations").select("provider,status,config_json,encrypted_credentials,updated_at").eq("org_id", org_id).execute()
            persisted = {row["provider"]: row for row in (result.data or [])}
        with self._lock:
            existing = {prov: rec for (oid, prov), rec in self._items.items() if oid == org_id}
        out: list[dict[str, Any]] = []
        for prov, label in SUPPORTED_PROVIDERS.items():
            rec = existing.get(prov) or persisted.get(prov)
            masked: dict[str, str] = {}
            if rec and rec.get("encrypted_credentials"):
                try:
                    masked = _mask_creds(decrypt_credentials(rec["encrypted_credentials"]))
                except Exception:
                    masked = {}
            out.append(
                {
                    "provider": prov,
                    "display_name": label,
                    "status": rec["status"] if rec else "disconnected",
                    "config_json": rec["config_json"] if rec else {},
                    "has_credentials": bool(rec and rec.get("encrypted_credentials")),
                    "masked_credentials": masked,
                    "updated_at": rec["updated_at"] if rec else None,
                }
            )
        return out

    def list_connected_map(self) -> dict[str, list[str]]:
        """Batch-fetch connected provider names per org_id in a single query for admin views."""
        by_org: dict[str, set[str]] = {}
        supabase = get_supabase_client()
        if supabase:
            try:
                result = supabase.table("crm_integrations").select("org_id,provider,status").eq("status", "connected").execute()
                for row in result.data or []:
                    oid = str(row.get("org_id") or "")
                    if oid and row.get("provider"):
                        by_org.setdefault(oid, set()).add(str(row["provider"]))
            except Exception:
                pass
        with self._lock:
            for (oid, prov), rec in self._items.items():
                if rec.get("status") == "connected":
                    by_org.setdefault(str(oid), set()).add(str(prov))
                elif oid in by_org and prov in by_org[oid]:
                    by_org[oid].discard(str(prov))
        return {oid: sorted(provs) for oid, provs in by_org.items()}

    def connect(self, org_id: str, provider: str, credentials: dict[str, Any], config_json: dict[str, Any]) -> dict[str, Any]:
        if provider not in SUPPORTED_PROVIDERS:
            raise ValueError(f"Unsupported integration provider '{provider}'")
        now = datetime.now(timezone.utc).isoformat()
        rec = {
            "id": str(uuid.uuid4()),
            "org_id": org_id,
            "provider": provider,
            "display_name": SUPPORTED_PROVIDERS[provider],
            "status": "connected",
            "encrypted_credentials": encrypt_credentials(credentials),
            "config_json": config_json or {},
            "updated_at": now,
        }
        with self._lock:
            self._items[(org_id, provider)] = rec
        supabase = get_supabase_client()
        if supabase:
            supabase.table("crm_integrations").upsert(
                {
                    "id": rec["id"],
                    "org_id": org_id,
                    "provider": provider,
                    "status": "connected",
                    "encrypted_credentials": rec["encrypted_credentials"],
                    "config_json": rec["config_json"],
                    "updated_at": now,
                },
                on_conflict="org_id,provider",
            ).execute()
        return {
            "provider": provider,
            "display_name": rec["display_name"],
            "status": "connected",
            "config_json": rec["config_json"],
            "has_credentials": True,
            "updated_at": now,
        }

    def disconnect(self, org_id: str, provider: str) -> bool:
        supabase = get_supabase_client()
        if supabase:
            supabase.table("crm_integrations").delete().eq("org_id", org_id).eq("provider", provider).execute()
        with self._lock:
            return self._items.pop((org_id, provider), None) is not None

    def get_decrypted_credentials(self, org_id: str, provider: str) -> dict[str, Any] | None:
        with self._lock:
            rec = self._items.get((org_id, provider))
        if not rec:
            supabase = get_supabase_client()
            if supabase:
                result = supabase.table("crm_integrations").select("encrypted_credentials").eq("org_id", org_id).eq("provider", provider).limit(1).execute()
                rec = (result.data or [None])[0]
            if not rec:
                return None
        return decrypt_credentials(rec["encrypted_credentials"])


integration_store = IntegrationStore()
router = APIRouter(prefix="/api/v2/integrations", tags=["integrations-v2"])


class ConnectIntegrationBody(BaseModel):
    credentials: dict[str, Any] = {}
    config: dict[str, Any] = {}


@router.get("/audit")
async def list_integration_audit(ctx: AuthContext = Depends(require_org_context)):
    return {"audit": integration_store.list_audit(str(ctx.org_id or ""))}


@router.get("")
async def list_integrations_route(ctx: AuthContext = Depends(require_org_context)):
    return {"integrations": integration_store.list_for_org(str(ctx.org_id or ""))}


@router.put("/{provider}")
async def connect_integration_route(
    provider: str,
    body: ConnectIntegrationBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    try:
        res = integration_store.connect(str(ctx.org_id or ""), provider, body.credentials, body.config)
        integration_store._log_audit(str(ctx.org_id or ""), provider, "connected_or_rotated", ctx.email)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"integration": res}


@router.post("/{provider}/test")
async def test_integration_route(
    provider: str,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    if provider not in SUPPORTED_PROVIDERS:
        raise HTTPException(status_code=404, detail="Unknown integration provider")
    creds = integration_store.get_decrypted_credentials(str(ctx.org_id or ""), provider)
    configured = bool(creds)
    if provider == "sarvam" and not configured:
        configured = bool(os.environ.get("SARVAM_SAMVAAD_API_KEY") or os.environ.get("SARVAM_API_KEY"))
    elif provider == "livekit" and not configured:
        configured = bool(os.environ.get("LIVEKIT_URL") and os.environ.get("LIVEKIT_API_KEY"))
    integration_store._log_audit(str(ctx.org_id or ""), provider, f"tested:{'ok' if configured else 'unconfigured'}", ctx.email)
    return {
        "provider": provider,
        "healthy": configured,
        "message": "Credentials present and encrypted in vault." if configured else "No credentials saved for this provider.",
    }


@router.post("/{provider}/rotate")
async def rotate_integration_route(
    provider: str,
    body: ConnectIntegrationBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    if not body.credentials:
        raise HTTPException(status_code=400, detail="New credentials required for rotation")
    try:
        res = integration_store.connect(str(ctx.org_id or ""), provider, body.credentials, body.config)
        integration_store._log_audit(str(ctx.org_id or ""), provider, "credentials_rotated", ctx.email)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"integration": res, "rotated": True}


@router.delete("/{provider}")
async def disconnect_integration_route(
    provider: str,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    integration_store.disconnect(str(ctx.org_id or ""), provider)
    integration_store._log_audit(str(ctx.org_id or ""), provider, "revoked", ctx.email)
    return {"disconnected": True, "provider": provider}
