"""Voice cloning consent, verification, revocation, and audit module."""
from __future__ import annotations

import logging
import threading
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from backend.supabase_store import get_saas_supabase, rows, supabase_enabled

logger = logging.getLogger(__name__)

_consent_store: Dict[str, List[dict]] = {}
_audit_store: Dict[str, List[dict]] = {}
_store_lock = threading.Lock()


def _org_key(org_id: str) -> str:
    return f"org:{org_id}"


def _is_supabase_available() -> bool:
    return supabase_enabled()


def list_consent_records(org_id: str) -> List[dict]:
    if _is_supabase_available():
        try:
            sb = get_saas_supabase()
            if sb:
                result = sb.table("voice_consent_records").select("*").eq("org_id", org_id).execute()
                db_rows = rows(result)
                with _store_lock:
                    _consent_store[_org_key(org_id)] = db_rows
                return db_rows
        except Exception as e:
            logger.warning("Consent records Supabase read failed: %s", e)
    with _store_lock:
        return [dict(r) for r in _consent_store.get(_org_key(org_id), [])]


def has_active_consent(org_id: str, consent_record_id: str) -> bool:
    for rec in list_consent_records(org_id):
        if str(rec.get("id")) == str(consent_record_id) and not rec.get("consent_revoked_at"):
            return True
    return False


def create_consent_record(
    org_id: str,
    user_id: str,
    consent_text: str,
    consent_version: str = "1.0",
    ip_address: str = "",
    user_agent: str = "",
) -> dict:
    record_id = str(uuid.uuid4())
    now_iso = datetime.now(timezone.utc).isoformat()
    record = {
        "id": record_id,
        "org_id": org_id,
        "user_id": user_id,
        "consent_text": consent_text,
        "consent_version": consent_version,
        "consent_given_at": now_iso,
        "consent_revoked_at": None,
        "ip_address": ip_address,
        "user_agent": user_agent,
    }
    if _is_supabase_available():
        try:
            sb = get_saas_supabase()
            if sb:
                sb.table("voice_consent_records").insert(record).execute()
                return record
        except Exception as e:
            logger.warning("Consent record Supabase insert failed: %s", e)
    with _store_lock:
        _consent_store.setdefault(_org_key(org_id), []).append(record)
    return record


def revoke_consent(org_id: str, consent_id: str, actor: str) -> bool:
    now_iso = datetime.now(timezone.utc).isoformat()
    updated = False
    with _store_lock:
        for rec in _consent_store.get(_org_key(org_id), []):
            if str(rec.get("id")) == str(consent_id) and not rec.get("consent_revoked_at"):
                rec["consent_revoked_at"] = now_iso
                updated = True
    if _is_supabase_available():
        try:
            sb = get_saas_supabase()
            if sb:
                sb.table("voice_consent_records").update({"consent_revoked_at": now_iso}).eq("org_id", org_id).eq("id", consent_id).execute()
                updated = True
        except Exception as e:
            logger.warning("Consent revoke Supabase update failed: %s", e)
    if updated:
        create_clone_audit_log(org_id, "revoke", actor, details={"consent_id": consent_id})
    return updated


def list_voice_clone_audit_logs(org_id: str) -> List[dict]:
    if _is_supabase_available():
        try:
            sb = get_saas_supabase()
            if sb:
                result = sb.table("voice_clone_audit_logs").select("*").eq("org_id", org_id).execute()
                db_rows = rows(result)
                with _store_lock:
                    _audit_store[_org_key(org_id)] = db_rows
                return db_rows
        except Exception as e:
            logger.warning("Clone audit logs Supabase read failed: %s", e)
    with _store_lock:
        return [dict(r) for r in _audit_store.get(_org_key(org_id), [])]


def create_clone_audit_log(
    org_id: str,
    action: str,
    actor: str,
    voice_profile_id: str = "",
    details: Optional[dict] = None,
) -> dict:
    log_id = str(uuid.uuid4())
    now_iso = datetime.now(timezone.utc).isoformat()
    log = {
        "id": log_id,
        "org_id": org_id,
        "action": action,
        "actor": actor,
        "voice_profile_id": voice_profile_id,
        "details": details or {},
        "created_at": now_iso,
    }
    if _is_supabase_available():
        try:
            sb = get_saas_supabase()
            if sb:
                sb.table("voice_clone_audit_logs").insert(log).execute()
                return log
        except Exception as e:
            logger.warning("Clone audit log Supabase insert failed: %s", e)
    with _store_lock:
        _audit_store.setdefault(_org_key(org_id), []).append(log)
    return log


__all__ = [
    "list_consent_records",
    "has_active_consent",
    "create_consent_record",
    "revoke_consent",
    "list_voice_clone_audit_logs",
    "create_clone_audit_log",
]
