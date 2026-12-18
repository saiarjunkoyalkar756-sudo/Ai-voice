"""Tenant-scoped Call Logs v2 router wrapping db.fetch_call_logs."""
from __future__ import annotations

import csv
import io
import threading
from datetime import datetime, timezone
from typing import Any

from fastapi import APIRouter, Depends, Query
from fastapi.responses import Response

from backend.tenancy import require_org_context
from db import fetch_call_logs
from tenancy import AuthContext

router = APIRouter(prefix="/api/v2/calls", tags=["calls-v2"])


class SyncedCallStore:
    """Thread-safe store for synced webhook call records (e.g., Sarvam Samvaad)."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._calls: list[dict[str, Any]] = []

    def add_call(self, record: dict[str, Any]) -> dict[str, Any]:
        rec = {
            "created_at": datetime.now(timezone.utc).isoformat(),
            **record,
        }
        with self._lock:
            self._calls.insert(0, rec)
        return dict(rec)

    def list_calls(self, org_id: str | None = None) -> list[dict[str, Any]]:
        with self._lock:
            rows = [dict(c) for c in self._calls]
        if org_id is not None:
            rows = [c for c in rows if str(c.get("org_id") or "") == org_id]
        return rows


synced_call_store = SyncedCallStore()


async def _merged_calls(ctx: AuthContext, limit: int) -> list[dict[str, Any]]:
    org_id = str(ctx.org_id or "")
    synced = synced_call_store.list_calls(None if ctx.is_superadmin else org_id)
    fetch_limit = limit if ctx.is_superadmin else max(limit * 4, 200)
    try:
        rows = await fetch_call_logs(limit=fetch_limit) or []
    except Exception:
        rows = []
    if not ctx.is_superadmin:
        rows = [r for r in rows if str(r.get("org_id") or "") == org_id]
    return (synced + rows)[:limit]


@router.get("")
async def list_org_calls(
    limit: int = Query(default=50, ge=1, le=500),
    ctx: AuthContext = Depends(require_org_context),
):
    merged = await _merged_calls(ctx, limit)
    return {"calls": merged, "count": len(merged)}


@router.get("/export.csv")
async def export_org_calls_csv(
    limit: int = Query(default=200, ge=1, le=1000),
    ctx: AuthContext = Depends(require_org_context),
):
    rows = await _merged_calls(ctx, limit)
    buf = io.StringIO()
    fields = ["id", "caller_phone", "call_status", "duration_seconds", "summary", "created_at"]
    writer = csv.DictWriter(buf, fieldnames=fields)
    writer.writeheader()
    from backend.security import sanitize_csv_row

    for r in rows:
        writer.writerow(
            sanitize_csv_row(
                {
                    "id": r.get("id", ""),
                    "caller_phone": r.get("caller_phone") or r.get("phone_number") or "",
                    "call_status": r.get("call_status") or r.get("status") or "",
                    "duration_seconds": r.get("duration_seconds") or 0,
                    "summary": r.get("summary") or r.get("call_summary") or "",
                    "created_at": r.get("created_at", ""),
                }
            )
        )
    return Response(
        content=buf.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="voicely-calls.csv"'},
    )
