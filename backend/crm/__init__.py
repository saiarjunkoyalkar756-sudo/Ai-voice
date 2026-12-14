"""Tenant-scoped CRM pipelines and lead activity timeline."""
from __future__ import annotations

from datetime import datetime, timezone
import threading
import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from backend.leads import lead_store
from backend.tenancy import require_org_context, require_org_roles
from backend.supabase_store import get_saas_supabase, rows
from tenancy import AuthContext

DEFAULT_STAGES = ["new", "contacted", "qualified", "booked", "won", "lost"]


class CRMStore:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._pipelines: dict[str, list[dict[str, Any]]] = {}
        self._activities: dict[str, list[dict[str, Any]]] = {}

    def get_pipelines(self, org_id: str) -> list[dict[str, Any]]:
        supabase = get_saas_supabase()
        if supabase:
            result = supabase.table("crm_pipelines").select("id,org_id,name,stages,is_default,created_at").eq("org_id", org_id).order("created_at").execute()
            found = rows(result)
            if found:
                return found
            created = supabase.table("crm_pipelines").insert({"org_id": org_id, "name": "Default Sales Pipeline", "stages": DEFAULT_STAGES, "is_default": True}).execute()
            return rows(created)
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
            found = rows(result)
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
            return rows(query.order("created_at", desc=True).execute())
        with self._lock:
            rows = [dict(a) for a in self._activities.get(org_id, [])]
        if lead_id:
            rows = [a for a in rows if a["lead_id"] == lead_id]
        rows.sort(key=lambda a: a["created_at"], reverse=True)
        return rows


crm_store = CRMStore()
router = APIRouter(prefix="/api/v2/crm", tags=["crm-v2"])


class ActivityBody(BaseModel):
    lead_id: str
    activity_type: str = "note"
    summary: str
    metadata: dict[str, Any] | None = None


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
