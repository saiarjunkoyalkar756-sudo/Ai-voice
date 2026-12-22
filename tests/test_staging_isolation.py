"""Automated tests proving strict staging/production Supabase isolation."""
from __future__ import annotations

import pytest

from backend.supabase_store import (
    assert_safe_for_migrations,
    extract_database_project_ref,
    extract_supabase_project_ref,
    resolve_database_dsn,
    resolve_supabase_config,
)
from database import migrator


def test_extract_supabase_project_ref():
    assert extract_supabase_project_ref("https://nxztbipouwesdiewsnkk.supabase.co") == "nxztbipouwesdiewsnkk"
    assert extract_supabase_project_ref("https://stgref123456.supabase.co/") == "stgref123456"
    assert extract_supabase_project_ref("") == ""


def test_extract_database_project_ref():
    # Direct connection (postgresql:// and postgres://)
    assert (
        extract_database_project_ref("postgresql://postgres:pw@db.vusgeqnkjadwbjttkmrn.supabase.co:5432/postgres")
        == "vusgeqnkjadwbjttkmrn"
    )
    assert (
        extract_database_project_ref("postgres://postgres:pw@db.vusgeqnkjadwbjttkmrn.supabase.co:5432/postgres")
        == "vusgeqnkjadwbjttkmrn"
    )
    # Session pooler (5432) and transaction pooler (6543)
    assert (
        extract_database_project_ref(
            "postgresql://postgres.vusgeqnkjadwbjttkmrn:pw@aws-0-ap-northeast-2.pooler.supabase.com:5432/postgres"
        )
        == "vusgeqnkjadwbjttkmrn"
    )
    assert (
        extract_database_project_ref(
            "postgresql://postgres.vusgeqnkjadwbjttkmrn:pw@aws-0-ap-northeast-2.pooler.supabase.com:6543/postgres"
        )
        == "vusgeqnkjadwbjttkmrn"
    )
    assert (
        extract_database_project_ref(
            "postgresql://authenticator.vusgeqnkjadwbjttkmrn:pw@aws-1-ap-northeast-2.pooler.supabase.com:6543/postgres"
        )
        == "vusgeqnkjadwbjttkmrn"
    )
    # Reject empty, malformed, unexpected hosts, missing usernames, and ambiguous identities
    invalid_urls = [
        "",
        "not-a-url",
        "postgresql://mock",
        "http://postgres:pw@db.vusgeqnkjadwbjttkmrn.supabase.co:5432/postgres",
        "postgresql://postgres:pw@db.vusgeqnkjadwbjttkmrn.supabase.co:notaport/postgres",
        "postgresql://postgres:pw@db.vusgeqnkjadwbjttkmrn.supabase.co:5432/post gres",
        "postgresql://db.vusgeqnkjadwbjttkmrn.supabase.co:5432/postgres",  # missing user
        "postgresql://@db.vusgeqnkjadwbjttkmrn.supabase.co:5432/postgres",  # empty user
        "postgresql://@aws-0-ap-northeast-2.pooler.supabase.com:6543/postgres",  # missing pooler user
        "postgresql://postgres:pw@aws-0-ap-northeast-2.pooler.supabase.com:6543/postgres",  # pooler user missing ref
        "postgresql://postgres.:pw@aws-0-ap-northeast-2.pooler.supabase.com:6543/postgres",  # empty ref
        "postgresql://postgres.vusgeqnkjadwbjttkmrn.otherref:pw@aws-0-ap-northeast-2.pooler.supabase.com:6543/postgres",  # ambiguous
        "postgresql://postgres.otherref:pw@db.vusgeqnkjadwbjttkmrn.supabase.co:5432/postgres",  # conflicting host vs user ref
        "postgresql://postgres:pw@db.foo.bar.supabase.co:5432/postgres",  # extra subdomain
        "postgresql://postgres:pw@db.vusgeqnkjadwbjttkmrn.supabase.co.evil.com:5432/postgres",  # spoofed host
        "postgresql://postgres.vusgeqnkjadwbjttkmrn:pw@evil-pooler.supabase.com.attacker.com:6543/postgres",  # spoofed pooler
        "postgresql://postgres.vusgeqnkjadwbjttkmrn:pw@pooler.supabase.com:6543/postgres",  # missing region subdomain
        "postgresql://postgres:pw@evil.example.com:5432/postgres",  # unexpected host
        "postgresql://postgres:pw@db.vusgeqnkjadwbjttkmrn.supabase.co:12345/postgres",  # unsupported port
        "postgresql://postgres:pw@db.vusgeqnkjadwbjttkmrn.supabase.co:5432/otherdb",  # unexpected db name
    ]
    for bad in invalid_urls:
        assert extract_database_project_ref(bad) == "", f"Expected rejection for: {bad}"


