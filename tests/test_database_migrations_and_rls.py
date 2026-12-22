"""Tests for reversible database migrations and PostgreSQL RLS policies."""
from __future__ import annotations

import pathlib
from unittest.mock import MagicMock, patch

from database.migrator import POLICIES_DIR, apply_down, apply_up, discover_migrations


def test_all_migrations_have_paired_up_and_down() -> None:
    migrations = discover_migrations()
    assert len(migrations) >= 3
    versions = [m[0] for m in migrations]
    assert "001_tenancy_users_memberships" in versions
    assert "002_tenant_scope_existing_tables" in versions
    assert "003_saas_core_tables" in versions
    for _, up_path, down_path in migrations:
        assert up_path.exists() and up_path.read_text(encoding="utf-8").strip()
        assert down_path.exists() and down_path.read_text(encoding="utf-8").strip()


def test_single_active_agent_trigger_is_org_scoped() -> None:
    up_sql = (
        pathlib.Path(__file__).resolve().parent.parent
        / "database"
        / "migrations"
        / "002_tenant_scope_existing_tables.up.sql"
    ).read_text(encoding="utf-8")
    assert "enforce_single_active_agent" in up_sql
    assert "org_id IS NOT DISTINCT FROM NEW.org_id" in up_sql


def test_rls_policies_cover_all_tenant_tables() -> None:
    rls_sql = (POLICIES_DIR / "rls_policies.sql").read_text(encoding="utf-8")
    assert "FORCE ROW LEVEL SECURITY" in rls_sql
    assert "app.current_org_id" in rls_sql
    assert "app.is_superadmin" in rls_sql
    for table in (
        "agents",
        "call_logs",
        "leads",
        "integrations",
        "webhook_endpoints",
        "webhook_deliveries",
        "phone_numbers",
        "subscriptions",
        "usage_records",
        "campaign_contacts",
        "dnc_list",
        "crm_pipelines",
        "crm_activities",
        "billing_customers",
        "billing_payment_methods",
        "billing_transactions",
        "billing_invoices",
        "billing_webhook_events",
        "billing_wallets",
        "billing_ledger",
        "billing_pricing",
        "billing_number_charges",
        "billing_call_charges",
        "billing_subscription_events",
        "billing_refunds",
        "billing_org_settings",
        "billing_audit_logs",
        "api_keys",
        "kb_documents",
        "org_impersonations",
    ):
        assert f"'{table}'" in rls_sql


def test_migrator_up_and_down_mocked() -> None:
    mock_cur = MagicMock()
    mock_cur.fetchall.side_effect = [
        [],  # schema_migrations empty on up
            [("009_sarvam_number_pool_marketplace",)],  # latest version on down
    ]
    mock_conn = MagicMock()
    mock_conn.__enter__.return_value = mock_conn
    mock_conn.cursor.return_value.__enter__.return_value = mock_cur

    env_override = {
        "ENVIRONMENT": "staging",
        "STAGING_SUPABASE_URL": "https://mockstgref01.supabase.co",
    }
    mock_dsn = "postgresql://postgres:mock@db.mockstgref01.supabase.co:5432/postgres"
    with patch.dict("os.environ", env_override, clear=False), patch(
        "database.migrator._connect", return_value=mock_conn
    ):
        applied = apply_up(mock_dsn, apply_rls=True)
        assert applied == [
            "001_tenancy_users_memberships",
            "002_tenant_scope_existing_tables",
            "003_saas_core_tables",
            "004_client_crm_persistence",
            "005_whatsapp_tables",
            "006_crm_integrations",
            "007_billing_payments_ledger",
            "008_platform_security_and_saas_parity",
            "009_sarvam_number_pool_marketplace",
        ]
        rolled = apply_down(mock_dsn, steps=1)
        assert rolled == ["009_sarvam_number_pool_marketplace"]


def test_release_gate_dnc_list_includes_fail_closed_rls_policy() -> None:
    doc = (pathlib.Path(__file__).resolve().parent.parent / "RELEASE_GATE_PREREQUISITES.md").read_text(
        encoding="utf-8"
    )
    assert "CREATE TABLE IF NOT EXISTS dnc_list" in doc
    assert "REFERENCES organizations(id) ON DELETE CASCADE" in doc
    assert "UNIQUE (org_id, phone)" in doc
    assert "ALTER TABLE dnc_list ENABLE ROW LEVEL SECURITY;" in doc
    assert "ALTER TABLE dnc_list FORCE ROW LEVEL SECURITY;" in doc
    assert "CREATE POLICY tenant_isolation_policy ON dnc_list" in doc
    assert "app.current_org_id" in doc
    assert "app.is_superadmin" in doc
    assert "DROP POLICY IF EXISTS tenant_isolation_policy ON dnc_list;" in doc
