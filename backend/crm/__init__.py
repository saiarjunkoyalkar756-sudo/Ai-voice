"""Tenant-scoped CRM pipelines and lead activity timeline."""
from __future__ import annotations

from datetime import datetime, timezone
import threading
import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from backend.leads import lead_store
from backend.tenancy import require_org_context, require_org_roles
from backend.supabase_store import get_saas_supabase, rows as sb_rows
from tenancy import AuthContext

DEFAULT_STAGES = ["new", "contacted", "qualified", "booked", "won", "lost"]


class CRMStore:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._pipelines: dict[str, list[dict[str, Any]]] = {}
        self._activities: dict[str, list[dict[str, Any]]] = {}
        self._contacts: dict[str, dict[str, dict[str, Any]]] = {}
        self._companies: dict[str, dict[str, dict[str, Any]]] = {}
        self._tasks: dict[str, dict[str, dict[str, Any]]] = {}
        self._notes: dict[str, list[dict[str, Any]]] = {}

    def get_pipelines(self, org_id: str) -> list[dict[str, Any]]:
        supabase = get_saas_supabase()
        if supabase:
            result = supabase.table("crm_pipelines").select("id,org_id,name,stages,is_default,created_at").eq("org_id", org_id).order("created_at").execute()
            found = sb_rows(result)
            if found:
                return found
            created = supabase.table("crm_pipelines").insert({"org_id": org_id, "name": "Default Sales Pipeline", "stages": DEFAULT_STAGES, "is_default": True}).execute()
            return sb_rows(created)
        with self._lock:
            items = self._pipelines.get(org_id)
            if not items:
                default = {
                    "id": str(uuid.uuid4()),
                    "org_id": org_id,
                    "name": "Default Sales Pipeline",
                    "stages": list(DEFAULT_STAGES),
                    "is_default": True,
                }
                self._pipelines[org_id] = [default]
                return [dict(default)]
            return [dict(p) for p in items]

    def add_activity(
        self,
        org_id: str,
        lead_id: str,
        activity_type: str,
        summary: str,
        created_by: str,
        metadata: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        act = {
            "id": str(uuid.uuid4()),
            "org_id": org_id,
            "lead_id": lead_id,
            "activity_type": activity_type,
            "summary": summary,
            "metadata": metadata or {},
            "created_by": created_by,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        supabase = get_saas_supabase()
        if supabase:
            result = supabase.table("crm_activities").insert(act).execute()
            found = sb_rows(result)
            return {**act, **found[0]} if found else act
        with self._lock:
            self._activities.setdefault(org_id, []).append(act)
        return dict(act)

    def list_activities(self, org_id: str, lead_id: str | None = None) -> list[dict[str, Any]]:
        supabase = get_saas_supabase()
        if supabase:
            query = supabase.table("crm_activities").select("id,org_id,lead_id,activity_type,summary,metadata,created_by,created_at").eq("org_id", org_id)
            if lead_id:
                query = query.eq("lead_id", lead_id)
            return sb_rows(query.order("created_at", desc=True).execute())
        with self._lock:
            items = [dict(a) for a in self._activities.get(org_id, [])]
        if lead_id:
            items = [a for a in items if a["lead_id"] == lead_id]
        items.sort(key=lambda a: a["created_at"], reverse=True)
        return items

    # ── Contacts ───────────────────────────────────────────────────────────────
    def list_contacts(self, org_id: str, q: str = "") -> list[dict[str, Any]]:
        supabase = get_saas_supabase()
        items: list[dict[str, Any]] = []
        if supabase:
            try:
                items = sb_rows(supabase.table("crm_contacts").select("*").eq("org_id", org_id).order("created_at", desc=True).execute())
            except Exception:
                items = []
        if not items:
            with self._lock:
                items = [dict(c) for c in self._contacts.get(org_id, {}).values()]
            items.sort(key=lambda x: x.get("created_at", ""), reverse=True)
        if q:
            ql = q.strip().lower()
            items = [c for c in items if ql in (c.get("name", "") + " " + c.get("email", "") + " " + c.get("phone", "") + " " + c.get("company_name", "")).lower()]
        return items

    def create_contact(self, org_id: str, data: dict[str, Any]) -> dict[str, Any]:
        now = datetime.now(timezone.utc).isoformat()
        rec = {
            "id": str(uuid.uuid4()),
            "org_id": org_id,
            "name": str(data.get("name") or "").strip(),
            "email": str(data.get("email") or "").strip().lower(),
            "phone": str(data.get("phone") or "").strip(),
            "company_id": data.get("company_id") or None,
            "company_name": str(data.get("company_name") or "").strip(),
            "title": str(data.get("title") or "").strip(),
            "tags": list(data.get("tags") or []),
            "created_at": now,
            "updated_at": now,
        }
        supabase = get_saas_supabase()
        if supabase:
            try:
                res = supabase.table("crm_contacts").insert(rec).execute()
                found = sb_rows(res)
                if found:
                    rec = {**rec, **found[0]}
            except Exception:
                pass
        with self._lock:
            self._contacts.setdefault(org_id, {})[rec["id"]] = rec
        return dict(rec)

    def update_contact(self, org_id: str, contact_id: str, updates: dict[str, Any]) -> dict[str, Any] | None:
        clean = {k: v for k, v in updates.items() if v is not None}
        clean["updated_at"] = datetime.now(timezone.utc).isoformat()
        supabase = get_saas_supabase()
        if supabase:
            try:
                res = supabase.table("crm_contacts").update(clean).eq("org_id", org_id).eq("id", contact_id).execute()
                found = sb_rows(res)
                if found:
                    return found[0]
            except Exception:
                pass
        with self._lock:
            rec = self._contacts.get(org_id, {}).get(contact_id)
            if not rec:
                return None
            rec.update(clean)
            return dict(rec)

    def delete_contact(self, org_id: str, contact_id: str) -> bool:
        deleted = False
        supabase = get_saas_supabase()
        if supabase:
            try:
                res = supabase.table("crm_contacts").delete().eq("org_id", org_id).eq("id", contact_id).execute()
                if sb_rows(res):
                    deleted = True
            except Exception:
                pass
        with self._lock:
            if contact_id in self._contacts.get(org_id, {}):
                del self._contacts[org_id][contact_id]
                deleted = True
        return deleted

    # ── Companies ──────────────────────────────────────────────────────────────
    def list_companies(self, org_id: str) -> list[dict[str, Any]]:
        supabase = get_saas_supabase()
        if supabase:
            try:
                found = sb_rows(supabase.table("crm_companies").select("*").eq("org_id", org_id).order("created_at", desc=True).execute())
                if found:
                    return found
            except Exception:
                pass
        with self._lock:
            items = [dict(c) for c in self._companies.get(org_id, {}).values()]
        items.sort(key=lambda x: x.get("created_at", ""), reverse=True)
        return items

    def create_company(self, org_id: str, data: dict[str, Any]) -> dict[str, Any]:
        now = datetime.now(timezone.utc).isoformat()
        rec = {
            "id": str(uuid.uuid4()),
            "org_id": org_id,
            "name": str(data.get("name") or "").strip(),
            "industry": str(data.get("industry") or "").strip(),
            "website": str(data.get("website") or "").strip(),
            "phone": str(data.get("phone") or "").strip(),
            "created_at": now,
            "updated_at": now,
        }
        supabase = get_saas_supabase()
        if supabase:
            try:
                res = supabase.table("crm_companies").insert(rec).execute()
                found = sb_rows(res)
                if found:
                    rec = {**rec, **found[0]}
            except Exception:
                pass
        with self._lock:
            self._companies.setdefault(org_id, {})[rec["id"]] = rec
        return dict(rec)

    def delete_company(self, org_id: str, company_id: str) -> bool:
        deleted = False
        supabase = get_saas_supabase()
        if supabase:
            try:
                res = supabase.table("crm_companies").delete().eq("org_id", org_id).eq("id", company_id).execute()
                if sb_rows(res):
                    deleted = True
            except Exception:
                pass
        with self._lock:
            if company_id in self._companies.get(org_id, {}):
                del self._companies[org_id][company_id]
                deleted = True
        return deleted

    # ── Tasks & Follow-ups ─────────────────────────────────────────────────────
    def list_tasks(self, org_id: str, status: str | None = None) -> list[dict[str, Any]]:
        supabase = get_saas_supabase()
        items: list[dict[str, Any]] = []
        if supabase:
            try:
                q = supabase.table("crm_tasks").select("*").eq("org_id", org_id)
                if status:
                    q = q.eq("status", status)
                items = sb_rows(q.order("created_at", desc=True).execute())
            except Exception:
                items = []
        if not items:
            with self._lock:
                items = [dict(t) for t in self._tasks.get(org_id, {}).values() if not status or t.get("status") == status]
            items.sort(key=lambda x: x.get("created_at", ""), reverse=True)
        return items

    def create_task(self, org_id: str, created_by: str, data: dict[str, Any]) -> dict[str, Any]:
        now = datetime.now(timezone.utc).isoformat()
        rec = {
            "id": str(uuid.uuid4()),
            "org_id": org_id,
            "title": str(data.get("title") or "").strip(),
            "task_type": str(data.get("task_type") or "follow_up"),
            "due_at": data.get("due_at") or None,
            "priority": str(data.get("priority") or "normal"),
            "status": str(data.get("status") or "open"),
            "lead_id": data.get("lead_id") or None,
            "contact_id": data.get("contact_id") or None,
            "assigned_to": data.get("assigned_to") or created_by,
            "notes": str(data.get("notes") or "").strip(),
            "created_at": now,
            "updated_at": now,
        }
        supabase = get_saas_supabase()
        if supabase:
            try:
                res = supabase.table("crm_tasks").insert(rec).execute()
                found = sb_rows(res)
                if found:
                    rec = {**rec, **found[0]}
            except Exception:
                pass
        with self._lock:
            self._tasks.setdefault(org_id, {})[rec["id"]] = rec
        return dict(rec)

    def update_task(self, org_id: str, task_id: str, updates: dict[str, Any]) -> dict[str, Any] | None:
        clean = {k: v for k, v in updates.items() if v is not None}
        clean["updated_at"] = datetime.now(timezone.utc).isoformat()
        supabase = get_saas_supabase()
        if supabase:
            try:
                res = supabase.table("crm_tasks").update(clean).eq("org_id", org_id).eq("id", task_id).execute()
                found = sb_rows(res)
                if found:
                    return found[0]
            except Exception:
                pass
        with self._lock:
            rec = self._tasks.get(org_id, {}).get(task_id)
            if not rec:
                return None
            rec.update(clean)
            return dict(rec)

    def delete_task(self, org_id: str, task_id: str) -> bool:
        deleted = False
        supabase = get_saas_supabase()
        if supabase:
            try:
                res = supabase.table("crm_tasks").delete().eq("org_id", org_id).eq("id", task_id).execute()
                if sb_rows(res):
                    deleted = True
            except Exception:
                pass
        with self._lock:
            if task_id in self._tasks.get(org_id, {}):
                del self._tasks[org_id][task_id]
                deleted = True
        return deleted

    # ── Standalone Notes ───────────────────────────────────────────────────────
    def list_notes(self, org_id: str) -> list[dict[str, Any]]:
        supabase = get_saas_supabase()
        if supabase:
            try:
                found = sb_rows(supabase.table("crm_notes").select("*").eq("org_id", org_id).order("created_at", desc=True).execute())
                if found:
                    return found
            except Exception:
                pass
        with self._lock:
            items = [dict(n) for n in self._notes.get(org_id, [])]
        items.sort(key=lambda x: x.get("created_at", ""), reverse=True)
        return items

    def add_note(self, org_id: str, created_by: str, body: str, lead_id: str | None = None, contact_id: str | None = None) -> dict[str, Any]:
        rec = {
            "id": str(uuid.uuid4()),
            "org_id": org_id,
            "body": body.strip(),
            "lead_id": lead_id,
            "contact_id": contact_id,
            "created_by": created_by,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        supabase = get_saas_supabase()
        if supabase:
            try:
                res = supabase.table("crm_notes").insert(rec).execute()
                found = sb_rows(res)
                if found:
                    rec = {**rec, **found[0]}
            except Exception:
                pass
        with self._lock:
            self._notes.setdefault(org_id, []).append(rec)
        return dict(rec)


crm_store = CRMStore()
router = APIRouter(prefix="/api/v2/crm", tags=["crm-v2"])


class ActivityBody(BaseModel):
    lead_id: str
    activity_type: str = "note"
    summary: str
    metadata: dict[str, Any] | None = None


class ContactBody(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: str = ""
    phone: str = ""
    company_id: str | None = None
    company_name: str = ""
    title: str = ""
    tags: list[str] = Field(default_factory=list)


class ContactUpdateBody(BaseModel):
    name: str | None = None
    email: str | None = None
    phone: str | None = None
    company_name: str | None = None
    title: str | None = None


class CompanyBody(BaseModel):
    name: str = Field(min_length=1, max_length=140)
    industry: str = ""
    website: str = ""
    phone: str = ""


class TaskBody(BaseModel):
    title: str = Field(min_length=2, max_length=160)
    task_type: str = "follow_up"
    due_at: str | None = None
    priority: str = "normal"
    lead_id: str | None = None
    contact_id: str | None = None
    notes: str = ""


class TaskUpdateBody(BaseModel):
    status: str | None = None
    priority: str | None = None
    due_at: str | None = None
    title: str | None = None


class NoteBody(BaseModel):
    body: str = Field(min_length=1, max_length=4000)
    lead_id: str | None = None
    contact_id: str | None = None


@router.get("/pipelines")
async def list_pipelines(ctx: AuthContext = Depends(require_org_context)):
    return {"pipelines": crm_store.get_pipelines(str(ctx.org_id or ""))}


@router.get("/activities")
async def list_activities(lead_id: str | None = None, ctx: AuthContext = Depends(require_org_context)):
    return {"activities": crm_store.list_activities(str(ctx.org_id or ""), lead_id=lead_id)}


@router.post("/activities", status_code=201)
async def create_activity(
    body: ActivityBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    org_id = str(ctx.org_id or "")
    if not lead_store.get_lead(org_id, body.lead_id):
        raise HTTPException(status_code=404, detail="Lead not found in organization")
    act = crm_store.add_activity(
        org_id=org_id,
        lead_id=body.lead_id,
        activity_type=body.activity_type,
        summary=body.summary,
        created_by=ctx.user_id,
        metadata=body.metadata,
    )
    return {"activity": act}


@router.get("/summary")
async def crm_summary(ctx: AuthContext = Depends(require_org_context)):
    org_id = str(ctx.org_id or "")
    leads = lead_store.list_leads(org_id)
    contacts = crm_store.list_contacts(org_id)
    companies = crm_store.list_companies(org_id)
    tasks = crm_store.list_tasks(org_id)
    activities = crm_store.list_activities(org_id)
    from backend.calls import _merged_calls
    from backend.campaigns import campaign_engine_store

    calls = await _merged_calls(ctx, limit=500)
    campaigns = campaign_engine_store.list_campaigns(org_id)
    return {
        "total_contacts": len(contacts),
        "total_companies": len(companies),
        "total_leads": len(leads),
        "new_leads": sum(1 for l in leads if (l.get("stage") or "new") == "new"),
        "active_campaigns": sum(1 for c in campaigns if c.get("status") in {"running", "active", "scheduled"}),
        "calls_made": len(calls),
        "successful_calls": sum(1 for c in calls if (c.get("status") or "").lower() in {"completed", "connected", "ended"}),
        "failed_calls": sum(1 for c in calls if (c.get("status") or "").lower() in {"failed", "no_answer", "busy"}),
        "open_follow_ups": sum(1 for t in tasks if t.get("status") in {"open", "in_progress"}),
        "recent_activities": activities[:10],
    }


@router.get("/contacts")
async def list_contacts(q: str = "", ctx: AuthContext = Depends(require_org_context)):
    return {"contacts": crm_store.list_contacts(str(ctx.org_id or ""), q=q)}


@router.post("/contacts", status_code=201)
async def create_contact(body: ContactBody, ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"}))):
    return {"contact": crm_store.create_contact(str(ctx.org_id or ""), body.model_dump())}


@router.patch("/contacts/{contact_id}")
async def update_contact(contact_id: str, body: ContactUpdateBody, ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"}))):
    updated = crm_store.update_contact(str(ctx.org_id or ""), contact_id, body.model_dump())
    if not updated:
        raise HTTPException(status_code=404, detail="Contact not found")
    return {"contact": updated}


@router.delete("/contacts/{contact_id}")
async def delete_contact(contact_id: str, ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"}))):
    if not crm_store.delete_contact(str(ctx.org_id or ""), contact_id):
        raise HTTPException(status_code=404, detail="Contact not found")
    return {"deleted": True}


@router.get("/companies")
async def list_companies(ctx: AuthContext = Depends(require_org_context)):
    return {"companies": crm_store.list_companies(str(ctx.org_id or ""))}


@router.post("/companies", status_code=201)
async def create_company(body: CompanyBody, ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"}))):
    return {"company": crm_store.create_company(str(ctx.org_id or ""), body.model_dump())}


@router.delete("/companies/{company_id}")
async def delete_company(company_id: str, ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"}))):
    if not crm_store.delete_company(str(ctx.org_id or ""), company_id):
        raise HTTPException(status_code=404, detail="Company not found")
    return {"deleted": True}


@router.get("/tasks")
async def list_tasks(status: str | None = None, ctx: AuthContext = Depends(require_org_context)):
    return {"tasks": crm_store.list_tasks(str(ctx.org_id or ""), status=status)}


@router.post("/tasks", status_code=201)
async def create_task(body: TaskBody, ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"}))):
    return {"task": crm_store.create_task(str(ctx.org_id or ""), ctx.user_id, body.model_dump())}


@router.patch("/tasks/{task_id}")
async def update_task(task_id: str, body: TaskUpdateBody, ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"}))):
    updated = crm_store.update_task(str(ctx.org_id or ""), task_id, body.model_dump())
    if not updated:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"task": updated}


@router.delete("/tasks/{task_id}")
async def delete_task(task_id: str, ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"}))):
    if not crm_store.delete_task(str(ctx.org_id or ""), task_id):
        raise HTTPException(status_code=404, detail="Task not found")
    return {"deleted": True}


@router.get("/notes")
async def list_notes(ctx: AuthContext = Depends(require_org_context)):
    return {"notes": crm_store.list_notes(str(ctx.org_id or ""))}


@router.post("/notes", status_code=201)
async def create_note(body: NoteBody, ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"}))):
    return {"note": crm_store.add_note(str(ctx.org_id or ""), ctx.user_id, body.body, lead_id=body.lead_id, contact_id=body.contact_id)}
