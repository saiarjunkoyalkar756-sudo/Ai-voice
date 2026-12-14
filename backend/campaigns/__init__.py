"""Tenant-scoped Outbound Campaign engine & state machine."""
from __future__ import annotations

from datetime import datetime, timezone
import threading
import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from backend.tenancy import require_org_context, require_org_roles
from tenancy import AuthContext


class CampaignEngineStore:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._campaigns: dict[str, dict[str, Any]] = {}
        self._dnc: dict[str, set[str]] = {}

    def add_dnc(self, org_id: str, phones: list[str]) -> None:
        with self._lock:
            s = self._dnc.setdefault(org_id, set())
            for p in phones:
                s.add(p.strip())

    def list_dnc(self, org_id: str) -> list[str]:
        with self._lock:
            return sorted(self._dnc.get(org_id, set()))

    def remove_dnc(self, org_id: str, phone: str) -> None:
        with self._lock:
            self._dnc.get(org_id, set()).discard(phone.strip())

    def is_dnc(self, org_id: str, phone: str) -> bool:
        with self._lock:
            return phone.strip() in self._dnc.get(org_id, set())

    def create_campaign(
        self,
        org_id: str,
        name: str,
        agent_id: str,
        contacts: list[dict[str, Any]],
        concurrency: int = 1,
        max_spend_limit: str | None = None,
        phone_number_id: str = "",
        calling_hours_start: str = "09:00",
        calling_hours_end: str = "20:00",
        timezone_name: str = "Asia/Kolkata",
        retry_attempts: int = 2,
        retry_delay_minutes: int = 30,
        voicemail_behavior: str = "hangup",
        stop_conditions: list[str] | None = None,
        scheduled_at: str | None = None,
    ) -> dict[str, Any]:
        from backend.billing import billing_store, dec_str, to_decimal

        cid = str(uuid.uuid4())
        dnc_set = self._dnc.get(org_id, set())
        normalized_contacts = []
        for c in contacts:
            phone = str(c.get("phone") or "").strip()
            if not phone:
                continue
            consent_ok = str(c.get("consent_status") or "granted").lower() != "revoked"
            status = "dnc_skipped" if (phone in dnc_set or not consent_ok) else "pending"
            normalized_contacts.append(
                {
                    "id": str(uuid.uuid4()),
                    "phone": phone,
                    "name": str(c.get("name") or "").strip(),
                    "consent_status": str(c.get("consent_status") or "granted").lower(),
                    "variables": c.get("variables") or {},
                    "status": status,
                    "attempts": 0,
                }
            )
        eligible = sum(1 for c in normalized_contacts if c["status"] == "pending")
        est = billing_store.estimate_call(org_id, estimated_minutes=2)
        est_total = to_decimal(est["recommended_reservation"]) * max(eligible, 0)
        camp = {
            "id": cid,
            "org_id": org_id,
            "name": name.strip(),
            "agent_id": agent_id,
            "phone_number_id": phone_number_id,
            "status": "scheduled" if scheduled_at else "draft",
            "concurrency": max(1, min(concurrency, 20)),
            "calling_hours_start": calling_hours_start,
            "calling_hours_end": calling_hours_end,
            "timezone": timezone_name,
            "retry_attempts": max(0, min(retry_attempts, 5)),
            "retry_delay_minutes": max(5, retry_delay_minutes),
            "voicemail_behavior": voicemail_behavior,
            "stop_conditions": stop_conditions or ["low_balance", "explicit_opt_out", "daily_limit"],
            "scheduled_at": scheduled_at,
            "contacts": normalized_contacts,
            "eligible_count": eligible,
            "estimated_total_spend": dec_str(est_total),
            "spent_amount": "0.00",
            "max_spend_limit": max_spend_limit,
            "audit_log": [
                {"action": "created", "at": datetime.now(timezone.utc).isoformat(), "eligible_leads": eligible}
            ],
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        with self._lock:
            self._campaigns[cid] = camp
        return dict(camp)

    def validate_campaign(self, org_id: str, campaign_id: str) -> tuple[bool, list[str]]:
        from backend.billing import billing_store
        from backend.governance import governance_store

        with self._lock:
            c = self._campaigns.get(campaign_id)
            if not c or c["org_id"] != org_id:
                return False, ["Campaign not found"]
            snapshot = dict(c)
        reasons: list[str] = []
        blocked, block_reason = governance_store.is_outbound_blocked(org_id)
        if blocked:
            reasons.append(block_reason)
        allowed, sub_reason = billing_store.can_use_paid_calls(org_id)
        if not allowed:
            reasons.append(sub_reason)
        eligible = [ct for ct in (snapshot.get("contacts") or []) if ct.get("status") == "pending"]
        if not eligible:
            reasons.append("No eligible non-DNC leads remain in campaign audience")
        return len(reasons) == 0, reasons

    def list_campaigns(self, org_id: str) -> list[dict[str, Any]]:
        with self._lock:
            return [dict(c) for c in self._campaigns.values() if c["org_id"] == org_id]

    def transition(self, org_id: str, campaign_id: str, new_status: str, *, actor: str = "", force_validate: bool = False) -> dict[str, Any] | None:
        if new_status not in {"draft", "validating", "scheduled", "running", "paused", "canceled", "completed", "failed"}:
            raise ValueError(f"Invalid status '{new_status}'")
        if force_validate and new_status == "running":
            ok, errs = self.validate_campaign(org_id, campaign_id)
            if not ok:
                raise ValueError("; ".join(errs))
        with self._lock:
            c = self._campaigns.get(campaign_id)
            if not c or c["org_id"] != org_id:
                return None
            c["status"] = new_status
            c.setdefault("audit_log", []).append(
                {"action": f"status->{new_status}", "actor": actor, "at": datetime.now(timezone.utc).isoformat()}
            )
            return dict(c)


campaign_engine_store = CampaignEngineStore()
router = APIRouter(prefix="/api/v2/campaigns", tags=["campaigns-v2"])


class CreateCampaignBody(BaseModel):
    name: str
    agent_id: str
    contacts: list[dict[str, Any]] = []
    concurrency: int = 1
    max_spend_limit: str | None = None
    phone_number_id: str = ""
    calling_hours_start: str = "09:00"
    calling_hours_end: str = "20:00"
    timezone: str = "Asia/Kolkata"
    retry_attempts: int = 2
    retry_delay_minutes: int = 30
    voicemail_behavior: str = "hangup"
    scheduled_at: str | None = None


class TransitionBody(BaseModel):
    status: str
    validate_first: bool = False


class DncBody(BaseModel):
    phones: list[str]


@router.get("/dnc")
async def list_dnc_route(ctx: AuthContext = Depends(require_org_context)):
    return {"phones": campaign_engine_store.list_dnc(str(ctx.org_id or ""))}


@router.post("/dnc", status_code=201)
async def add_dnc_route(
    body: DncBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    org_id = str(ctx.org_id or "")
    campaign_engine_store.add_dnc(org_id, body.phones)
    return {"phones": campaign_engine_store.list_dnc(org_id)}


@router.delete("/dnc")
async def remove_dnc_route(
    phone: str,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    org_id = str(ctx.org_id or "")
    campaign_engine_store.remove_dnc(org_id, phone)
    return {"phones": campaign_engine_store.list_dnc(org_id)}


@router.get("")
async def list_campaigns_route(ctx: AuthContext = Depends(require_org_context)):
    items = campaign_engine_store.list_campaigns(str(ctx.org_id or ""))
    return {"campaigns": items, "count": len(items)}


@router.post("", status_code=201)
async def create_campaign_route(
    body: CreateCampaignBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    camp = campaign_engine_store.create_campaign(
        org_id=str(ctx.org_id or ""),
        name=body.name,
        agent_id=body.agent_id,
        contacts=body.contacts,
        concurrency=body.concurrency,
        max_spend_limit=body.max_spend_limit,
        phone_number_id=body.phone_number_id,
        calling_hours_start=body.calling_hours_start,
        calling_hours_end=body.calling_hours_end,
        timezone_name=body.timezone,
        retry_attempts=body.retry_attempts,
        retry_delay_minutes=body.retry_delay_minutes,
        voicemail_behavior=body.voicemail_behavior,
        scheduled_at=body.scheduled_at,
    )
    return {"campaign": camp}


@router.post("/{campaign_id}/validate")
async def validate_campaign_route(
    campaign_id: str,
    ctx: AuthContext = Depends(require_org_context),
):
    ok, reasons = campaign_engine_store.validate_campaign(str(ctx.org_id or ""), campaign_id)
    return {"valid": ok, "reasons": reasons}


@router.post("/{campaign_id}/emergency-stop")
async def emergency_stop_campaign_route(
    campaign_id: str,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    camp = campaign_engine_store.transition(str(ctx.org_id or ""), campaign_id, "paused", actor=f"emergency_stop:{ctx.email}")
    if not camp:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return {"campaign": camp, "stopped": True}


@router.patch("/{campaign_id}/status")
async def transition_campaign_route(
    campaign_id: str,
    body: TransitionBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    try:
        camp = campaign_engine_store.transition(
            str(ctx.org_id or ""),
            campaign_id,
            body.status,
            actor=ctx.email,
            force_validate=body.validate_first,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    if not camp:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return {"campaign": camp}