def test_missing_staging_config_fails_closed_without_prod_fallback():
    env = {
        "ENVIRONMENT": "staging",
        "SUPABASE_URL": "https://nxztbipouwesdiewsnkk.supabase.co",
        "SUPABASE_SERVICE_ROLE_KEY": "prod-dummy-key",
    }
    with pytest.raises(RuntimeError, match="refusing to fall back"):
        resolve_supabase_config(env)


def test_production_project_ref_rejected_as_staging():
    env = {
        "ENVIRONMENT": "staging",
        "STAGING_SUPABASE_URL": "https://nxztbipouwesdiewsnkk.supabase.co",
        "STAGING_SUPABASE_SERVICE_ROLE_KEY": "staging-dummy-key",
    }
    with pytest.raises(RuntimeError, match="production Supabase project"):
        resolve_supabase_config(env)


def test_development_refuses_production_supabase_by_default():
    env = {
        "ENVIRONMENT": "development",
        "SAAS_STORAGE_BACKEND": "supabase",
        "SUPABASE_URL": "https://nxztbipouwesdiewsnkk.supabase.co",
        "SUPABASE_SERVICE_ROLE_KEY": "prod-dummy-key",
    }
    with pytest.raises(RuntimeError, match="Local development refuses"):
        resolve_supabase_config(env)

    # Even in memory mode, resolve_supabase_config MUST NOT return production credentials
    # (prevents get_supabase_admin_client() from mirroring local dev rows into production).
    mem_env = {
        "ENVIRONMENT": "development",
        "SAAS_STORAGE_BACKEND": "memory",
        "SUPABASE_URL": "https://nxztbipouwesdiewsnkk.supabase.co",
        "SUPABASE_SERVICE_ROLE_KEY": "prod-dummy-key",
    }
    url, key, mode = resolve_supabase_config(mem_env)
    assert (url, key, mode) == ("", "", "development")


def test_valid_isolated_staging_config_succeeds():
    env = {
        "ENVIRONMENT": "staging",
        "STAGING_SUPABASE_URL": "https://voicely-stg-ref.supabase.co",
        "STAGING_SUPABASE_SERVICE_ROLE_KEY": "stg-dummy-key",
        "SUPABASE_URL": "https://nxztbipouwesdiewsnkk.supabase.co",
    }
    url, key, mode = resolve_supabase_config(env)
    assert mode == "staging"
    assert url == "https://voicely-stg-ref.supabase.co"
    assert key == "stg-dummy-key"


def test_migration_guard_blocks_non_staging_missing_and_prod_ref():
    with pytest.raises(RuntimeError, match="must be explicitly 'staging'"):
        assert_safe_for_migrations(env={"ENVIRONMENT": "production", "STAGING_SUPABASE_URL": "https://voicely-stg.supabase.co"})

    with pytest.raises(RuntimeError, match="Missing STAGING_SUPABASE_URL"):
        assert_safe_for_migrations(env={"ENVIRONMENT": "staging"})

    with pytest.raises(RuntimeError, match="known production project"):
        assert_safe_for_migrations(
            env={"ENVIRONMENT": "staging", "STAGING_SUPABASE_URL": "https://nxztbipouwesdiewsnkk.supabase.co"}
        )

    with pytest.raises(RuntimeError, match="references production project"):
        assert_safe_for_migrations(
            env={"ENVIRONMENT": "staging", "STAGING_DATABASE_URL": "postgresql://u:p@db.nxztbipouwesdiewsnkk.supabase.co:5432/postgres"}
        )

    ok = assert_safe_for_migrations(
        env={
            "ENVIRONMENT": "staging",
            "STAGING_SUPABASE_URL": "https://voicely-stg-ref.supabase.co",
            "STAGING_DATABASE_URL": "postgresql://u:p@db.voicely-stg-ref.supabase.co:5432/postgres",
        }
    )
    assert ok["environment"] == "staging"
    assert ok["project_ref"] == "voicely-stg-ref"


