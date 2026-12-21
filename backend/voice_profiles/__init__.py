"""Voice profiles store: Supabase + in-memory fallback.

Thread-safe store for voice profiles with tenant isolation.
Profiles are scoped to org_id; customers can only manage their own.
Provides both Supabase persistence and in-memory store for development/test.
"""
from __future__ import annotations

import json
import threading
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import logging

from providers.manager.provider_registry import get_available_tts_providers
from backend.supabase_store import get_saas_supabase, rows, supabase_enabled
from backend.tenancy import get_request_org_id

logger = logging.getLogger(__name__)

# ── In-memory store (development/test fallback) ──────────────────────────
_store: Dict[str, List[dict]] = {}
_store_lock = threading.Lock()

# Soft-delete tracking
_deleted: Dict[str, set] = {}
_deleted_lock = threading.Lock()

DEFAULT_PROVIDER = "gemini"


def _org_key(org_id: str) -> str:
    return f"org:{org_id}"


def _is_supabase_available() -> bool:
    return supabase_enabled()


def list_profiles(org_id: str) -> List[dict]:
    """Return all profiles for an org (soft-deleted excluded)."""
    # Try Supabase first if configured
    if _is_supabase_available():
        try:
            sb = get_saas_supabase()
            if sb:
                result = sb.table("voice_profiles")\
                    .select("*")\
                    .eq("org_id", org_id)\
                    .is_("deleted_at", "null")\
                    .execute()
                db_rows = rows(result)
                # Sync in-memory from DB
                with _store_lock:
                    _store[_org_key(org_id)] = db_rows
                # Return DB rows (filter further below)
                with _deleted_lock:
                    del_set = _deleted.get(_org_key(org_id), set()).copy()
                return [p for p in db_rows if p.get("id") not in del_set]
        except Exception as e:
            logger.warning("Voice profiles Supabase read failed, falling back to memory: %s", e)

    # Fallback to in-memory
    with _store_lock:
        items = _store.get(_org_key(org_id), []).copy()
    with _deleted_lock:
        del_set = _deleted.get(_org_key(org_id), set()).copy()
    return [p for p in items if p.get("id") not in del_set]


def get_profile(org_id: str, profile_id: str) -> Optional[dict]:
    """Return a single profile by id, or None if not found (or deleted)."""
    # Try Supabase first
    if _is_supabase_available():
        try:
            sb = get_saas_supabase()
            if sb:
                result = sb.table("voice_profiles")\
                    .select("*")\
                    .eq("org_id", org_id)\
                    .eq("id", profile_id)\
                    .execute()
                db_rows = rows(result)
                if db_rows:
                    with _deleted_lock:
                        del_set = _deleted.get(_org_key(org_id), set())
                    if db_rows[0].get("id") not in del_set:
                        return dict(db_rows[0])
        except Exception as e:
            logger.warning("Voice profile Supabase read failed, falling back to memory: %s", e)

    # Fallback to in-memory
    with _store_lock:
        items = _store.get(_org_key(org_id), [])
    with _deleted_lock:
        del_set = _deleted.get(_org_key(org_id), set())
    for p in items:
        if p.get("id") == profile_id and p.get("id") not in del_set:
            return dict(p)
    return None


def create_profile(org_id: str, name: str, provider: str, **kwargs) -> dict:
    """Create a new voice profile. Writes to Supabase if configured, otherwise memory."""
    profile_id = str(uuid.uuid4())
    now_iso = datetime.now(timezone.utc).isoformat()
    profile = {
        "id": profile_id,
        "org_id": org_id,
        "name": name,
        "provider": provider,
        "provider_voice_id": kwargs.get("provider_voice_id"),
        "voice_type": kwargs.get("voice_type", "standard"),
        "language": kwargs.get("language", "en"),
        "accent": kwargs.get("accent"),
        "consent_record_id": kwargs.get("consent_record_id"),
        "status": "active",
        "verification_status": kwargs.get("verification_status", "pending"),
        "created_at": now_iso,
        "updated_at": now_iso,
        "deleted_at": None,
    }

    if _is_supabase_available():
        try:
            sb = get_saas_supabase()
            if sb:
                sb.table("voice_profiles").insert(profile).execute()
                logger.info("Voice profile created in Supabase: %s", profile_id)
                # Refresh in-memory cache
                list_profiles(org_id)
                return profile
        except Exception as e:
            logger.warning("Voice profile Supabase insert failed, using memory: %s", e)

    # Memory fallback
    with _store_lock:
        _store.setdefault(_org_key(org_id), []).append(profile)
    return profile


