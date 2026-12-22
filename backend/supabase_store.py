"""Shared optional Supabase persistence for the client SaaS modules.

The test suite and local development can continue using the in-memory stores.
Set ``SAAS_STORAGE_BACKEND=supabase`` in production to make the CRM, billing,
and usage modules durable.
"""
from __future__ import annotations

import logging
import os
import re
import sys
from functools import lru_cache
from typing import Any
from urllib.parse import urlparse

from supabase import Client, create_client

logger = logging.getLogger("voicely.saas-storage")

KNOWN_PRODUCTION_PROJECT_REFS: frozenset[str] = frozenset({"nxztbipouwesdiewsnkk"})
_PROJECT_REF_RE = re.compile(r"^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$")
_POOLER_HOST_RE = re.compile(r"^aws-\d+-[a-z0-9-]+\.pooler\.supabase\.com$")
_ROLE_RE = re.compile(r"^[a-z0-9_]+$")


def extract_supabase_project_ref(url: str | None) -> str:
    """Extract the Supabase project ref from https://<ref>.supabase.co URLs."""
    raw = (url or "").strip()
    if not raw or any(ch.isspace() for ch in raw):
        return ""
    try:
        parsed = urlparse(raw)
        if parsed.scheme.lower() != "https" or not parsed.hostname or parsed.username or parsed.password:
            return ""
        host = parsed.hostname.strip().lower()
    except Exception:
        return ""
    parts = host.split(".")
    if len(parts) == 3 and parts[1] == "supabase" and parts[2] == "co":
        ref = parts[0]
        if _PROJECT_REF_RE.match(ref):
            return ref
    return ""


def _production_refs(env: dict[str, str] | None = None) -> set[str]:
    src = env if env is not None else os.environ
    refs = set(KNOWN_PRODUCTION_PROJECT_REFS)
    extra = (src.get("PRODUCTION_SUPABASE_PROJECT_REF") or "").strip().lower()
    if extra:
        refs.add(extra)
    return refs


def resolve_supabase_config(env: dict[str, str] | None = None) -> tuple[str, str, str]:
    """Resolve (url, service_role_key, environment) with strict environment separation.

    - staging: requires STAGING_SUPABASE_URL + STAGING_SUPABASE_SERVICE_ROLE_KEY.
      NEVER falls back to production SUPABASE_* variables. Rejects known prod refs.
    - development: when SAAS_STORAGE_BACKEND=supabase, refuses known prod refs
      unless ALLOW_PROD_SUPABASE_IN_DEV=true is explicitly set.
    - production: reads SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY (fallback SUPABASE_KEY).
    """
    src = env if env is not None else os.environ
    environment = (src.get("ENVIRONMENT") or "development").strip().lower()
    prod_refs = _production_refs(src)

    if environment == "staging":
        url = (src.get("STAGING_SUPABASE_URL") or "").strip()
        key = (src.get("STAGING_SUPABASE_SERVICE_ROLE_KEY") or "").strip()
        if not url or not key:
            raise RuntimeError(
                "Staging requires STAGING_SUPABASE_URL and STAGING_SUPABASE_SERVICE_ROLE_KEY; "
                "refusing to fall back to production SUPABASE_* credentials."
            )
        ref = extract_supabase_project_ref(url)
        if not ref:
            raise RuntimeError(
                "Invalid or unsupported STAGING_SUPABASE_URL (expected https://<ref>.supabase.co); aborting."
            )
        if ref in prod_refs:
            raise RuntimeError(
                f"Staging URL points to production Supabase project '{ref}'; aborting."
            )
        return url, key, "staging"

    url = (src.get("SUPABASE_URL") or "").strip()
    key = (src.get("SUPABASE_SERVICE_ROLE_KEY") or src.get("SUPABASE_KEY") or "").strip()
    if environment == "development":
        ref = extract_supabase_project_ref(url)
        allow_prod = (src.get("ALLOW_PROD_SUPABASE_IN_DEV") or "").strip().lower() in {"1", "true", "yes"}
        if ref and ref in prod_refs and not allow_prod:
            if (src.get("SAAS_STORAGE_BACKEND") or "memory").strip().lower() == "supabase":
                raise RuntimeError(
                    f"Local development refuses to use production Supabase project '{ref}'. "
                    "Set SAAS_STORAGE_BACKEND=memory or configure a separate staging project."
                )
            # In memory mode, never return production credentials to admin-client mirroring either.
            return "", "", "development"
    return url, key, environment


def extract_database_project_ref(db_url: str | None) -> str:
    """Extract Supabase project ref from direct DB host (db.<ref>.supabase.co) or pooler user (<role>.<ref>).

    Returns empty string for malformed URLs, unexpected hosts, missing usernames,
    non-postgres schemes, unsupported ports/database names, or ambiguous project identities.
    """
    raw = (db_url or "").strip()
    if not raw or any(ch.isspace() for ch in raw):
        return ""
    try:
        u = urlparse(raw)
        port = u.port  # raises ValueError on invalid port
        scheme = (u.scheme or "").strip().lower()
        host = (u.hostname or "").strip().lower()
        user = (u.username or "").strip().lower()
        path = (u.path or "").strip()
    except Exception:
        return ""
    if scheme not in {"postgresql", "postgres"} or not host or not user:
        return ""
    if port not in (None, 5432, 6543):
        return ""
    if path not in ("", "/", "/postgres"):
        return ""

    # Direct connection: postgresql://postgres:<pw>@db.<ref>.supabase.co:5432/postgres
    host_parts = host.split(".")
    if len(host_parts) == 4 and host_parts[0] == "db" and host_parts[2] == "supabase" and host_parts[3] == "co":
        ref = host_parts[1]
        if not _PROJECT_REF_RE.match(ref):
            return ""
        # Reject ambiguous identity if username embeds a conflicting ref
        if "." in user:
            u_parts = user.split(".")
            if len(u_parts) != 2 or not _ROLE_RE.match(u_parts[0]) or u_parts[1] != ref:
                return ""
        return ref

    # Session / transaction pooler: postgresql://<role>.<ref>:<pw>@aws-0-<region>.pooler.supabase.com:(5432|6543)/postgres
    if _POOLER_HOST_RE.match(host):
        u_parts = user.split(".")
        if len(u_parts) != 2:
            return ""
        role, ref = u_parts
        if not _ROLE_RE.match(role) or not _PROJECT_REF_RE.match(ref):
            return ""
        return ref

    return ""


