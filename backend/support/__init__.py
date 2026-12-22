"""Customer support ticketing module (/api/v2/support and /api/admin/support)."""
from __future__ import annotations

from datetime import datetime, timezone
import logging
import threading
import uuid
from typing import Any, Literal

logger = logging.getLogger("voicely.support")

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field, field_validator

from backend.supabase_store import get_saas_supabase, rows
from backend.tenancy import require_org_context, require_superadmin
from tenancy import AuthContext

TicketCategory = Literal["general", "billing", "telephony", "technical", "bug", "numbers", "voices"]
TicketPriority = Literal["low", "normal", "high", "urgent"]
TicketStatus = Literal["open", "in_progress", "waiting_customer", "resolved", "closed"]


class SupportStore:
    """Thread-safe support ticket store with optional Supabase persistence."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._tickets: dict[str, dict[str, Any]] = {}

    def create_ticket(
        self,
        *,
        org_id: str | None,
        user_id: str | None,
        email: str,
        subject: str,
        description: str,
        category: TicketCategory = "general",
        priority: TicketPriority = "normal",
    ) -> dict[str, Any]:
        now = datetime.now(timezone.utc).isoformat()
        rec: dict[str, Any] = {
            "id": str(uuid.uuid4()),
            "org_id": org_id,
            "user_id": user_id,
            "email": email.strip().lower(),
            "subject": subject.strip(),
            "description": description.strip(),
            "category": category,
            "priority": priority,
            "status": "open",
            "created_at": now,
            "updated_at": now,
        }
        sb = get_saas_supabase()
        if sb:
            try:
                res = sb.table("support_tickets").insert(rec).execute()
                found = rows(res)
                if found:
                    rec = {**rec, **found[0]}
            except Exception as exc:
                import os
                logger.exception("Support ticket insert failed (ticket_id=%s): %s", rec["id"], exc)
                if os.environ.get("ENVIRONMENT", "").strip().lower() in {"prod", "production"}:
                    raise RuntimeError("Support ticket could not be saved right now. Please try again in a moment.") from exc
        with self._lock:
            self._tickets[rec["id"]] = rec
        return dict(rec)

    def list_org_tickets(self, org_id: str) -> list[dict[str, Any]]:
        sb = get_saas_supabase()
        if sb:
            try:
                res = (
                    sb.table("support_tickets")
                    .select("*")
                    .eq("org_id", org_id)
                    .order("created_at", desc=True)
                    .execute()
                )
                return rows(res)
            except Exception:
                pass
        with self._lock:
            items = [dict(t) for t in self._tickets.values() if t.get("org_id") == org_id]
        items.sort(key=lambda x: x.get("created_at", ""), reverse=True)
        return items

    def get_org_ticket(self, org_id: str, ticket_id: str) -> dict[str, Any] | None:
        for t in self.list_org_tickets(org_id):
            if str(t.get("id")) == ticket_id:
                return t
        return None

    def list_all_tickets(self, status: str | None = None) -> list[dict[str, Any]]:
        sb = get_saas_supabase()
        if sb:
            try:
                q = sb.table("support_tickets").select("*")
                if status:
                    q = q.eq("status", status)
                return rows(q.order("created_at", desc=True).execute())
            except Exception:
                pass
        with self._lock:
            items = [dict(t) for t in self._tickets.values() if not status or t.get("status") == status]
        items.sort(key=lambda x: x.get("created_at", ""), reverse=True)
        return items

    def update_ticket(
        self,
        ticket_id: str,
        *,
        status: TicketStatus | None = None,
        priority: TicketPriority | None = None,
    ) -> dict[str, Any] | None:
        updates: dict[str, Any] = {"updated_at": datetime.now(timezone.utc).isoformat()}
        if status is not None:
            updates["status"] = status
        if priority is not None:
            updates["priority"] = priority

        sb = get_saas_supabase()
        if sb:
            try:
                res = sb.table("support_tickets").update(updates).eq("id", ticket_id).execute()
                found = rows(res)
                if found:
                    return found[0]
            except Exception:
                pass
        with self._lock:
            rec = self._tickets.get(ticket_id)
            if not rec:
                return None
            rec.update(updates)
            return dict(rec)


support_store = SupportStore()


class CreateSupportTicketBody(BaseModel):
    subject: str = Field(min_length=3, max_length=160)
    description: str = Field(min_length=10, max_length=4000)
    category: TicketCategory = "general"
    priority: TicketPriority = "normal"


class PublicSupportTicketBody(CreateSupportTicketBody):
    email: str = Field(min_length=5, max_length=180)

    @field_validator("email")
    @classmethod
    def _validate_email(cls, v: str) -> str:
        val = v.strip().lower()
        if "@" not in val or "." not in val.split("@")[-1]:
            raise ValueError("Valid email address required")
        return val


class AdminUpdateSupportTicketBody(BaseModel):
    status: TicketStatus | None = None
    priority: TicketPriority | None = None


router = APIRouter(prefix="/api/v2/support", tags=["support"])
admin_router = APIRouter(prefix="/api/admin/support", tags=["admin-support"])


@router.get("/tickets")
async def list_support_tickets(ctx: AuthContext = Depends(require_org_context)):
    return {"tickets": support_store.list_org_tickets(str(ctx.org_id or ""))}


def _notify_support_email(ticket: dict[str, Any]) -> None:
    import os
    if os.environ.get("PYTEST_CURRENT_TEST"):
        return

    def _send() -> None:
        try:
            import email_service

            notify_to = (
                os.environ.get("SUPPORT_NOTIFY_EMAIL")
                or os.environ.get("CONTACT_NOTIFY_EMAIL")
                or os.environ.get("ADMIN_EMAIL")
                or "sales@voicelyai.in"
            ).strip()
            subj = f"[Voicely Support Ticket] {ticket.get('subject', 'New Ticket')} ({ticket.get('priority', 'normal')})"
            body_txt = (
                f"New Voicely Support Ticket\n"
                f"Ticket ID: {ticket.get('id', '-')}\n"
                f"From: {ticket.get('email', '-')}\n"
                f"Category: {ticket.get('category', 'general')}\n"
                f"Priority: {ticket.get('priority', 'normal')}\n"
                f"Subject: {ticket.get('subject', '-')}\n\n"
                f"{ticket.get('description', '')}\n"
            )
            email_service.send_email(notify_to, subj, body_txt)
        except Exception as exc:
            logger.warning("Support notification email failed (ticket_id=%s): %s", ticket.get("id"), exc)

    threading.Thread(target=_send, name="voicely-support-email", daemon=True).start()


@router.post("/tickets", status_code=201)
async def create_support_ticket(
    body: CreateSupportTicketBody,
    ctx: AuthContext = Depends(require_org_context),
):
    try:
        ticket = support_store.create_ticket(
            org_id=str(ctx.org_id or ""),
            user_id=ctx.user_id,
            email=ctx.email or "unknown@voicelyai.in",
            subject=body.subject,
            description=body.description,
            category=body.category,
            priority=body.priority,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    _notify_support_email(ticket)
    return {"ticket": ticket}


@router.get("/tickets/{ticket_id}")
async def get_support_ticket(
    ticket_id: str,
    ctx: AuthContext = Depends(require_org_context),
):
    ticket = support_store.get_org_ticket(str(ctx.org_id or ""), ticket_id)
    if not ticket:
        raise HTTPException(status_code=404, detail="Support ticket not found")
    return {"ticket": ticket}


@router.post("/public", status_code=201)
async def submit_public_support_ticket(body: PublicSupportTicketBody, request: Request):
    from backend.security import auth_rate_limiter

    client_ip = (request.headers.get("X-Real-IP") or (request.client.host if request.client else "unknown")).strip()
    auth_rate_limiter.check_or_raise(f"support_public:{client_ip}", limit=10, window_seconds=300)
    try:
        ticket = support_store.create_ticket(
            org_id=None,
            user_id=None,
            email=body.email,
            subject=body.subject,
            description=body.description,
            category=body.category,
            priority=body.priority,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    _notify_support_email(ticket)
    return {
        "ok": True,
        "ticket_id": ticket["id"],
        "status": ticket["status"],
        "created_at": ticket["created_at"],
    }


@admin_router.get("/tickets")
async def admin_list_support_tickets(
    status: str | None = None,
    _ctx: AuthContext = Depends(require_superadmin),
):
    return {"tickets": support_store.list_all_tickets(status=status)}


@admin_router.patch("/tickets/{ticket_id}")
async def admin_update_support_ticket(
    ticket_id: str,
    body: AdminUpdateSupportTicketBody,
    _ctx: AuthContext = Depends(require_superadmin),
):
    updated = support_store.update_ticket(ticket_id, status=body.status, priority=body.priority)
    if not updated:
        raise HTTPException(status_code=404, detail="Support ticket not found")
    return {"ticket": updated}