def test_migration_guard_rejects_mismatched_url_and_db_refs():
    # Direct DB host mismatch
    with pytest.raises(RuntimeError, match="does not match"):
        assert_safe_for_migrations(
            env={
                "ENVIRONMENT": "staging",
                "STAGING_SUPABASE_URL": "https://vusgeqnkjadwbjttkmrn.supabase.co",
                "STAGING_DATABASE_URL": "postgresql://postgres:pw@db.otherprojectref1234.supabase.co:5432/postgres",
            }
        )

    # Pooler username mismatch
    with pytest.raises(RuntimeError, match="does not match"):
        assert_safe_for_migrations(
            env={
                "ENVIRONMENT": "staging",
                "STAGING_SUPABASE_URL": "https://vusgeqnkjadwbjttkmrn.supabase.co",
                "STAGING_DATABASE_URL": (
                    "postgresql://postgres.otherprojectref1234:pw@"
                    "aws-0-ap-northeast-2.pooler.supabase.com:6543/postgres"
                ),
            }
        )

    # Matching staging refs (direct and pooler) pass
    ok_direct = assert_safe_for_migrations(
        env={
            "ENVIRONMENT": "staging",
            "STAGING_SUPABASE_URL": "https://vusgeqnkjadwbjttkmrn.supabase.co",
            "STAGING_DATABASE_URL": "postgresql://postgres:pw@db.vusgeqnkjadwbjttkmrn.supabase.co:5432/postgres",
        }
    )
    assert ok_direct == {"environment": "staging", "project_ref": "vusgeqnkjadwbjttkmrn"}

    ok_pooler = assert_safe_for_migrations(
        env={
            "ENVIRONMENT": "staging",
            "STAGING_SUPABASE_URL": "https://vusgeqnkjadwbjttkmrn.supabase.co",
            "STAGING_DATABASE_URL": (
                "postgresql://postgres.vusgeqnkjadwbjttkmrn:pw@"
                "aws-0-ap-northeast-2.pooler.supabase.com:6543/postgres"
            ),
        }
    )
    assert ok_pooler == {"environment": "staging", "project_ref": "vusgeqnkjadwbjttkmrn"}


def test_migration_guard_rejects_malformed_unexpected_and_ambiguous_urls():
    base_env = {
        "ENVIRONMENT": "staging",
        "STAGING_SUPABASE_URL": "https://vusgeqnkjadwbjttkmrn.supabase.co",
    }
    bad_db_urls = [
        "",
        "postgresql://mock",
        "postgresql://db.vusgeqnkjadwbjttkmrn.supabase.co:5432/postgres",
        "postgresql://postgres:pw@aws-0-ap-northeast-2.pooler.supabase.com:6543/postgres",
        "postgresql://postgres.vusgeqnkjadwbjttkmrn.otherref:pw@aws-0-ap-northeast-2.pooler.supabase.com:6543/postgres",
        "postgresql://postgres.otherref:pw@db.vusgeqnkjadwbjttkmrn.supabase.co:5432/postgres",
        "postgresql://postgres:pw@evil.example.com:5432/postgres",
        "postgresql://postgres.nxztbipouwesdiewsnkk:pw@aws-0-ap-northeast-2.pooler.supabase.com:6543/postgres",
    ]
    for bad in bad_db_urls:
        with pytest.raises(RuntimeError):
            assert_safe_for_migrations(env={**base_env, "STAGING_DATABASE_URL": bad})

    # Invalid STAGING_SUPABASE_URL formats
    for bad_supa_url in [
        "http://vusgeqnkjadwbjttkmrn.supabase.co",
        "https://a.vusgeqnkjadwbjttkmrn.supabase.co",
        "https://vusgeqnkjadwbjttkmrn.supabase.co.evil.com",
        "https://example.com",
    ]:
        with pytest.raises(RuntimeError, match="Invalid or unsupported STAGING_SUPABASE_URL"):
            assert_safe_for_migrations(
                env={
                    "ENVIRONMENT": "staging",
                    "STAGING_SUPABASE_URL": bad_supa_url,
                    "STAGING_DATABASE_URL": "postgresql://postgres:pw@db.vusgeqnkjadwbjttkmrn.supabase.co:5432/postgres",
                }
            )


