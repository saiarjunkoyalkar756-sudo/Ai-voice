"""Tenant-scoped Leads service and FastAPI router."""
from __future__ import annotations

from datetime import datetime, timezone
import csv
import io
import threading
import uuid
from typing import Any

from fastapi import APIRouter, Depends, Header, HTTPException, Query, Request
from fastapi.responses import Response
from pydantic import BaseModel

from backend.auth import api_key_store
from backend.tenancy import require_org_context, require_org_roles
from backend.supabase_store import get_saas_supabase, rows as response_rows
from tenancy import AuthContext

VALID_STAGES = {
    "new",
    "contacted",
    "interested",
    "qualified",
    "booked",
    "not_interested",
    "callback_requested",
    "wrong_number",
    "do_not_call",
    "converted",
    "failed",
    "won",
    "lost",
}


class LeadStore:
    """Tenant-scoped lead repository (in-memory/SQLite-compatible with Supabase parity)."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._leads: dict[str, dict[str, Any]] = {}

    def list_leads(self, org_id: str, stage: str | None = None, q: str | None = None) -> list[dict[str, Any]]:
        supabase = get_saas_supabase()
        if supabase:
            query = supabase.table("leads").select("id,org_id,name,phone,email,stage,source,notes,metadata,created_at,updated_at").eq("org_id", org_id)
            if stage:
                query = query.eq("stage", stage)
            if q:
                from backend.security import sanitize_postgrest_query

                safe_q = sanitize_postgrest_query(q)
                if safe_q:
                    query = query.or_(f"name.ilike.%{safe_q}%,phone.ilike.%{safe_q}%,email.ilike.%{safe_q}%")
            return response_rows(query.order("updated_at", desc=True).execute())
        with self._lock:
            rows = [dict(r) for r in self._leads.values() if r["org_id"] == org_id]
        if stage:
            rows = [r for r in rows if r.get("stage") == stage]
        if q:
            ql = q.lower()
            rows = [
                r
                for r in rows
                if ql in (r.get("name") or "").lower()
                or ql in (r.get("phone") or "").lower()
                or ql in (r.get("email") or "").lower()
            ]
        rows.sort(key=lambda r: r.get("updated_at", ""), reverse=True)
        return rows

    def create_lead(
        self,
        org_id: str,
        name: str,
        phone: str,
        email: str = "",
        stage: str = "new",
        source: str = "manual",
        notes: str = "",
        metadata: dict[str, Any] | None = None,
        consent_status: str = "granted",
        dnc: bool = False,
        tags: list[str] | None = None,
        owner_user_id: str = "",
        assigned_agent_id: str = "",
        next_followup: str = "",
    ) -> dict[str, Any]:
        if stage not in VALID_STAGES:
            raise ValueError(f"Invalid stage '{stage}'")
        from phone_utils import normalize_phone_number

        norm_phone = normalize_phone_number(phone) or phone.strip()
        is_dnc = bool(dnc or stage == "do_not_call" or consent_status == "revoked")
        if is_dnc:
            from backend.campaigns import campaign_engine_store

            campaign_engine_store.add_dnc(org_id, [norm_phone])
        now = datetime.now(timezone.utc).isoformat()
        meta = dict(metadata or {})
        meta.setdefault("consent_status", consent_status)
        meta["dnc"] = is_dnc
        if tags:
            meta["tags"] = tags
        if owner_user_id:
            meta["owner_user_id"] = owner_user_id
        if assigned_agent_id:
            meta["assigned_agent_id"] = assigned_agent_id
        if next_followup:
            meta["next_followup"] = next_followup
        lead = {
            "id": str(uuid.uuid4()),
            "org_id": org_id,
            "name": name.strip() or norm_phone,
            "phone": norm_phone,
            "email": email.strip(),
            "stage": "do_not_call" if is_dnc else stage,
            "source": source,
            "notes": notes,
            "consent_status": consent_status,
            "dnc": is_dnc,
            "tags": tags or [],
            "metadata": meta,
            "created_at": now,
            "updated_at": now,
        }
        supabase = get_saas_supabase()
        if supabase:
            payload = {k: lead[k] for k in ("org_id", "name", "phone", "email", "stage", "source", "notes", "metadata")}
            payload["lead_id"] = lead["id"]
            payload["stable_name"] = lead["name"]
            payload["deal_stage"] = {"contacted": "aware", "qualified": "interested", "booked": "viewing", "won": "closed"}.get(stage, stage if stage in {"lost", "cold"} else "cold")
            try:
                result = supabase.table("leads").insert(payload).execute()
            except Exception as exc:
                if "duplicate" in str(exc).lower() or "23505" in str(exc):
                    raise ValueError(f"Lead with phone {lead['phone']} already exists") from exc
                raise
            persisted = response_rows(result)
            if persisted:
                return {**lead, **persisted[0]}
        with self._lock:
            self._leads[lead["id"]] = lead
        return dict(lead)

    def get_lead(self, org_id: str, lead_id: str) -> dict[str, Any] | None:
        supabase = get_saas_supabase()
        if supabase:
            result = supabase.table("leads").select("id,org_id,name,phone,email,stage,source,notes,metadata,created_at,updated_at").eq("org_id", org_id).eq("id", lead_id).limit(1).execute()
            found = response_rows(result)
            return found[0] if found else None
        with self._lock:
            rec = self._leads.get(lead_id)
            if not rec or rec["org_id"] != org_id:
                return None
            return dict(rec)

    def update_stage(self, org_id: str, lead_id: str, stage: str) -> dict[str, Any] | None:
        if stage not in VALID_STAGES:
            raise ValueError(f"Invalid stage '{stage}'")
        supabase = get_saas_supabase()
        if supabase:
            result = supabase.table("leads").update({"stage": stage, "deal_stage": {"contacted": "aware", "qualified": "interested", "booked": "viewing", "won": "closed"}.get(stage, stage if stage in {"lost"} else "cold")}).eq("org_id", org_id).eq("id", lead_id).execute()
            found = response_rows(result)
            return found[0] if found else None
        with self._lock:
            rec = self._leads.get(lead_id)
            if not rec or rec["org_id"] != org_id:
                return None
            rec["stage"] = stage
            rec["updated_at"] = datetime.now(timezone.utc).isoformat()
            return dict(rec)

    def delete_lead(self, org_id: str, lead_id: str) -> bool:
        supabase = get_saas_supabase()
        if supabase:
            result = supabase.table("leads").delete().eq("org_id", org_id).eq("id", lead_id).execute()
            return bool(response_rows(result))
        with self._lock:
            rec = self._leads.get(lead_id)
            if not rec or rec["org_id"] != org_id:
                return False
            del self._leads[lead_id]
            return True


lead_store = LeadStore()
router = APIRouter(prefix="/api/v2/leads", tags=["leads-v2"])


class CreateLeadBody(BaseModel):
    name: str
    phone: str
    email: str = ""
    stage: str = "new"
    source: str = "manual"
    notes: str = ""
    consent_status: str = "granted"
    dnc: bool = False
    tags: list[str] = []
    assigned_agent_id: str = ""
    next_followup: str = ""
    metadata: dict[str, Any] | None = None


class ImportCsvBody(BaseModel):
    csv_text: str
    column_map: dict[str, str] = {}
    default_consent_status: str = "granted"
    assigned_agent_id: str = ""
    tags: list[str] = []


class UpdateStageBody(BaseModel):
    stage: str


class IngestLeadBody(BaseModel):
    name: str = "Inbound Lead"
    phone: str
    email: str = ""
    source: str = "instant_webhook"
    notes: str = ""
    metadata: dict[str, Any] | None = None


@router.get("/export.csv")
async def export_leads_csv(ctx: AuthContext = Depends(require_org_context)):
    items = lead_store.list_leads(str(ctx.org_id or ""))
    buf = io.StringIO()
    writer = csv.DictWriter(buf, fieldnames=["id", "name", "phone", "email", "stage", "source", "created_at"])
    writer.writeheader()
    from backend.security import sanitize_csv_row

    for row in items:
        writer.writerow(sanitize_csv_row({k: row.get(k, "") for k in writer.fieldnames}))
    return Response(
        content=buf.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="voicely-leads.csv"'},
    )


@router.post("/ingest", status_code=201)
async def ingest_instant_lead(
    body: IngestLeadBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    org_id = str(ctx.org_id or "")
    lead = lead_store.create_lead(
        org_id=org_id,
        name=body.name,
        phone=body.phone,
        email=body.email,
        stage="new",
        source=body.source,
        notes=body.notes,
        metadata={**(body.metadata or {}), "instant_trigger": True},
    )
    return {"lead": lead, "queued_for_instant_call": True}


@router.post("/ingest/{org_id}", status_code=201)
async def ingest_instant_lead_webhook(
    org_id: str,
    body: IngestLeadBody,
    request: Request,
    x_voicely_api_key: str | None = Header(default=None, alias="X-Voicely-API-Key"),
):
    client_ip = (request.headers.get("X-Real-IP") or (request.client.host if request.client else "")).strip() or None
    if not x_voicely_api_key or not api_key_store.verify_key(
        org_id,
        x_voicely_api_key,
        required_scope="leads:write",
        client_ip=client_ip,
    ):
        raise HTTPException(status_code=401, detail="Invalid or missing X-Voicely-API-Key")
    lead = lead_store.create_lead(
        org_id=org_id,
        name=body.name,
        phone=body.phone,
        email=body.email,
        stage="new",
        source=body.source,
        notes=body.notes,
        metadata={**(body.metadata or {}), "instant_trigger": True},
    )
    return {"lead": lead, "queued_for_instant_call": True}


@router.get("")
async def list_leads_route(
    stage: str | None = Query(default=None),
    q: str | None = Query(default=None),
    ctx: AuthContext = Depends(require_org_context),
):
    org_id = str(ctx.org_id or "")
    items = lead_store.list_leads(org_id, stage=stage, q=q)
    return {"leads": items, "count": len(items)}


@router.post("", status_code=201)
async def create_lead_route(
    body: CreateLeadBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    try:
        lead = lead_store.create_lead(
            org_id=str(ctx.org_id or ""),
            name=body.name,
            phone=body.phone,
            email=body.email,
            stage=body.stage,
            source=body.source,
            notes=body.notes,
            consent_status=body.consent_status,
            dnc=body.dnc,
            tags=body.tags,
            assigned_agent_id=body.assigned_agent_id,
            next_followup=body.next_followup,
            metadata=body.metadata,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"lead": lead}


@router.post("/import-csv", status_code=201)
async def import_leads_csv_route(
    body: ImportCsvBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    from phone_utils import is_valid_phone_number, normalize_phone_number

    org_id = str(ctx.org_id or "")
    existing_phones = {normalize_phone_number(l.get("phone")) or str(l.get("phone")) for l in lead_store.list_leads(org_id)}
    reader = csv.DictReader(io.StringIO(body.csv_text.strip()))
    if not reader.fieldnames:
        raise HTTPException(status_code=400, detail="CSV must include a header row")

    cmap = {k.lower(): v for k, v in (body.column_map or {}).items()}
    name_col = cmap.get("name", "name")
    phone_col = cmap.get("phone", "phone")
    email_col = cmap.get("email", "email")
    consent_col = cmap.get("consent_status", "consent_status")

    imported: list[dict[str, Any]] = []
    duplicates = 0
    errors: list[dict[str, Any]] = []
    for idx, raw_row in enumerate(reader, start=2):
        row_lc = {str(k or "").strip().lower(): str(v or "").strip() for k, v in raw_row.items()}
        raw_phone = row_lc.get(phone_col.lower()) or row_lc.get("mobile") or row_lc.get("phone_number") or ""
        norm_phone = normalize_phone_number(raw_phone)
        if not is_valid_phone_number(norm_phone):
            errors.append({"row": idx, "phone": raw_phone, "error": "Invalid phone format"})
            continue
        if norm_phone in existing_phones:
            duplicates += 1
            continue
        existing_phones.add(norm_phone)
        name = row_lc.get(name_col.lower()) or row_lc.get("full_name") or row_lc.get("caller_name") or norm_phone
        email = row_lc.get(email_col.lower()) or ""
        consent = (row_lc.get(consent_col.lower()) or body.default_consent_status or "granted").lower()
        if consent not in {"granted", "pending", "revoked"}:
            consent = "granted"
        try:
            lead = lead_store.create_lead(
                org_id=org_id,
                name=name,
                phone=norm_phone,
                email=email,
                source="csv_import",
                consent_status=consent,
                tags=body.tags,
                assigned_agent_id=body.assigned_agent_id,
            )
            imported.append(lead)
        except ValueError as exc:
            errors.append({"row": idx, "phone": norm_phone, "error": str(exc)})
    return {
        "imported_count": len(imported),
        "duplicate_count": duplicates,
        "error_count": len(errors),
        "errors": errors[:50],
        "leads": imported[:50],
    }


@router.get("/{lead_id}")
async def get_lead_route(lead_id: str, ctx: AuthContext = Depends(require_org_context)):
    lead = lead_store.get_lead(str(ctx.org_id or ""), lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    return {"lead": lead}


@router.patch("/{lead_id}/stage")
async def update_lead_stage_route(
    lead_id: str,
    body: UpdateStageBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    try:
        lead = lead_store.update_stage(str(ctx.org_id or ""), lead_id, body.stage)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    return {"lead": lead}


@router.delete("/{lead_id}")
async def delete_lead_route(
    lead_id: str,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    if not lead_store.delete_lead(str(ctx.org_id or ""), lead_id):
        raise HTTPException(status_code=404, detail="Lead not found")
    return {"deleted": True}
