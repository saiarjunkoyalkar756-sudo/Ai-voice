"""Transactional PostgreSQL persistence & SELECT FOR UPDATE locking for Voicely Billing."""
from __future__ import annotations

from decimal import Decimal
import json
import logging
import os
import time
import uuid
from typing import Any

from backend.billing.models import quantize_money, to_decimal
from backend.supabase_store import get_saas_supabase, resolve_database_dsn

logger = logging.getLogger("voicely.billing.pg_sync")
_PG_COOLDOWN_UNTIL = 0.0


def pg_dsn() -> str | None:
    if not get_saas_supabase():
        return None
    dsn = resolve_database_dsn()
    return dsn or None


def _is_uuid(val: str | None) -> bool:
    try:
        uuid.UUID(str(val))
        return True
    except (ValueError, TypeError, AttributeError):
        return False


def _connect():
    global _PG_COOLDOWN_UNTIL
    dsn = pg_dsn()
    if not dsn or time.monotonic() < _PG_COOLDOWN_UNTIL:
        return None
    try:
        import psycopg2  # type: ignore

        return psycopg2.connect(dsn, connect_timeout=2)
    except Exception as exc:
        _PG_COOLDOWN_UNTIL = time.monotonic() + 60.0
        logger.warning("Direct PG billing sync unavailable (%s); falling back cleanly for 60s", exc)
        return None


def _ensure_wallet_row(cur: Any, org_id: str, currency: str = "INR") -> tuple[str, Decimal, Decimal, Decimal]:
    cur.execute(
        """
        INSERT INTO billing_wallets (org_id, currency)
        VALUES (%s, %s)
        ON CONFLICT (org_id) DO NOTHING
        """,
        (org_id, currency),
    )
    cur.execute(
        """
        SELECT id::text, available_balance, reserved_balance, credit_limit
        FROM billing_wallets
        WHERE org_id = %s
        FOR UPDATE
        """,
        (org_id,),
    )
    row = cur.fetchone()
    return str(row[0]), quantize_money(row[1]), quantize_money(row[2]), quantize_money(row[3])


def pg_load_wallet(org_id: str) -> dict[str, Any] | None:
    if not _is_uuid(org_id):
        return None
    conn = _connect()
    if not conn:
        return None
    try:
        with conn:
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT id::text, currency, available_balance, reserved_balance, credit_limit, low_balance_threshold, auto_recharge_enabled, auto_recharge_amount, status FROM billing_wallets WHERE org_id = %s",
                    (org_id,),
                )
                r = cur.fetchone()
                if not r:
                    return None
                return {
                    "id": r[0],
                    "org_id": org_id,
                    "currency": r[1],
                    "available_balance": to_decimal(r[2]),
                    "reserved_balance": to_decimal(r[3]),
                    "credit_limit": to_decimal(r[4]),
                    "low_balance_threshold": to_decimal(r[5]),
                    "auto_recharge_enabled": bool(r[6]),
                    "auto_recharge_amount": to_decimal(r[7]),
                    "status": r[8],
                }
    except Exception:
        return None
    finally:
        conn.close()


def pg_atomic_credit(
    org_id: str,
    *,
    delta_amt: Decimal,
    currency: str,
    entry: dict[str, Any],
) -> bool:
    if not _is_uuid(org_id):
        return False
    conn = _connect()
    if not conn:
        return False
    try:
        with conn:
            with conn.cursor() as cur:
                cur.execute("SELECT 1 FROM billing_ledger WHERE org_id = %s AND idempotency_key = %s", (org_id, entry["idempotency_key"]))
                if cur.fetchone():
                    return True
                wallet_id, avail, _, _ = _ensure_wallet_row(cur, org_id, currency)
                new_avail = quantize_money(avail + delta_amt)
                if new_avail < Decimal("0"):
                    raise ValueError("Insufficient wallet balance in Postgres transaction")
                cur.execute(
                    "UPDATE billing_wallets SET available_balance = %s, updated_at = NOW() WHERE id = %s",
                    (str(new_avail), wallet_id),
                )
                cur.execute(
                    """
                    INSERT INTO billing_ledger
                        (id, org_id, wallet_id, entry_type, amount, currency, balance_before, balance_after,
                         reference_type, reference_id, idempotency_key, created_by, description, provider_metadata)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                    ON CONFLICT (org_id, idempotency_key) DO NOTHING
                    """,
                    (
                        entry["id"],
                        org_id,
                        wallet_id,
                        entry["entry_type"],
                        str(quantize_money(delta_amt)),
                        currency,
                        str(avail),
                        str(new_avail),
                        entry["reference_type"],
                        entry["reference_id"],
                        entry["idempotency_key"],
                        entry["created_by"],
                        entry["description"],
                        json.dumps(entry.get("provider_metadata") or {}),
                    ),
                )
        return True
    except Exception:
        return False
    finally:
        conn.close()


