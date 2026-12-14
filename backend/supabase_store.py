"""Shared optional Supabase persistence for the client SaaS modules.

The test suite and local development can continue using the in-memory stores.
Set ``SAAS_STORAGE_BACKEND=supabase`` in production to make the CRM, billing,
and usage modules durable.
"""
from __future__ import annotations

import logging
import os
import sys
from functools import lru_cache
from typing import Any

from supabase import Client, create_client

logger = logging.getLogger("voicely.saas-storage")


@lru_cache(maxsize=1)
def get_saas_supabase() -> Client | None:
    # Tests use synthetic organization IDs and must never write to a real
    # Supabase project just because the developer's .env is loaded.
    in_pytest = bool(os.environ.get("PYTEST_CURRENT_TEST") or "pytest" in sys.modules)
    if in_pytest and os.environ.get("VOICELY_ALLOW_SUPABASE_IN_TESTS", "").lower() not in {"1", "true", "yes"}:
        return None
    if os.environ.get("SAAS_STORAGE_BACKEND", "memory").strip().lower() != "supabase":
        return None
    url = (os.environ.get("SUPABASE_URL") or "").strip()
    key = (os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("SUPABASE_KEY") or "").strip()
    if not url or not key:
        logger.warning("SAAS_STORAGE_BACKEND=supabase but Supabase credentials are missing")
        return None
    try:
        return create_client(url, key)
    except Exception:
        logger.exception("Unable to initialise SaaS Supabase client")
        return None


def supabase_enabled() -> bool:
    return get_saas_supabase() is not None


def clear_saas_supabase_cache() -> None:
    get_saas_supabase.cache_clear()


def rows(result: Any) -> list[dict[str, Any]]:
    return [dict(row) for row in (getattr(result, "data", None) or [])]


def sync_org_and_user(org: dict[str, Any], user: dict[str, Any], role: str = "owner") -> None:
    """Mirror local auth records into Supabase for FK-safe SaaS writes."""
    supabase = get_saas_supabase()
    if not supabase:
        return
    supabase.table("organizations").upsert(
        {
            "id": org["id"],
            "name": org.get("name", "Workspace"),
            "slug": org.get("slug", org["id"][:8]),
            "status": org.get("status", "active"),
            "metadata": org.get("metadata") or {},
        },
        on_conflict="id",
    ).execute()
    supabase.table("users").upsert(
        {
            "id": user["id"],
            "email": user["email"],
            "password_hash": user.get("password_hash", ""),
            "display_name": user.get("display_name", ""),
            "is_superadmin": bool(user.get("is_superadmin", False)),
            "is_active": True,
        },
        on_conflict="id",
    ).execute()
    supabase.table("org_members").upsert(
        {"org_id": org["id"], "user_id": user["id"], "role": role},
        on_conflict="org_id,user_id",
    ).execute()
