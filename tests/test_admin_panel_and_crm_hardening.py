from __future__ import annotations

import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import auth
import org_store
import ui_server
from backend.crm import crm_store
from backend.governance import governance_store
from backend.leads import lead_store
from tenancy import DEFAULT_ORG_ID


@pytest.fixture
def app_client(tmp_path, monkeypatch):
    monkeypatch.setenv("DISABLE_AUTH", "false")
    monkeypatch.setenv("ALLOW_PUBLIC_REGISTRATION", "true")
    monkeypatch.setenv("ENVIRONMENT", "production")
    monkeypatch.setenv("AUTH_COOKIE_DOMAIN", ".voicelyai.in")
    monkeypatch.setenv("JWT_SECRET", "admin-crm-hardening-test-secret-32b!")
    monkeypatch.setenv("SAAS_STORAGE_BACKEND", "memory")
    monkeypatch.setattr(org_store, "TENANCY_DB", tmp_path / "tenancy.db")
    org_store._INITIALIZED_DBS.clear()
    org_store._BOOTSTRAPPED_KEYS.clear()
    crm_store._contacts.clear()
    crm_store._companies.clear()
    crm_store._tasks.clear()
    crm_store._notes.clear()
    lead_store._leads.clear()
    governance_store._feature_flags["maintenance_mode"]["enabled"] = False
    return TestClient(ui_server.app)


def test_crm_signup_isolation_cookie_sync_refresh_and_logout(app_client: TestClient):
    # 1. Public signup without org_name MUST create an isolated org (never DEFAULT_ORG_ID)
    r1 = app_client.post(
        "/api/auth/register",
        json={"email": "alice@startup.in", "password": "Password123!", "display_name": "Alice"},
    )
    assert r1.status_code == 200
    d1 = r1.json()
    assert d1["org_id"] != DEFAULT_ORG_ID
    assert d1["role"] == "owner"
    assert d1["refresh_token"]

    # 2. Duplicate email registration rejected cleanly (400, not 500)
    r_dup = app_client.post(
        "/api/auth/register",
        json={"email": "alice@startup.in", "password": "Password123!"},
    )
    assert r_dup.status_code == 400

    # 3. 25 users registering with the same workspace name "Voicely" must all succeed
    for i in range(25):
        ri = app_client.post(
            "/api/auth/register",
            json={"email": f"u{i}@sameorg.in", "password": "Password123!", "org_name": "Voicely"},
        )
        assert ri.status_code == 200, f"Failed on user {i}: {ri.text}"

    # 4. Cookie domain does NOT leak/break on localhost TestClient; cookie works on /crm
    login_res = app_client.post(
        "/api/auth/login",
        json={"email": "alice@startup.in", "password": "Password123!"},
    )
    assert login_res.status_code == 200
    tok = login_res.json()["access_token"]
    ref_tok = login_res.json()["refresh_token"]
    assert "voicely_auth=" in login_res.headers.get("set-cookie", "")

    # 5. /api/auth/sync-cookie sets cookie from Bearer token
    sync_res = app_client.post("/api/auth/sync-cookie", headers={"Authorization": f"Bearer {tok}"})
    assert sync_res.status_code == 200
    assert "voicely_auth=" in sync_res.headers.get("set-cookie", "")

    # 6. Refresh token rotation also updates voicely_auth cookie
    ref_res = app_client.post("/api/v2/auth/refresh", json={"refresh_token": ref_tok})
    assert ref_res.status_code == 200
    new_tok = ref_res.json()["access_token"]
    assert "voicely_auth=" in ref_res.headers.get("set-cookie", "")

    # 7. Unauthenticated /crm preserves ?next= query param on redirect
    anon = TestClient(ui_server.app)
    crm_redir = anon.get("/crm?tab=leads", follow_redirects=False)
    assert crm_redir.status_code == 302
    assert "/login?next=" in crm_redir.headers["location"]

    # 8. Logout revokes session JTI
    out_res = app_client.post("/api/auth/logout", headers={"Authorization": f"Bearer {new_tok}"})
    assert out_res.status_code == 200
    assert app_client.get("/api/auth/me", headers={"Authorization": f"Bearer {new_tok}"}).status_code == 401


def test_crm_contacts_companies_tasks_notes_and_org_isolation(app_client: TestClient):
    u1 = app_client.post("/api/auth/register", json={"email": "org1@co.in", "password": "Password123!", "org_name": "Org One"}).json()
    u2 = app_client.post("/api/auth/register", json={"email": "org2@co.in", "password": "Password123!", "org_name": "Org Two"}).json()
    h1 = {"Authorization": f"Bearer {u1['access_token']}"}
    h2 = {"Authorization": f"Bearer {u2['access_token']}"}

    c = app_client.post("/api/v2/crm/contacts", headers=h1, json={"name": "Rohan", "phone": "+919800011111", "company_name": "Acme"}).json()["contact"]
    co = app_client.post("/api/v2/crm/companies", headers=h1, json={"name": "Acme Pvt Ltd", "industry": "Real Estate"}).json()["company"]
    t = app_client.post("/api/v2/crm/tasks", headers=h1, json={"title": "Call Rohan back", "priority": "high"}).json()["task"]
    n = app_client.post("/api/v2/crm/notes", headers=h1, json={"body": "Interested in 3BHK"}).json()["note"]

    assert c["org_id"] == u1["org_id"]
    assert co["org_id"] == u1["org_id"]
    assert t["org_id"] == u1["org_id"]
    assert n["org_id"] == u1["org_id"]

    # Org 2 MUST NOT see or mutate Org 1's CRM records
    assert app_client.get("/api/v2/crm/contacts", headers=h2).json()["contacts"] == []
    assert app_client.get("/api/v2/crm/companies", headers=h2).json()["companies"] == []
    assert app_client.get("/api/v2/crm/tasks", headers=h2).json()["tasks"] == []
    assert app_client.get("/api/v2/crm/notes", headers=h2).json()["notes"] == []
    assert app_client.patch(f"/api/v2/crm/tasks/{t['id']}", headers=h2, json={"status": "done"}).status_code == 404
    assert app_client.delete(f"/api/v2/crm/contacts/{c['id']}", headers=h2).status_code == 404

    summary = app_client.get("/api/v2/crm/summary", headers=h1)
    assert summary.status_code == 200
    assert summary.json()["total_contacts"] == 1
    assert summary.json()["open_follow_ups"] == 1


