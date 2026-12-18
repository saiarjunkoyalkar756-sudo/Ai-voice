"""Platform-admin organization & user governance API (superadmin only)."""
from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Response
from pydantic import BaseModel, Field

from backend.governance import governance_store
from backend.tenancy import require_superadmin
from org_store import (
    add_org_member,
    create_organization,
    get_organization,
    get_user_by_id,
    list_all_users_admin,
    list_org_members,
    list_organizations,
    set_user_active,
    update_organization,
    update_user_notes,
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
def admin_list_users(
    q: str = "",
    status: str = "",
    _ctx: AuthContext = Depends(require_superadmin),
):
    from backend.supabase_store import get_saas_supabase, rows as sb_rows

    users = list_all_users_admin()
    if not users:
        sb = get_saas_supabase()
        if sb:
            try:
                res = sb.table("org_members").select("user_id,org_id,role,users(email,display_name,created_at)").limit(1000).execute()
                raw = sb_rows(res)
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
                            "is_active": True,
                            "admin_notes": "",
                            "created_at": u.get("created_at") or "",
                        }
                users = list(seen.values())
            except Exception:
                pass
    if q:
        ql = q.strip().lower()
        users = [u for u in users if ql in (u.get("email", "") + " " + u.get("display_name", "") + " " + u.get("org_name", "")).lower()]
    if status == "active":
        users = [u for u in users if u.get("is_active", True)]
    elif status == "suspended":
        users = [u for u in users if not u.get("is_active", True)]
    return {"users": users, "count": len(users)}


class AdminUserStatusBody(BaseModel):
    is_active: bool


class AdminUserNotesBody(BaseModel):
    admin_notes: str = Field(max_length=2000)


class AdminVoiceProviderBody(BaseModel):
    provider: str
    enabled: bool


class AdminMaintenanceBody(BaseModel):
    enabled: bool


@router.get("/users/export")
def admin_export_users(_ctx: AuthContext = Depends(require_superadmin)):
    import csv
    import io
    from backend.security import sanitize_csv_cell

    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(["user_id", "email", "display_name", "org_id", "org_name", "role", "is_active", "created_at", "last_login_at"])
    for u in list_all_users_admin():
        writer.writerow([
            sanitize_csv_cell(u.get("user_id", "")),
            sanitize_csv_cell(u.get("email", "")),
            sanitize_csv_cell(u.get("display_name", "")),
            sanitize_csv_cell(u.get("org_id", "")),
            sanitize_csv_cell(u.get("org_name", "")),
            sanitize_csv_cell(u.get("role", "")),
            "active" if u.get("is_active", True) else "suspended",
            sanitize_csv_cell(u.get("created_at", "")),
            sanitize_csv_cell(u.get("last_login_at", "")),
        ])
    return Response(
        content=buf.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="voicely_users_report.csv"'},
    )