def update_profile(org_id: str, profile_id: str, updates: dict) -> Optional[dict]:
    """Update a profile. Writes to Supabase if configured, otherwise memory."""
    now_iso = datetime.now(timezone.utc).isoformat()
    updates["updated_at"] = now_iso

    if _is_supabase_available():
        try:
            sb = get_saas_supabase()
            if sb:
                sb.table("voice_profiles")\
                    .update(updates)\
                    .eq("id", profile_id)\
                    .eq("org_id", org_id)\
                    .execute()
                logger.info("Voice profile updated in Supabase: %s", profile_id)
                return dict(updates)
        except Exception as e:
            logger.warning("Voice profile Supabase update failed, using memory: %s", e)

    # Memory fallback
    with _store_lock:
        items = _store.setdefault(_org_key(org_id), [])
        for p in items:
            if p.get("id") == profile_id:
                for k, v in updates.items():
                    p[k] = v
                return dict(p)
    return None


def soft_delete_profile(org_id: str, profile_id: str) -> bool:
    """Mark a profile as deleted (soft delete). Returns False if not owned by org."""
    if not get_profile(org_id, profile_id):
        return False
    if _is_supabase_available():
        try:
            sb = get_saas_supabase()
            if sb:
                sb.table("voice_profiles")\
                    .update({"deleted_at": datetime.now(timezone.utc).isoformat()})\
                    .eq("id", profile_id)\
                    .eq("org_id", org_id)\
                    .execute()
                logger.info("Voice profile soft-deleted in Supabase: %s", profile_id)
                with _deleted_lock:
                    _deleted.setdefault(_org_key(org_id), set()).add(profile_id)
                return True
        except Exception as e:
            logger.warning("Voice profile Supabase soft-delete failed, falling back to memory: %s", e)

    # Memory fallback
    with _deleted_lock:
        _deleted.setdefault(_org_key(org_id), set()).add(profile_id)
    return True


_assignments: Dict[str, str] = {}
_assignments_lock = threading.Lock()


def assign_voice_to_agent(org_id: str, agent_id: str, voice_profile_id: str) -> bool:
    """Record that an agent uses a voice profile (persisted in memory + Supabase)."""
    profile = get_profile(org_id, voice_profile_id)
    if not profile or profile.get("status") == "revoked":
        return False
    with _assignments_lock:
        _assignments[f"{org_id}:{agent_id}"] = voice_profile_id
    if _is_supabase_available():
        try:
            sb = get_saas_supabase()
            if sb:
                sb.table("voice_agent_assignments").upsert(
                    {
                        "org_id": org_id,
                        "agent_id": agent_id,
                        "voice_profile_id": voice_profile_id,
                        "updated_at": datetime.now(timezone.utc).isoformat(),
                    },
                    on_conflict="org_id,agent_id",
                ).execute()
        except Exception as e:
            logger.warning("Voice assignment Supabase upsert failed: %s", e)
    return True


def list_profiles_for_agent(org_id: str, agent_id: str) -> List[dict]:
    """Return voice profile(s) assigned to an agent for this org."""
    with _assignments_lock:
        assigned_id = _assignments.get(f"{org_id}:{agent_id}")
    profiles = list_profiles(org_id)
    if assigned_id:
        return [p for p in profiles if p.get("id") == assigned_id and p.get("status") == "active"]
    return [p for p in profiles if p.get("status") in ("active", "revoked")]


# ── Supabase schema (DDL) ────────────────────────────────────────────────

SUPRA_SCHEMA = """
-- voice_profiles table (created via migration 012; this DDL is for reference)

CREATE TABLE IF NOT EXISTS voice_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    provider TEXT NOT NULL DEFAULT 'gemini',
    voice_type TEXT NOT NULL DEFAULT 'standard' CHECK (voice_type IN ('standard', 'cloned', 'designed')),
    clone_type TEXT CHECK (clone_type IN ('instant', 'professional', 'local', NULL)),
    language TEXT NOT NULL DEFAULT 'en',
    accent TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'deleted')),
    verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'verified', 'failed', 'not_required')),
    consent_record_id UUID,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    deleted_at TIMESTAMPTZ
);

-- Row Level Security policies

-- Customers can read/write their own profiles
CREATE POLICY "Customers can read own profiles"
    ON voice_profiles FOR SELECT
    USING (org_id = current_setting('app.current_org_id')::uuid);

CREATE POLICY "Customers can update own profiles"
    ON voice_profiles FOR UPDATE
    USING (org_id = current_setting('app.current_org_id')::uuid);

CREATE POLICY "Customers can soft-delete own profiles"
    ON voice_profiles FOR UPDATE
    USING (org_id = current_setting('app.current_org_id')::uuid)
    WITH CHECK (org_id = current_setting('app.current_org_id')::uuid AND (NEW.status = 'revoked' OR NEW.status = 'active'));

-- Admins can manage all profiles
CREATE POLICY "Admins can manage all profiles"
    ON voice_profiles FOR ALL
    USING (is_admin());
"""


# ── Exports ──────────────────────────────────────────────────────────────

__all__ = [
    "list_profiles",
    "get_profile",
    "create_profile",
    "update_profile",
    "soft_delete_profile",
    "assign_voice_to_agent",
    "list_profiles_for_agent",
]
