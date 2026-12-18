"""Partner and reseller program API (/api/v2/partners and /api/admin/partners)."""
from __future__ import annotations

from datetime import datetime, timezone
import re
import secrets
import threading
import uuid
from typing import Any, Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from auth import require_auth_context
from backend.supabase_store import get_saas_supabase, rows
from backend.tenancy import require_superadmin
from tenancy import AuthContext

PartnerStatus = Literal["pending", "active", "suspended"]
CommissionStatus = Literal["pending", "approved", "paid", "void"]


def _normalize_referral_code(raw: str | None) -> str:
    cleaned = re.sub(r"[^A-Z0-9_-]", "", (raw or "").strip().upper())
    return cleaned[:24]


class PartnerStore:
    """Thread-safe partner, referral, and commission store with optional Supabase sync."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._partners: dict[str, dict[str, Any]] = {}
        self._referrals: list[dict[str, Any]] = []
        self._commissions: list[dict[str, Any]] = []

    def get_by_user(self, user_id: str) -> dict[str, Any] | None:
        sb = get_saas_supabase()
        if sb:
            try:
                res = sb.table("partners").select("*").eq("user_id", user_id).limit(1).execute()
                found = rows(res)
                if found:
                    return found[0]
            except Exception:
                pass
        with self._lock:
            for p in self._partners.values():
                if p.get("user_id") == user_id:
                    return dict(p)
        return None

    def get_by_code(self, code: str) -> dict[str, Any] | None:
        norm = _normalize_referral_code(code)
        if not norm:
            return None
        sb = get_saas_supabase()
        if sb:
            try:
                res = sb.table("partners").select("*").eq("referral_code", norm).limit(1).execute()
                found = rows(res)
                if found:
                    return found[0]
            except Exception:
                pass
        with self._lock:
            for p in self._partners.values():
                if p.get("referral_code") == norm:
                    return dict(p)
        return None

    def register_partner(
        self,
        *,
        user_id: str,
        org_id: str | None,
        company_name: str,
        referral_code: str | None = None,
        payout_details: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        existing = self.get_by_user(user_id)
        if existing:
            return existing

        code = _normalize_referral_code(referral_code) or f"VLY-{secrets.token_hex(3).upper()}"
        if self.get_by_code(code):
            raise ValueError("Referral code is already in use")

        now = datetime.now(timezone.utc).isoformat()
        rec: dict[str, Any] = {
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "org_id": org_id,
            "company_name": company_name.strip(),
            "referral_code": code,
            "commission_rate_bps": 1500,
            "status": "active",
            "payout_details": payout_details or {},
            "created_at": now,
            "updated_at": now,
        }
        sb = get_saas_supabase()
        if sb:
            try:
                res = sb.table("partners").insert(rec).execute()
                found = rows(res)
                if found:
                    rec = {**rec, **found[0]}
            except Exception:
                pass
        with self._lock:
            self._partners[rec["id"]] = rec
        return dict(rec)

    def update_account(
        self,
        user_id: str,
        *,
        company_name: str | None = None,
        payout_details: dict[str, Any] | None = None,
    ) -> dict[str, Any] | None:
        partner = self.get_by_user(user_id)
        if not partner:
            return None
        updates: dict[str, Any] = {"updated_at": datetime.now(timezone.utc).isoformat()}
        if company_name is not None:
            updates["company_name"] = company_name.strip()
        if payout_details is not None:
            updates["payout_details"] = payout_details

        sb = get_saas_supabase()
        if sb:
            try:
                res = sb.table("partners").update(updates).eq("id", partner["id"]).execute()
                found = rows(res)
                if found:
                    return found[0]
            except Exception:
                pass
        with self._lock:
            if partner["id"] in self._partners:
                self._partners[partner["id"]].update(updates)
                return dict(self._partners[partner["id"]])
        return {**partner, **updates}

    def record_referral(self, referral_code: str, referred_org_id: str) -> dict[str, Any] | None:
        partner = self.get_by_code(referral_code)
        if not partner or partner.get("status") != "active":
            return None
        ref = {
            "id": str(uuid.uuid4()),
            "partner_id": partner["id"],
            "referred_org_id": referred_org_id,
            "referral_code": partner["referral_code"],
            "status": "active",
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        sb = get_saas_supabase()
        if sb:
            try:
                res = sb.table("partner_referrals").insert(ref).execute()
                found = rows(res)
                if found:
                    ref = {**ref, **found[0]}
            except Exception:
                pass
        with self._lock:
            if not any(r.get("referred_org_id") == referred_org_id for r in self._referrals):
                self._referrals.append(ref)
        return dict(ref)

    def list_referrals(self, partner_id: str) -> list[dict[str, Any]]:
        sb = get_saas_supabase()
        if sb:
            try:
                res = (
                    sb.table("partner_referrals")
                    .select("*")
                    .eq("partner_id", partner_id)
                    .order("created_at", desc=True)
                    .execute()
                )
                return rows(res)
            except Exception:
                pass
        with self._lock:
            return [dict(r) for r in self._referrals if r.get("partner_id") == partner_id]

    def add_commission(
        self,
        *,
        partner_id: str,
        referral_id: str,
        transaction_id: str,
        amount_inr: float,
        status: CommissionStatus = "pending",
    ) -> dict[str, Any]:
        comm = {
            "id": str(uuid.uuid4()),
            "partner_id": partner_id,
            "referral_id": referral_id,
            "transaction_id": transaction_id,
            "amount_inr": round(float(amount_inr), 2),
            "status": status,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "paid_at": datetime.now(timezone.utc).isoformat() if status == "paid" else None,
        }
        sb = get_saas_supabase()
        if sb:
            try:
                res = sb.table("partner_commissions").insert(comm).execute()
                found = rows(res)
                if found:
                    comm = {**comm, **found[0]}
            except Exception:
                pass
        with self._lock:
            self._commissions.append(comm)
        return dict(comm)

    def list_commissions(self, partner_id: str) -> list[dict[str, Any]]:
        sb = get_saas_supabase()
        if sb:
            try:
                res = (
                    sb.table("partner_commissions")
                    .select("*")
                    .eq("partner_id", partner_id)
                    .order("created_at", desc=True)
                    .execute()
                )
                return rows(res)
            except Exception:
                pass
        with self._lock:
            return [dict(c) for c in self._commissions if c.get("partner_id") == partner_id]

    def list_all_partners(self) -> list[dict[str, Any]]:
        sb = get_saas_supabase()
        if sb:
            try:
                return rows(sb.table("partners").select("*").order("created_at", desc=True).execute())
            except Exception:
                pass
        with self._lock:
            return [dict(p) for p in self._partners.values()]

    def admin_update_partner(
        self,
        partner_id: str,
        *,
        status: PartnerStatus | None = None,
        commission_rate_bps: int | None = None,
    ) -> dict[str, Any] | None:
        updates: dict[str, Any] = {"updated_at": datetime.now(timezone.utc).isoformat()}
        if status is not None:
            updates["status"] = status
        if commission_rate_bps is not None:
            updates["commission_rate_bps"] = commission_rate_bps

        sb = get_saas_supabase()
        if sb:
            try:
                res = sb.table("partners").update(updates).eq("id", partner_id).execute()
                found = rows(res)
                if found:
                    return found[0]
            except Exception:
                pass
        with self._lock:
            rec = self._partners.get(partner_id)
            if not rec:
                return None
            rec.update(updates)
            return dict(rec)


partner_store = PartnerStore()


class RegisterPartnerBody(BaseModel):
    company_name: str = Field(min_length=2, max_length=120)
    referral_code: str | None = Field(default=None, max_length=24)
    payout_details: dict[str, Any] = Field(default_factory=dict)


class UpdatePartnerBody(BaseModel):
    company_name: str | None = Field(default=None, min_length=2, max_length=120)
    payout_details: dict[str, Any] | None = None


class AdminPartnerUpdateBody(BaseModel):
    status: PartnerStatus | None = None
    commission_rate_bps: int | None = Field(default=None, ge=0, le=5000)


class AdminCreateCommissionBody(BaseModel):
    partner_id: str
    referral_id: str
    transaction_id: str = Field(min_length=2, max_length=120)
    amount_inr: float = Field(ge=0)
    status: CommissionStatus = "approved"


router = APIRouter(prefix="/api/v2/partners", tags=["partners"])
admin_router = APIRouter(prefix="/api/admin/partners", tags=["admin-partners"])


@router.post("/register", status_code=201)
async def register_partner_route(
    body: RegisterPartnerBody,
    ctx: AuthContext = Depends(require_auth_context),
):
    try:
        partner = partner_store.register_partner(
            user_id=ctx.user_id,
            org_id=ctx.org_id,
            company_name=body.company_name,
            referral_code=body.referral_code,
            payout_details=body.payout_details,
        )
    except ValueError as exc:
        raise HTTPException(status_code=409, detail=str(exc)) from exc
    return {"partner": partner}


@router.get("/dashboard")
async def get_partner_dashboard(ctx: AuthContext = Depends(require_auth_context)):
    partner = partner_store.get_by_user(ctx.user_id)
    if not partner:
        return {"registered": False, "partner": None}
    referrals = partner_store.list_referrals(partner["id"])
    commissions = partner_store.list_commissions(partner["id"])
    total_earned = round(sum(float(c.get("amount_inr", 0)) for c in commissions if c.get("status") != "void"), 2)
    paid_total = round(sum(float(c.get("amount_inr", 0)) for c in commissions if c.get("status") == "paid"), 2)
    pending_total = round(total_earned - paid_total, 2)
    return {
        "registered": True,
        "partner": partner,
        "referral_url": f"https://app.voicelyai.in/login?ref={partner['referral_code']}",
        "stats": {
            "total_referrals": len(referrals),
            "active_referrals": sum(1 for r in referrals if r.get("status") == "active"),
            "total_earned_inr": total_earned,
            "pending_payout_inr": pending_total,
            "paid_payout_inr": paid_total,
        },
        "referrals": referrals,
        "commissions": commissions,
    }


@router.get("/referrals")
async def list_partner_referrals(ctx: AuthContext = Depends(require_auth_context)):
    partner = partner_store.get_by_user(ctx.user_id)
    if not partner:
        raise HTTPException(status_code=404, detail="Partner profile not registered")
    return {"referrals": partner_store.list_referrals(partner["id"])}


@router.get("/commissions")
async def list_partner_commissions(ctx: AuthContext = Depends(require_auth_context)):
    partner = partner_store.get_by_user(ctx.user_id)
    if not partner:
        raise HTTPException(status_code=404, detail="Partner profile not registered")
    return {"commissions": partner_store.list_commissions(partner["id"])}


@router.patch("/account")
async def update_partner_account(
    body: UpdatePartnerBody,
    ctx: AuthContext = Depends(require_auth_context),
):
    updated = partner_store.update_account(
        ctx.user_id,
        company_name=body.company_name,
        payout_details=body.payout_details,
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Partner profile not registered")
    return {"partner": updated}


@admin_router.get("")
async def admin_list_partners(_ctx: AuthContext = Depends(require_superadmin)):
    return {"partners": partner_store.list_all_partners()}


@admin_router.patch("/{partner_id}/status")
async def admin_update_partner_status(
    partner_id: str,
    body: AdminPartnerUpdateBody,
    _ctx: AuthContext = Depends(require_superadmin),
):
    updated = partner_store.admin_update_partner(
        partner_id,
        status=body.status,
        commission_rate_bps=body.commission_rate_bps,
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Partner not found")
    return {"partner": updated}


@admin_router.post("/commissions", status_code=201)
async def admin_create_commission(
    body: AdminCreateCommissionBody,
    _ctx: AuthContext = Depends(require_superadmin),
):
    comm = partner_store.add_commission(
        partner_id=body.partner_id,
        referral_id=body.referral_id,
        transaction_id=body.transaction_id,
        amount_inr=body.amount_inr,
        status=body.status,
    )
    return {"commission": comm}


@admin_router.get("/commissions")
async def admin_list_commissions(_ctx: AuthContext = Depends(require_superadmin)):
    with partner_store._lock:
        items = [dict(c) for c in partner_store._commissions]
    items.sort(key=lambda x: x.get("created_at", ""), reverse=True)
    return {"commissions": items}


@admin_router.patch("/commissions/{commission_id}")
async def admin_update_commission_status(
    commission_id: str,
    status: CommissionStatus,
    _ctx: AuthContext = Depends(require_superadmin),
):
    with partner_store._lock:
        for c in partner_store._commissions:
            if c.get("id") == commission_id:
                c["status"] = status
                if status == "paid":
                    c["paid_at"] = datetime.now(timezone.utc).isoformat()
                return {"commission": dict(c)}
    raise HTTPException(status_code=404, detail="Commission not found")