@router.get("/users/{user_id}/profile")
def admin_user_profile(user_id: str, _ctx: AuthContext = Depends(require_superadmin)):
    user = get_user_by_id(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    from org_store import list_user_orgs
    from backend.billing.store import billing_store

    orgs = list_user_orgs(user_id)
    org_id = orgs[0]["id"] if orgs else None
    sub = billing_store.get_subscription(org_id) if org_id else None
    wallet = billing_store.get_wallet(org_id) if org_id else None
    txns = [t for t in billing_store._transactions.values() if t.get("org_id") == org_id] if org_id else []
    return {
        "user": user,
        "organizations": orgs,
        "subscription": sub,
        "wallet": wallet,
        "transactions": txns[:20],
    }


@router.patch("/users/{user_id}/status")
def admin_set_user_status(
    user_id: str,
    body: AdminUserStatusBody,
    ctx: AuthContext = Depends(require_superadmin),
):
    if user_id == ctx.user_id and not body.is_active:
        raise HTTPException(status_code=400, detail="Cannot suspend your own superadmin account")
    updated = set_user_active(user_id, body.is_active)
    if not updated:
        raise HTTPException(status_code=404, detail="User not found")
    governance_store.record_audit(
        action="user.status_updated",
        actor_email=ctx.email,
        actor_user_id=ctx.user_id,
        target_type="user",
        target_id=user_id,
        details={"is_active": body.is_active},
    )
    return {"user": updated}


@router.patch("/users/{user_id}/notes")
def admin_set_user_notes(
    user_id: str,
    body: AdminUserNotesBody,
    ctx: AuthContext = Depends(require_superadmin),
):
    updated = update_user_notes(user_id, body.admin_notes)
    if not updated:
        raise HTTPException(status_code=404, detail="User not found")
    governance_store.record_audit(
        action="user.notes_updated",
        actor_email=ctx.email,
        actor_user_id=ctx.user_id,
        target_type="user",
        target_id=user_id,
    )
    return {"user": updated}


@router.get("/overview")
async def admin_platform_overview(_ctx: AuthContext = Depends(require_superadmin)):
    """Real aggregated SaaS KPIs, charts, and recent activity across all DB stores."""
    import os
    from datetime import datetime, timedelta, timezone
    from backend.auth import api_key_store
    from backend.billing.routes import admin_billing_revenue
    from backend.calls import _merged_calls

    users = list_all_users_admin()
    orgs = list_organizations(include_all=True)
    rev = await admin_billing_revenue(_ctx)
    calls = await _merged_calls(_ctx, limit=500)

    now = datetime.now(timezone.utc)
    cutoff_7d = (now - timedelta(days=7)).isoformat()
    new_regs = sum(1 for u in users if str(u.get("created_at") or "") >= cutoff_7d)
    active_users = sum(1 for u in users if u.get("is_active", True))

    total_calls = len(calls)
    successful_calls = sum(1 for c in calls if str(c.get("status") or "").lower() in {"completed", "connected", "ended"})
    failed_calls = sum(1 for c in calls if str(c.get("status") or "").lower() in {"failed", "error", "no_answer", "busy"})
    total_minutes = round(sum(float(c.get("duration_seconds") or 0) / 60.0 for c in calls), 2)

    day_buckets: dict[str, dict[str, int]] = {}
    for i in range(6, -1, -1):
        d = (now - timedelta(days=i)).strftime("%Y-%m-%d")
        day_buckets[d] = {"date": d, "registrations": 0, "calls": 0}
    for u in users:
        d = str(u.get("created_at") or "")[:10]
        if d in day_buckets:
            day_buckets[d]["registrations"] += 1
    for c in calls:
        d = str(c.get("created_at") or c.get("started_at") or "")[:10]
        if d in day_buckets:
            day_buckets[d]["calls"] += 1

    return {
        "kpis": {
            "total_users": len(users),
            "active_users": active_users,
            "new_registrations_7d": new_regs,
            "total_organizations": len(orgs),
            "active_subscriptions": rev["active_subscriptions"],
            "free_plan_users": rev["free_subscriptions"],
            "paid_plan_users": rev["paid_subscriptions"],
            "total_revenue_inr": rev["total_revenue_inr"],
            "mrr_inr": rev["mrr_inr"],
            "failed_payments": rev["failed_payments"],
            "total_calls": total_calls,
            "successful_calls": successful_calls,
            "failed_calls": failed_calls,
            "total_voice_minutes": total_minutes,
            "api_keys_active": sum(1 for k in api_key_store._keys.values() if not k.get("revoked")),
            "system_health": "operational" if bool(os.environ.get("SUPABASE_URL", "").strip() or os.environ.get("DATABASE_URL", "").strip()) else "memory_mode",
        },
        "charts": {
            "daily_activity": list(day_buckets.values()),
            "subscriptions": {
                "free": rev["free_subscriptions"],
                "paid": rev["paid_subscriptions"],
            },
        },
        "recent_registrations": users[:8],
        "recent_transactions": rev["recent_transactions"][:8],
        "recent_events": governance_store.list_audit_logs(limit=10),
    }


@router.get("/voice/overview")
async def admin_voice_overview(_ctx: AuthContext = Depends(require_superadmin)):
    """Monitor voice agents, providers, calls, and runtime provider controls without exposing keys."""
    import os
    from backend.calls import _merged_calls

    calls = await _merged_calls(_ctx, limit=300)
    providers = governance_store.list_voice_providers()
    configured = {
        "sarvam": bool(os.environ.get("SARVAM_API_KEY") or os.environ.get("SARVAM_SAMVAAD_API_KEY")),
        "soniox": bool(os.environ.get("SONIOX_API_KEY")),
        "cartesia": bool(os.environ.get("CARTESIA_API_KEY")),
        "gemini": bool(os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")),
        "elevenlabs": bool(os.environ.get("ELEVENLABS_API_KEY")),
        "twilio": bool(os.environ.get("TWILIO_ACCOUNT_SID")),
        "telnyx": bool(os.environ.get("TELNYX_API_KEY")),
    }
    for k, v in providers.items():
        v["configured"] = configured.get(k, False)

    total_sec = sum(float(c.get("duration_seconds") or 0) for c in calls)
    failed = sum(1 for c in calls if str(c.get("status") or "").lower() in {"failed", "error"})
    return {
        "providers": providers,
        "metrics": {
            "total_calls": len(calls),
            "failed_calls": failed,
            "total_minutes": round(total_sec / 60.0, 2),
            "avg_duration_seconds": round(total_sec / len(calls), 1) if calls else 0.0,
        },
        "recent_calls": calls[:20],
    }


@router.post("/voice/providers")
def admin_toggle_voice_provider(
    body: AdminVoiceProviderBody,
    ctx: AuthContext = Depends(require_superadmin),
):
    try:
        updated = governance_store.set_voice_provider(body.provider, body.enabled, ctx.email)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"provider": body.provider, "state": updated}


@router.get("/system/settings")
def admin_system_settings(_ctx: AuthContext = Depends(require_superadmin)):
    """Sanitized platform configuration statuses (never exposes secrets)."""
    import os

    return {
        "environment": os.environ.get("ENVIRONMENT", "development"),
        "maintenance_mode": governance_store.is_maintenance_mode(),
        "public_registration_enabled": os.environ.get("ALLOW_PUBLIC_REGISTRATION", "true").lower() in {"1", "true", "yes"},
        "auth_cookie_domain": os.environ.get("AUTH_COOKIE_DOMAIN", "") or "(host-only)",
        "google_oauth_configured": bool(os.environ.get("GOOGLE_CLIENT_ID", "").strip()),
        "email_smtp_configured": bool(os.environ.get("SMTP_HOST", "").strip()),
        "razorpay_configured": bool(os.environ.get("RAZORPAY_KEY_ID", "").strip()),
        "stripe_configured": bool(os.environ.get("STRIPE_SECRET_KEY", "").strip()),
        "livekit_configured": bool(os.environ.get("LIVEKIT_URL", "").strip()),
        "supabase_configured": bool(os.environ.get("SUPABASE_URL", "").strip()),
        "feature_flags": governance_store.list_feature_flags(),
    }


@router.post("/system/maintenance")
def admin_set_maintenance_mode(
    body: AdminMaintenanceBody,
    ctx: AuthContext = Depends(require_superadmin),
):
    flag = governance_store.set_feature_flag("maintenance_mode", enabled=body.enabled, updated_by=ctx.email)
    return {"maintenance_mode": bool(flag["enabled"])}


@router.post("/impersonations/{impersonation_id}/revoke")
def admin_revoke_impersonation(
    impersonation_id: str,
    ctx: AuthContext = Depends(require_superadmin),
):
    revoked = governance_store.revoke_impersonation(impersonation_id, ctx.email)
    if not revoked:
        raise HTTPException(status_code=404, detail="Impersonation session not found")
    return {"impersonation": revoked}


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