def resolve_database_dsn(env: dict[str, str] | None = None) -> str:
    """Resolve the environment-appropriate PostgreSQL DSN with strict isolation.

    - staging: reads ONLY STAGING_DATABASE_URL (never falls back to DATABASE_URL) and
      validates it against STAGING_SUPABASE_URL and known production refs when set.
    - development: refuses known production refs unless ALLOW_PROD_SUPABASE_IN_DEV=true.
    - production: reads DATABASE_URL.
    """
    src = env if env is not None else os.environ
    environment = (src.get("ENVIRONMENT") or "development").strip().lower()
    prod_refs = _production_refs(src)

    if environment == "staging":
        dsn = (src.get("STAGING_DATABASE_URL") or "").strip()
        if not dsn:
            return ""
        assert_safe_for_migrations(env=src, database_url=dsn)
        return dsn

    dsn = (src.get("DATABASE_URL") or "").strip()
    if not dsn:
        return ""
    if environment == "development":
        allow_prod = (src.get("ALLOW_PROD_SUPABASE_IN_DEV") or "").strip().lower() in {"1", "true", "yes"}
        ref = extract_database_project_ref(dsn)
        if not allow_prod and (
            (ref and ref in prod_refs) or any(pref and pref in dsn.lower() for pref in prod_refs)
        ):
            raise RuntimeError(
                "Local development refuses to connect to a production DATABASE_URL. "
                "Set SAAS_STORAGE_BACKEND=memory or configure a separate staging database."
            )
    return dsn


def assert_safe_for_migrations(
    *,
    env: dict[str, str] | None = None,
    target_url: str | None = None,
    database_url: str | None = None,
) -> dict[str, str]:
    """Fail-closed guard preventing migrations against production or mismatched/unverified targets."""
    src = env if env is not None else os.environ
    environment = (src.get("ENVIRONMENT") or "").strip().lower()
    if environment != "staging":
        raise RuntimeError(
            f"Refusing to run staging migrations when ENVIRONMENT='{environment or '<unset>'}'; "
            "must be explicitly 'staging'."
        )
    prod_refs = _production_refs(src)
    url = (target_url if target_url is not None else (src.get("STAGING_SUPABASE_URL") or "")).strip()
    db_url = (database_url if database_url is not None else (src.get("STAGING_DATABASE_URL") or "")).strip()

    # Check raw values against known production refs first so any prod reference fails loudly.
    for pref in prod_refs:
        if pref and pref in url.lower():
            raise RuntimeError(f"Target Supabase project '{pref}' is a known production project; aborting migration.")
        if pref and pref in db_url.lower():
            raise RuntimeError(f"Target database URL references production project '{pref}'; aborting migration.")

    if not url and not db_url:
        raise RuntimeError(
            "Missing STAGING_SUPABASE_URL and STAGING_DATABASE_URL; refusing to run migrations."
        )
    if not url:
        raise RuntimeError("Missing STAGING_SUPABASE_URL; refusing to run migrations.")
    if not db_url:
        raise RuntimeError("Missing STAGING_DATABASE_URL; refusing to run migrations.")

    url_ref = extract_supabase_project_ref(url)
    if not url_ref:
        raise RuntimeError(
            "Invalid or unsupported STAGING_SUPABASE_URL (expected https://<ref>.supabase.co); aborting migration."
        )
    if url_ref in prod_refs:
        raise RuntimeError(f"Target Supabase project '{url_ref}' is a known production project; aborting migration.")

    db_ref = extract_database_project_ref(db_url)
    if not db_ref:
        raise RuntimeError(
            "Invalid, unexpected, or ambiguous STAGING_DATABASE_URL "
            "(expected Supabase direct db.<ref>.supabase.co or pooler <role>.<ref>@aws-N-<region>.pooler.supabase.com "
            "with valid username); aborting migration."
        )
    if db_ref in prod_refs:
        raise RuntimeError(f"Target database URL references production project '{db_ref}'; aborting migration.")
    if url_ref != db_ref:
        raise RuntimeError(
            f"STAGING_SUPABASE_URL project ref '{url_ref}' does not match "
            f"STAGING_DATABASE_URL project ref '{db_ref}'; aborting migration."
        )
    return {"environment": environment, "project_ref": db_ref}


@lru_cache(maxsize=1)
def get_supabase_admin_client() -> Client | None:
    """Return a Supabase service-role client when credentials are configured (for FK/auth mirroring)."""
    in_pytest = bool(os.environ.get("PYTEST_CURRENT_TEST") or "pytest" in sys.modules)
    if in_pytest and os.environ.get("VOICELY_ALLOW_SUPABASE_IN_TESTS", "").lower() not in {"1", "true", "yes"}:
        return None
    url, key, _ = resolve_supabase_config()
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
