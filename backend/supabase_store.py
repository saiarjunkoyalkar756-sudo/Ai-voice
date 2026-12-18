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
def get_supabase_admin_client() -> Client | None:
    """Return a Supabase service-role client when credentials are configured (for FK/auth mirroring)."""
    in_pytest = bool(os.environ.get("PYTEST_CURRENT_TEST") or "pytest" in sys.modules)
    if in_pytest and os.environ.get("VOICELY_ALLOW_SUPABASE_IN_TESTS", "").lower() not in {"1", "true", "yes"}:
        return None
    url = (os.environ.get("SUPABASE_URL") or "").strip()
    key = (os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("SUPABASE_KEY") or "").strip()
    if not url or not key:
        return None
    try:
        return create_client(url, key)
    except Exception:
        logger.exception("Unable to initialise Supabase admin client")
        return None


@lru_cache(maxsize=1)
def get_saas_supabase() -> Client | None:
    # Tests use synthetic organization IDs and must never write to a real
    # Supabase project just because the developer's .env is loaded.
    in_pytest = bool(os.environ.get("PYTEST_CURRENT_TEST") or "pytest" in sys.modules)
    if in_pytest and os.environ.get("VOICELY_ALLOW_SUPABASE_IN_TESTS", "").lower() not in {"1", "true", "yes"}:
        return None
    if os.environ.get("SAAS_STORAGE_BACKEND", "memory").strip().lower() != "supabase":
        return None
    return get_supabase_admin_client()


def supabase_enabled() -> bool:
    return get_saas_supabase() is not None


def clear_saas_supabase_cache() -> None:
    get_saas_supabase.cache_clear()
    get_supabase_admin_client.cache_clear()


def rows(result: Any) -> list[dict[str, Any]]:
    return [dict(row) for row in (getattr(result, "data", None) or [])]


def sync_org_and_user(org: dict[str, Any], user: dict[str, Any], role: str = "owner") -> None:
    """Mirror local auth records into Supabase for FK-safe SaaS writes."""
    sync_orgs_and_users_batch(
        [org],
        [user],
        [{"org_id": org["id"], "user_id": user["id"], "role": role}],
    )


def _chunks(items: list[dict[str, Any]], size: int = 250):
    for i in range(0, len(items), size):
        yield items[i : i + size]


def ensure_org_in_supabase(org_id: str) -> None:
    """Ensure an organization exists in Supabase public.organizations before FK-dependent writes (e.g. agents)."""
    oid = str(org_id or "").strip()
    if not oid:
        return
    supabase = get_supabase_admin_client()
    if not supabase:
        return
    try:
        existing = supabase.table("organizations").select("id").eq("id", oid).limit(1).execute()
        if getattr(existing, "data", None):
            return
        from org_store import get_organization

        org = get_organization(oid)
        slug = (org or {}).get("slug", oid[:8])
        row = {
            "id": oid,
            "name": (org or {}).get("name", "Workspace"),
            "slug": slug,
            "status": (org or {}).get("status", "active"),
            "metadata": (org or {}).get("metadata") or {},
        }
        try:
            supabase.table("organizations").upsert([row], on_conflict="id").execute()
        except Exception:
            row["slug"] = f"{str(slug)[:40]}-{oid[:6]}"
            supabase.table("organizations").upsert([row], on_conflict="id").execute()
    except Exception as exc:
        logger.warning("Unable to mirror org %s to Supabase: %s", oid, exc)


def sync_orgs_and_users_batch(
    orgs: list[dict[str, Any]],
    users: list[dict[str, Any]],
    memberships: list[dict[str, Any]],
) -> None:
    """Bulk-mirror local auth records into Supabase using deduplicated batch upserts."""
    supabase = get_supabase_admin_client()
    if not supabase:
        return

    org_rows: dict[str, dict[str, Any]] = {}
    for org in orgs:
        oid = str(org.get("id") or "")
        if not oid:
            continue
        org_rows[oid] = {
            "id": oid,
            "name": org.get("name", "Workspace"),
            "slug": org.get("slug", oid[:8]),
            "status": org.get("status", "active"),
            "metadata": org.get("metadata") or {},
        }

    user_rows: dict[str, dict[str, Any]] = {}
    for user in users:
        uid = str(user.get("id") or "")
        if not uid:
            continue
        user_rows[uid] = {
            "id": uid,
            "email": user["email"],
            "password_hash": user.get("password_hash", ""),
            "display_name": user.get("display_name", ""),
            "is_superadmin": bool(user.get("is_superadmin", False)),
            "is_active": True,
        }

    member_rows: dict[tuple[str, str], dict[str, Any]] = {}
    for mem in memberships:
        oid = str(mem.get("org_id") or "")
        uid = str(mem.get("user_id") or "")
        if oid and uid:
            member_rows[(oid, uid)] = {
                "org_id": oid,
                "user_id": uid,
                "role": mem.get("role", "member"),
            }

    for batch in _chunks(list(org_rows.values())):
        try:
            supabase.table("organizations").upsert(batch, on_conflict="id").execute()
        except Exception as exc:
            logger.warning("Org batch upsert conflict, falling back to per-row: %s", exc)
            for row in batch:
                try:
                    supabase.table("organizations").upsert([row], on_conflict="id").execute()
                except Exception:
                    try:
                        r2 = {**row, "slug": f"{str(row.get('slug', 'org'))[:40]}-{str(row['id'])[:6]}"}
                        supabase.table("organizations").upsert([r2], on_conflict="id").execute()
                    except Exception:
                        pass
    for batch in _chunks(list(user_rows.values())):
        try:
            supabase.table("users").upsert(batch, on_conflict="id").execute()
        except Exception as exc:
            logger.warning("User batch upsert conflict, falling back to per-row: %s", exc)
            for row in batch:
                try:
                    supabase.table("users").upsert([row], on_conflict="id").execute()
                except Exception:
                    pass
    for batch in _chunks(list(member_rows.values())):
        try:
            supabase.table("org_members").upsert(batch, on_conflict="org_id,user_id").execute()
        except Exception as exc:
            logger.warning("Member batch upsert conflict, falling back to per-row: %s", exc)
            for row in batch:
                try:
                    supabase.table("org_members").upsert([row], on_conflict="org_id,user_id").execute()
                except Exception:
                    pass
