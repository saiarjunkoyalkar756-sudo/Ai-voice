from __future__ import annotations

import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import auth
import org_store
import ui_server
from backend.partners import partner_store
from backend.support import support_store


@pytest.fixture
def phase2_client(tmp_path, monkeypatch):
    monkeypatch.setenv("DISABLE_AUTH", "false")
    monkeypatch.setenv("ALLOW_PUBLIC_REGISTRATION", "true")
    monkeypatch.setenv("JWT_SECRET", "phase2-test-jwt-secret-key-32bytes!")
    monkeypatch.setenv("SAAS_STORAGE_BACKEND", "memory")
    monkeypatch.setattr(org_store, "TENANCY_DB", tmp_path / "tenancy.db")
    org_store._INITIALIZED_DBS.clear()
    support_store._tickets.clear()
    partner_store._partners.clear()
    partner_store._referrals.clear()
    partner_store._commissions.clear()
    return TestClient(ui_server.app)


def test_phase2_subdomain_routing_and_pages(phase2_client: TestClient):
    frontend_dir = Path(ui_server.FRONTEND_DIR)
    mw = (frontend_dir / "middleware.js").read_text(encoding="utf-8")
    cfg = json.loads((frontend_dir / "vercel.json").read_text(encoding="utf-8"))

    assert "'billing.voicelyai.in': '/client-crm?tab=billing'" in mw
    assert "'support.voicelyai.in': '/support'" in mw
    assert "'partners.voicelyai.in': '/partners'" in mw

    header_hosts = [
        h.get("value", "")
        for rule in cfg.get("headers", [])
        for h in rule.get("has", [])
        if h.get("type") == "host"
    ]
    assert any("billing" in v and "support" in v and "partners" in v for v in header_hosts)

    for path, title_marker in (
        ("/support", "Voicely Customer Support"),
        ("/partners", "Voicely Partner"),
    ):
        res = phase2_client.get(path)
        assert res.status_code == 200
        assert title_marker in res.text
        assert 'name="robots" content="noindex, nofollow"' in res.text


def test_support_tickets_public_tenant_isolation_and_admin(phase2_client: TestClient):
    assert phase2_client.get("/api/v2/support/tickets").status_code == 401
    assert phase2_client.get("/api/admin/support/tickets").status_code == 401

    pub = phase2_client.post(
        "/api/v2/support/public",
        json={
            "email": "prospect@biz.in",
            "category": "telephony",
            "priority": "high",
            "subject": "SIP trunk inquiry",
            "description": "Need details on Sarvam DID onboarding for Bangalore.",
        },
    )
    assert pub.status_code == 201
    pub_id = pub.json()["ticket_id"]

    reg1 = phase2_client.post(
        "/api/auth/register",
        json={
            "org_name": "Org Alpha",
            "email": "alpha@example.in",
            "password": "Password123!",
        },
    )
    assert reg1.status_code == 200
    tok1 = reg1.json()["access_token"]
    h1 = {"Authorization": f"Bearer {tok1}"}

    reg2 = phase2_client.post(
        "/api/auth/register",
        json={
            "org_name": "Org Beta",
            "email": "beta@example.in",
            "password": "Password123!",
        },
    )
    assert reg2.status_code == 200
    tok2 = reg2.json()["access_token"]
    h2 = {"Authorization": f"Bearer {tok2}"}

    t1 = phase2_client.post(
        "/api/v2/support/tickets",
        headers=h1,
        json={
            "subject": "Webhook retry needed",
            "description": "Outbound webhook returned 500 from CRM receiver.",
            "category": "technical",
            "priority": "normal",
        },
    )
    assert t1.status_code == 201
    tid1 = t1.json()["ticket"]["id"]

    # Org 1 sees only its own ticket; Org 2 cannot access Org 1's ticket
    assert len(phase2_client.get("/api/v2/support/tickets", headers=h1).json()["tickets"]) == 1
    assert phase2_client.get(f"/api/v2/support/tickets/{tid1}", headers=h2).status_code == 404
    assert phase2_client.get("/api/admin/support/tickets", headers=h1).status_code == 403

    sa_tok = auth.create_access_token("sa", user_id="sa-1", is_superadmin=True)
    sa_h = {"Authorization": f"Bearer {sa_tok}"}
    all_tickets = phase2_client.get("/api/admin/support/tickets", headers=sa_h)
    assert all_tickets.status_code == 200
    assert len(all_tickets.json()["tickets"]) == 2

    upd = phase2_client.patch(
        f"/api/admin/support/tickets/{pub_id}",
        headers=sa_h,
        json={"status": "resolved"},
    )
    assert upd.status_code == 200
    assert upd.json()["ticket"]["status"] == "resolved"


def test_partner_registration_referrals_and_commissions(phase2_client: TestClient):
    assert phase2_client.get("/api/v2/partners/dashboard").status_code == 401
    assert phase2_client.get("/api/admin/partners").status_code == 401

    reg_partner = phase2_client.post(
        "/api/auth/register",
        json={
            "org_name": "Agency Partner Co",
            "email": "partner@agency.in",
            "password": "Password123!",
        },
    )
    assert reg_partner.status_code == 200
    p_tok = reg_partner.json()["access_token"]
    p_h = {"Authorization": f"Bearer {p_tok}"}

    created = phase2_client.post(
        "/api/v2/partners/register",
        headers=p_h,
        json={"company_name": "Agency Partner Co", "referral_code": "AGENCY15"},
    )
    assert created.status_code == 201
    partner = created.json()["partner"]
    assert partner["referral_code"] == "AGENCY15"

    # Non-superadmin blocked from /api/admin/partners
    assert phase2_client.get("/api/admin/partners", headers=p_h).status_code == 403

    # Referred customer signs up using AGENCY15
    referred = phase2_client.post(
        "/api/auth/register",
        json={
            "org_name": "Referred Client",
            "email": "client@referred.in",
            "password": "Password123!",
            "referral_code": "AGENCY15",
        },
    )
    assert referred.status_code == 200

    dash = phase2_client.get("/api/v2/partners/dashboard", headers=p_h)
    assert dash.status_code == 200
    d = dash.json()
    assert d["registered"] is True
    assert d["referral_url"] == "https://app.voicelyai.in/login?ref=AGENCY15"
    assert d["stats"]["total_referrals"] == 1
    ref_id = d["referrals"][0]["id"]

    # Superadmin records commission
    sa_tok = auth.create_access_token("sa", user_id="sa-1", is_superadmin=True)
    sa_h = {"Authorization": f"Bearer {sa_tok}"}
    comm = phase2_client.post(
        "/api/admin/partners/commissions",
        headers=sa_h,
        json={
            "partner_id": partner["id"],
            "referral_id": ref_id,
            "transaction_id": "txn_rzp_001",
            "amount_inr": 749.85,
            "status": "approved",
        },
    )
    assert comm.status_code == 201

    dash2 = phase2_client.get("/api/v2/partners/dashboard", headers=p_h).json()
    assert dash2["stats"]["total_earned_inr"] == 749.85
    assert dash2["stats"]["pending_payout_inr"] == 749.85

    # Partner updates payout destination
    upd_p = phase2_client.patch(
        "/api/v2/partners/account",
        headers=p_h,
        json={"payout_details": {"destination": "agency@upi"}},
    )
    assert upd_p.status_code == 200
    assert upd_p.json()["partner"]["payout_details"]["destination"] == "agency@upi"
