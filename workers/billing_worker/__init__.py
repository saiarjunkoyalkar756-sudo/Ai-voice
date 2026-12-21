"""Monthly phone-number rental renewal worker.

Charges each active purchased pool number from its owning workspace wallet once per month
(idempotent per number + billing month). Never charges in dry-run mode.
"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
import os
from typing import Any

from backend.billing import BillingError, billing_store
from backend.telephony import phone_number_store


def _parse_dt(value: Any) -> datetime | None:
    if not value:
        return None
    if isinstance(value, datetime):
        return value if value.tzinfo else value.replace(tzinfo=timezone.utc)
    try:
        dt = datetime.fromisoformat(str(value).replace("Z", "+00:00"))
        return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
    except Exception:
        return None


def _renewal_period_days() -> int:
    try:
        return max(1, int(os.environ.get("NUMBER_RENEWAL_PERIOD_DAYS", "30")))
    except (TypeError, ValueError):
        return 30


def _is_dry_run(explicit: bool | None) -> bool:
    if explicit is not None:
        return explicit
    return os.environ.get("BILLING_RENEWAL_DRY_RUN", "").strip().lower() in {"1", "true", "yes", "on"}


def run_monthly_number_renewals(*, now: datetime | None = None, dry_run: bool | None = None) -> dict[str, Any]:
    """Charge monthly rental for active pool numbers whose last rental is due."""
    current = now or datetime.now(timezone.utc)
    if current.tzinfo is None:
        current = current.replace(tzinfo=timezone.utc)
    is_dry = _is_dry_run(dry_run)
    period_days = _renewal_period_days()
    summary: dict[str, Any] = {
        "checked": 0,
        "charged": 0,
        "skipped": 0,
        "failed": 0,
        "dry_run": is_dry,
        "details": [],
    }
    try:
        numbers = phone_number_store.list_pool_numbers(include_all=True)
    except Exception as exc:
        summary["error"] = str(exc)
        return summary

    for num in numbers:
        org_id = str(num.get("org_id") or "").strip()
        meta = dict(num.get("provider_metadata") or {})
        if not org_id or not meta.get("from_pool") or str(num.get("status") or "") != "active":
            continue
        summary["checked"] += 1
        purchased_at = _parse_dt(meta.get("purchased_at"))
        last_rental = _parse_dt(meta.get("last_rental_charged_at")) or purchased_at
        if last_rental and (current - last_rental) < timedelta(days=period_days):
            summary["skipped"] += 1
            continue
        price = str(meta.get("pool_price_inr") or num.get("monthly_cost_inr") or "549.00")
        idem = f"rental_{num.get('id')}_{current.strftime('%Y%m')}"
        if is_dry:
            summary["details"].append(
                {"number": num.get("e164_number"), "org_id": org_id, "amount": price, "status": "dry_run"}
            )
            continue
        try:
            res = billing_store.charge_number_rental(
                org_id,
                phone_number_id=str(num.get("id") or ""),
                e164_number=str(num.get("e164_number") or ""),
                provider=str(num.get("provider") or "sarvam_vobiz"),
                amount=price,
                idempotency_key=idem,
            )
            if res.get("charged"):
                summary["charged"] += 1
                status = "charged"
            else:
                summary["skipped"] += 1
                status = "duplicate"
            summary["details"].append({"number": num.get("e164_number"), "org_id": org_id, "status": status})
        except BillingError as exc:
            summary["failed"] += 1
            summary["details"].append(
                {"number": num.get("e164_number"), "org_id": org_id, "status": "failed", "error": str(exc)}
            )
    return summary