def test_superadmin_panel_apis_rbac_users_plans_voice_and_maintenance(app_client: TestClient):
    cust = app_client.post("/api/auth/register", json={"email": "cust@biz.in", "password": "Password123!", "org_name": "Biz Co"}).json()
    cust_h = {"Authorization": f"Bearer {cust['access_token']}"}
    cust_uid = cust["user"]["id"]

    sa_tok = auth.create_access_token("super@voicelyai.in", user_id="sa-root", is_superadmin=True)
    sa_h = {"Authorization": f"Bearer {sa_tok}"}

    # Unauthorized / non-superadmin blocked on all new admin endpoints
    for ep in (
        "/api/admin/overview",
        "/api/admin/users",
        "/api/admin/users/export",
        "/api/admin/billing/revenue",
        "/api/admin/voice/overview",
        "/api/admin/system/settings",
    ):
        assert app_client.get(ep).status_code == 401
        assert app_client.get(ep, headers=cust_h).status_code == 403

    # Overview & Revenue
    ov = app_client.get("/api/admin/overview", headers=sa_h)
    assert ov.status_code == 200
    assert ov.json()["kpis"]["total_users"] >= 1
    rev = app_client.get("/api/admin/billing/revenue", headers=sa_h)
    assert rev.status_code == 200

    # Plans include Free, Starter, Pro, Business, Enterprise
    plans = app_client.get("/api/admin/billing/plans", headers=sa_h).json()["plans"]
    codes = {p["code"] for p in plans}
    assert {"free", "starter", "pro", "business", "enterprise"}.issubset(codes)

    # User suspend blocks login, reactivate restores login, notes & CSV export work without secrets
    susp = app_client.patch(f"/api/admin/users/{cust_uid}/status", headers=sa_h, json={"is_active": False})
    assert susp.status_code == 200
    assert app_client.post("/api/auth/login", json={"email": "cust@biz.in", "password": "Password123!"}).status_code == 401
    react = app_client.patch(f"/api/admin/users/{cust_uid}/status", headers=sa_h, json={"is_active": True})
    assert react.status_code == 200
    assert app_client.post("/api/auth/login", json={"email": "cust@biz.in", "password": "Password123!"}).status_code == 200

    note_res = app_client.patch(f"/api/admin/users/{cust_uid}/notes", headers=sa_h, json={"admin_notes": "VIP onboarding"})
    assert note_res.status_code == 200
    csv_res = app_client.get("/api/admin/users/export", headers=sa_h)
    assert csv_res.status_code == 200
    assert "cust@biz.in" in csv_res.text
    assert "password_hash" not in csv_res.text

    # Voice provider toggle & audit log
    vp = app_client.post("/api/admin/voice/providers", headers=sa_h, json={"provider": "cartesia", "enabled": False})
    assert vp.status_code == 200
    assert vp.json()["state"]["enabled"] is False
    audits = app_client.get("/api/admin/audit-logs", headers=sa_h).json()["audit_logs"]
    assert any(a["action"] == "voice_provider.updated" for a in audits)

    # System settings never leak secrets & maintenance mode blocks tenant writes (503)
    settings_res = app_client.get("/api/admin/system/settings", headers=sa_h).json()
    assert "JWT_SECRET" not in json.dumps(settings_res)
    m_on = app_client.post("/api/admin/system/maintenance", headers=sa_h, json={"enabled": True})
    assert m_on.status_code == 200
    assert app_client.post("/api/v2/crm/notes", headers=cust_h, json={"body": "Blocked during maint"}).status_code == 503
    m_off = app_client.post("/api/admin/system/maintenance", headers=sa_h, json={"enabled": False})
    assert m_off.status_code == 200
    assert app_client.post("/api/v2/crm/notes", headers=cust_h, json={"body": "Allowed again"}).status_code == 201


def test_migration_011_and_rls_hardening_drafts_present():
    repo = Path(__file__).resolve().parent.parent
    up = (repo / "database" / "migrations" / "drafts" / "011_crm_entities_and_admin_hardening.up.sql").read_text(encoding="utf-8")
    down = (repo / "database" / "migrations" / "drafts" / "011_crm_entities_and_admin_hardening.down.sql").read_text(encoding="utf-8")
    rls = (repo / "database" / "policies" / "011_crm_and_core_rls_hardening.sql").read_text(encoding="utf-8")
    for tbl in ("crm_companies", "crm_contacts", "crm_tasks", "crm_notes"):
        assert f"CREATE TABLE IF NOT EXISTS public.{tbl}" in up
        assert f"DROP TABLE IF EXISTS public.{tbl}" in down
        assert f"ALTER TABLE public.{tbl} ENABLE ROW LEVEL SECURITY" in rls
    for pre in ("organizations", "users", "plans", "emergency_kill_switches", "schema_migrations"):
        assert f"ALTER TABLE public.{pre} ENABLE ROW LEVEL SECURITY" in rls
