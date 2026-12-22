"""Transactional billing store: wallets, immutable ledger, call/number charging, subscriptions, invoices, refunds, and webhooks."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from decimal import Decimal
import hashlib
import json
import os
import threading
import time
import uuid
from typing import Any

from backend.billing.models import (
    LEDGER_ENTRY_TYPES,
    SUBSCRIPTION_STATUSES,
    dec_float,
    dec_str,
    quantize_display,
    quantize_money,
    to_decimal,
)
from backend.billing.pricing import (
    DEFAULT_PLANS,
    DEFAULT_PRICING,
    calculate_call_cost_breakdown,
    serialize_plan,
    serialize_pricing,
)
from backend.billing.providers import (
    BillingProvider,
    ManualBillingProvider,
    PaymentProviderError,
    RazorpayBillingProvider,
    StripeBillingProvider,
    select_payment_provider,
)
from backend.supabase_store import get_saas_supabase, rows


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


_PG_COOLDOWN_UNTIL = 0.0


def _utc_iso(dt: datetime | None = None) -> str:
    return (dt or _utc_now()).isoformat()


def _parse_dt(val: Any) -> datetime | None:
    if not val:
        return None
    if isinstance(val, datetime):
        return val if val.tzinfo else val.replace(tzinfo=timezone.utc)
    try:
        dt = datetime.fromisoformat(str(val).replace("Z", "+00:00"))
        return dt if dt.tzinfo else dt.replace(tzinfo=timezone.utc)
    except Exception:
        return None


def _is_production() -> bool:
    return os.environ.get("ENVIRONMENT", "development").strip().lower() == "production"


def _mask_provider_id(val: str) -> str:
    s = str(val or "").strip()
    if len(s) <= 8:
        return s
    return f"{s[:4]}••••{s[-4:]}"


class BillingError(Exception):
    def __init__(self, message: str, *, status_code: int = 400, code: str = "billing_error") -> None:
        super().__init__(message)
        self.status_code = status_code
        self.code = code


class BillingStore:
    """Thread-safe billing engine with per-org locking and optional Supabase/Postgres mirroring."""

    def __init__(self) -> None:
        self._global_lock = threading.RLock()
        self._org_locks: dict[str, threading.RLock] = {}

        # Pricing & plans (backend-configured)
        self._plans: dict[str, dict[str, Any]] = {k: serialize_plan(v) for k, v in DEFAULT_PLANS.items()}
        self._pricing_configs: list[dict[str, Any]] = [
            {"id": "pricing-default", "org_id": None, **serialize_pricing(DEFAULT_PRICING)}
        ]

        # Org-scoped billing state
        self._org_settings: dict[str, dict[str, Any]] = {}
        self._customers: dict[tuple[str, str], dict[str, Any]] = {}
        self._payment_methods: dict[str, dict[str, Any]] = {}
        self._subscriptions: dict[str, dict[str, Any]] = {}
        self._subscription_events: list[dict[str, Any]] = []
        self._wallets: dict[str, dict[str, Any]] = {}
        self._ledger: list[dict[str, Any]] = []
        self._ledger_idem: dict[tuple[str, str], dict[str, Any]] = {}
        self._transactions: dict[str, dict[str, Any]] = {}
        self._tx_idem: dict[str, str] = {}
        self._invoices: dict[str, dict[str, Any]] = {}
        self._refunds: dict[str, dict[str, Any]] = {}
        self._webhook_events: dict[str, dict[str, Any]] = {}
        self._webhook_idem: dict[tuple[str, str], str] = {}
        self._call_charges: dict[str, dict[str, Any]] = {}
        self._call_charge_idem: dict[tuple[str, str], str] = {}
        self._number_charges: dict[str, dict[str, Any]] = {}
        self._usage: list[dict[str, Any]] = []
        self._audit_logs: list[dict[str, Any]] = []

        # Pluggable gateway override (e.g. test transports)
        self._provider_overrides: dict[str, BillingProvider] = {}

    def _org_lock(self, org_id: str) -> threading.RLock:
        with self._global_lock:
            lock = self._org_locks.get(org_id)
            if lock is None:
                lock = threading.RLock()
                self._org_locks[org_id] = lock
            return lock

    def set_provider_override(self, provider_name: str, provider: BillingProvider | None) -> None:
        with self._global_lock:
            if provider is None:
                self._provider_overrides.pop(provider_name, None)
            else:
                self._provider_overrides[provider_name] = provider

    def get_provider(self, provider_name: str | None = None) -> BillingProvider:
        if provider_name and provider_name in self._provider_overrides:
            return self._provider_overrides[provider_name]
        env_choice = (os.environ.get("PAYMENT_PROVIDER") or "").strip().lower()
        if not provider_name and env_choice in self._provider_overrides:
            return self._provider_overrides[env_choice]
        return select_payment_provider(provider_name)

    def _pg_conn(self):
        """Return psycopg2 connection when Postgres persistence is enabled (short timeout + cooldown)."""
        global _PG_COOLDOWN_UNTIL
        if os.environ.get("PYTEST_CURRENT_TEST") or os.environ.get("ENVIRONMENT", "").strip().lower() == "test":
            return None
        if not get_saas_supabase():
            return None
        from backend.supabase_store import resolve_database_dsn

        dsn = resolve_database_dsn()
        if not dsn:
            return None
        if time.monotonic() < _PG_COOLDOWN_UNTIL:
            return None
        try:
            import psycopg2  # type: ignore

            return psycopg2.connect(dsn, connect_timeout=2)
        except Exception:
            _PG_COOLDOWN_UNTIL = time.monotonic() + 60.0
            return None

    @staticmethod
    def _is_uuid(value: str | None) -> bool:
        try:
            uuid.UUID(str(value))
            return True
        except (ValueError, TypeError, AttributeError):
            return False

    def _mirror_pg_insert(self, table: str, payload: dict[str, Any], *, conflict_cols: str | None = None) -> None:
        conn = self._pg_conn()
        if not conn:
            return
        try:
            cols = list(payload.keys())
            vals = [
                json.dumps(v) if isinstance(v, (dict, list)) else (str(v) if isinstance(v, Decimal) else v)
                for v in payload.values()
            ]
            placeholders = ", ".join(["%s"] * len(cols))
            col_sql = ", ".join(cols)
            sql = f"INSERT INTO {table} ({col_sql}) VALUES ({placeholders})"
            if conflict_cols:
                sql += f" ON CONFLICT ({conflict_cols}) DO NOTHING"
            with conn:
                with conn.cursor() as cur:
                    cur.execute(sql, vals)
        except Exception:
            # Never crash caller if synthetic org_id violates FK in dev/mixed mode
            pass
        finally:
            conn.close()

    def _mirror_pg_upsert(self, table: str, payload: dict[str, Any], *, conflict_cols: str) -> None:
        conn = self._pg_conn()
        if not conn:
            return
        try:
            cols = list(payload.keys())
            vals = [
                json.dumps(v) if isinstance(v, (dict, list)) else (str(v) if isinstance(v, Decimal) else v)
                for v in payload.values()
            ]
            placeholders = ", ".join(["%s"] * len(cols))
            col_sql = ", ".join(cols)
            conflict_set = {c.strip() for c in conflict_cols.split(",")}
            updates = [f"{c} = EXCLUDED.{c}" for c in cols if c not in conflict_set and c != "id"]
            sql = f"INSERT INTO {table} ({col_sql}) VALUES ({placeholders}) ON CONFLICT ({conflict_cols}) "
            sql += ("DO UPDATE SET " + ", ".join(updates)) if updates else "DO NOTHING"
            with conn:
                with conn.cursor() as cur:
                    cur.execute(sql, vals)
        except Exception:
            pass
        finally:
            conn.close()

    def _mirror_pg_update(self, table: str, row_id: str, payload: dict[str, Any]) -> None:
        if not self._is_uuid(row_id):
            return
        conn = self._pg_conn()
        if not conn:
            return
        try:
            cols = [c for c in payload if c != "id"]
            if not cols:
                return
            vals = [
                json.dumps(payload[c]) if isinstance(payload[c], (dict, list)) else (str(payload[c]) if isinstance(payload[c], Decimal) else payload[c])
                for c in cols
            ]
            sets = ", ".join(f"{c} = %s" for c in cols)
            with conn:
                with conn.cursor() as cur:
                    cur.execute(f"UPDATE {table} SET {sets} WHERE id = %s", [*vals, row_id])
        except Exception:
            pass
        finally:
            conn.close()

    def _mirror_subscription_pg(self, sub: dict[str, Any]) -> None:
        org_id = str(sub.get("org_id") or "")
        if not self._is_uuid(org_id):
            return
        conn = self._pg_conn()
        if not conn:
            return
        try:
            with conn:
                with conn.cursor() as cur:
                    cur.execute("SELECT id FROM plans WHERE lower(code) = %s LIMIT 1", (str(sub.get("plan_code") or "starter").lower(),))
                    row = cur.fetchone()
                    if not row:
                        return
                    cur.execute(
                        """
                        INSERT INTO subscriptions
                            (id, org_id, plan_id, provider, provider_customer_id, provider_subscription_id, status,
                             current_period_start, current_period_end, grace_until, cancel_at_period_end, canceled_at,
                             created_at, updated_at)
                        VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                        ON CONFLICT (org_id) DO UPDATE SET
                            plan_id = EXCLUDED.plan_id,
                            provider = EXCLUDED.provider,
                            provider_customer_id = EXCLUDED.provider_customer_id,
                            provider_subscription_id = EXCLUDED.provider_subscription_id,
                            status = EXCLUDED.status,
                            current_period_start = EXCLUDED.current_period_start,
                            current_period_end = EXCLUDED.current_period_end,
                            grace_until = EXCLUDED.grace_until,
                            cancel_at_period_end = EXCLUDED.cancel_at_period_end,
                            canceled_at = EXCLUDED.canceled_at,
                            updated_at = EXCLUDED.updated_at
                        """,
                        (
                            sub.get("id"),
                            org_id,
                            row[0],
                            sub.get("provider") or "manual",
                            sub.get("provider_customer_id") or "",
                            sub.get("provider_subscription_id") or "",
                            sub.get("status") or "active",
                            sub.get("current_period_start"),
                            sub.get("current_period_end"),
                            sub.get("grace_until"),
                            bool(sub.get("cancel_at_period_end")),
                            sub.get("canceled_at"),
                            sub.get("created_at") or _utc_iso(),
                            sub.get("updated_at") or _utc_iso(),
                        ),
                    )
        except Exception:
            pass
        finally:
            conn.close()

    def hydrate_from_pg(self) -> dict[str, int]:
        """Load subscriptions, customers, transactions, invoices & refunds from Postgres on start.

        Best-effort: missing tables/columns or an unavailable database never raise. When Postgres is
        not configured this is a no-op and the in-memory store keeps working as before.
        """
        counts = {"subscriptions": 0, "customers": 0, "transactions": 0, "invoices": 0, "refunds": 0}
        conn = self._pg_conn()
        if not conn:
            return counts

        def _iso(val: Any) -> Any:
            if val is None:
                return None
            if hasattr(val, "isoformat"):
                try:
                    dt = val if getattr(val, "tzinfo", None) else val.replace(tzinfo=timezone.utc)
                    return dt.isoformat()
                except Exception:
                    return str(val)
            return str(val)

        def _json_val(val: Any, default: Any) -> Any:
            if isinstance(val, (dict, list)):
                return val
            if isinstance(val, str) and val.strip():
                try:
                    return json.loads(val)
                except Exception:
                    return default
            return default

        def _fetch(sql: str) -> list[dict[str, Any]]:
            try:
                with conn.cursor() as cur:
                    cur.execute(sql)
                    cols = [d[0] for d in cur.description]
                    return [dict(zip(cols, row)) for row in cur.fetchall()]
            except Exception:
                try:
                    conn.rollback()
                except Exception:
                    pass
                return []

        try:
            # Subscriptions joined with plan code
            for r in _fetch(
                "SELECT s.id, s.org_id::text AS org_id, lower(p.code) AS plan_code, s.provider, "
                "s.provider_customer_id, s.provider_subscription_id, s.status, s.current_period_start, "
                "s.current_period_end, s.created_at, s.updated_at "
                "FROM subscriptions s JOIN plans p ON p.id = s.plan_id"
            ):
                org_id = str(r.get("org_id") or "")
                if not org_id:
                    continue
                self._subscriptions[org_id] = {
                    "id": str(r.get("id")),
                    "org_id": org_id,
                    "plan_code": str(r.get("plan_code") or "starter").lower(),
                    "provider": str(r.get("provider") or "manual"),
                    "provider_customer_id": str(r.get("provider_customer_id") or ""),
                    "provider_subscription_id": str(r.get("provider_subscription_id") or ""),
                    "status": str(r.get("status") or "active"),
                    "current_period_start": _iso(r.get("current_period_start")),
                    "current_period_end": _iso(r.get("current_period_end")),
                    "grace_until": None,
                    "cancel_at_period_end": False,
                    "canceled_at": None,
                    "created_at": _iso(r.get("created_at")),
                    "updated_at": _iso(r.get("updated_at")),
                }
                counts["subscriptions"] += 1

            # Optional extended columns when migration 007 is applied
            for r in _fetch("SELECT id, org_id::text AS org_id, grace_until, cancel_at_period_end, canceled_at FROM subscriptions"):
                org_id = str(r.get("org_id") or "")
                sub = self._subscriptions.get(org_id)
                if not sub or str(sub.get("id")) != str(r.get("id")):
                    continue
                sub["grace_until"] = _iso(r.get("grace_until"))
                sub["cancel_at_period_end"] = bool(r.get("cancel_at_period_end")) if r.get("cancel_at_period_end") is not None else False
                sub["canceled_at"] = _iso(r.get("canceled_at"))

            for r in _fetch(
                "SELECT id, org_id::text AS org_id, provider, provider_customer_id, email, name, status, created_at, updated_at "
                "FROM billing_customers"
            ):
                org_id = str(r.get("org_id") or "")
                provider = str(r.get("provider") or "manual")
                if not org_id:
                    continue
                self._customers[(org_id, provider)] = {
                    "id": str(r.get("id")),
                    "org_id": org_id,
                    "provider": provider,
                    "provider_customer_id": str(r.get("provider_customer_id") or ""),
                    "email": str(r.get("email") or ""),
                    "name": str(r.get("name") or ""),
                    "status": str(r.get("status") or "active"),
                    "created_at": _iso(r.get("created_at")),
                    "updated_at": _iso(r.get("updated_at")),
                }
                counts["customers"] += 1

            for r in _fetch(
                "SELECT id, org_id::text AS org_id, provider, transaction_type, provider_transaction_id, "
                "provider_order_id, plan_code, amount, currency, status, idempotency_key, provider_metadata, "
                "created_by, created_at, updated_at FROM billing_transactions"
            ):
                org_id = str(r.get("org_id") or "")
                tx_id = str(r.get("id"))
                idem = str(r.get("idempotency_key") or tx_id)
                tx = {
                    "id": tx_id,
                    "org_id": org_id,
                    "provider": str(r.get("provider") or "manual"),
                    "transaction_type": str(r.get("transaction_type") or "wallet_topup"),
                    "provider_transaction_id": str(r.get("provider_transaction_id") or ""),
                    "provider_order_id": str(r.get("provider_order_id") or ""),
                    "plan_code": str(r.get("plan_code") or "").lower(),
                    "amount": dec_str(to_decimal(r.get("amount"))),
                    "currency": str(r.get("currency") or "INR"),
                    "status": str(r.get("status") or "pending"),
                    "idempotency_key": idem,
                    "provider_metadata": _json_val(r.get("provider_metadata"), {}),
                    "created_by": str(r.get("created_by") or ""),
                    "created_at": _iso(r.get("created_at")),
                    "updated_at": _iso(r.get("updated_at")),
                }
                self._transactions[tx_id] = tx
                self._tx_idem[idem] = tx_id
                counts["transactions"] += 1

            for r in _fetch(
                "SELECT id, org_id::text AS org_id, subscription_id::text AS subscription_id, "
                "transaction_id::text AS transaction_id, invoice_number, provider, provider_invoice_id, "
                "hosted_invoice_url, period_start, period_end, subtotal, tax_amount, total_amount, currency, "
                "status, line_items, idempotency_key, created_at, updated_at FROM billing_invoices"
            ):
                inv_id = str(r.get("id"))
                self._invoices[inv_id] = {
                    "id": inv_id,
                    "org_id": str(r.get("org_id") or ""),
                    "subscription_id": r.get("subscription_id"),
                    "transaction_id": r.get("transaction_id"),
                    "invoice_number": str(r.get("invoice_number") or ""),
                    "provider": str(r.get("provider") or "manual"),
                    "provider_invoice_id": str(r.get("provider_invoice_id") or ""),
                    "hosted_invoice_url": str(r.get("hosted_invoice_url") or f"/api/v2/billing/invoices/{inv_id}/download"),
                    "period_start": _iso(r.get("period_start")),
                    "period_end": _iso(r.get("period_end")),
                    "subtotal": dec_str(to_decimal(r.get("subtotal"))),
                    "tax_amount": dec_str(to_decimal(r.get("tax_amount"))),
                    "total_amount": dec_str(to_decimal(r.get("total_amount"))),
                    "currency": str(r.get("currency") or "INR"),
                    "status": str(r.get("status") or "open"),
                    "line_items": _json_val(r.get("line_items"), []),
                    "idempotency_key": str(r.get("idempotency_key") or f"inv_{inv_id}"),
                    "created_at": _iso(r.get("created_at")),
                    "updated_at": _iso(r.get("updated_at")),
                }
                counts["invoices"] += 1

            for r in _fetch(
                "SELECT id, org_id::text AS org_id, transaction_id::text AS transaction_id, provider, "
                "provider_refund_id, amount, currency, reason, status, idempotency_key, created_by, created_at "
                "FROM billing_refunds"
            ):
                ref_id = str(r.get("id"))
                self._refunds[ref_id] = {
                    "id": ref_id,
                    "org_id": str(r.get("org_id") or ""),
                    "transaction_id": r.get("transaction_id"),
                    "provider": str(r.get("provider") or "manual"),
                    "provider_refund_id": str(r.get("provider_refund_id") or ""),
                    "amount": dec_str(to_decimal(r.get("amount"))),
                    "currency": str(r.get("currency") or "INR"),
                    "reason": str(r.get("reason") or ""),
                    "status": str(r.get("status") or "succeeded"),
                    "idempotency_key": str(r.get("idempotency_key") or ref_id),
                    "created_by": str(r.get("created_by") or ""),
                    "created_at": _iso(r.get("created_at")),
                }
                counts["refunds"] += 1
        except Exception:
            pass
        finally:
            try:
                conn.close()
            except Exception:
                pass
        return counts

    # ─── Audit Logging ────────────────────────────────────────────────────────
    def log_audit(
        self,
        *,
        org_id: str | None,
        actor_user_id: str,
        actor_email: str,
        actor_role: str,
        action: str,
        target_type: str = "",
        target_id: str = "",
        details: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        rec = {
            "id": str(uuid.uuid4()),
            "org_id": org_id,
            "actor_user_id": str(actor_user_id),
            "actor_email": str(actor_email),
            "actor_role": str(actor_role),
            "action": action,
            "target_type": target_type,
            "target_id": str(target_id),
            "details": details or {},
            "created_at": _utc_iso(),
        }
        with self._global_lock:
            self._audit_logs.insert(0, rec)
        self._mirror_pg_insert(
            "billing_audit_logs",
            {
                **rec,
                "org_id": org_id if self._is_uuid(org_id) else None,
            },
        )
        return dict(rec)

    def list_audit_logs(self, org_id: str | None = None, limit: int = 100) -> list[dict[str, Any]]:
        with self._global_lock:
            items = [dict(a) for a in self._audit_logs]
        if org_id is not None:
            items = [a for a in items if str(a.get("org_id") or "") == org_id]
        return items[:limit]

    # ─── Plans & Pricing Configuration ────────────────────────────────────────
    def list_plans(self, *, include_inactive: bool = False) -> list[dict[str, Any]]:
        with self._global_lock:
            plans = [serialize_plan(p) for p in self._plans.values()]
        if not include_inactive:
            plans = [p for p in plans if p.get("is_active", True)]
        return plans

    def get_plan(self, plan_code: str) -> dict[str, Any]:
        with self._global_lock:
            p = self._plans.get((plan_code or "").lower())
        if not p:
            raise BillingError(f"Unknown plan '{plan_code}'", status_code=400, code="unknown_plan")
        return serialize_plan(p)

    def admin_update_plan(self, plan_code: str, updates: dict[str, Any], actor: dict[str, str]) -> dict[str, Any]:
        code = (plan_code or "").lower()
        with self._global_lock:
            if code not in self._plans:
                raise BillingError(f"Unknown plan '{plan_code}'", status_code=404, code="unknown_plan")
            current = dict(self._plans[code])
            for k, v in updates.items():
                if v is not None:
                    current[k] = v
            if "included_agents" in updates and updates["included_agents"] is not None:
                current["max_agents"] = int(updates["included_agents"])
            if "included_phone_numbers" in updates and updates["included_phone_numbers"] is not None:
                current["max_phone_numbers"] = int(updates["included_phone_numbers"])
            current["updated_at"] = _utc_iso()
            serialized = serialize_plan(current)
            self._plans[code] = serialized
        self.log_audit(
            org_id=None,
            actor_user_id=actor.get("user_id", "superadmin"),
            actor_email=actor.get("email", ""),
            actor_role="superadmin",
            action="plan.updated",
            target_type="plan",
            target_id=code,
            details={"updates": updates},
        )
        return serialized

    def get_active_pricing(self, org_id: str | None = None) -> dict[str, Any]:
        now = _utc_now()
        with self._global_lock:
            candidates = []
            for cfg in self._pricing_configs:
                if not cfg.get("is_active", True):
                    continue
                eff = _parse_dt(cfg.get("effective_date"))
                if eff and eff > now:
                    continue
                if org_id and str(cfg.get("org_id") or "") == str(org_id):
                    candidates.append((1, eff or now, cfg))
                elif cfg.get("org_id") is None:
                    candidates.append((0, eff or now, cfg))
            if not candidates:
                return serialize_pricing(DEFAULT_PRICING)
            candidates.sort(key=lambda item: (item[0], item[1]), reverse=True)
            return serialize_pricing(candidates[0][2])

    def list_pricing_configs(self) -> list[dict[str, Any]]:
        with self._global_lock:
            return [serialize_pricing(c) for c in self._pricing_configs]

    def admin_upsert_pricing(self, updates: dict[str, Any], actor: dict[str, str], org_id: str | None = None) -> dict[str, Any]:
        base = self.get_active_pricing(org_id)
        merged = {**base}
        for k, v in updates.items():
            if v is not None:
                merged[k] = v
        merged["id"] = str(uuid.uuid4())
        merged["org_id"] = org_id
        merged["effective_date"] = updates.get("effective_date") or _utc_iso()
        merged["updated_at"] = _utc_iso()
        serialized = serialize_pricing(merged)
        with self._global_lock:
            if serialized.get("is_active", True):
                for existing in self._pricing_configs:
                    if existing.get("org_id") == org_id and existing.get("code") == serialized.get("code"):
                        existing["is_active"] = False
                        existing["status"] = "archived"
            self._pricing_configs.insert(0, serialized)

        self._mirror_pg_insert(
            "billing_pricing",
            {
                "id": serialized["id"],
                "org_id": org_id if self._is_uuid(org_id) else None,
                "code": serialized.get("code", "default"),
                "currency": serialized.get("currency", "INR"),
                "voice_per_min_inr": serialized.get("voice_per_min_inr", "3.9900"),
                "voice_per_min_usd": serialized.get("voice_per_min_usd", "0.0480"),
                "stt_per_min_inr": serialized.get("stt_per_min_inr", "0.6500"),
                "stt_per_min_usd": serialized.get("stt_per_min_usd", "0.0080"),
                "tts_per_min_inr": serialized.get("tts_per_min_inr", "0.7500"),
                "tts_per_min_usd": serialized.get("tts_per_min_usd", "0.0090"),
                "llm_per_min_inr": serialized.get("llm_per_min_inr", "0.6000"),
                "llm_per_min_usd": serialized.get("llm_per_min_usd", "0.0070"),
                "telephony_per_min_inr": serialized.get("telephony_per_min_inr", "0.9900"),
                "telephony_per_min_usd": serialized.get("telephony_per_min_usd", "0.0120"),
                "platform_markup_pct": serialized.get("platform_markup_pct", "15.0000"),
                "number_rental_inr": serialized.get("number_rental_inr", "499.00"),
                "number_rental_usd": serialized.get("number_rental_usd", "6.00"),
                "rounding_policy": serialized.get("rounding_policy", "6_second"),
                "connection_fee_enabled": bool(serialized.get("connection_fee_enabled", False)),
                "connection_fee_amount": serialized.get("connection_fee_amount", "0.0000"),
                "min_wallet_balance": serialized.get("min_wallet_balance", "50.0000"),
                "call_reservation_amount": serialized.get("call_reservation_amount", "25.0000"),
                "tax_rate_pct": serialized.get("tax_rate_pct", "18.000"),
                "tax_display_mode": serialized.get("tax_display_mode", "exclusive"),
                "effective_date": serialized["effective_date"],
                "is_active": bool(serialized.get("is_active", True)),
            },
        )
        self.log_audit(
            org_id=org_id,
            actor_user_id=actor.get("user_id", "superadmin"),
            actor_email=actor.get("email", ""),
            actor_role="superadmin",
            action="pricing.updated",
            target_type="pricing",
            target_id=serialized["id"],
            details={"updates": updates},
        )
        return serialized

    # ─── Organization Billing Settings & Currency ─────────────────────────────
    def get_org_settings(self, org_id: str) -> dict[str, Any]:
        with self._org_lock(org_id):
            s = self._org_settings.get(org_id)
            if not s:
                pricing = self.get_active_pricing(org_id)
                s = {
                    "id": str(uuid.uuid4()),
                    "org_id": org_id,
                    "currency": pricing.get("currency", "INR"),
                    "monthly_spend_limit": None,
                    "daily_call_limit": None,
                    "grace_hours": 48,
                    "tax_id": "",
                    "billing_email": "",
                    "alert_email": "",
                    "credit_limit": "0.0000",
                    "allow_negative_balance": False,
                    "status": "active",
                    "created_at": _utc_iso(),
                    "updated_at": _utc_iso(),
                }
                self._org_settings[org_id] = s
            return dict(s)

    def update_org_settings(self, org_id: str, updates: dict[str, Any], actor: dict[str, str]) -> dict[str, Any]:
        with self._org_lock(org_id):
            s = self.get_org_settings(org_id)
            for k in ("currency", "daily_call_limit", "tax_id", "billing_email", "alert_email"):
                if k in updates and updates[k] is not None:
                    s[k] = updates[k]
            if "monthly_spend_limit" in updates:
                val = updates["monthly_spend_limit"]
                if val in (None, ""):
                    s["monthly_spend_limit"] = None
                else:
                    dec = quantize_money(val)
                    if dec < Decimal("0"):
                        raise BillingError("Monthly spend limit cannot be negative")
                    s["monthly_spend_limit"] = str(dec)
            s["updated_at"] = _utc_iso()
            self._org_settings[org_id] = s
            if "currency" in updates and updates["currency"] in {"INR", "USD"}:
                w = self._ensure_wallet_locked(org_id)
                w["currency"] = updates["currency"]
                w["updated_at"] = _utc_iso()
        self.log_audit(
            org_id=org_id,
            actor_user_id=actor.get("user_id", ""),
            actor_email=actor.get("email", ""),
            actor_role=actor.get("role", ""),
            action="org_billing_settings.updated",
            target_type="org_settings",
            target_id=org_id,
            details={"updates": updates},
        )
        return dict(s)

    # ─── Wallet & Immutable Credit Ledger ─────────────────────────────────────
    def _ensure_wallet_locked(self, org_id: str) -> dict[str, Any]:
        from backend.billing.pg_sync import pg_load_wallet

        w = self._wallets.get(org_id)
        if not w:
            pg_w = pg_load_wallet(org_id)
            if pg_w:
                pg_w.setdefault("created_at", _utc_iso())
                pg_w.setdefault("updated_at", _utc_iso())
                self._wallets[org_id] = pg_w
                return pg_w
            pricing = self.get_active_pricing(org_id)
            settings = self._org_settings.get(org_id) or {}
            w = {
                "id": str(uuid.uuid4()),
                "org_id": org_id,
                "currency": settings.get("currency") or pricing.get("currency", "INR"),
                "available_balance": Decimal("0.0000"),
                "reserved_balance": Decimal("0.0000"),
                "credit_limit": to_decimal(settings.get("credit_limit", "0")),
                "low_balance_threshold": Decimal("100.0000"),
                "auto_recharge_enabled": False,
                "auto_recharge_amount": Decimal("0.0000"),
                "status": "active",
                "created_at": _utc_iso(),
                "updated_at": _utc_iso(),
            }
            self._wallets[org_id] = w
        return w

    @staticmethod
    def _serialize_wallet(w: dict[str, Any]) -> dict[str, Any]:
        avail = quantize_money(w["available_balance"])
        resv = quantize_money(w["reserved_balance"])
        thresh = quantize_money(w["low_balance_threshold"])
        return {
            "id": w["id"],
            "org_id": w["org_id"],
            "currency": w["currency"],
            "available_balance": dec_str(avail),
            "reserved_balance": dec_str(resv),
            "total_balance": dec_str(avail + resv),
            "available_balance_exact": str(avail),
            "reserved_balance_exact": str(resv),
            "credit_limit": dec_str(w["credit_limit"]),
            "low_balance_threshold": dec_str(thresh),
            "low_balance_warning": avail <= thresh,
            "auto_recharge_enabled": bool(w["auto_recharge_enabled"]),
            "auto_recharge_amount": dec_str(w["auto_recharge_amount"]),
            "status": w["status"],
            "updated_at": w["updated_at"],
        }

    def get_wallet(self, org_id: str) -> dict[str, Any]:
        with self._org_lock(org_id):
            return self._serialize_wallet(self._ensure_wallet_locked(org_id))

    def configure_auto_recharge(
        self,
        org_id: str,
        *,
        enabled: bool,
        amount: str,
        low_balance_threshold: str,
        actor: dict[str, str],
    ) -> dict[str, Any]:
        amt = quantize_money(amount)
        thresh = quantize_money(low_balance_threshold)
        if amt < Decimal("0") or thresh < Decimal("0"):
            raise BillingError("Auto-recharge amounts must be non-negative")
        with self._org_lock(org_id):
            w = self._ensure_wallet_locked(org_id)
            w["auto_recharge_enabled"] = bool(enabled)
            w["auto_recharge_amount"] = amt
            w["low_balance_threshold"] = thresh
            w["updated_at"] = _utc_iso()
            serialized = self._serialize_wallet(w)
        self.log_audit(
            org_id=org_id,
            actor_user_id=actor.get("user_id", ""),
            actor_email=actor.get("email", ""),
            actor_role=actor.get("role", ""),
            action="wallet.auto_recharge_updated",
            target_type="wallet",
            target_id=serialized["id"],
            details={"enabled": enabled, "amount": str(amt), "low_balance_threshold": str(thresh)},
        )
        return serialized

    def _append_ledger_locked(
        self,
        *,
        org_id: str,
        entry_type: str,
        amount: Decimal,
        currency: str,
        balance_before: Decimal,
        balance_after: Decimal,
        reference_type: str,
        reference_id: str,
        idempotency_key: str,
        created_by: str,
        description: str,
        provider_metadata: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        if entry_type not in LEDGER_ENTRY_TYPES:
            raise BillingError(f"Unsupported ledger entry type '{entry_type}'")
        idem_pair = (org_id, idempotency_key)
        existing = self._ledger_idem.get(idem_pair)
        if existing:
            return dict(existing)

        w = self._ensure_wallet_locked(org_id)
        entry = {
            "id": str(uuid.uuid4()),
            "org_id": org_id,
            "wallet_id": w["id"],
            "type": entry_type,
            "entry_type": entry_type,
            "amount": dec_str(amount),
            "amount_exact": str(quantize_money(amount)),
            "currency": currency,
            "balance_before": dec_str(balance_before),
            "balance_after": dec_str(balance_after),
            "balance_before_exact": str(quantize_money(balance_before)),
            "balance_after_exact": str(quantize_money(balance_after)),
            "reference_type": reference_type,
            "reference_id": str(reference_id),
            "idempotency_key": idempotency_key,
            "created_by": created_by,
            "description": description,
            "provider_metadata": provider_metadata or {},
            "status": "posted",
            "created_at": _utc_iso(),
        }
        self._ledger.insert(0, entry)
        self._ledger_idem[idem_pair] = entry
        self._mirror_pg_insert(
            "billing_ledger",
            {
                "id": entry["id"],
                "org_id": org_id if self._is_uuid(org_id) else None,
                "wallet_id": w["id"] if self._is_uuid(w["id"]) else None,
                "entry_type": entry_type,
                "amount": str(quantize_money(amount)),
                "currency": currency,
                "balance_before": str(quantize_money(balance_before)),
                "balance_after": str(quantize_money(balance_after)),
                "reference_type": reference_type,
                "reference_id": str(reference_id),
                "idempotency_key": idempotency_key,
                "created_by": created_by,
                "description": description,
                "provider_metadata": provider_metadata or {},
            },
            conflict_cols="org_id, idempotency_key",
        )
        return dict(entry)

    def _credit_wallet_locked(
        self,
        *,
        org_id: str,
        entry_type: str,
        amount: Decimal,
        currency: str,
        reference_type: str,
        reference_id: str,
        idempotency_key: str,
        created_by: str,
        description: str,
        provider_metadata: dict[str, Any] | None = None,
    ) -> tuple[dict[str, Any], dict[str, Any]]:
        idem_pair = (org_id, idempotency_key)
        if idem_pair in self._ledger_idem:
            return self._serialize_wallet(self._ensure_wallet_locked(org_id)), dict(self._ledger_idem[idem_pair])

        amt = quantize_money(amount)
        w = self._ensure_wallet_locked(org_id)
        before = quantize_money(w["available_balance"])
        after = quantize_money(before + amt)
        w["available_balance"] = after
        w["updated_at"] = _utc_iso()
        from backend.billing.pg_sync import pg_atomic_credit

        entry = self._append_ledger_locked(
            org_id=org_id,
            entry_type=entry_type,
            amount=amt,
            currency=currency,
            balance_before=before,
            balance_after=after,
            reference_type=reference_type,
            reference_id=reference_id,
            idempotency_key=idempotency_key,
            created_by=created_by,
            description=description,
            provider_metadata=provider_metadata,
        )
        pg_atomic_credit(org_id, delta_amt=amt, currency=currency, entry=entry)
        return self._serialize_wallet(w), entry

    def admin_add_manual_credit(
        self,
        *,
        org_id: str,
        entry_type: str,
        amount: str,
        currency: str,
        description: str,
        actor: dict[str, str],
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        amt = quantize_money(amount)
        if entry_type in {"manual_credit", "promotional_credit"} and amt <= Decimal("0"):
            raise BillingError("Credit amount must be greater than zero")
        idem = idempotency_key or f"admin_credit_{org_id}_{uuid.uuid4().hex[:12]}"
        with self._org_lock(org_id):
            w = self._ensure_wallet_locked(org_id)
            if (org_id, idem) not in self._ledger_idem and w["available_balance"] + amt < Decimal("0"):
                raise BillingError("Adjustment would result in a negative wallet balance")
            wallet, entry = self._credit_wallet_locked(
                org_id=org_id,
                entry_type=entry_type,
                amount=amt,
                currency=currency,
                reference_type="admin_adjustment",
                reference_id=actor.get("user_id", "superadmin"),
                idempotency_key=idem,
                created_by=actor.get("email") or actor.get("user_id", "superadmin"),
                description=description,
                provider_metadata={"mode": "superadmin_manual"},
            )
        self.log_audit(
            org_id=org_id,
            actor_user_id=actor.get("user_id", "superadmin"),
            actor_email=actor.get("email", ""),
            actor_role="superadmin",
            action=f"wallet.{entry_type}",
            target_type="ledger",
            target_id=entry["id"],
            details={"amount": str(amt), "currency": currency, "description": description},
        )
        return {"wallet": wallet, "ledger_entry": entry}

    def list_ledger(self, org_id: str, limit: int = 100) -> list[dict[str, Any]]:
        with self._global_lock:
            rows_out = [dict(e) for e in self._ledger if e["org_id"] == org_id]
        return rows_out[:limit]

    # ─── Subscriptions & State Machine ────────────────────────────────────────
    def get_subscription(self, org_id: str) -> dict[str, Any]:
        with self._org_lock(org_id):
            sub = self._subscriptions.get(org_id)
            if not sub:
                now = _utc_now()
                sub = {
                    "id": str(uuid.uuid4()),
                    "org_id": org_id,
                    "plan_code": "starter",
                    "provider": "manual",
                    "provider_customer_id": "",
                    "provider_subscription_id": "",
                    "status": "active",
                    "current_period_start": _utc_iso(now),
                    "current_period_end": _utc_iso(now + timedelta(days=30)),
                    "grace_until": None,
                    "cancel_at_period_end": False,
                    "canceled_at": None,
                    "created_at": _utc_iso(now),
                    "updated_at": _utc_iso(now),
                }
                self._subscriptions[org_id] = sub
            return dict(sub)

    def _record_sub_event_locked(
        self,
        *,
        org_id: str,
        subscription_id: str,
        event_type: str,
        previous_status: str,
        new_status: str,
        created_by: str = "system",
        idempotency_key: str | None = None,
        metadata: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        ev = {
            "id": str(uuid.uuid4()),
            "org_id": org_id,
            "subscription_id": subscription_id,
            "event_type": event_type,
            "previous_status": previous_status,
            "new_status": new_status,
            "idempotency_key": idempotency_key or f"subev_{uuid.uuid4().hex}",
            "provider_metadata": metadata or {},
            "created_by": created_by,
            "created_at": _utc_iso(),
        }
        self._subscription_events.insert(0, ev)
        return dict(ev)

    def set_plan(self, org_id: str, plan_code: str, *, provider: str = "manual", actor: dict[str, str] | None = None) -> dict[str, Any]:
        code = (plan_code or "").lower()
        plan = self.get_plan(code)
        if not plan.get("is_active", True):
            raise BillingError("Selected plan is currently inactive")
        with self._org_lock(org_id):
            sub = self.get_subscription(org_id)
            prev_status = sub["status"]
            prev_plan = sub["plan_code"]
            now = _utc_now()
            sub["plan_code"] = code
            sub["provider"] = provider
            sub["status"] = "active"
            sub["cancel_at_period_end"] = False
            sub["canceled_at"] = None
            sub["current_period_start"] = _utc_iso(now)
            sub["current_period_end"] = _utc_iso(now + timedelta(days=30))
            sub["updated_at"] = _utc_iso(now)
            self._subscriptions[org_id] = sub
            self._mirror_subscription_pg(sub)
            self._record_sub_event_locked(
                org_id=org_id,
                subscription_id=sub["id"],
                event_type="subscription.plan_changed",
                previous_status=prev_status,
                new_status="active",
                created_by=(actor or {}).get("email", "system"),
                metadata={"from_plan": prev_plan, "to_plan": code, "provider": provider},
            )
        if actor:
            self.log_audit(
                org_id=org_id,
                actor_user_id=actor.get("user_id", ""),
                actor_email=actor.get("email", ""),
                actor_role=actor.get("role", ""),
                action="subscription.plan_changed",
                target_type="subscription",
                target_id=sub["id"],
                details={"from_plan": prev_plan, "to_plan": code, "provider": provider},
            )
        return dict(sub)

    def sync_subscription_status(
        self,
        org_id: str,
        new_status: str,
        *,
        event_type: str = "subscription.status_changed",
        provider_subscription_id: str | None = None,
        plan_code: str | None = None,
        cancel_at_period_end: bool | None = None,
        created_by: str = "system",
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        if new_status not in SUBSCRIPTION_STATUSES:
            raise BillingError(f"Invalid subscription status '{new_status}'")
        with self._org_lock(org_id):
            sub = self.get_subscription(org_id)
            prev = sub["status"]
            sub["status"] = new_status
            if provider_subscription_id:
                sub["provider_subscription_id"] = provider_subscription_id
            if plan_code and (plan_code.lower() in self._plans):
                sub["plan_code"] = plan_code.lower()
            if cancel_at_period_end is not None:
                sub["cancel_at_period_end"] = cancel_at_period_end
            if new_status == "past_due":
                settings = self.get_org_settings(org_id)
                sub["grace_until"] = _utc_iso(_utc_now() + timedelta(hours=int(settings.get("grace_hours") or 48)))
            elif new_status in {"active", "trialing"}:
                sub["grace_until"] = None
            if new_status == "canceled":
                sub["canceled_at"] = _utc_iso()
            sub["updated_at"] = _utc_iso()
            self._subscriptions[org_id] = sub
            self._mirror_subscription_pg(sub)
            self._record_sub_event_locked(
                org_id=org_id,
                subscription_id=sub["id"],
                event_type=event_type,
                previous_status=prev,
                new_status=new_status,
                created_by=created_by,
                idempotency_key=idempotency_key,
            )
        return dict(sub)

    def cancel_subscription(self, org_id: str, *, immediate: bool, reason: str, actor: dict[str, str]) -> dict[str, Any]:
        with self._org_lock(org_id):
            sub = self.get_subscription(org_id)
            prov_sub_id = sub.get("provider_subscription_id") or ""
            if prov_sub_id and sub.get("provider") in {"stripe", "razorpay"}:
                gw = self.get_provider(sub["provider"])
                if gw.is_configured():
                    try:
                        gw.cancel_subscription(prov_sub_id, immediate=immediate)
                    except PaymentProviderError as exc:
                        raise BillingError(str(exc), status_code=502, code="gateway_error") from exc
            if immediate:
                updated = self.sync_subscription_status(
                    org_id,
                    "canceled",
                    event_type="subscription.canceled_immediately",
                    cancel_at_period_end=False,
                    created_by=actor.get("email", ""),
                )
            else:
                sub["cancel_at_period_end"] = True
                sub["canceled_at"] = _utc_iso()
                sub["updated_at"] = _utc_iso()
                self._subscriptions[org_id] = sub
                self._mirror_subscription_pg(sub)
                self._record_sub_event_locked(
                    org_id=org_id,
                    subscription_id=sub["id"],
                    event_type="subscription.cancel_scheduled",
                    previous_status=sub["status"],
                    new_status=sub["status"],
                    created_by=actor.get("email", ""),
                    metadata={"reason": reason, "period_end": sub["current_period_end"]},
                )
                updated = dict(sub)
        self.log_audit(
            org_id=org_id,
            actor_user_id=actor.get("user_id", ""),
            actor_email=actor.get("email", ""),
            actor_role=actor.get("role", ""),
            action="subscription.canceled",
            target_type="subscription",
            target_id=updated["id"],
            details={"immediate": immediate, "reason": reason},
        )
        return updated

    def pause_or_resume_subscription(self, org_id: str, *, action: str, actor: dict[str, str]) -> dict[str, Any]:
        if action not in {"pause", "resume"}:
            raise BillingError("Action must be pause or resume")
        with self._org_lock(org_id):
            sub = self.get_subscription(org_id)
            prov_sub_id = sub.get("provider_subscription_id") or ""
            if prov_sub_id and sub.get("provider") in {"stripe", "razorpay"}:
                gw = self.get_provider(sub["provider"])
                if gw.is_configured():
                    if action == "pause":
                        gw.pause_subscription(prov_sub_id)
                    else:
                        gw.resume_subscription(prov_sub_id)
            target_status = "paused" if action == "pause" else "active"
            updated = self.sync_subscription_status(
                org_id,
                target_status,
                event_type=f"subscription.{action}d",
                created_by=actor.get("email", ""),
            )
        return updated

    def can_use_paid_calls(self, org_id: str) -> tuple[bool, str]:
        from backend.governance import governance_store

        blocked, block_reason = governance_store.is_outbound_blocked(org_id)
        if blocked:
            return False, block_reason
        settings = self.get_org_settings(org_id)
        if settings.get("status") != "active":
            return False, f"Organization billing status is {settings.get('status')}"
        sub = self.get_subscription(org_id)
        status = sub["status"]
        now = _utc_now()
        if status in {"active", "trialing"}:
            return True, "ok"
        if status == "past_due":
            grace = _parse_dt(sub.get("grace_until"))
            if grace and now <= grace:
                return True, "grace_access"
            return False, "Subscription is past due and grace period has expired"
        if status == "canceled":
            period_end = _parse_dt(sub.get("current_period_end"))
            if not sub.get("canceled_at") or (period_end and now <= period_end and sub.get("cancel_at_period_end")):
                return True, "canceled_until_period_end"
            return False, "Subscription has been canceled"
        return False, f"Subscription status '{status}' does not permit paid calls"

    # ─── Payment Checkouts, Verification, Invoices, Refunds & Webhooks ────────
    def _ensure_customer(self, org_id: str, provider_name: str, email: str, name: str) -> dict[str, Any]:
        key = (org_id, provider_name)
        with self._global_lock:
            existing = self._customers.get(key)
        if existing:
            return dict(existing)
        gw = self.get_provider(provider_name)
        res = gw.create_customer(org_id, email, name)
        rec = {
            "id": str(uuid.uuid4()),
            "org_id": org_id,
            "provider": provider_name,
            "provider_customer_id": res["provider_customer_id"],
            "email": email,
            "name": name,
            "status": "active",
            "created_at": _utc_iso(),
            "updated_at": _utc_iso(),
        }
        with self._global_lock:
            self._customers[key] = rec
        if self._is_uuid(org_id):
            self._mirror_pg_upsert(
                "billing_customers",
                {
                    "id": rec["id"],
                    "org_id": org_id,
                    "provider": provider_name,
                    "provider_customer_id": rec["provider_customer_id"],
                    "email": rec.get("email", ""),
                    "name": rec.get("name", ""),
                    "status": rec.get("status", "active"),
                    "provider_metadata": {},
                    "created_at": rec.get("created_at"),
                    "updated_at": rec.get("updated_at"),
                },
                conflict_cols="org_id, provider",
            )
        return dict(rec)

    def create_checkout(
        self,
        org_id: str,
        *,
        checkout_type: str,
        plan_code: str | None,
        topup_amount: str | None,
        currency: str | None,
        provider_name: str | None,
        success_url: str,
        cancel_url: str,
        idempotency_key: str | None,
        actor: dict[str, str],
    ) -> dict[str, Any]:
        settings = self.get_org_settings(org_id)
        cur = currency or settings.get("currency", "INR")
        if cur not in {"INR", "USD"}:
            raise BillingError("Unsupported currency")

        # Always resolve price server-side — NEVER trust browser amount for plan checkouts!
        amount: Decimal
        resolved_plan: dict[str, Any] | None = None
        if checkout_type == "subscription":
            if not plan_code:
                raise BillingError("plan_code is required for subscription checkout")
            resolved_plan = self.get_plan(plan_code)
            if not resolved_plan.get("is_active", True):
                raise BillingError("Selected plan is inactive")
            field = "monthly_price_inr" if cur == "INR" else "monthly_price_usd"
            amount = quantize_display(resolved_plan[field])
        else:
            amount = quantize_display(topup_amount or "0")
            if amount <= Decimal("0"):
                raise BillingError("Top-up amount must be greater than zero")

        gw = self.get_provider(provider_name)
        idem = idempotency_key or f"chk_{org_id[:8]}_{uuid.uuid4().hex[:12]}"

        if idem in self._tx_idem:
            prev_tx = self._transactions[self._tx_idem[idem]]
            return {"transaction": dict(prev_tx), "checkout": prev_tx.get("provider_metadata", {})}

        if not gw.is_configured():
            raise BillingError(
                f"Payment provider '{gw.provider_name}' is not configured. Configure STRIPE_* or RAZORPAY_* environment variables.",
                status_code=400,
                code="provider_unconfigured",
            )

        if gw.provider_name == "manual":
            if _is_production():
                raise BillingError("Manual billing is disabled in production", status_code=400, code="manual_disabled_in_prod")
            checkout_res = gw.create_checkout_session(
                org_id,
                checkout_type=checkout_type,
                plan_code=plan_code,
                amount=amount,
                currency=cur,
                idempotency_key=idem,
            )
            return {
                "transaction": None,
                "checkout": checkout_res,
                "amount": dec_str(amount),
                "currency": cur,
                "manual_only": True,
            }

        customer = self._ensure_customer(org_id, gw.provider_name, actor.get("email", ""), f"Org {org_id[:8]}")
        try:
            checkout_res = gw.create_checkout_session(
                org_id,
                checkout_type=checkout_type,
                plan_code=plan_code,
                amount=amount,
                currency=cur,
                customer_id=customer["provider_customer_id"],
                success_url=success_url,
                cancel_url=cancel_url,
                idempotency_key=idem,
            )
        except PaymentProviderError as exc:
            raise BillingError(str(exc), status_code=502, code="gateway_checkout_error") from exc

        tx_id = str(uuid.uuid4())
        tx = {
            "id": tx_id,
            "org_id": org_id,
            "provider": gw.provider_name,
            "transaction_type": checkout_type,
            "provider_transaction_id": str(checkout_res.get("session_id") or checkout_res.get("subscription_id") or ""),
            "provider_order_id": str(checkout_res.get("order_id") or checkout_res.get("session_id") or ""),
            "provider_subscription_id": str(checkout_res.get("subscription_id") or ""),
            "plan_code": (plan_code or "").lower(),
            "amount": dec_str(amount),
            "currency": cur,
            "status": "pending",
            "idempotency_key": idem,
            "provider_metadata": {
                "mode": checkout_res.get("mode", "checkout"),
                "order_id": checkout_res.get("order_id", ""),
                "session_id": checkout_res.get("session_id", ""),
            },
            "created_by": actor.get("email") or actor.get("user_id", ""),
            "created_at": _utc_iso(),
            "updated_at": _utc_iso(),
        }
        with self._global_lock:
            self._transactions[tx_id] = tx
            self._tx_idem[idem] = tx_id
        self._mirror_pg_insert(
            "billing_transactions",
            {
                **tx,
                "org_id": org_id if self._is_uuid(org_id) else None,
            },
            conflict_cols="idempotency_key",
        )
        return {
            "transaction": dict(tx),
            "checkout": checkout_res,
            "amount": dec_str(amount),
            "currency": cur,
        }

    def _complete_succeeded_transaction(
        self,
        *,
        org_id: str,
        tx: dict[str, Any],
        provider_payment_id: str,
        provider_subscription_id: str = "",
        actor_ref: str = "webhook",
    ) -> dict[str, Any]:
        with self._org_lock(org_id):
            if tx["status"] == "succeeded":
                existing_pid = str(tx.get("provider_transaction_id") or "").strip()
                if existing_pid and provider_payment_id and existing_pid != provider_payment_id:
                    raise BillingError(
                        "Transaction already completed with a different payment",
                        status_code=409,
                        code="payment_mismatch",
                    )
                return {"transaction": dict(tx), "duplicate": True}

            tx["status"] = "succeeded"
            if provider_payment_id:
                tx["provider_transaction_id"] = provider_payment_id
            tx["updated_at"] = _utc_iso()
            self._mirror_pg_update(
                "billing_transactions",
                str(tx.get("id") or ""),
                {
                    "status": tx["status"],
                    "provider_transaction_id": tx.get("provider_transaction_id") or "",
                    "updated_at": tx["updated_at"],
                },
            )

            amt = quantize_money(tx["amount"])
            cur = tx["currency"]
            invoice = self._generate_invoice_locked(
                org_id=org_id,
                transaction=tx,
                subtotal=amt,
                currency=cur,
                description=(
                    f"Voicely {tx['plan_code'].title()} Subscription"
                    if tx["transaction_type"] == "subscription"
                    else (
                        f"Sarvam DID Pool Purchase ({tx.get('provider_metadata', {}).get('e164_number', 'DID')})"
                        if tx["transaction_type"] == "pool_number_purchase"
                        else "Voicely Wallet Credit Top-Up"
                    )
                ),
            )

            if tx["transaction_type"] == "subscription" and tx.get("plan_code"):
                sub = self.set_plan(org_id, tx["plan_code"], provider=tx["provider"])
                if provider_subscription_id:
                    sub["provider_subscription_id"] = provider_subscription_id
                    self._subscriptions[org_id] = sub
                    self._mirror_subscription_pg(sub)
                ledger_entry = self._append_ledger_locked(
                    org_id=org_id,
                    entry_type="subscription_payment",
                    amount=amt,
                    currency=cur,
                    balance_before=self._ensure_wallet_locked(org_id)["available_balance"],
                    balance_after=self._ensure_wallet_locked(org_id)["available_balance"],
                    reference_type="transaction",
                    reference_id=tx["id"],
                    idempotency_key=f"subpay_{tx['id']}",
                    created_by=actor_ref,
                    description=f"Subscription payment for {tx['plan_code'].title()} plan",
                    provider_metadata={"provider": tx["provider"], "masked_id": _mask_provider_id(provider_payment_id)},
                )
            else:
                _, ledger_entry = self._credit_wallet_locked(
                    org_id=org_id,
                    entry_type="subscription_payment" if tx["transaction_type"] == "subscription" else "manual_credit",
                    amount=amt,
                    currency=cur,
                    reference_type="transaction",
                    reference_id=tx["id"],
                    idempotency_key=f"topup_{tx['id']}",
                    created_by=actor_ref,
                    description=(
                        f"Razorpay payment for DID purchase via {tx['provider']}"
                        if tx["transaction_type"] == "pool_number_purchase"
                        else f"Wallet credit top-up via {tx['provider']}"
                    ),
                    provider_metadata={"provider": tx["provider"], "masked_id": _mask_provider_id(provider_payment_id)},
                )
        claimed_number = None
        pool_claim_error = None
        if tx["transaction_type"] == "pool_number_purchase":
            meta = dict(tx.get("provider_metadata") or {})
            pool_num_id = str(meta.get("pool_number_id") or "")
            assigned_agent = meta.get("assigned_agent_id")
            if pool_num_id:
                from backend.telephony import phone_number_store

                try:
                    claimed_number = phone_number_store.claim_pool_number(
                        pool_num_id,
                        org_id,
                        assigned_agent_id=assigned_agent,
                    )
                    with self._org_lock(org_id):
                        w = self._ensure_wallet_locked(org_id)
                        b_bal = quantize_money(w["available_balance"])
                        a_bal = quantize_money(b_bal - amt)
                        w["available_balance"] = a_bal
                        w["updated_at"] = _utc_iso()
                        self._append_ledger_locked(
                            org_id=org_id,
                            entry_type="number_purchase",
                            amount=-amt,
                            currency=cur,
                            balance_before=b_bal,
                            balance_after=a_bal,
                            reference_type="phone_number",
                            reference_id=claimed_number["e164_number"],
                            idempotency_key=f"poolchg_{tx['id']}",
                            created_by=actor_ref,
                            description=f"Purchased pool DID {claimed_number['e164_number']} (₹{dec_str(amt)}/mo flat)",
                        )
                        chg_id = str(uuid.uuid4())
                        self._number_charges[chg_id] = {
                            "id": chg_id,
                            "org_id": org_id,
                            "phone_number_id": claimed_number["id"],
                            "e164_number": claimed_number["e164_number"],
                            "provider": claimed_number.get("provider", "sarvam_vobiz"),
                            "charge_type": "purchase",
                            "setup_amount": "0.00",
                            "rental_amount": dec_str(amt),
                            "tax_amount": "0.00",
                            "total_amount": dec_str(amt),
                            "currency": cur,
                            "status": "completed",
                            "provider_order_id": str(tx.get("provider_order_id") or ""),
                            "idempotency_key": f"poolchg_{tx['id']}",
                            "created_at": _utc_iso(),
                        }
                    self.log_audit(
                        org_id=org_id,
                        actor_user_id="",
                        actor_email=actor_ref,
                        actor_role="owner",
                        action="number.pool_purchased",
                        target_type="phone_number",
                        target_id=claimed_number["e164_number"],
                        details={"total_amount": dec_str(amt), "currency": cur, "payment_via": tx["provider"]},
                    )
                except ValueError as exc:
                    pool_claim_error = (
                        f"{exc}. ₹{dec_str(amt)} was safely credited to your Wallet so you can pick another number."
                    )
        out_res: dict[str, Any] = {
            "transaction": dict(tx),
            "invoice": invoice,
            "ledger_entry": ledger_entry,
            "wallet": self.get_wallet(org_id),
            "duplicate": False,
        }
        if claimed_number is not None:
            out_res["number"] = claimed_number
            out_res["purchased"] = True
        if pool_claim_error:
            out_res["pool_claim_error"] = pool_claim_error
            out_res["purchased"] = False
        return out_res

    def verify_client_payment(self, org_id: str, body: dict[str, Any], actor: dict[str, str]) -> dict[str, Any]:
        provider_name = str(body.get("provider") or "").lower().strip()
        if provider_name not in {"stripe", "razorpay"}:
            raise BillingError("Only verified gateway payments (stripe/razorpay) can be confirmed", status_code=400)
        gw = self.get_provider(provider_name)
        if not gw.is_configured():
            raise BillingError(f"{provider_name} is not configured", status_code=400)

        ver = gw.verify_payment(body)
        if not ver.get("verified"):
            self.log_audit(
                org_id=org_id,
                actor_user_id=actor.get("user_id", ""),
                actor_email=actor.get("email", ""),
                actor_role=actor.get("role", ""),
                action="payment.verification_failed",
                target_type="transaction",
                target_id=str(body.get("transaction_id") or body.get("provider_order_id") or ""),
                details={"provider": provider_name, "error": ver.get("error", "Verification failed")},
            )
            raise BillingError(ver.get("error") or "Payment verification failed", status_code=400, code="verification_failed")

        verified_order_id = str(ver.get("provider_order_id") or "").strip()
        verified_sub_id = str(ver.get("provider_subscription_id") or "").strip()
        verified_payment_id = str(ver.get("provider_payment_id") or "").strip()
        verified_ref = verified_order_id or verified_sub_id or str(ver.get("session_id") or "").strip()

        def _audit_fail(reason: str, target_id: str = "") -> None:
            self.log_audit(
                org_id=org_id,
                actor_user_id=actor.get("user_id", ""),
                actor_email=actor.get("email", ""),
                actor_role=actor.get("role", ""),
                action="payment.verification_rejected",
                target_type="transaction",
                target_id=target_id,
                details={"provider": provider_name, "reason": reason},
            )

        with self._global_lock:
            tx = None
            tx_id = str(body.get("transaction_id") or "").strip()
            if tx_id:
                cand = self._transactions.get(tx_id)
                if not cand or cand.get("org_id") != org_id:
                    _audit_fail("transaction_not_found_or_wrong_org", tx_id)
                    raise BillingError("Matching pending payment transaction not found for this organization", status_code=404)
                tx = cand
            elif verified_ref:
                for cand in self._transactions.values():
                    if cand.get("org_id") == org_id and (
                        cand.get("provider_order_id") == verified_ref
                        or cand.get("provider_transaction_id") == verified_ref
                    ):
                        tx = cand
                        break
            if not tx:
                _audit_fail("no_matching_transaction", verified_ref)
                raise BillingError("Matching pending payment transaction not found for this organization", status_code=404)

            # Strict provider binding
            tx_provider = str(tx.get("provider") or "").lower().strip()
            if tx_provider != provider_name:
                _audit_fail("provider_mismatch", str(tx.get("id") or ""))
                raise BillingError("Payment provider does not match the transaction", status_code=400, code="provider_mismatch")

            # Strict gateway order/session binding: verified ref MUST match stored order/session id
            stored_order_id = str(tx.get("provider_order_id") or "").strip()
            stored_tx_id = str(tx.get("provider_transaction_id") or "").strip()
            if stored_order_id:
                if not verified_ref or verified_ref not in {stored_order_id, stored_tx_id}:
                    _audit_fail("order_id_mismatch", str(tx.get("id") or ""))
                    raise BillingError("Verified payment order does not match this transaction", status_code=400, code="order_mismatch")
            elif not verified_ref:
                _audit_fail("missing_verified_order_ref", str(tx.get("id") or ""))
                raise BillingError("Verified payment reference is missing", status_code=400, code="order_mismatch")

            # Reject cancelled / expired / failed / refunded transactions
            tx_status = str(tx.get("status") or "").lower().strip()
            if tx_status in {"cancelled", "canceled", "expired", "failed", "refunded"}:
                _audit_fail(f"invalid_tx_status:{tx_status}", str(tx.get("id") or ""))
                raise BillingError(f"Transaction cannot be completed from status '{tx_status}'", status_code=409, code="invalid_status")

            # Prevent attaching a DIFFERENT payment ID to an already-succeeded transaction
            if tx_status == "succeeded":
                if stored_tx_id and verified_payment_id and stored_tx_id != verified_payment_id:
                    _audit_fail("replay_payment_id_mismatch", str(tx.get("id") or ""))
                    raise BillingError("Transaction was already completed with a different payment", status_code=409, code="payment_mismatch")
                return {"transaction": dict(tx), "duplicate": True}

            # Validate amount and currency when returned by the gateway
            ver_amount = ver.get("amount")
            if ver_amount is not None and str(ver_amount).strip() != "":
                try:
                    if quantize_money(ver_amount) != quantize_money(tx.get("amount", "0")):
                        _audit_fail("amount_mismatch", str(tx.get("id") or ""))
                        raise BillingError("Verified payment amount does not match transaction amount", status_code=400, code="amount_mismatch")
                except BillingError:
                    raise
                except Exception:
                    _audit_fail("invalid_verified_amount", str(tx.get("id") or ""))
                    raise BillingError("Invalid verified payment amount", status_code=400, code="amount_mismatch")

            ver_currency = str(ver.get("currency") or "").upper().strip()
            tx_currency = str(tx.get("currency") or "").upper().strip()
            if ver_currency and tx_currency and ver_currency != tx_currency:
                _audit_fail("currency_mismatch", str(tx.get("id") or ""))
                raise BillingError("Verified payment currency does not match transaction currency", status_code=400, code="currency_mismatch")

        result = self._complete_succeeded_transaction(
            org_id=org_id,
            tx=tx,
            provider_payment_id=verified_payment_id,
            provider_subscription_id=verified_sub_id,
            actor_ref=actor.get("email") or "checkout_verify",
        )
        self.log_audit(
            org_id=org_id,
            actor_user_id=actor.get("user_id", ""),
            actor_email=actor.get("email", ""),
            actor_role=actor.get("role", ""),
            action="payment.verification_succeeded",
            target_type="transaction",
            target_id=str(tx.get("id") or ""),
            details={"provider": provider_name, "duplicate": bool(result.get("duplicate"))},
        )
        return result

    def _generate_invoice_locked(
        self,
        *,
        org_id: str,
        transaction: dict[str, Any] | None,
        subtotal: Decimal,
        currency: str,
        description: str,
    ) -> dict[str, Any]:
        pricing = self.get_active_pricing(org_id)
        tax_rate = to_decimal(pricing.get("tax_rate_pct", "0"))
        tax_mode = pricing.get("tax_display_mode", "exclusive")
        sub_amt = quantize_display(subtotal)
        if tax_mode == "exclusive" and tax_rate > Decimal("0"):
            tax_amt = quantize_display(sub_amt * (tax_rate / Decimal("100")))
            total_amt = quantize_display(sub_amt + tax_amt)
        elif tax_mode == "inclusive" and tax_rate > Decimal("0"):
            tax_amt = quantize_display(sub_amt - (sub_amt / (Decimal("1") + (tax_rate / Decimal("100")))))
            total_amt = sub_amt
            sub_amt = quantize_display(total_amt - tax_amt)
        else:
            tax_amt = Decimal("0.00")
            total_amt = sub_amt

        now = _utc_now()
        inv_id = str(uuid.uuid4())
        inv_num = f"VCL-{now.strftime('%Y%m')}-{inv_id[:8].upper()}"
        sub = self._subscriptions.get(org_id)
        inv = {
            "id": inv_id,
            "org_id": org_id,
            "subscription_id": sub["id"] if sub else None,
            "transaction_id": transaction["id"] if transaction else None,
            "invoice_number": inv_num,
            "provider": (transaction or {}).get("provider", "manual"),
            "provider_invoice_id": "",
            "hosted_invoice_url": f"/api/v2/billing/invoices/{inv_id}/download",
            "period_start": _utc_iso(now),
            "period_end": _utc_iso(now + timedelta(days=30)),
            "subtotal": dec_str(sub_amt),
            "tax_amount": dec_str(tax_amt),
            "total_amount": dec_str(total_amt),
            "currency": currency,
            "status": "paid" if transaction and transaction.get("status") == "succeeded" else "open",
            "line_items": [{"description": description, "amount": dec_str(sub_amt), "currency": currency}],
            "idempotency_key": f"inv_{(transaction or {}).get('id', inv_id)}",
            "created_at": _utc_iso(now),
            "updated_at": _utc_iso(now),
        }
        self._invoices[inv_id] = inv
        if self._is_uuid(org_id):
            sub_id = inv.get("subscription_id")
            tx_id = inv.get("transaction_id")
            self._mirror_pg_insert(
                "billing_invoices",
                {
                    "id": inv["id"],
                    "org_id": org_id,
                    "subscription_id": sub_id if self._is_uuid(sub_id) else None,
                    "transaction_id": tx_id if self._is_uuid(tx_id) else None,
                    "invoice_number": inv["invoice_number"],
                    "provider": inv.get("provider", "manual"),
                    "provider_invoice_id": inv.get("provider_invoice_id", ""),
                    "hosted_invoice_url": inv.get("hosted_invoice_url", ""),
                    "period_start": inv.get("period_start"),
                    "period_end": inv.get("period_end"),
                    "subtotal": str(quantize_money(inv["subtotal"])),
                    "tax_amount": str(quantize_money(inv["tax_amount"])),
                    "total_amount": str(quantize_money(inv["total_amount"])),
                    "currency": inv.get("currency", "INR"),
                    "status": inv.get("status", "open"),
                    "line_items": inv.get("line_items", []),
                    "idempotency_key": inv["idempotency_key"],
                    "provider_metadata": {},
                    "created_at": inv.get("created_at"),
                    "updated_at": inv.get("updated_at"),
                },
                conflict_cols="idempotency_key",
            )
        return dict(inv)

    def create_refund(
        self,
        org_id: str,
        *,
        transaction_id: str,
        amount: str | None,
        reason: str,
        idempotency_key: str | None,
        actor: dict[str, str],
    ) -> dict[str, Any]:
        with self._org_lock(org_id):
            tx = self._transactions.get(transaction_id)
            if not tx or tx["org_id"] != org_id:
                raise BillingError("Transaction not found", status_code=404)
            if tx["status"] not in {"succeeded", "partially_refunded"}:
                raise BillingError(f"Transaction status '{tx['status']}' cannot be refunded")
            already = sum(
                (to_decimal(r["amount"]) for r in self._refunds.values() if r["transaction_id"] == transaction_id and r["status"] == "succeeded"),
                Decimal("0"),
            )
            tx_amt = quantize_money(tx["amount"])
            ref_amt = quantize_money(amount) if amount else quantize_money(tx_amt - already)
            if ref_amt <= Decimal("0") or already + ref_amt > tx_amt:
                raise BillingError("Invalid refund amount or exceeds refundable balance")

            prov = self.get_provider(tx["provider"])
            if tx["provider"] in {"stripe", "razorpay"} and not prov.is_configured():
                raise BillingError(f"{tx['provider']} is not configured to execute refund")
            try:
                gw_res = prov.create_refund(
                    tx["provider_transaction_id"] or tx["id"],
                    amount=ref_amt,
                    currency=tx["currency"],
                    reason=reason,
                    idempotency_key=idempotency_key or f"ref_{transaction_id}_{len(self._refunds)}",
                )
            except PaymentProviderError as exc:
                raise BillingError(str(exc), status_code=502) from exc

            ref_id = str(uuid.uuid4())
            ref = {
                "id": ref_id,
                "org_id": org_id,
                "transaction_id": transaction_id,
                "provider": tx["provider"],
                "provider_refund_id": gw_res.get("provider_refund_id", ""),
                "amount": dec_str(ref_amt),
                "currency": tx["currency"],
                "reason": reason,
                "status": gw_res.get("status", "succeeded"),
                "idempotency_key": idempotency_key or ref_id,
                "created_by": actor.get("email", ""),
                "created_at": _utc_iso(),
            }
            self._refunds[ref_id] = ref
            if self._is_uuid(org_id) and self._is_uuid(transaction_id):
                self._mirror_pg_insert(
                    "billing_refunds",
                    {
                        "id": ref_id,
                        "org_id": org_id,
                        "transaction_id": transaction_id,
                        "provider": ref.get("provider", "manual"),
                        "provider_refund_id": ref.get("provider_refund_id", ""),
                        "amount": str(quantize_money(ref_amt)),
                        "currency": ref.get("currency", "INR"),
                        "reason": reason,
                        "status": ref.get("status", "succeeded"),
                        "idempotency_key": ref["idempotency_key"],
                        "provider_metadata": {},
                        "created_by": ref.get("created_by", ""),
                        "created_at": ref.get("created_at"),
                        "updated_at": ref.get("created_at"),
                    },
                    conflict_cols="idempotency_key",
                )
            tx["status"] = "refunded" if already + ref_amt >= tx_amt else "partially_refunded"
            tx["updated_at"] = _utc_iso()
            self._mirror_pg_update(
                "billing_transactions",
                transaction_id,
                {"status": tx["status"], "updated_at": tx["updated_at"]},
            )

            # Adjust wallet if it was a credit topup
            if tx["transaction_type"] == "wallet_topup":
                w = self._ensure_wallet_locked(org_id)
                before = quantize_money(w["available_balance"])
                debit = min(before, ref_amt)
                after = quantize_money(before - debit)
                w["available_balance"] = after
                self._append_ledger_locked(
                    org_id=org_id,
                    entry_type="adjustment",
                    amount=-debit,
                    currency=tx["currency"],
                    balance_before=before,
                    balance_after=after,
                    reference_type="refund",
                    reference_id=ref_id,
                    idempotency_key=f"refund_adj_{ref_id}",
                    created_by=actor.get("email", "system"),
                    description=f"Refund issued ({reason or 'customer request'})",
                )
        self.log_audit(
            org_id=org_id,
            actor_user_id=actor.get("user_id", ""),
            actor_email=actor.get("email", ""),
            actor_role=actor.get("role", ""),
            action="payment.refund_created",
            target_type="refund",
            target_id=ref_id,
            details={"transaction_id": transaction_id, "amount": dec_str(ref_amt), "reason": reason},
        )
        return ref

    def charge_number_rental(
        self,
        org_id: str,
        *,
        phone_number_id: str,
        e164_number: str,
        provider: str = "sarvam_vobiz",
        amount: str = "0",
        currency: str = "INR",
        idempotency_key: str,
        actor: dict[str, str] | None = None,
    ) -> dict[str, Any]:
        """Debit one monthly number rental from the org wallet (idempotent per number/period)."""
        amt = quantize_display(amount)
        if amt <= Decimal("0"):
            raise BillingError("Rental amount must be greater than zero")
        idem_pair = (org_id, idempotency_key)
        with self._org_lock(org_id):
            if idem_pair in self._ledger_idem:
                return {
                    "charged": False,
                    "duplicate": True,
                    "ledger_entry": dict(self._ledger_idem[idem_pair]),
                    "wallet": self.get_wallet(org_id),
                }
            w = self._ensure_wallet_locked(org_id)
            before = quantize_money(w["available_balance"])
            if before < amt:
                raise BillingError(
                    "Insufficient wallet balance for monthly number rental",
                    status_code=402,
                    code="insufficient_balance",
                )
            after = quantize_money(before - amt)
            w["available_balance"] = after
            w["updated_at"] = _utc_iso()
            entry = self._append_ledger_locked(
                org_id=org_id,
                entry_type="number_rental",
                amount=-amt,
                currency=currency,
                balance_before=before,
                balance_after=after,
                reference_type="phone_number",
                reference_id=e164_number,
                idempotency_key=idempotency_key,
                created_by=(actor or {}).get("email") or "billing_worker",
                description=f"Monthly rental for number {e164_number}",
                provider_metadata={"phone_number_id": phone_number_id, "provider": provider},
            )
        return {"charged": True, "duplicate": False, "ledger_entry": entry, "wallet": self.get_wallet(org_id)}

    # ─── Webhook Processing & DLQ ─────────────────────────────────────────────
    def ingest_payment_webhook(self, provider_name: str, body_bytes: bytes, signature_header: str) -> dict[str, Any]:
        gw = self.get_provider(provider_name)
        valid, msg = gw.verify_webhook_signature(body_bytes, signature_header)
        if not valid:
            raise BillingError(msg, status_code=401, code="invalid_webhook_signature")

        try:
            payload = json.loads(body_bytes.decode("utf-8") or "{}")
        except Exception as exc:
            raise BillingError("Invalid JSON webhook payload", status_code=400) from exc

        payload_hash = hashlib.sha256(body_bytes).hexdigest()
        if provider_name == "stripe":
            event_id = str(payload.get("id") or payload_hash)
            event_type = str(payload.get("type") or "unknown")
        else:
            event_type = str(payload.get("event") or "unknown")
            ent = (((payload.get("payload") or {}).get("payment") or {}).get("entity") or {}) or (((payload.get("payload") or {}).get("subscription") or {}).get("entity") or {})
            event_id = str(payload.get("event_id") or f"{event_type}:{ent.get('id') or payload_hash[:16]}")

        idem_key = (provider_name, event_id)
        with self._global_lock:
            existing_id = self._webhook_idem.get(idem_key)
            if existing_id:
                existing_ev = self._webhook_events[existing_id]
                if existing_ev["status"] == "processed":
                    return {"received": True, "duplicate": True, "event_id": existing_id, "status": "processed"}

            ev_id = existing_id or str(uuid.uuid4())
            ev = {
                "id": ev_id,
                "org_id": None,
                "provider": provider_name,
                "provider_event_id": event_id,
                "payload_hash": payload_hash,
                "event_type": event_type,
                "status": "processing",
                "attempt_count": (self._webhook_events.get(ev_id, {}).get("attempt_count", 0)) + 1,
                "last_error": "",
                "redacted_summary": self._redact_webhook_payload(provider_name, payload),
                "raw_payload_for_retry": payload,
                "created_at": self._webhook_events.get(ev_id, {}).get("created_at") or _utc_iso(),
                "updated_at": _utc_iso(),
                "processed_at": None,
            }
            self._webhook_events[ev_id] = ev
            self._webhook_idem[idem_key] = ev_id

        try:
            resolved_org = self._apply_webhook_payload(provider_name, event_type, payload)
            ev["org_id"] = resolved_org
            ev["status"] = "processed"
            ev["processed_at"] = _utc_iso()
            ev["updated_at"] = _utc_iso()
            return {"received": True, "duplicate": False, "event_id": ev_id, "org_id": resolved_org, "status": "processed"}
        except Exception as exc:
            ev["last_error"] = str(exc)
            ev["status"] = "dead_letter" if ev["attempt_count"] >= 3 else "failed"
            ev["updated_at"] = _utc_iso()
            raise BillingError(f"Webhook processing failed: {exc}", status_code=422, code="webhook_processing_error") from exc

    @staticmethod
    def _redact_webhook_payload(provider: str, payload: dict[str, Any]) -> dict[str, Any]:
        if provider == "stripe":
            obj = (payload.get("data") or {}).get("object") or {}
            return {
                "type": payload.get("type"),
                "object_id": _mask_provider_id(obj.get("id", "")),
                "metadata_org_id": (obj.get("metadata") or {}).get("org_id", ""),
                "status": obj.get("status") or obj.get("payment_status") or "",
            }
        p_ent = ((payload.get("payload") or {}).get("payment") or {}).get("entity") or {}
        return {
            "event": payload.get("event"),
            "payment_id": _mask_provider_id(p_ent.get("id", "")),
            "notes_org_id": (p_ent.get("notes") or {}).get("org_id", ""),
            "status": p_ent.get("status", ""),
        }

    def _resolve_org_from_provider_metadata(
        self,
        provider_name: str,
        *,
        metadata: dict[str, Any] | None = None,
        customer_id: str = "",
        subscription_id: str = "",
        order_id: str = "",
    ) -> str | None:
        meta_org = str((metadata or {}).get("org_id") or "").strip()
        if meta_org:
            return meta_org
        with self._global_lock:
            for (oid, prov), cus in self._customers.items():
                if prov == provider_name and customer_id and cus.get("provider_customer_id") == customer_id:
                    return oid
            for oid, sub in self._subscriptions.items():
                if subscription_id and sub.get("provider_subscription_id") == subscription_id:
                    return oid
            for tx in self._transactions.values():
                if order_id and (tx.get("provider_order_id") == order_id or tx.get("provider_transaction_id") == order_id):
                    return tx["org_id"]
        return None

    def _apply_webhook_payload(self, provider_name: str, event_type: str, payload: dict[str, Any]) -> str | None:
        if provider_name == "stripe":
            obj = (payload.get("data") or {}).get("object") or {}
            meta = obj.get("metadata") or {}
            cus_id = str(obj.get("customer") or "")
            sub_id = str(obj.get("subscription") or (obj.get("id") if "subscription" in event_type else "") or "")
            order_id = str(obj.get("id") if event_type.startswith("checkout.session") else obj.get("payment_intent") or "")
            org_id = self._resolve_org_from_provider_metadata("stripe", metadata=meta, customer_id=cus_id, subscription_id=sub_id, order_id=order_id)
            if not org_id:
                return None

            if event_type == "checkout.session.completed":
                tx = next((t for t in self._transactions.values() if t["org_id"] == org_id and t["provider_transaction_id"] == obj.get("id")), None)
                if tx:
                    self._complete_succeeded_transaction(
                        org_id=org_id,
                        tx=tx,
                        provider_payment_id=str(obj.get("payment_intent") or obj.get("id") or ""),
                        provider_subscription_id=sub_id,
                        actor_ref="stripe_webhook",
                    )
                elif meta.get("plan_code"):
                    self.set_plan(org_id, str(meta["plan_code"]), provider="stripe")
            elif event_type in {"customer.subscription.created", "customer.subscription.updated"}:
                st = str(obj.get("status") or "active")
                self.sync_subscription_status(
                    org_id,
                    st if st in SUBSCRIPTION_STATUSES else "active",
                    event_type=event_type,
                    provider_subscription_id=str(obj.get("id") or ""),
                    plan_code=meta.get("plan_code"),
                    cancel_at_period_end=bool(obj.get("cancel_at_period_end", False)),
                    created_by="stripe_webhook",
                )
            elif event_type == "customer.subscription.deleted":
                self.sync_subscription_status(org_id, "canceled", event_type=event_type, provider_subscription_id=str(obj.get("id") or ""), created_by="stripe_webhook")
            elif event_type == "invoice.payment_failed":
                self.sync_subscription_status(org_id, "past_due", event_type=event_type, created_by="stripe_webhook")
            elif event_type == "invoice.paid":
                self.sync_subscription_status(org_id, "active", event_type=event_type, created_by="stripe_webhook")
            elif event_type == "payment_intent.payment_failed":
                self.log_audit(
                    org_id=org_id,
                    actor_user_id="stripe",
                    actor_email="webhook@stripe.com",
                    actor_role="gateway",
                    action="payment.failed",
                    target_type="payment_intent",
                    target_id=_mask_provider_id(str(obj.get("id") or "")),
                    details={"reason": ((obj.get("last_payment_error") or {}).get("message") or "payment_failed")},
                )
            elif event_type in {"charge.refunded", "charge.dispute.created"}:
                self.log_audit(
                    org_id=org_id,
                    actor_user_id="stripe",
                    actor_email="webhook@stripe.com",
                    actor_role="gateway",
                    action=f"gateway.{event_type}",
                    target_type="charge",
                    target_id=_mask_provider_id(str(obj.get("id") or "")),
                )
            return org_id

        # Razorpay
        p_ent = ((payload.get("payload") or {}).get("payment") or {}).get("entity") or {}
        s_ent = ((payload.get("payload") or {}).get("subscription") or {}).get("entity") or {}
        notes = (p_ent.get("notes") or {}) or (s_ent.get("notes") or {})
        order_id = str(p_ent.get("order_id") or "")
        sub_id = str(s_ent.get("id") or "")
        org_id = self._resolve_org_from_provider_metadata("razorpay", metadata=notes, customer_id=str(p_ent.get("customer_id") or ""), subscription_id=sub_id, order_id=order_id)
        if not org_id:
            return None

        if event_type in {"payment.captured", "order.paid"}:
            tx = next((t for t in self._transactions.values() if t["org_id"] == org_id and order_id and t["provider_order_id"] == order_id), None)
            if tx:
                self._complete_succeeded_transaction(
                    org_id=org_id,
                    tx=tx,
                    provider_payment_id=str(p_ent.get("id") or ""),
                    provider_subscription_id=sub_id,
                    actor_ref="razorpay_webhook",
                )
        elif event_type == "payment.failed":
            tx = next((t for t in self._transactions.values() if t["org_id"] == org_id and order_id and t["provider_order_id"] == order_id), None)
            if tx and tx["status"] == "pending":
                tx["status"] = "failed"
                tx["updated_at"] = _utc_iso()
            self.log_audit(
                org_id=org_id,
                actor_user_id="razorpay",
                actor_email="webhook@razorpay.com",
                actor_role="gateway",
                action="payment.failed",
                target_type="order",
                target_id=_mask_provider_id(order_id),
                details={"reason": p_ent.get("error_description", "payment_failed")},
            )
        elif event_type in {"subscription.activated", "subscription.charged", "subscription.resumed"}:
            self.sync_subscription_status(org_id, "active", event_type=event_type, provider_subscription_id=sub_id, plan_code=notes.get("plan_code"), created_by="razorpay_webhook")
        elif event_type == "subscription.paused":
            self.sync_subscription_status(org_id, "paused", event_type=event_type, provider_subscription_id=sub_id, created_by="razorpay_webhook")
        elif event_type == "subscription.cancelled":
            self.sync_subscription_status(org_id, "canceled", event_type=event_type, provider_subscription_id=sub_id, created_by="razorpay_webhook")
        elif event_type in {"refund.created", "payment.dispute.created"}:
            self.log_audit(
                org_id=org_id,
                actor_user_id="razorpay",
                actor_email="webhook@razorpay.com",
                actor_role="gateway",
                action=f"gateway.{event_type}",
                target_type="payment",
                target_id=_mask_provider_id(str(p_ent.get("id") or "")),
            )
        return org_id

    def list_webhook_events(self, org_id: str | None = None, limit: int = 100) -> list[dict[str, Any]]:
        with self._global_lock:
            items = [
                {k: v for k, v in ev.items() if k != "raw_payload_for_retry"}
                for ev in self._webhook_events.values()
                if org_id is None or str(ev.get("org_id") or "") == org_id
            ]
        items.sort(key=lambda x: x["created_at"], reverse=True)
        return items[:limit]

    def admin_retry_webhook_event(self, event_id: str, actor: dict[str, str]) -> dict[str, Any]:
        with self._global_lock:
            ev = self._webhook_events.get(event_id)
            if not ev:
                raise BillingError("Webhook event not found", status_code=404)
            ev["attempt_count"] += 1
            payload = ev.get("raw_payload_for_retry") or {}
        try:
            org_id = self._apply_webhook_payload(ev["provider"], ev["event_type"], payload)
            ev["org_id"] = org_id
            ev["status"] = "processed"
            ev["last_error"] = ""
            ev["processed_at"] = _utc_iso()
            ev["updated_at"] = _utc_iso()
        except Exception as exc:
            ev["last_error"] = str(exc)
            ev["status"] = "dead_letter"
            ev["updated_at"] = _utc_iso()
        self.log_audit(
            org_id=ev.get("org_id"),
            actor_user_id=actor.get("user_id", "superadmin"),
            actor_email=actor.get("email", ""),
            actor_role="superadmin",
            action="webhook.retried",
            target_type="webhook_event",
            target_id=event_id,
            details={"status": ev["status"]},
        )
        return {k: v for k, v in ev.items() if k != "raw_payload_for_retry"}

    # ─── Call Cost Estimation, Reservation, Finalization & Release ────────────
    def estimate_call(self, org_id: str, *, estimated_minutes: int = 3, currency: str | None = None) -> dict[str, Any]:
        settings = self.get_org_settings(org_id)
        pricing = self.get_active_pricing(org_id)
        sub = self.get_subscription(org_id)
        plan = self.get_plan(sub["plan_code"])
        cur = currency or settings.get("currency", "INR")
        summary = self.get_summary(org_id)
        within = Decimal(str(summary["remaining_minutes"])) >= Decimal(str(estimated_minutes))
        breakdown = calculate_call_cost_breakdown(
            raw_seconds=estimated_minutes * 60,
            pricing=pricing,
            currency=cur,
            connected=True,
            plan=plan,
            within_included_minutes=within,
        )
        reserve_amt = max(
            quantize_money(pricing.get("call_reservation_amount", "25")),
            breakdown["total_charge"],
        )
        return {
            "currency": cur,
            "estimated_minutes": estimated_minutes,
            "within_included_minutes": within,
            "estimated_cost": dec_str(breakdown["total_charge"]),
            "recommended_reservation": dec_str(reserve_amt),
            "breakdown": {k: dec_str(v) if isinstance(v, Decimal) else v for k, v in breakdown.items()},
        }

    def reserve_call_funds(
        self,
        org_id: str,
        *,
        call_id: str,
        agent_id: str | None = None,
        campaign_id: str | None = None,
        phone_number_id: str | None = None,
        lead_id: str | None = None,
        provider: str = "livekit_sip",
        amount: str | None = None,
        idempotency_key: str | None = None,
        created_by: str = "system",
        require_positive_balance: bool = True,
    ) -> dict[str, Any]:
        idem = idempotency_key or f"callres_{call_id}"
        with self._org_lock(org_id):
            existing_id = self._call_charge_idem.get((org_id, idem))
            if existing_id:
                existing = self._call_charges[existing_id]
                return {"reservation": dict(existing), "duplicate": True, "wallet": self.get_wallet(org_id)}

            allowed, sub_reason = self.can_use_paid_calls(org_id)
            if not allowed:
                raise BillingError(sub_reason, status_code=402, code="subscription_blocked")

            settings = self.get_org_settings(org_id)
            pricing = self.get_active_pricing(org_id)
            sub = self.get_subscription(org_id)
            plan = self.get_plan(sub["plan_code"])
            cur = settings.get("currency", "INR")
            w = self._ensure_wallet_locked(org_id)

            # Check daily call limit & monthly spend limit
            today = _utc_now().date().isoformat()
            daily_calls = sum(
                1 for c in self._call_charges.values()
                if c["org_id"] == org_id and c["created_at"][:10] == today and c["status"] in {"reserved", "completed"}
            )
            daily_limit = settings.get("daily_call_limit") or plan.get("max_calls_per_day")
            if daily_limit and daily_calls >= int(daily_limit):
                raise BillingError("Daily call limit reached", status_code=429, code="daily_call_limit_exceeded")

            monthly_prefix = _utc_now().strftime("%Y-%m")
            monthly_spend = sum(
                (to_decimal(c["total_charge"]) for c in self._call_charges.values()
                 if c["org_id"] == org_id and c["created_at"][:7] == monthly_prefix and c["status"] == "completed"),
                Decimal("0"),
            )
            plan_spend_cap = plan.get("max_monthly_spend_inr" if cur == "INR" else "max_monthly_spend_usd")
            spend_limit_str = settings.get("monthly_spend_limit") or plan_spend_cap
            if spend_limit_str and to_decimal(spend_limit_str) > Decimal("0") and monthly_spend >= to_decimal(spend_limit_str):
                raise BillingError("Monthly spend limit reached", status_code=402, code="monthly_spend_limit_exceeded")

            reserve_amt = quantize_money(amount) if amount is not None else quantize_money(pricing.get("call_reservation_amount", "25"))
            min_bal = quantize_money(pricing.get("min_wallet_balance", "0"))
            avail = quantize_money(w["available_balance"])
            credit_lim = quantize_money(w["credit_limit"])

            if require_positive_balance:
                if avail < min_bal and (avail + credit_lim) < reserve_amt:
                    raise BillingError("Wallet balance below minimum required balance", status_code=402, code="insufficient_balance")
                if (avail + credit_lim) < reserve_amt:
                    raise BillingError("Insufficient wallet credits to reserve call", status_code=402, code="insufficient_balance")

            new_avail = quantize_money(avail - reserve_amt)
            w["available_balance"] = new_avail
            w["reserved_balance"] = quantize_money(w["reserved_balance"] + reserve_amt)
            w["updated_at"] = _utc_iso()

            charge_id = str(uuid.uuid4())
            from backend.billing.pg_sync import pg_atomic_reserve

            led = self._append_ledger_locked(
                org_id=org_id,
                entry_type="call_reservation",
                amount=-reserve_amt,
                currency=cur,
                balance_before=avail,
                balance_after=new_avail,
                reference_type="call",
                reference_id=call_id,
                idempotency_key=f"ledger_{idem}",
                created_by=created_by,
                description=f"Reserved credits for call {call_id}",
            )
            pg_atomic_reserve(
                org_id,
                reserve_amt=reserve_amt,
                currency=cur,
                min_bal=min_bal,
                idempotency_key=idem,
                ledger_id=led["id"],
                charge_id=charge_id,
                call_id=call_id,
                created_by=created_by,
            )
            rec = {
                "id": charge_id,
                "org_id": org_id,
                "call_id": call_id,
                "campaign_id": campaign_id,
                "agent_id": agent_id,
                "phone_number_id": phone_number_id,
                "lead_id": lead_id,
                "provider": provider,
                "provider_call_id": "",
                "started_at": _utc_iso(),
                "answered_at": None,
                "ended_at": None,
                "raw_seconds": 0,
                "billable_seconds": 0,
                "billable_minutes": "0.0000",
                "rounding_policy": pricing.get("rounding_policy", "6_second"),
                "voice_cost": "0.00",
                "stt_cost": "0.00",
                "tts_cost": "0.00",
                "llm_cost": "0.00",
                "telephony_cost": "0.00",
                "provider_cost": "0.00",
                "platform_charge": "0.00",
                "tax_amount": "0.00",
                "total_charge": "0.00",
                "reserved_amount": str(reserve_amt),
                "released_amount": "0.0000",
                "currency": cur,
                "status": "reserved",
                "failure_reason": "",
                "idempotency_key": idem,
                "created_at": _utc_iso(),
                "updated_at": _utc_iso(),
            }
            self._call_charges[charge_id] = rec
            self._call_charge_idem[(org_id, idem)] = charge_id
            return {"reservation": dict(rec), "duplicate": False, "wallet": self._serialize_wallet(w)}

    def release_call_reservation(
        self,
        org_id: str,
        call_id: str,
        *,
        reason: str = "call_failed",
        created_by: str = "system",
    ) -> dict[str, Any]:
        with self._org_lock(org_id):
            rec = next((c for c in self._call_charges.values() if c["org_id"] == org_id and c["call_id"] == call_id), None)
            if not rec:
                return {"released": False, "reason": "reservation_not_found"}
            if rec["status"] in {"failed", "released", "completed"}:
                return {"released": False, "duplicate": True, "charge": dict(rec), "wallet": self.get_wallet(org_id)}

            w = self._ensure_wallet_locked(org_id)
            reserved_amt = quantize_money(rec["reserved_amount"])
            avail = quantize_money(w["available_balance"])
            new_avail = quantize_money(avail + reserved_amt)
            w["available_balance"] = new_avail
            w["reserved_balance"] = quantize_money(max(Decimal("0"), w["reserved_balance"] - reserved_amt))
            w["updated_at"] = _utc_iso()

            rec["status"] = "failed"
            rec["failure_reason"] = reason
            rec["released_amount"] = str(reserved_amt)
            rec["ended_at"] = _utc_iso()
            rec["updated_at"] = _utc_iso()

            self._append_ledger_locked(
                org_id=org_id,
                entry_type="call_refund",
                amount=reserved_amt,
                currency=rec["currency"],
                balance_before=avail,
                balance_after=new_avail,
                reference_type="call",
                reference_id=call_id,
                idempotency_key=f"release_{call_id}",
                created_by=created_by,
                description=f"Released reservation for failed call {call_id}: {reason}",
            )
            from backend.billing.pg_sync import pg_atomic_settle

            pg_atomic_settle(
                org_id,
                total_charge=Decimal("0"),
                reserved_amt=reserved_amt,
                currency=rec["currency"],
                call_id=call_id,
                idempotency_key=f"release_{call_id}",
                entry_type="call_refund",
                description=f"Released reservation for failed call {call_id}: {reason}",
                created_by=created_by,
            )
            return {"released": True, "duplicate": False, "charge": dict(rec), "wallet": self._serialize_wallet(w)}

    def finalize_call_charge(
        self,
        org_id: str,
        *,
        call_id: str,
        raw_seconds: int,
        provider_duration_seconds: int | None = None,
        connected: bool = True,
        failed: bool = False,
        failure_reason: str = "",
        provider: str = "livekit_sip",
        provider_call_id: str = "",
        campaign_id: str | None = None,
        agent_id: str | None = None,
        phone_number_id: str | None = None,
        lead_id: str | None = None,
        started_at: str | None = None,
        answered_at: str | None = None,
        ended_at: str | None = None,
        llm_tokens: int = 0,
        stt_seconds: int = 0,
        tts_chars: int = 0,
        sms_count: int = 0,
        idempotency_key: str | None = None,
        created_by: str = "system",
    ) -> dict[str, Any]:
        if failed:
            return self.release_call_reservation(org_id, call_id, reason=failure_reason or "provider_failed", created_by=created_by)

        final_idem = idempotency_key or f"callfin_{call_id}"
        with self._org_lock(org_id):
            existing_final = next(
                (c for c in self._call_charges.values()
                 if c["org_id"] == org_id and c["call_id"] == call_id and c["status"] == "completed"),
                None,
            )
            if existing_final:
                return {"charge": dict(existing_final), "duplicate": True, "wallet": self.get_wallet(org_id)}

            rec = next((c for c in self._call_charges.values() if c["org_id"] == org_id and c["call_id"] == call_id), None)
            settings = self.get_org_settings(org_id)
            pricing = self.get_active_pricing(org_id)
            sub = self.get_subscription(org_id)
            plan = self.get_plan(sub["plan_code"])
            cur = (rec or {}).get("currency") or settings.get("currency", "INR")

            # Determine remaining included minutes before this call
            used_seconds_so_far = sum(
                int(c.get("billable_seconds") or 0)
                for c in self._call_charges.values()
                if c["org_id"] == org_id and c["status"] == "completed"
            )
            included_seconds = int(plan.get("included_minutes") or 0) * 60
            within_included = used_seconds_so_far < included_seconds

            breakdown = calculate_call_cost_breakdown(
                raw_seconds=raw_seconds,
                pricing=pricing,
                currency=cur,
                connected=connected,
                provider_duration_seconds=provider_duration_seconds,
                plan=plan,
                within_included_minutes=within_included,
                sms_count=sms_count,
            )

            total_charge = quantize_money(breakdown["total_charge"])
            reserved_amt = quantize_money((rec or {}).get("reserved_amount", "0"))
            w = self._ensure_wallet_locked(org_id)
            avail_before = quantize_money(w["available_balance"])

            # Release unused reservation OR capture difference
            released_amt = Decimal("0.0000")
            if reserved_amt >= total_charge:
                released_amt = quantize_money(reserved_amt - total_charge)
                w["available_balance"] = quantize_money(avail_before + released_amt)
                w["reserved_balance"] = quantize_money(max(Decimal("0"), w["reserved_balance"] - reserved_amt))
            else:
                extra_needed = quantize_money(total_charge - reserved_amt)
                w["reserved_balance"] = quantize_money(max(Decimal("0"), w["reserved_balance"] - reserved_amt))
                w["available_balance"] = quantize_money(avail_before - extra_needed)

            w["updated_at"] = _utc_iso()
            avail_after = quantize_money(w["available_balance"])

            # Immutable ledger entries
            if total_charge > Decimal("0") or reserved_amt > Decimal("0"):
                desc = (
                    f"Call {call_id} ({breakdown['billable_seconds']}s via {provider}); "
                    f"reserved {dec_str(reserved_amt)}, released {dec_str(released_amt)}"
                )
                self._append_ledger_locked(
                    org_id=org_id,
                    entry_type="call_charge",
                    amount=-total_charge,
                    currency=cur,
                    balance_before=avail_before,
                    balance_after=avail_after,
                    reference_type="call",
                    reference_id=call_id,
                    idempotency_key=f"charge_{final_idem}",
                    created_by=created_by,
                    description=desc,
                    provider_metadata={"provider": provider, "provider_call_id": provider_call_id},
                )
                from backend.billing.pg_sync import pg_atomic_settle

                pg_atomic_settle(
                    org_id,
                    total_charge=total_charge,
                    reserved_amt=reserved_amt,
                    currency=cur,
                    call_id=call_id,
                    idempotency_key=f"charge_{final_idem}",
                    entry_type="call_charge",
                    description=desc,
                    created_by=created_by,
                )

            if breakdown["billable_seconds"] > 0:
                self.record_usage(org_id, "call_seconds", float(breakdown["billable_seconds"]), call_id=call_id)
            if llm_tokens > 0:
                self.record_usage(org_id, "llm_tokens", float(llm_tokens), call_id=call_id)
            if stt_seconds > 0:
                self.record_usage(org_id, "stt_seconds", float(stt_seconds), call_id=call_id)
            if tts_chars > 0:
                self.record_usage(org_id, "tts_chars", float(tts_chars), call_id=call_id)

            charge_obj = rec or {
                "id": str(uuid.uuid4()),
                "org_id": org_id,
                "call_id": call_id,
                "idempotency_key": final_idem,
                "created_at": _utc_iso(),
            }
            charge_obj.update(
                {
                    "campaign_id": campaign_id or charge_obj.get("campaign_id"),
                    "agent_id": agent_id or charge_obj.get("agent_id"),
                    "phone_number_id": phone_number_id or charge_obj.get("phone_number_id"),
                    "lead_id": lead_id or charge_obj.get("lead_id"),
                    "provider": provider,
                    "provider_call_id": provider_call_id,
                    "started_at": started_at or charge_obj.get("started_at") or _utc_iso(),
                    "answered_at": answered_at or (_utc_iso() if connected else None),
                    "ended_at": ended_at or _utc_iso(),
                    "raw_seconds": breakdown["raw_seconds"],
                    "billable_seconds": breakdown["billable_seconds"],
                    "billable_minutes": str(breakdown["billable_minutes"]),
                    "rounding_policy": breakdown["rounding_policy"],
                    "voice_cost": dec_str(breakdown["voice_cost"]),
                    "stt_cost": dec_str(breakdown["stt_cost"]),
                    "tts_cost": dec_str(breakdown["tts_cost"]),
                    "llm_cost": dec_str(breakdown["llm_cost"]),
                    "telephony_cost": dec_str(breakdown["telephony_cost"]),
                    "provider_cost": dec_str(breakdown["provider_cost"]),
                    "platform_charge": dec_str(breakdown["platform_charge"]),
                    "tax_amount": dec_str(breakdown["tax_amount"]),
                    "total_charge": str(total_charge),
                    "total_charge_display": dec_str(total_charge),
                    "reserved_amount": str(reserved_amt),
                    "released_amount": str(released_amt),
                    "currency": cur,
                    "status": "completed",
                    "updated_at": _utc_iso(),
                }
            )
            self._call_charges[charge_obj["id"]] = charge_obj
            self._call_charge_idem[(org_id, charge_obj["idempotency_key"])] = charge_obj["id"]
            return {"charge": dict(charge_obj), "duplicate": False, "wallet": self._serialize_wallet(w)}

    # ─── Phone Number Pricing & Purchase / Sarvam Import Separation ───────────
    def get_number_pricing(self, org_id: str) -> dict[str, Any]:
        settings = self.get_org_settings(org_id)
        pricing = self.get_active_pricing(org_id)
        cur = settings.get("currency", "INR")
        return {
            "currency": cur,
            "providers": [
                {
                    "provider": "sarvam_vobiz",
                    "label": "Sarvam Samvaad / Vobiz",
                    "supports_purchase": False,
                    "import_only": True,
                    "rental_verified": False,
                    "monthly_rental": None,
                    "setup_fee": None,
                    "message": "Number purchase occurs in Sarvam Console. Import already-owned Sarvam numbers here using E.164 format.",
                },
                {
                    "provider": "twilio",
                    "label": "Twilio Voice DID",
                    "supports_purchase": bool(os.environ.get("TWILIO_ACCOUNT_SID") and os.environ.get("TWILIO_AUTH_TOKEN")),
                    "import_only": False,
                    "rental_verified": True,
                    "monthly_rental": dec_str(pricing["number_rental_inr"] if cur == "INR" else pricing["number_rental_usd"]),
                    "setup_fee": dec_str("0.00"),
                    "tax_rate_pct": pricing.get("tax_rate_pct", "18.00"),
                    "message": "Purchase verified via Twilio API with balance reservation." if os.environ.get("TWILIO_ACCOUNT_SID") else "Configure TWILIO_ACCOUNT_SID/TWILIO_AUTH_TOKEN or import an existing DID.",
                },
                {
                    "provider": "telnyx",
                    "label": "Telnyx Voice DID",
                    "supports_purchase": bool(os.environ.get("TELNYX_API_KEY")),
                    "import_only": False,
                    "rental_verified": True,
                    "monthly_rental": dec_str(pricing["number_rental_inr"] if cur == "INR" else pricing["number_rental_usd"]),
                    "setup_fee": dec_str("0.00"),
                    "tax_rate_pct": pricing.get("tax_rate_pct", "18.00"),
                    "message": "Purchase verified via Telnyx API with balance reservation." if os.environ.get("TELNYX_API_KEY") else "Configure TELNYX_API_KEY or import an existing DID.",
                },
            ],
        }

    def purchase_number_with_reservation(
        self,
        org_id: str,
        *,
        provider: str,
        country: str,
        e164_number: str | None,
        area_code: str | None,
        assigned_agent_id: str | None,
        confirmed: bool,
        idempotency_key: str | None,
        actor: dict[str, str],
        provision_fn: Any,
    ) -> dict[str, Any]:
        if provider == "sarvam_vobiz":
            raise BillingError(
                "Sarvam number purchase is not supported. Purchase the number in Sarvam Console and import it via Phone Numbers.",
                status_code=400,
                code="sarvam_import_only",
            )
        if not confirmed:
            raise BillingError("Explicit confirmation is required before purchasing a phone number", status_code=400, code="confirmation_required")

        settings = self.get_org_settings(org_id)
        pricing = self.get_active_pricing(org_id)
        cur = settings.get("currency", "INR")
        rental_amt = quantize_display(pricing["number_rental_inr"] if cur == "INR" else pricing["number_rental_usd"])
        tax_rate = to_decimal(pricing.get("tax_rate_pct", "0"))
        tax_amt = quantize_display(rental_amt * (tax_rate / Decimal("100"))) if pricing.get("tax_display_mode") == "exclusive" else Decimal("0.00")
        total_amt = quantize_money(rental_amt + tax_amt)
        idem = idempotency_key or f"numbuy_{org_id[:8]}_{uuid.uuid4().hex[:10]}"

        with self._org_lock(org_id):
            w = self._ensure_wallet_locked(org_id)
            avail = quantize_money(w["available_balance"])
            if avail + quantize_money(w["credit_limit"]) < total_amt:
                raise BillingError("Insufficient wallet balance to purchase phone number", status_code=402, code="insufficient_balance")
            w["available_balance"] = quantize_money(avail - total_amt)
            w["reserved_balance"] = quantize_money(w["reserved_balance"] + total_amt)
            w["updated_at"] = _utc_iso()

        # Call external telephony provider OUTSIDE/WITH safe rollback if it fails
        prov_res = provision_fn(country=country, area_code=area_code, e164_number=e164_number)
        if not prov_res.get("purchased") or not prov_res.get("e164_number"):
            with self._org_lock(org_id):
                w = self._ensure_wallet_locked(org_id)
                w["available_balance"] = quantize_money(w["available_balance"] + total_amt)
                w["reserved_balance"] = quantize_money(max(Decimal("0"), w["reserved_balance"] - total_amt))
                w["updated_at"] = _utc_iso()
            raise BillingError(
                str(prov_res.get("limitation") or "Provider failed to confirm number purchase; reservation released."),
                status_code=400,
                code="number_purchase_failed",
            )

        charge_id = str(uuid.uuid4())
        with self._org_lock(org_id):
            w = self._ensure_wallet_locked(org_id)
            before = quantize_money(w["available_balance"] + total_amt)
            after = quantize_money(w["available_balance"])
            w["reserved_balance"] = quantize_money(max(Decimal("0"), w["reserved_balance"] - total_amt))
            w["updated_at"] = _utc_iso()
            self._append_ledger_locked(
                org_id=org_id,
                entry_type="number_purchase",
                amount=-total_amt,
                currency=cur,
                balance_before=before,
                balance_after=after,
                reference_type="phone_number",
                reference_id=prov_res["e164_number"],
                idempotency_key=f"numchg_{idem}",
                created_by=actor.get("email", ""),
                description=f"Purchased {prov_res['e164_number']} via {provider}",
            )
            num_charge = {
                "id": charge_id,
                "org_id": org_id,
                "phone_number_id": prov_res.get("number_id"),
                "e164_number": prov_res["e164_number"],
                "provider": provider,
                "charge_type": "purchase",
                "setup_amount": "0.00",
                "rental_amount": dec_str(rental_amt),
                "tax_amount": dec_str(tax_amt),
                "total_amount": dec_str(total_amt),
                "currency": cur,
                "status": "completed",
                "provider_order_id": str(prov_res.get("provider_sid") or ""),
                "idempotency_key": idem,
                "created_at": _utc_iso(),
            }
            self._number_charges[charge_id] = num_charge

        self.log_audit(
            org_id=org_id,
            actor_user_id=actor.get("user_id", ""),
            actor_email=actor.get("email", ""),
            actor_role=actor.get("role", ""),
            action="number.purchased",
            target_type="phone_number",
            target_id=prov_res["e164_number"],
            details={"provider": provider, "total_amount": dec_str(total_amt), "currency": cur},
        )
        return {"number": prov_res.get("number"), "charge": num_charge, "wallet": self.get_wallet(org_id)}

    def purchase_pool_number(
        self,
        org_id: str,
        *,
        number_id: str,
        assigned_agent_id: str | None,
        payment_mode: str,
        confirmed: bool,
        idempotency_key: str | None,
        actor: dict[str, str],
    ) -> dict[str, Any]:
        from backend.telephony import phone_number_store

        if not confirmed:
            raise BillingError("Explicit confirmation is required before purchasing a phone number", status_code=400, code="confirmation_required")

        pool_num = phone_number_store.get_pool_number(number_id)
        if not pool_num:
            raise BillingError("Pool phone number not found", status_code=404, code="pool_number_not_found")
        if not pool_num.get("available_for_purchase"):
            raise BillingError("This phone number has already been purchased", status_code=409, code="pool_number_unavailable")

        # Authoritative tax-inclusive flat ₹549/mo price (never trust frontend price)
        price_amt = quantize_display(pool_num.get("pool_price_inr") or "549.00")
        cur = "INR"
        idem = idempotency_key or f"pool_{org_id[:8]}_{number_id[:8]}_{uuid.uuid4().hex[:8]}"

        use_wallet = False
        if payment_mode != "razorpay":
            with self._org_lock(org_id):
                w = self._ensure_wallet_locked(org_id)
                avail = quantize_money(w["available_balance"])
                if avail + quantize_money(w["credit_limit"]) >= price_amt:
                    w["available_balance"] = quantize_money(avail - price_amt)
                    w["reserved_balance"] = quantize_money(w["reserved_balance"] + price_amt)
                    w["updated_at"] = _utc_iso()
                    use_wallet = True

        if use_wallet:
            try:
                claimed = phone_number_store.claim_pool_number(
                    number_id,
                    org_id,
                    assigned_agent_id=assigned_agent_id,
                )
            except ValueError as exc:
                with self._org_lock(org_id):
                    w = self._ensure_wallet_locked(org_id)
                    w["available_balance"] = quantize_money(w["available_balance"] + price_amt)
                    w["reserved_balance"] = quantize_money(max(Decimal("0"), w["reserved_balance"] - price_amt))
                    w["updated_at"] = _utc_iso()
                raise BillingError(str(exc), status_code=409, code="pool_claim_conflict") from exc

            charge_id = str(uuid.uuid4())
            with self._org_lock(org_id):
                w = self._ensure_wallet_locked(org_id)
                before = quantize_money(w["available_balance"] + price_amt)
                after = quantize_money(w["available_balance"])
                w["reserved_balance"] = quantize_money(max(Decimal("0"), w["reserved_balance"] - price_amt))
                w["updated_at"] = _utc_iso()
                self._append_ledger_locked(
                    org_id=org_id,
                    entry_type="number_purchase",
                    amount=-price_amt,
                    currency=cur,
                    balance_before=before,
                    balance_after=after,
                    reference_type="phone_number",
                    reference_id=claimed["e164_number"],
                    idempotency_key=f"poolchg_{idem}",
                    created_by=actor.get("email", ""),
                    description=f"Purchased Voicely pool number {claimed['e164_number']} (₹{dec_str(price_amt)}/mo flat)",
                )
                num_charge = {
                    "id": charge_id,
                    "org_id": org_id,
                    "phone_number_id": claimed["id"],
                    "e164_number": claimed["e164_number"],
                    "provider": claimed.get("provider", "sarvam_vobiz"),
                    "charge_type": "purchase",
                    "setup_amount": "0.00",
                    "rental_amount": dec_str(price_amt),
                    "tax_amount": "0.00",
                    "total_amount": dec_str(price_amt),
                    "currency": cur,
                    "status": "completed",
                    "provider_order_id": "",
                    "idempotency_key": idem,
                    "created_at": _utc_iso(),
                }
                self._number_charges[charge_id] = num_charge

            self.log_audit(
                org_id=org_id,
                actor_user_id=actor.get("user_id", ""),
                actor_email=actor.get("email", ""),
                actor_role=actor.get("role", ""),
                action="number.pool_purchased",
                target_type="phone_number",
                target_id=claimed["e164_number"],
                details={"total_amount": dec_str(price_amt), "currency": cur, "payment_via": "wallet"},
            )
            return {
                "mode": "wallet",
                "purchased": True,
                "number": claimed,
                "charge": num_charge,
                "wallet": self.get_wallet(org_id),
            }

        gw = self.get_provider("razorpay")
        if not gw.is_configured():
            raise BillingError(
                f"Insufficient wallet balance (₹{dec_str(price_amt)} required). Add credits or configure Razorpay checkout.",
                status_code=402,
                code="insufficient_balance",
            )
        try:
            customer = self._ensure_customer(org_id, "razorpay", actor.get("email", ""), f"Org {org_id[:8]}")
            checkout_res = gw.create_checkout_session(
                org_id,
                checkout_type="wallet_topup",
                plan_code=None,
                amount=price_amt,
                currency=cur,
                customer_id=customer["provider_customer_id"],
                idempotency_key=idem,
            )
        except PaymentProviderError as exc:
            raise BillingError(str(exc), status_code=502, code="gateway_checkout_error") from exc

        tx_id = str(uuid.uuid4())
        tx_meta = {
            **checkout_res,
            "pool_number_id": number_id,
            "e164_number": pool_num["e164_number"],
            "assigned_agent_id": assigned_agent_id,
        }
        tx = {
            "id": tx_id,
            "org_id": org_id,
            "provider": "razorpay",
            "transaction_type": "pool_number_purchase",
            "provider_transaction_id": str(checkout_res.get("order_id") or ""),
            "provider_order_id": str(checkout_res.get("order_id") or ""),
            "amount": dec_str(price_amt),
            "currency": cur,
            "status": "pending",
            "plan_code": "",
            "idempotency_key": idem,
            "provider_metadata": tx_meta,
            "created_at": _utc_iso(),
            "updated_at": _utc_iso(),
        }
        with self._global_lock:
            self._transactions[tx_id] = tx
            self._tx_idem[idem] = tx_id
        return {
            "mode": "razorpay_checkout",
            "purchased": False,
            "requires_payment": True,
            "price_inr": dec_str(price_amt),
            "currency": cur,
            "transaction": tx,
            "checkout": checkout_res,
        }

    # ─── Usage Metering, Filtered Analytics & Billing Summary ─────────────────
    def record_usage(self, org_id: str, metric_type: str, quantity: float, call_id: str | None = None) -> dict[str, Any]:
        rec = {
            "id": str(uuid.uuid4()),
            "org_id": org_id,
            "metric_type": metric_type,
            "quantity": float(quantity),
            "call_id": call_id,
            "recorded_at": _utc_iso(),
        }
        supabase = get_saas_supabase()
        if supabase and self._is_uuid(org_id):
            try:
                result = supabase.table("usage_records").insert(
                    {"org_id": org_id, "metric_type": metric_type, "quantity": quantity, "call_id": call_id}
                ).execute()
                found = rows(result)
                if found:
                    rec = found[0]
            except Exception:
                pass
        with self._global_lock:
            self._usage.append(rec)
        return dict(rec)

    def get_summary(self, org_id: str) -> dict[str, Any]:
        sub = self.get_subscription(org_id)
        plan = self.get_plan(sub["plan_code"])
        wallet = self.get_wallet(org_id)
        pricing = self.get_active_pricing(org_id)
        settings = self.get_org_settings(org_id)

        with self._global_lock:
            usage_rows = [u for u in self._usage if u["org_id"] == org_id]
            call_charges = [c for c in self._call_charges.values() if c["org_id"] == org_id]
            num_charges = [n for n in self._number_charges.values() if n["org_id"] == org_id]

        raw_call_seconds = sum(float(u["quantity"]) for u in usage_rows if u["metric_type"] == "call_seconds")
        minutes_used = round(raw_call_seconds / 60.0, 2)
        llm_tokens = sum(int(float(u["quantity"])) for u in usage_rows if u["metric_type"] == "llm_tokens")
        included = int(plan["included_minutes"])
        remaining_minutes = max(0.0, round(included - minutes_used, 2))
        overage_mins = max(0.0, round(minutes_used - included, 2))
        overage_usd = round(overage_mins * float(to_decimal(plan["overage_per_min_usd"])), 4)
        overage_inr = round(overage_mins * float(to_decimal(plan["overage_per_min_inr"])), 2)

        completed_calls = [c for c in call_charges if c["status"] == "completed"]
        failed_calls = [c for c in call_charges if c["status"] == "failed"]
        total_connected_sec = sum(int(c.get("billable_seconds") or 0) for c in completed_calls)
        avg_duration_sec = round(total_connected_sec / len(completed_calls), 1) if completed_calls else 0.0
        total_provider_cost = sum((to_decimal(c.get("provider_cost", "0")) for c in completed_calls), Decimal("0"))
        total_platform_fees = sum((to_decimal(c.get("platform_charge", "0")) for c in completed_calls), Decimal("0"))
        total_call_charges = sum((to_decimal(c.get("total_charge", "0")) for c in completed_calls), Decimal("0"))
        total_number_charges = sum((to_decimal(n.get("total_amount", "0")) for n in num_charges if n["status"] == "completed"), Decimal("0"))

        cur = settings.get("currency", "INR")
        plan_monthly = to_decimal(plan["monthly_price_inr" if cur == "INR" else "monthly_price_usd"])
        estimated_bill = quantize_display(plan_monthly + total_call_charges + total_number_charges)

        return {
            "org_id": org_id,
            "currency": cur,
            "subscription": sub,
            "plan": plan,
            "wallet": wallet,
            "pricing": pricing,
            "settings": settings,
            "minutes_used": minutes_used,
            "included_minutes": included,
            "remaining_minutes": remaining_minutes,
            "overage_minutes": overage_mins,
            "estimated_overage_usd": overage_usd,
            "estimated_overage_inr": overage_inr,
            "current_estimated_bill": dec_str(estimated_bill),
            "llm_tokens_used": llm_tokens,
            "calls_this_month": len(completed_calls) + len(failed_calls),
            "connected_calls": len(completed_calls),
            "failed_calls": len(failed_calls),
            "avg_call_duration_seconds": avg_duration_sec,
            "total_connected_minutes": round(total_connected_sec / 60.0, 2),
            "provider_costs": dec_str(total_provider_cost),
            "platform_fees": dec_str(total_platform_fees),
            "call_charges_total": dec_str(total_call_charges),
            "number_rental_charges": dec_str(total_number_charges),
            "quota_exceeded": minutes_used > included,
            "recent_invoices": self.list_invoices(org_id, limit=10),
            "recent_payments": self.list_payments(org_id, limit=10),
            "recent_ledger": self.list_ledger(org_id, limit=15),
        }

    def get_usage_breakdown(
        self,
        org_id: str,
        *,
        start_date: str | None = None,
        end_date: str | None = None,
        agent_id: str | None = None,
        campaign_id: str | None = None,
        phone_number_id: str | None = None,
        lead_id: str | None = None,
        provider: str | None = None,
        outcome: str | None = None,
    ) -> dict[str, Any]:
        with self._global_lock:
            items = [dict(c) for c in self._call_charges.values() if c["org_id"] == org_id]
        if start_date:
            items = [c for c in items if c["created_at"][:10] >= start_date]
        if end_date:
            items = [c for c in items if c["created_at"][:10] <= end_date]
        if agent_id:
            items = [c for c in items if str(c.get("agent_id") or "") == agent_id]
        if campaign_id:
            items = [c for c in items if str(c.get("campaign_id") or "") == campaign_id]
        if phone_number_id:
            items = [c for c in items if str(c.get("phone_number_id") or "") == phone_number_id]
        if lead_id:
            items = [c for c in items if str(c.get("lead_id") or "") == lead_id]
        if provider:
            items = [c for c in items if str(c.get("provider") or "") == provider]
        if outcome:
            items = [c for c in items if str(c.get("status") or "") == outcome]

        total_sec = sum(int(c.get("billable_seconds") or 0) for c in items)
        total_min = (Decimal(total_sec) / Decimal(60)).quantize(Decimal("0.01")) if total_sec else Decimal("0.00")
        total_cost = sum((to_decimal(c.get("total_charge", "0")) for c in items), Decimal("0"))
        avg_cost_per_min = (total_cost / total_min).quantize(Decimal("0.01")) if total_min > Decimal("0") else None

        return {
            "org_id": org_id,
            "count": len(items),
            "total_billable_seconds": total_sec,
            "total_billable_minutes": float(total_min),
            "total_charge": dec_str(total_cost),
            "average_cost_per_minute": dec_str(avg_cost_per_min) if avg_cost_per_min is not None else None,
            "items": sorted(items, key=lambda x: x["created_at"], reverse=True),
        }

    def list_invoices(self, org_id: str, limit: int = 50) -> list[dict[str, Any]]:
        with self._global_lock:
            out = [dict(i) for i in self._invoices.values() if i["org_id"] == org_id]
        out.sort(key=lambda x: x["created_at"], reverse=True)
        return out[:limit]

    def get_invoice(self, org_id: str, invoice_id: str) -> dict[str, Any]:
        with self._global_lock:
            inv = self._invoices.get(invoice_id)
        if not inv or inv["org_id"] != org_id:
            raise BillingError("Invoice not found", status_code=404)
        return dict(inv)

    def list_payments(self, org_id: str, limit: int = 50) -> list[dict[str, Any]]:
        with self._global_lock:
            out = []
            for t in self._transactions.values():
                if t["org_id"] != org_id:
                    continue
                sanitized = dict(t)
                sanitized["provider_transaction_id"] = _mask_provider_id(t.get("provider_transaction_id", ""))
                sanitized["provider_order_id"] = _mask_provider_id(t.get("provider_order_id", ""))
                out.append(sanitized)
        out.sort(key=lambda x: x["created_at"], reverse=True)
        return out[:limit]

    def list_payment_methods(self, org_id: str) -> list[dict[str, Any]]:
        with self._global_lock:
            return [dict(pm) for pm in self._payment_methods.values() if pm["org_id"] == org_id]

    def check_quota(self, org_id: str) -> tuple[bool, str]:
        return self.can_use_paid_calls(org_id)

    def reset_for_tests(self) -> None:
        self.__init__()


billing_store = BillingStore()
