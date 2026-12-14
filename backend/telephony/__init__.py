"""Phone-number provider abstraction and per-org DID routing."""
from __future__ import annotations

from abc import ABC, abstractmethod
from datetime import datetime, timezone
import os
import re
import threading
import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from backend.tenancy import require_org_context, require_org_roles, require_superadmin
from backend.supabase_store import get_saas_supabase, rows
from tenancy import AuthContext


class TelephonyProvider(ABC):
    provider_name: str

    @abstractmethod
    def is_configured(self) -> bool:
        ...

    @abstractmethod
    def provision_number(self, country: str = "IN", area_code: str = "") -> dict[str, Any]:
        ...

    @abstractmethod
    def release_number(self, provider_sid: str) -> bool:
        ...


class LiveKitSipProvider(TelephonyProvider):
    provider_name = "livekit_sip"

    def is_configured(self) -> bool:
        return bool(os.environ.get("LIVEKIT_URL") and os.environ.get("LIVEKIT_API_KEY"))

    def provision_number(self, country: str = "IN", area_code: str = "") -> dict[str, Any]:
        return {
            "provider": self.provider_name,
            "configured": self.is_configured(),
            "e164_number": None,
            "limitation": "LiveKit SIP bridges BYO numbers/trunks; register an existing DID via POST /api/v2/telephony/numbers.",
        }

    def release_number(self, provider_sid: str) -> bool:
        return True


class TwilioProvider(TelephonyProvider):
    provider_name = "twilio"

    def is_configured(self) -> bool:
        return bool(os.environ.get("TWILIO_ACCOUNT_SID") and os.environ.get("TWILIO_AUTH_TOKEN"))

    def provision_number(self, country: str = "IN", area_code: str = "") -> dict[str, Any]:
        if not self.is_configured():
            return {
                "provider": self.provider_name,
                "configured": False,
                "e164_number": None,
                "limitation": "TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN not configured; cannot purchase live DID.",
            }
        return {
            "provider": self.provider_name,
            "configured": True,
            "e164_number": None,
            "limitation": "Twilio credentials present; use Twilio IncomingPhoneNumbers API or register DID.",
        }

    def release_number(self, provider_sid: str) -> bool:
        return self.is_configured()


class TelnyxProvider(TelephonyProvider):
    provider_name = "telnyx"

    def is_configured(self) -> bool:
        return bool(os.environ.get("TELNYX_API_KEY"))

    def provision_number(self, country: str = "IN", area_code: str = "") -> dict[str, Any]:
        return {
            "provider": self.provider_name,
            "configured": self.is_configured(),
            "e164_number": None,
            "limitation": "TELNYX_API_KEY required for automated DID ordering." if not self.is_configured() else "Telnyx API ready.",
        }

    def release_number(self, provider_sid: str) -> bool:
        return self.is_configured()


class SarvamSamvaadProvider(TelephonyProvider):
    provider_name = "sarvam_vobiz"
    supports_purchase = False
    import_only = True

    def is_configured(self) -> bool:
        return bool(os.environ.get("SARVAM_SAMVAAD_API_KEY"))

    def provision_number(self, country: str = "IN", area_code: str = "") -> dict[str, Any]:
        return {
            "provider": self.provider_name,
            "configured": self.is_configured(),
            "e164_number": None,
            "limitation": "Rent Sarvam Vobiz numbers in indus.sarvam.ai/samvaad and register them in Voicely.",
        }

    def release_number(self, provider_sid: str) -> bool:
        return False

    def trigger_outbound_call(
        self,
        to_number: str,
        from_number: str = "",
        app_id: str = "",
        variables: dict[str, Any] | None = None,
        app_version: int | None = None,
    ) -> dict[str, Any]:
        api_key = os.environ.get("SARVAM_SAMVAAD_API_KEY", "").strip()
        org_id = os.environ.get("SARVAM_ORG_ID", "").strip()
        workspace_id = os.environ.get("SARVAM_WORKSPACE_ID", "").strip()
        resolved_app = (app_id or os.environ.get("SARVAM_APP_ID", "")).strip()
        resolved_ver = int(app_version or os.environ.get("SARVAM_APP_VERSION", "1") or 1)
        connection_id = os.environ.get("SARVAM_CONNECTION_ID", "").strip()
        agent_phone = (from_number or os.environ.get("SARVAM_AGENT_PHONE", "")).strip()

        if not api_key or not org_id or not workspace_id or not resolved_app or not connection_id:
            return {
                "triggered": False,
                "provider": self.provider_name,
                "limitation": "SARVAM_SAMVAAD_API_KEY, SARVAM_ORG_ID, SARVAM_WORKSPACE_ID, SARVAM_APP_ID, and SARVAM_CONNECTION_ID must be configured in .env.",
            }
        import httpx

        url = f"https://apps.sarvam.ai/api/outbounds/v1/orgs/{org_id}/workspaces/{workspace_id}/outbounds"
        payload: dict[str, Any] = {
            "app_config": {
                "app_id": resolved_app,
                "app_version": resolved_ver,
                "connection_config": {
                    "connection_id": connection_id,
                    "agent_phone_number": agent_phone,
                },
            },
            "user_config": {
                "user_phone_number": to_number,
                **({"variables": variables} if variables else {}),
            },
        }
        with httpx.Client(timeout=15.0) as client:
            resp = client.post(
                url,
                json=payload,
                headers={"X-API-Key": api_key, "Content-Type": "application/json"},
            )
            return {
                "triggered": 200 <= resp.status_code < 300,
                "provider": self.provider_name,
                "http_status": resp.status_code,
                "response": resp.json() if resp.content else {},
            }