def test_migrator_apply_up_and_down_guarded_before_connect(monkeypatch):
    def _fail_connect(_dsn: str):
        raise AssertionError("Database _connect() must never be called when guard rejects target")

    monkeypatch.setattr(migrator, "_connect", _fail_connect)

    # Non-staging environment
    monkeypatch.setenv("ENVIRONMENT", "development")
    monkeypatch.setenv("STAGING_SUPABASE_URL", "https://vusgeqnkjadwbjttkmrn.supabase.co")
    with pytest.raises(RuntimeError, match="must be explicitly 'staging'"):
        migrator.apply_up("postgresql://postgres:pw@db.vusgeqnkjadwbjttkmrn.supabase.co:5432/postgres")
    with pytest.raises(RuntimeError, match="must be explicitly 'staging'"):
        migrator.apply_down("postgresql://postgres:pw@db.vusgeqnkjadwbjttkmrn.supabase.co:5432/postgres")

    # Production ref supplied in staging
    monkeypatch.setenv("ENVIRONMENT", "staging")
    monkeypatch.setenv("STAGING_SUPABASE_URL", "https://vusgeqnkjadwbjttkmrn.supabase.co")
    with pytest.raises(RuntimeError, match="production project"):
        migrator.apply_up("postgresql://postgres:pw@db.nxztbipouwesdiewsnkk.supabase.co:5432/postgres")
    with pytest.raises(RuntimeError, match="production project"):
        migrator.apply_down("postgresql://postgres:pw@db.nxztbipouwesdiewsnkk.supabase.co:5432/postgres")

    # Mismatched DB ref vs STAGING_SUPABASE_URL ref
    with pytest.raises(RuntimeError, match="does not match"):
        migrator.apply_up("postgresql://postgres:pw@db.wrongstagingref1234.supabase.co:5432/postgres")
    with pytest.raises(RuntimeError, match="does not match"):
        migrator.apply_down("postgresql://postgres:pw@db.wrongstagingref1234.supabase.co:5432/postgres")


def test_resolve_database_dsn_enforces_environment_isolation():
    # Staging without STAGING_DATABASE_URL returns "" and never falls back to DATABASE_URL
    assert (
        resolve_database_dsn(
            {
                "ENVIRONMENT": "staging",
                "DATABASE_URL": "postgresql://postgres:pw@db.nxztbipouwesdiewsnkk.supabase.co:5432/postgres",
            }
        )
        == ""
    )

    # Staging with valid matching URL + DSN succeeds
    stg_dsn = "postgresql://postgres.vusgeqnkjadwbjttkmrn:pw@aws-0-ap-northeast-2.pooler.supabase.com:6543/postgres"
    assert (
        resolve_database_dsn(
            {
                "ENVIRONMENT": "staging",
                "STAGING_SUPABASE_URL": "https://vusgeqnkjadwbjttkmrn.supabase.co",
                "STAGING_DATABASE_URL": stg_dsn,
                "DATABASE_URL": "postgresql://postgres:pw@db.nxztbipouwesdiewsnkk.supabase.co:5432/postgres",
            }
        )
        == stg_dsn
    )

    # Staging with production DSN fails closed
    with pytest.raises(RuntimeError, match="production project"):
        resolve_database_dsn(
            {
                "ENVIRONMENT": "staging",
                "STAGING_SUPABASE_URL": "https://vusgeqnkjadwbjttkmrn.supabase.co",
                "STAGING_DATABASE_URL": "postgresql://postgres:pw@db.nxztbipouwesdiewsnkk.supabase.co:5432/postgres",
            }
        )

    # Development refuses production DATABASE_URL by default
    with pytest.raises(RuntimeError, match="Local development refuses"):
        resolve_database_dsn(
            {
                "ENVIRONMENT": "development",
                "DATABASE_URL": "postgresql://postgres:pw@db.nxztbipouwesdiewsnkk.supabase.co:5432/postgres",
            }
        )

    # Production reads DATABASE_URL
    prod_dsn = "postgresql://postgres:pw@db.nxztbipouwesdiewsnkk.supabase.co:5432/postgres"
    assert resolve_database_dsn({"ENVIRONMENT": "production", "DATABASE_URL": prod_dsn}) == prod_dsn


def test_legacy_re_voice_memory_migrate_uses_central_config(monkeypatch):
    import asyncio

    from re_voice_memory.migrate import run_migration

    monkeypatch.setenv("ENVIRONMENT", "staging")
    monkeypatch.delenv("STAGING_SUPABASE_URL", raising=False)
    monkeypatch.delenv("STAGING_SUPABASE_SERVICE_ROLE_KEY", raising=False)
    monkeypatch.setenv("SUPABASE_URL", "https://nxztbipouwesdiewsnkk.supabase.co")
    monkeypatch.setenv("SUPABASE_SERVICE_ROLE_KEY", "prod-dummy-key")

    with pytest.raises(RuntimeError, match="refusing to fall back"):
        asyncio.run(run_migration(limit=1, dry_run=True))


def test_billing_pg_sync_never_uses_prod_dsn_in_staging(monkeypatch):
    from backend.billing import pg_sync

    monkeypatch.setattr(pg_sync, "get_saas_supabase", lambda: object())
    monkeypatch.setenv("ENVIRONMENT", "staging")
    monkeypatch.delenv("STAGING_DATABASE_URL", raising=False)
    monkeypatch.setenv("DATABASE_URL", "postgresql://postgres:pw@db.nxztbipouwesdiewsnkk.supabase.co:5432/postgres")

    assert pg_sync.pg_dsn() is None
