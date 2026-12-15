"""Platform-admin organization & user governance API (superadmin only)."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from backend.governance import governance_store
from backend.tenancy import require_superadmin
from org_store import (
    add_org_member,
    create_organization,
    get_organization,
    list_org_members,
    list_organizations,
    update_organization,
)
from tenancy import AuthContext
from backend.integrations import SUPPORTED_PROVIDERS, integration_store

router = APIRouter(prefix="/api/admin", tags=["platform-admin"])


class AdminCreateOrgBody(BaseModel):
    name: str
    slug: str | None = None
    owner_email: str | None = None
    owner_password: str | None = None
    owner_name: str = ""


class AdminOrgStatusBody(BaseModel):
    status: str


class KillSwitchBody(BaseModel):
    scope: str = "global:outbound"
    outbound_disabled: bool
    reason: str = ""


class ImpersonateBody(BaseModel):
    reason: str
    ttl_minutes: int = 15


class FeatureFlagBody(BaseModel):
    key: str
    enabled: bool
    description: str = ""


@router.get("/organizations")
async def admin_list_organizations(_ctx: AuthContext = Depends(require_superadmin)):
    orgs = list_organizations(include_all=True)
    return {"organizations": orgs, "count": len(orgs)}


@router.post("/organizations", status_code=201)
async def admin_create_organization(body: AdminCreateOrgBody, ctx: AuthContext = Depends(require_superadmin)):
    org = create_organization(name=body.name, slug=body.slug, created_by_user_id=ctx.user_id)
    owner = None
    if body.owner_email and body.owner_password:
        owner = add_org_member(
            org_id=org["id"],
            email=body.owner_email,
            password=body.owner_password,
            role="owner",
            display_name=body.owner_name,
        )
    governance_store.record_audit(
        action="organization.created",
        actor_email=ctx.email,
        actor_user_id=ctx.user_id,
        org_id=org["id"],
        target_type="organization",
        target_id=org["id"],
        details={"name": body.name},
    )
    return {"organization": org, "owner": owner}


@router.patch("/organizations/{org_id}/status")
async def admin_set_org_status(
    org_id: str,
    body: AdminOrgStatusBody,
    ctx: AuthContext = Depends(require_superadmin),
):
    if body.status not in {"active", "suspended", "trial"}:
        raise HTTPException(status_code=400, detail="Invalid status")
    org = get_organization(org_id)
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    updated = update_organization(org_id, status=body.status)
    governance_store.record_audit(
        action="organization.status_updated",
        actor_email=ctx.email,
        actor_user_id=ctx.user_id,
        org_id=org_id,
        target_type="organization",
        target_id=org_id,
        details={"status": body.status},
    )
    return {"organization": updated}


@router.post("/organizations/{org_id}/impersonate")
async def admin_impersonate_org(
    org_id: str,
    body: ImpersonateBody,
    ctx: AuthContext = Depends(require_superadmin),
):
    try:
        session = governance_store.create_impersonation_session(
            org_id=org_id,
            admin_user_id=ctx.user_id,
            admin_email=ctx.email,
            reason=body.reason,
            ttl_minutes=body.ttl_minutes,
        )
        return {"impersonation": session}
    except ValueError as exc:
        status_code = 404 if "not found" in str(exc).lower() else 400
        raise HTTPException(status_code=status_code, detail=str(exc)) from exc


@router.get("/impersonations")
async def admin_list_impersonations(org_id: str | None = None, _ctx: AuthContext = Depends(require_superadmin)):
    return {"impersonations": governance_store.list_impersonations(org_id=org_id)}


@router.get("/kill-switch")
async def admin_list_kill_switches(_ctx: AuthContext = Depends(require_superadmin)):
    return {"kill_switches": governance_store.list_kill_switches()}


@router.post("/kill-switch")
async def admin_set_kill_switch(body: KillSwitchBody, ctx: AuthContext = Depends(require_superadmin)):
    rec = governance_store.set_kill_switch(
        scope=body.scope,
        outbound_disabled=body.outbound_disabled,
        reason=body.reason,
        updated_by=ctx.email,
    )
    return {"kill_switch": rec}


@router.get("/feature-flags")
async def admin_list_feature_flags(_ctx: AuthContext = Depends(require_superadmin)):
    return {"feature_flags": governance_store.list_feature_flags()}


@router.post("/feature-flags")
async def admin_set_feature_flag(body: FeatureFlagBody, ctx: AuthContext = Depends(require_superadmin)):
    try:
        flag = governance_store.set_feature_flag(
            body.key,
            enabled=body.enabled,
            updated_by=ctx.email,
            description=body.description,
        )
        return {"feature_flag": flag}
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@router.get("/audit-logs")
async def admin_governance_audit_logs(
    org_id: str | None = None,
    limit: int = 100,
    _ctx: AuthContext = Depends(require_superadmin),
):
    return {"audit_logs": governance_store.list_audit_logs(org_id=org_id, limit=min(limit, 500))}


@router.get("/organizations/{org_id}/members")
async def admin_org_members(org_id: str, _ctx: AuthContext = Depends(require_superadmin)):
    org = get_organization(org_id)
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")
    return {"members": list_org_members(org_id)}


@router.get("/users")
def admin_list_users(_ctx: AuthContext = Depends(require_superadmin)):
    from backend.supabase_store import get_saas_supabase, rows as sb_rows

    sb = get_saas_supabase()
    if sb:
        try:
            res = sb.table("org_members").select("user_id,org_id,role,is_active,users(email,display_name)").limit(1000).execute()
            raw = sb_rows(res)
            if raw:
                seen: dict[str, dict] = {}
                for r in raw:
                    uid = str(r.get("user_id") or "")
                    u = r.get("users") or {}
                    if isinstance(u, list):
                        u = u[0] if u else {}
                    key = uid or str(u.get("email") or "")
                    if key and key not in seen:
                        seen[key] = {
                            "user_id": uid,
                            "org_id": str(r.get("org_id") or ""),
                            "role": r.get("role") or "member",
                            "email": u.get("email") or "",
                            "display_name": u.get("display_name") or "",
                        }
                users = list(seen.values())
                return {"users": users, "count": len(users)}
        except Exception:
            pass
    seen_local: dict[str, dict] = {}
    for org in list_organizations(include_all=True):
        for m in list_org_members(org["id"]):
            seen_local.setdefault(m.get("user_id") or m.get("email"), m)
    users = list(seen_local.values())
    return {"users": users, "count": len(users)}


@router.get("/integrations")
def admin_list_integrations(_ctx: AuthContext = Depends(require_superadmin)):
    """Return provider status summaries without exposing credentials (single batch query)."""
    connected_map = integration_store.list_connected_map()
    rows = []
    for org in list_organizations(include_all=True):
        provs = connected_map.get(str(org["id"]), [])
        rows.append(
            {
                "org_id": org["id"],
                "organization": org["name"],
                "slug": org["slug"],
                "connected": len(provs),
                "providers": provs,
            }
        )
    return {"supported_providers": SUPPORTED_PROVIDERS, "organizations": rows}
