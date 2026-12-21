"""Tenant-scoped Outbound Campaign engine & state machine."""
from __future__ import annotations

from datetime import datetime, timezone
import threading
import uuid
from typing import Any

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from pydantic import BaseModel

from backend.supabase_store import get_saas_supabase, rows as sb_rows
from backend.tenancy import require_org_context, require_org_roles
from tenancy import AuthContext


def _is_uuid(val: str) -> bool:
    try:
        uuid.UUID(str(val))
        return True
    except Exception:
        return False


ALLOWED_CONSENT_STATES: frozenset[str] = frozenset({"granted", "explicit", "opted_in", "verified"})


def _mask_phone(phone: str) -> str:
    s = str(phone or "").strip()
    return f"***{s[-4:]}" if len(s) >= 4 else "***"


def _canonical_phone(phone: str | None) -> str:
    from phone_utils import is_valid_phone_number, normalize_phone_number

    norm = normalize_phone_number(phone)
    return norm if is_valid_phone_number(norm) else ""


def _contact_consent_eligible(contact: dict[str, Any]) -> tuple[bool, str]:
    status = str(contact.get("consent_status") or "").strip().lower()
    if not status or status not in ALLOWED_CONSENT_STATES:
        return False, "missing_or_invalid_consent"
    return True, status


def _is_strict_dnc_persistence() -> bool:
    import os

    env = os.environ.get("ENVIRONMENT", "").strip().lower()
    backend = os.environ.get("SAAS_STORAGE_BACKEND", "").strip().lower()
    if backend == "memory":
        return False
    return env in {"prod", "production"} or os.environ.get("STRICT_PERSISTENCE", "").strip().lower() in {"1", "true", "yes"}