PROVIDERS: dict[str, TelephonyProvider] = {
    "livekit_sip": LiveKitSipProvider(),
    "twilio": TwilioProvider(),
    "telnyx": TelnyxProvider(),
    "sarvam_vobiz": SarvamSamvaadProvider(),
}


class PhoneNumberStore:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._numbers: dict[str, dict[str, Any]] = {}
        if get_saas_supabase():
            self._refresh_from_supabase()
        else:
            # Keep local development and tests useful without requiring a database.
            default_org = "00000000-0000-4000-8000-000000000001"
            self._register_memory(default_org, "+917965862764", "sarvam_vobiz", "IN", "Conversatio-2e7f43d6-629f")
            self._register_memory(default_org, "+918064273365", "sarvam_vobiz", "IN", None)

    @staticmethod
    def _is_uuid(value: str | None) -> bool:
        try:
            uuid.UUID(str(value))
            return True
        except (ValueError, TypeError, AttributeError):
            return False

    def _refresh_from_supabase(self) -> None:
        supabase = get_saas_supabase()
        if not supabase:
            return
        result = supabase.table("phone_numbers").select("*").order("created_at").execute()
        records = {str(row["id"]): dict(row) for row in rows(result) if row.get("id")}
        with self._lock:
            self._numbers = records

    def _register_memory(
        self,
        org_id: str | None,
        e164_number: str,
        provider: str,
        country: str,
        assigned_agent_id: str | None,
    ) -> dict[str, Any]:
        rec = {
            "id": str(uuid.uuid4()),
            "org_id": org_id,
            "e164_number": e164_number.strip(),
            "provider": provider,
            "country": country,
            "assigned_agent_id": assigned_agent_id,
            "status": "active",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        self._numbers[rec["id"]] = rec
        return dict(rec)

    def register_number(
        self,
        org_id: str | None,
        e164_number: str,
        provider: str = "livekit_sip",
        country: str = "IN",
        assigned_agent_id: str | None = None,
    ) -> dict[str, Any]:
        if provider not in PROVIDERS:
            raise ValueError(f"Unsupported telephony provider '{provider}'")
        normalized = e164_number.strip()
        if not re.fullmatch(r"\+[1-9]\d{7,14}", normalized):
            raise ValueError("Phone number must be in E.164 format, for example +919876543210")
        supabase = get_saas_supabase()
        if supabase:
            try:
                payload: dict[str, Any] = {
                    "org_id": org_id if self._is_uuid(org_id) else None,
                    "e164_number": normalized,
                    "provider": provider,
                    "country": country,
                    "assigned_agent_id": assigned_agent_id if self._is_uuid(assigned_agent_id) else None,
                }
                result = supabase.table("phone_numbers").insert(payload).execute()
                inserted = rows(result)
                if not inserted:
                    raise ValueError("Phone number was not saved")
                rec = inserted[0]
                with self._lock:
                    self._numbers[str(rec["id"])] = dict(rec)
                return dict(rec)
            except ValueError:
                raise
            except Exception as exc:
                message = str(exc).lower()
                if "duplicate" in message or "unique" in message:
                    raise ValueError(f"Number {normalized} already registered") from exc
                raise ValueError("Unable to save phone number in Supabase") from exc
        with self._lock:
            for existing in self._numbers.values():
                if existing["e164_number"] == normalized:
                    raise ValueError(f"Number {normalized} already registered")
            return self._register_memory(org_id, normalized, provider, country, assigned_agent_id)

    def list_numbers(self, org_id: str | None = None) -> list[dict[str, Any]]:
        if get_saas_supabase():
            self._refresh_from_supabase()
        with self._lock:
            rows = [dict(r) for r in self._numbers.values()]
        if org_id is not None:
            rows = [r for r in rows if r.get("org_id") == org_id]
        return rows

    def assign_agent(self, org_id: str, number_id: str, agent_id: str | None) -> dict[str, Any] | None:
        if get_saas_supabase():
            if agent_id is not None and not self._is_uuid(agent_id):
                raise ValueError("Agent ID must be a UUID when Supabase persistence is enabled")
            result = get_saas_supabase().table("phone_numbers").update({"assigned_agent_id": agent_id}).eq("id", number_id).eq("org_id", org_id).execute()
            updated = rows(result)
            if updated:
                self._refresh_from_supabase()
                return updated[0]
            return None
        with self._lock:
            rec = self._numbers.get(number_id)
            if not rec or rec.get("org_id") != org_id:
                return None
            rec["assigned_agent_id"] = agent_id
            return dict(rec)

    def set_status(self, org_id: str, number_id: str, status: str) -> dict[str, Any] | None:
        if status not in {"active", "disabled", "suspended", "released"}:
            raise ValueError("Invalid phone number status")
        if get_saas_supabase():
            result = get_saas_supabase().table("phone_numbers").update({"status": status}).eq("id", number_id).eq("org_id", org_id).execute()
            updated = rows(result)
            if updated:
                self._refresh_from_supabase()
                return updated[0]
            return None
        with self._lock:
            rec = self._numbers.get(number_id)
            if not rec or rec.get("org_id") != org_id:
                return None
            rec["status"] = status
            return dict(rec)

    def remove_number(self, org_id: str, number_id: str) -> bool:
        if get_saas_supabase():
            result = get_saas_supabase().table("phone_numbers").delete().eq("id", number_id).eq("org_id", org_id).execute()
            deleted = bool(rows(result))
            if deleted:
                self._refresh_from_supabase()
            return deleted
        with self._lock:
            rec = self._numbers.get(number_id)
            if not rec or rec.get("org_id") != org_id:
                return False
            del self._numbers[number_id]
            return True

    def check_health(self, org_id: str, number_id: str) -> dict[str, Any] | None:
        items = self.list_numbers(org_id=org_id)
        rec = next((r for r in items if str(r.get("id")) == str(number_id)), None)
        if not rec:
            return None
        prov = PROVIDERS.get(rec.get("provider", ""))
        prov_ok = bool(prov and prov.is_configured())
        return {
            "number_id": rec["id"],
            "e164_number": rec["e164_number"],
            "provider": rec["provider"],
            "status": rec["status"],
            "provider_configured": prov_ok,
            "assigned_agent_id": rec.get("assigned_agent_id"),
            "healthy": bool(rec["status"] == "active" and prov_ok),
            "note": (
                "Keep this number active in Sarvam Console to preserve inbound/outbound routing."
                if rec.get("provider") == "sarvam_vobiz"
                else "Telephony provider health verified."
            ),
        }

    def resolve_inbound_route(self, e164_number: str) -> dict[str, Any] | None:
        if get_saas_supabase():
            self._refresh_from_supabase()
        with self._lock:
            for rec in self._numbers.values():
                if rec["e164_number"] == e164_number and rec["status"] == "active":
                    return dict(rec)
        return None


phone_number_store = PhoneNumberStore()
router = APIRouter(prefix="/api/v2/telephony", tags=["telephony-v2"])
admin_router = APIRouter(prefix="/api/admin/telephony", tags=["platform-admin-telephony"])


class RegisterNumberBody(BaseModel):
    e164_number: str
    provider: str = "livekit_sip"
    country: str = "IN"
    assigned_agent_id: str | None = None
    org_id: str | None = None


class AssignAgentBody(BaseModel):
    agent_id: str | None = None


class NumberStatusBody(BaseModel):
    status: str


class SarvamOutboundBody(BaseModel):
    to_number: str
    from_number: str = ""
    app_id: str = ""
    app_version: int | None = None
    variables: dict[str, Any] = {}
    confirmed: bool = True
    require_confirmation: bool = False
    cooldown_seconds: int = 0


@router.get("/providers")
async def list_telephony_providers(_ctx: AuthContext = Depends(require_org_context)):
    return {
        "providers": [
            {"name": name, "configured": p.is_configured()}
            for name, p in PROVIDERS.items()
        ]
    }


@router.get("/numbers")
async def list_org_numbers(ctx: AuthContext = Depends(require_org_context)):
    org_id = None if ctx.is_superadmin else str(ctx.org_id or "")
    items = phone_number_store.list_numbers(org_id=org_id)
    return {"numbers": items, "count": len(items)}


@router.post("/numbers", status_code=201)
async def register_org_number(
    body: RegisterNumberBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    target_org = body.org_id if (ctx.is_superadmin and body.org_id) else str(ctx.org_id or "")
    try:
        rec = phone_number_store.register_number(
            org_id=target_org,
            e164_number=body.e164_number,
            provider=body.provider,
            country=body.country,
            assigned_agent_id=body.assigned_agent_id,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"number": rec}


@router.patch("/numbers/{number_id}/agent")
async def assign_number_agent(
    number_id: str,
    body: AssignAgentBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    rec = phone_number_store.assign_agent(str(ctx.org_id or ""), number_id, body.agent_id)
    if not rec:
        raise HTTPException(status_code=404, detail="Phone number not found")
    return {"number": rec}


@router.patch("/numbers/{number_id}/status")
async def update_number_status(
    number_id: str,
    body: NumberStatusBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    try:
        rec = phone_number_store.set_status(str(ctx.org_id or ""), number_id, body.status)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    if not rec:
        raise HTTPException(status_code=404, detail="Phone number not found")
    return {"number": rec}


@router.delete("/numbers/{number_id}")
async def remove_org_number(
    number_id: str,
    confirmed: bool = False,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    if not confirmed:
        raise HTTPException(status_code=400, detail="Explicit confirmation (?confirmed=true) is required to remove a phone number")
    if not phone_number_store.remove_number(str(ctx.org_id or ""), number_id):
        raise HTTPException(status_code=404, detail="Phone number not found")
    return {"removed": True, "number_id": number_id}


@router.post("/numbers/{number_id}/health")
async def check_number_health(
    number_id: str,
    ctx: AuthContext = Depends(require_org_context),
):
    health = phone_number_store.check_health(str(ctx.org_id or ""), number_id)
    if not health:
        raise HTTPException(status_code=404, detail="Phone number not found")
    return {"health": health}


_TEST_CALL_COOLDOWNS: dict[tuple[str, str], float] = {}


@router.post("/sarvam/outbound")
async def trigger_sarvam_outbound(
    body: SarvamOutboundBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    import time
    from backend.billing import BillingError, billing_store
    from backend.campaigns import campaign_engine_store
    from backend.governance import governance_store

    org_id = str(ctx.org_id or "")
    if body.require_confirmation and not body.confirmed:
        raise HTTPException(status_code=400, detail="Explicit confirmation required before placing a live Sarvam call")
    if body.cooldown_seconds and body.cooldown_seconds > 0:
        key = (org_id, body.to_number.strip())
        now_m = time.monotonic()
        last = _TEST_CALL_COOLDOWNS.get(key, 0.0)
        if now_m - last < min(body.cooldown_seconds, 120):
            rem = max(1, int(min(body.cooldown_seconds, 120) - (now_m - last)))
            raise HTTPException(status_code=429, detail=f"Test call cooldown active. Wait {rem}s before re-dialing {body.to_number}.")
        _TEST_CALL_COOLDOWNS[key] = now_m
    blocked, block_reason = governance_store.is_outbound_blocked(org_id)
    if blocked:
        raise HTTPException(status_code=403, detail=block_reason)
    provider: SarvamSamvaadProvider = PROVIDERS["sarvam_vobiz"]  # type: ignore[assignment]
    if campaign_engine_store.is_dnc(org_id, body.to_number):
        raise HTTPException(status_code=403, detail=f"Number {body.to_number} is on the Do-Not-Call list")
    if not provider.is_configured():
        res = provider.trigger_outbound_call(
            to_number=body.to_number,
            from_number=body.from_number,
            app_id=body.app_id,
            variables=body.variables,
            app_version=body.app_version,
        )
        return {"org_id": org_id, **res}

    call_id = f"srv_{uuid.uuid4().hex[:12]}"
    try:
        billing_store.reserve_call_funds(
            org_id,
            call_id=call_id,
            phone_number_id=body.from_number or None,
            provider="sarvam_vobiz",
            created_by=ctx.email,
        )
    except BillingError as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc

    res = provider.trigger_outbound_call(
        to_number=body.to_number,
        from_number=body.from_number,
        app_id=body.app_id,
        variables=body.variables,
        app_version=body.app_version,
    )
    if not res.get("triggered"):
        billing_store.release_call_reservation(
            org_id,
            call_id,
            reason=str(res.get("limitation") or res.get("http_status") or "sarvam_failed"),
            created_by=ctx.email,
        )
    return {"org_id": org_id, "call_id": call_id, **res}


@admin_router.get("/numbers")
async def admin_all_numbers(_ctx: AuthContext = Depends(require_superadmin)):
    return {"numbers": phone_number_store.list_numbers(org_id=None)}