def pg_atomic_reserve(
    org_id: str,
    *,
    reserve_amt: Decimal,
    currency: str,
    min_bal: Decimal,
    idempotency_key: str,
    ledger_id: str,
    charge_id: str,
    call_id: str,
    created_by: str,
) -> bool:
    if not _is_uuid(org_id):
        return False
    conn = _connect()
    if not conn:
        return False
    try:
        with conn:
            with conn.cursor() as cur:
                cur.execute("SELECT 1 FROM billing_call_charges WHERE org_id = %s AND idempotency_key = %s", (org_id, idempotency_key))
                if cur.fetchone():
                    return True
                wallet_id, avail, resv, credit_lim = _ensure_wallet_row(cur, org_id, currency)
                if (avail < min_bal and avail + credit_lim < reserve_amt) or (avail + credit_lim < reserve_amt):
                    raise ValueError("Insufficient wallet credits")
                new_avail = quantize_money(avail - reserve_amt)
                new_resv = quantize_money(resv + reserve_amt)
                cur.execute(
                    "UPDATE billing_wallets SET available_balance = %s, reserved_balance = %s, updated_at = NOW() WHERE id = %s",
                    (str(new_avail), str(new_resv), wallet_id),
                )
                cur.execute(
                    """
                    INSERT INTO billing_ledger
                        (id, org_id, wallet_id, entry_type, amount, currency, balance_before, balance_after,
                         reference_type, reference_id, idempotency_key, created_by, description)
                    VALUES (%s,%s,%s,'call_reservation',%s,%s,%s,%s,'call',%s,%s,%s,%s)
                    ON CONFLICT (org_id, idempotency_key) DO NOTHING
                    """,
                    (
                        ledger_id,
                        org_id,
                        wallet_id,
                        str(-reserve_amt),
                        currency,
                        str(avail),
                        str(new_avail),
                        call_id,
                        f"ledger_{idempotency_key}",
                        created_by,
                        f"Reserved credits for call {call_id}",
                    ),
                )
        return True
    except Exception:
        return False
    finally:
        conn.close()


def pg_atomic_settle(
    org_id: str,
    *,
    total_charge: Decimal,
    reserved_amt: Decimal,
    currency: str,
    call_id: str,
    idempotency_key: str,
    entry_type: str,
    description: str,
    created_by: str,
) -> bool:
    if not _is_uuid(org_id):
        return False
    conn = _connect()
    if not conn:
        return False
    try:
        with conn:
            with conn.cursor() as cur:
                wallet_id, avail, resv, _ = _ensure_wallet_row(cur, org_id, currency)
                if entry_type == "call_refund":
                    new_avail = quantize_money(avail + reserved_amt)
                    new_resv = quantize_money(max(Decimal("0"), resv - reserved_amt))
                    delta = reserved_amt
                else:
                    if reserved_amt >= total_charge:
                        released = quantize_money(reserved_amt - total_charge)
                        new_avail = quantize_money(avail + released)
                    else:
                        new_avail = quantize_money(avail - (total_charge - reserved_amt))
                    new_resv = quantize_money(max(Decimal("0"), resv - reserved_amt))
                    delta = -total_charge
                cur.execute(
                    "UPDATE billing_wallets SET available_balance = %s, reserved_balance = %s, updated_at = NOW() WHERE id = %s",
                    (str(new_avail), str(new_resv), wallet_id),
                )
                cur.execute(
                    """
                    INSERT INTO billing_ledger
                        (id, org_id, wallet_id, entry_type, amount, currency, balance_before, balance_after,
                         reference_type, reference_id, idempotency_key, created_by, description)
                    VALUES (%s,%s,%s,%s,%s,%s,%s,%s,'call',%s,%s,%s,%s)
                    ON CONFLICT (org_id, idempotency_key) DO NOTHING
                    """,
                    (
                        str(uuid.uuid4()),
                        org_id,
                        wallet_id,
                        entry_type,
                        str(delta),
                        currency,
                        str(avail),
                        str(new_avail),
                        call_id,
                        idempotency_key,
                        created_by,
                        description,
                    ),
                )
        return True
    except Exception:
        return False
    finally:
        conn.close()