class CampaignEngineStore:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._campaigns: dict[str, dict[str, Any]] = {}
        self._dnc: dict[str, set[str]] = {}

    def add_dnc(self, org_id: str, phones: list[str]) -> None:
        normalized: list[str] = []
        for p in phones:
            raw = str(p or "").strip()
            if not raw:
                continue
            normalized.append(_canonical_phone(raw) or raw)
        if not normalized:
            return
        sb = get_saas_supabase()
        if sb and _is_uuid(org_id):
            try:
                rows_to_upsert = [{"org_id": org_id, "phone": ph} for ph in normalized]
                sb.table("dnc_list").upsert(rows_to_upsert, on_conflict="org_id,phone").execute()
            except Exception as exc:
                if _is_strict_dnc_persistence():
                    raise RuntimeError("Authoritative DNC storage unavailable") from exc
        with self._lock:
            s = self._dnc.setdefault(org_id, set())
            for ph in normalized:
                s.add(ph)

    def list_dnc(self, org_id: str) -> list[str]:
        merged: set[str] = set()
        sb = get_saas_supabase()
        if sb and _is_uuid(org_id):
            try:
                res = sb.table("dnc_list").select("phone").eq("org_id", org_id).execute()
                for r in sb_rows(res):
                    if r.get("phone"):
                        merged.add(str(r["phone"]))
            except Exception as exc:
                if _is_strict_dnc_persistence():
                    raise RuntimeError("Authoritative DNC storage unavailable") from exc
        with self._lock:
            merged.update(self._dnc.get(org_id, set()))
        return sorted(merged)

    def remove_dnc(self, org_id: str, phone: str) -> None:
        raw = str(phone or "").strip()
        canon = _canonical_phone(raw)
        sb = get_saas_supabase()
        if sb and _is_uuid(org_id):
            try:
                if canon:
                    sb.table("dnc_list").delete().eq("org_id", org_id).eq("phone", canon).execute()
                if raw and raw != canon:
                    sb.table("dnc_list").delete().eq("org_id", org_id).eq("phone", raw).execute()
            except Exception as exc:
                if _is_strict_dnc_persistence():
                    raise RuntimeError("Authoritative DNC storage unavailable") from exc
        with self._lock:
            s = self._dnc.get(org_id, set())
            if canon:
                s.discard(canon)
            if raw:
                s.discard(raw)
            for existing in list(s):
                if canon and _canonical_phone(existing) == canon:
                    s.discard(existing)

    def is_dnc(self, org_id: str, phone: str) -> bool:
        raw = str(phone or "").strip()
        if not raw:
            return False
        canon = _canonical_phone(raw)
        sb = get_saas_supabase()
        if sb and _is_uuid(org_id):
            try:
                candidates = [c for c in {raw, canon} if c]
                res = sb.table("dnc_list").select("phone").eq("org_id", org_id).in_("phone", candidates).limit(1).execute()
                if sb_rows(res):
                    return True
            except Exception as exc:
                if _is_strict_dnc_persistence():
                    # Fail closed: treat as blocked if authoritative DNC storage cannot be checked
                    return True
        with self._lock:
            dnc_set = self._dnc.get(org_id, set())
            if raw in dnc_set or (canon and canon in dnc_set):
                return True
            if canon:
                return any(_canonical_phone(existing) == canon for existing in dnc_set)
            return False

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
        normalized_contacts = []
        skipped_reasons: list[dict[str, str]] = []
        for c in contacts:
            raw_phone = str(c.get("phone") or "").strip()
            if not raw_phone:
                continue
            canon_phone = _canonical_phone(raw_phone)
            consent_ok, consent_val = _contact_consent_eligible(c)
            if not canon_phone:
                status = "dnc_skipped"
                skipped_reasons.append({"phone_masked": _mask_phone(raw_phone), "reason": "invalid_phone"})
            elif self.is_dnc(org_id, canon_phone):
                status = "dnc_skipped"
                skipped_reasons.append({"phone_masked": _mask_phone(canon_phone), "reason": "dnc_listed"})
            elif not consent_ok:
                status = "dnc_skipped"
                skipped_reasons.append({"phone_masked": _mask_phone(canon_phone), "reason": consent_val})
            else:
                status = "pending"
            normalized_contacts.append(
                {
                    "id": str(uuid.uuid4()),
                    "phone": canon_phone or raw_phone,
                    "name": str(c.get("name") or "").strip(),
                    "consent_status": consent_val if consent_ok else (str(c.get("consent_status") or "missing").strip().lower() or "missing"),
                    "consent_source": str(c.get("consent_source") or "").strip(),
                    "consent_at": str(c.get("consent_at") or "").strip(),
                    "consent_purpose": str(c.get("consent_purpose") or "").strip(),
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
        self.sync_campaign_to_db(camp)
        return dict(camp)

    def sync_campaign_to_db(self, camp: dict[str, Any]) -> None:
        sb = get_saas_supabase()
        if not sb or not _is_uuid(camp.get("org_id", "")) or not _is_uuid(camp.get("id", "")):
            return
        try:
            raw_status = str(camp.get("status") or "draft")
            db_status = "cancelled" if raw_status == "canceled" else (raw_status if raw_status in {"draft", "running", "paused", "completed", "cancelled"} else "draft")
            contacts = camp.get("contacts") or []
            row = {
                "id": camp["id"],
                "org_id": camp["org_id"],
                "name": camp.get("name", ""),
                "agent_id": camp["agent_id"] if _is_uuid(str(camp.get("agent_id") or "")) else None,
                "status": db_status,
                "max_concurrent": int(camp.get("concurrency") or 1),
                "window_start": str(camp.get("calling_hours_start") or "09:00"),
                "window_end": str(camp.get("calling_hours_end") or "20:00"),
                "timezone": str(camp.get("timezone") or "Asia/Kolkata"),
                "total_numbers": len(contacts),
                "dispatched": sum(1 for c in contacts if int(c.get("attempts") or 0) > 0),
                "succeeded": sum(1 for c in contacts if c.get("status") == "completed"),
                "failed": sum(1 for c in contacts if c.get("status") == "failed"),
                "metadata": {
                    "phone_number_id": camp.get("phone_number_id", ""),
                    "retry_attempts": camp.get("retry_attempts", 2),
                    "retry_delay_minutes": camp.get("retry_delay_minutes", 30),
                    "voicemail_behavior": camp.get("voicemail_behavior", "hangup"),
                    "max_spend_limit": camp.get("max_spend_limit"),
                    "spent_amount": camp.get("spent_amount", "0.00"),
                    "reserved_amount": camp.get("reserved_amount", "0.00"),
                    "audit_log": camp.get("audit_log", [])[-20:],
                },
                "updated_at": datetime.now(timezone.utc).isoformat(),
            }
            sb.table("outbound_campaigns").upsert(row, on_conflict="id").execute()
            if contacts:
                contact_rows = [
                    {
                        "id": ct["id"],
                        "org_id": camp["org_id"],
                        "campaign_id": camp["id"],
                        "phone": ct["phone"],
                        "name": ct.get("name", ""),
                        "variables": ct.get("variables") or {},
                        "status": ct["status"] if ct["status"] in {"pending", "queued", "dialing", "completed", "failed", "dnc_skipped"} else "pending",
                        "attempts": int(ct.get("attempts") or 0),
                        "call_id": ct.get("call_id"),
                    }
                    for ct in contacts
                    if _is_uuid(str(ct.get("id") or ""))
                ]
                if contact_rows:
                    sb.table("campaign_contacts").upsert(contact_rows, on_conflict="id").execute()
        except Exception:
            pass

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
        # Re-check canonical DNC & affirmative consent immediately at validation/dispatch
        eligible = []
        for ct in (snapshot.get("contacts") or []):
            if ct.get("status") != "pending":
                continue
            canon = _canonical_phone(ct.get("phone"))
            consent_ok, _ = _contact_consent_eligible(ct)
            if not canon or self.is_dnc(org_id, canon) or not consent_ok:
                ct["status"] = "dnc_skipped"
                continue
            eligible.append(ct)
        if not eligible:
            reasons.append("No eligible consented non-DNC leads remain in campaign audience")
        return len(reasons) == 0, reasons

    def _hydrate_org(self, org_id: str) -> None:
        sb = get_saas_supabase()
        if not sb or not _is_uuid(org_id):
            return
        try:
            res = sb.table("outbound_campaigns").select("*").eq("org_id", org_id).order("created_at", desc=True).limit(100).execute()
            for r in sb_rows(res):
                cid = str(r["id"])
                with self._lock:
                    if cid in self._campaigns:
                        continue
                c_res = sb.table("campaign_contacts").select("*").eq("org_id", org_id).eq("campaign_id", cid).execute()
                meta = r.get("metadata") or {}
                camp = {
                    "id": cid,
                    "org_id": str(r["org_id"]),
                    "name": str(r.get("name") or ""),
                    "agent_id": str(r.get("agent_id") or ""),
                    "phone_number_id": str(meta.get("phone_number_id") or ""),
                    "status": "canceled" if r.get("status") == "cancelled" else str(r.get("status") or "draft"),
                    "concurrency": int(r.get("max_concurrent") or 1),
                    "calling_hours_start": str(r.get("window_start") or "09:00"),
                    "calling_hours_end": str(r.get("window_end") or "20:00"),
                    "timezone": str(r.get("timezone") or "Asia/Kolkata"),
                    "retry_attempts": int(meta.get("retry_attempts") or 2),
                    "retry_delay_minutes": int(meta.get("retry_delay_minutes") or 30),
                    "voicemail_behavior": str(meta.get("voicemail_behavior") or "hangup"),
                    "max_spend_limit": meta.get("max_spend_limit"),
                    "spent_amount": str(meta.get("spent_amount") or "0.00"),
                    "reserved_amount": str(meta.get("reserved_amount") or "0.00"),
                    "contacts": sb_rows(c_res),
                    "eligible_count": sum(1 for ct in sb_rows(c_res) if ct.get("status") == "pending"),
                    "audit_log": list(meta.get("audit_log") or []),
                    "created_at": str(r.get("created_at") or ""),
                }
                with self._lock:
                    self._campaigns[cid] = camp
        except Exception:
            pass

    def list_campaigns(self, org_id: str) -> list[dict[str, Any]]:
        self._hydrate_org(org_id)
        with self._lock:
            return [dict(c) for c in self._campaigns.values() if c["org_id"] == org_id]

    def transition(self, org_id: str, campaign_id: str, new_status: str, *, actor: str = "", force_validate: bool = False) -> dict[str, Any] | None:
        self._hydrate_org(org_id)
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
            snapshot = dict(c)
        self.sync_campaign_to_db(snapshot)
        return snapshot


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
    auto_dispatch: bool = False


class RunBatchBody(BaseModel):
    batch_size: int = 5
    respect_window: bool = True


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
    background_tasks: BackgroundTasks,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    org_id = str(ctx.org_id or "")
    try:
        camp = campaign_engine_store.transition(
            org_id,
            campaign_id,
            body.status,
            actor=ctx.email,
            force_validate=body.validate_first,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    if not camp:
        raise HTTPException(status_code=404, detail="Campaign not found")
    if body.status == "running" and body.auto_dispatch:
        from workers.campaign_worker import run_campaign_dispatch

        background_tasks.add_task(run_campaign_dispatch, org_id, campaign_id, batch_size=camp.get("concurrency") or 1)
    return {"campaign": camp}


@router.post("/{campaign_id}/run-batch")
async def run_campaign_batch_route(
    campaign_id: str,
    body: RunBatchBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    from workers.campaign_worker import run_campaign_dispatch

    org_id = str(ctx.org_id or "")
    result = run_campaign_dispatch(
        org_id,
        campaign_id,
        batch_size=max(1, min(body.batch_size, 25)),
        respect_window=body.respect_window,
    )
    return {"result": result, "campaign_id": campaign_id}
