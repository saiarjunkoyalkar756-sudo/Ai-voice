"""Tenant-scoped SaaS Analytics v2 router with server-side aggregation & CSV export."""
from __future__ import annotations

from collections import defaultdict
import csv
from decimal import Decimal
import io

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response

from backend.billing import billing_store
from backend.campaigns import campaign_engine_store
from backend.leads import lead_store
from backend.security import sanitize_csv_row
from backend.tenancy import require_org_context
from db import fetch_call_logs
from tenancy import AuthContext

router = APIRouter(prefix="/api/v2/analytics", tags=["analytics-v2"])


async def _org_calls(ctx: AuthContext, *, date_from: str | None = None, date_to: str | None = None) -> list[dict]:
    org_id = str(ctx.org_id or "")
    try:
        calls = await fetch_call_logs(limit=500) or []
    except Exception:
        calls = []
    from backend.calls import synced_call_store

    synced = synced_call_store.list_calls(None if ctx.is_superadmin else org_id)
    merged = synced + [c for c in calls if ctx.is_superadmin or str(c.get("org_id") or "") == org_id]
    if date_from:
        merged = [c for c in merged if str(c.get("created_at") or "") >= date_from]
    if date_to:
        merged = [c for c in merged if str(c.get("created_at") or "") <= f"{date_to}T23:59:59"]
    return merged


@router.get("/overview")
async def analytics_overview(ctx: AuthContext = Depends(require_org_context)):
    org_id = str(ctx.org_id or "")
    calls = await _org_calls(ctx)
    leads = lead_store.list_leads(org_id)
    total_seconds = sum(int(c.get("duration_seconds") or 0) for c in calls)
    qualified = sum(1 for l in leads if l.get("stage") in {"qualified", "booked", "won"})
    return {
        "org_id": org_id,
        "total_calls": len(calls),
        "total_minutes": round(total_seconds / 60.0, 2),
        "total_leads": len(leads),
        "qualified_leads": qualified,
        "qualification_rate": round((qualified / len(leads)) * 100.0, 1) if leads else 0.0,
    }


@router.get("/detailed")
async def analytics_detailed(
    date_from: str | None = Query(default=None),
    date_to: str | None = Query(default=None),
    ctx: AuthContext = Depends(require_org_context),
):
    org_id = str(ctx.org_id or "")
    calls = await _org_calls(ctx, date_from=date_from, date_to=date_to)
    leads = lead_store.list_leads(org_id)
    campaigns = campaign_engine_store.list_campaigns(org_id)
    usage = billing_store.get_usage_breakdown(org_id, start_date=date_from, end_date=date_to)
    charges = usage.get("items") or []

    total_calls = len(calls)
    connected = sum(1 for c in calls if int(c.get("duration_seconds") or 0) > 0 or str(c.get("call_status") or "").lower() == "completed")
    booked = sum(1 for c in calls if c.get("was_booked")) + sum(1 for l in leads if l.get("stage") == "booked")
    qualified = sum(1 for l in leads if l.get("stage") in {"qualified", "booked", "won"})
    total_seconds = sum(int(c.get("duration_seconds") or 0) for c in calls)

    by_agent: dict[str, dict[str, int]] = defaultdict(lambda: {"calls": 0, "connected": 0, "duration_seconds": 0})
    by_outcome: dict[str, int] = defaultdict(int)
    by_day: dict[str, int] = defaultdict(int)

    for c in calls:
        aid = str(c.get("agent_id") or "default")
        by_agent[aid]["calls"] += 1
        dur = int(c.get("duration_seconds") or 0)
        by_agent[aid]["duration_seconds"] += dur
        if dur > 0 or str(c.get("call_status") or "").lower() == "completed":
            by_agent[aid]["connected"] += 1
        outcome = str(c.get("call_status") or c.get("status") or "completed").lower()
        by_outcome[outcome] += 1
        day = str(c.get("created_at") or "")[:10] or "unknown"
        by_day[day] += 1

    total_spend = sum((Decimal(str(ch.get("total_charge") or "0")) for ch in charges), Decimal("0.00"))
    cost_per_qualified = round(float(total_spend / qualified), 2) if qualified else 0.0

    return {
        "org_id": org_id,
        "summary": {
            "total_calls": total_calls,
            "connected_calls": connected,
            "answer_rate": round((connected / total_calls) * 100.0, 1) if total_calls else 0.0,
            "avg_duration_seconds": round(total_seconds / total_calls) if total_calls else 0,
            "qualified_leads": qualified,
            "appointments_booked": booked,
            "conversion_rate": round((qualified / len(leads)) * 100.0, 1) if leads else 0.0,
            "credits_used": str(total_spend),
            "cost_per_qualified_lead": cost_per_qualified,
        },
        "calls_over_time": [{"date": d, "calls": by_day[d]} for d in sorted(by_day)],
        "calls_by_agent": [{"agent_id": k, **v} for k, v in by_agent.items()],
        "calls_by_campaign": [
            {
                "campaign_id": cp["id"],
                "name": cp["name"],
                "status": cp["status"],
                "contacts": len(cp.get("contacts") or []),
                "spent_amount": cp.get("spent_amount", "0.00"),
            }
            for cp in campaigns
        ],
        "calls_by_outcome": dict(by_outcome),
        "funnel": [
            {"stage": "Total Leads", "count": len(leads)},
            {"stage": "Contacted", "count": sum(1 for l in leads if l.get("stage") != "new")},
            {"stage": "Qualified", "count": qualified},
            {"stage": "Booked", "count": sum(1 for l in leads if l.get("stage") in {"booked", "won"})},
        ],
    }


@router.get("/export.csv")
async def export_analytics_csv(ctx: AuthContext = Depends(require_org_context)):
    data = await analytics_detailed(ctx=ctx)
    buf = io.StringIO()
    writer = csv.DictWriter(buf, fieldnames=["date", "calls", "answer_rate", "qualified_leads", "conversion_rate", "credits_used"])
    writer.writeheader()
    summary = data["summary"]
    rows_out = data["calls_over_time"] or [{"date": "total", "calls": summary["total_calls"]}]
    for item in rows_out:
        writer.writerow(
            sanitize_csv_row(
                {
                    "date": item["date"],
                    "calls": item["calls"],
                    "answer_rate": summary["answer_rate"],
                    "qualified_leads": summary["qualified_leads"],
                    "conversion_rate": summary["conversion_rate"],
                    "credits_used": summary["credits_used"],
                }
            )
        )
    return Response(
        content=buf.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="voicely-analytics.csv"'},
    )
