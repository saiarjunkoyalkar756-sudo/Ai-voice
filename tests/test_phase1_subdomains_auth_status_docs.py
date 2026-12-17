from __future__ import annotations

import hashlib
import hmac
import importlib
import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import auth
import org_store
import ui_server


@pytest.fixture
def client_env(tmp_path, monkeypatch):
    monkeypatch.setenv("DISABLE_AUTH", "false")
    monkeypatch.setenv("ALLOW_PUBLIC_REGISTRATION", "true")
    monkeypatch.setenv("JWT_SECRET", "phase1-test-jwt-secret-key-32bytes!")
    monkeypatch.setenv("SAAS_STORAGE_BACKEND", "memory")
    monkeypatch.setenv("RAZORPAY_WEBHOOK_SECRET", "rzp_whsec_test_12345")
    monkeypatch.setenv("STRIPE_WEBHOOK_SECRET", "whsec_stripe_test_12345")
    monkeypatch.setenv("SARVAM_WEBHOOK_SECRET", "sarvam_whsec_test_12345")
    monkeypatch.setenv("WHATSAPP_INTERNAL_SECRET", "wa_internal_test_12345")
    monkeypatch.setattr(org_store, "TENANCY_DB", tmp_path / "tenancy.db")
    org_store._INITIALIZED_DBS.clear()
    import otp_service

    monkeypatch.setattr(otp_service, "DB_PATH", str(tmp_path / "auth_otps.db"))
    return TestClient(ui_server.app)


def test_phase1_customer_dashboard_and_status_subdomain_config():
    frontend_dir = Path(ui_server.FRONTEND_DIR)
    cfg = json.loads((frontend_dir / "vercel.json").read_text(encoding="utf-8"))
    mw = (frontend_dir / "middleware.js").read_text(encoding="utf-8")

    # app.voicelyai.in routes to Customer Dashboard (/client-crm); /login stays login.html
    assert "'app.voicelyai.in': '/client-crm'" in mw
    assert "'status.voicelyai.in': '/status'" in mw
    assert "'admin.voicelyai.in': '/admin'" in mw

    rewrites = cfg.get("rewrites", [])
    login_rw = [r for r in rewrites if r.get("source") == "/login"]
    assert login_rw and login_rw[0].get("destination") == "/login.html"
    status_rw = [r for r in rewrites if r.get("source") == "/status"]
    assert status_rw and status_rw[0].get("destination") == "/status/index.html"


def test_public_status_page_and_sanitized_api(client_env: TestClient):
    page = client_env.get("/status")
    assert page.status_code == 200
    assert "Voicely AI System Status" in page.text
    assert "/api/public/status" in page.text

    res = client_env.get("/api/public/status")
    assert res.status_code == 200
    body = res.json()
    assert body["service"] == "Voicely AI"
    assert body["status"] in {"operational", "degraded"}
    comp_ids = {c["id"] for c in body["components"]}
    assert {"api", "database", "voice_engine", "telephony", "billing", "docs"}.issubset(comp_ids)
    raw = json.dumps(body)
    assert "SECRET" not in raw
    assert "JWT" not in raw
    assert "KEY" not in raw


def test_developer_docs_all_pages_render_and_block_traversal(client_env: TestClient):
    idx = client_env.get("/docs/")
    assert idx.status_code == 200
    for slug in (
        "API",
        "AUTHENTICATION",
        "API_EXAMPLES",
        "WEBHOOKS",
        "ERROR_CODES",
        "TUTORIALS",
        "LOCAL_DEVELOPMENT",
        "SECURITY",
    ):
        assert f"/docs/view?file={slug}" in idx.text
        doc = client_env.get(f"/docs/view?file={slug}")
        assert doc.status_code == 200, f"Expected 200 for doc {slug}"
        assert "<h1>" in doc.text

    bad = client_env.get("/docs/view?file=../../.env")
    assert bad.status_code == 404


def test_auth_rbac_customer_admin_and_api_keys(client_env: TestClient):
    # Unauthenticated access to tenant & admin endpoints must fail 401
    assert client_env.get("/api/v2/agents").status_code == 401
    assert client_env.get("/api/v2/billing/summary").status_code == 401
    assert client_env.get("/api/admin/organizations").status_code == 401
    assert client_env.get("/api/system/health-details").status_code == 401

    # Register normal tenant owner
    reg = client_env.post(
        "/api/auth/register",
        json={
            "org_name": "Acme Voice Co",
            "username": "owner@acmevoice.in",
            "email": "owner@acmevoice.in",
            "password": "StrongPassword!123",
        },
    )
    assert reg.status_code == 200
    reg_data = reg.json()
    token = reg_data["access_token"]
    org_id = reg_data["organization"]["id"]
    headers = {"Authorization": f"Bearer {token}"}

    # Customer CRM routes succeed for authenticated owner
    assert client_env.get("/api/auth/me", headers=headers).status_code == 200
    assert client_env.get("/api/v2/agents", headers=headers).status_code == 200
    assert client_env.get("/api/v2/billing/summary", headers=headers).status_code == 200

    # Customer MUST be blocked (403) from superadmin routes
    assert client_env.get("/api/admin/organizations", headers=headers).status_code == 403
    assert client_env.get("/api/admin/billing/plans", headers=headers).status_code == 403
    assert client_env.get("/api/system/health-details", headers=headers).status_code == 403
    assert client_env.get("/metrics", headers=headers).status_code == 403

    # Organization API Key creation, lead ingest, and revocation
    created_key = client_env.post(
        "/api/v2/auth/api-keys",
        headers=headers,
        json={"name": "crm-sync", "scopes": ["leads:write"]},
    )
    assert created_key.status_code in (200, 201)
    key_obj = created_key.json()["api_key"]
    raw_key = key_obj["api_key"]
    assert raw_key.startswith("vk_live_")

    ingest = client_env.post(
        f"/api/v2/leads/ingest/{org_id}",
        headers={"X-Voicely-API-Key": raw_key},
        json={"name": "Test Lead", "phone": "+919876543210", "source": "api_test"},
    )
    assert ingest.status_code in (200, 201)

    revoke_key = client_env.delete(f"/api/v2/auth/api-keys/{key_obj['id']}", headers=headers)
    assert revoke_key.status_code == 200
    bad_ingest = client_env.post(
        f"/api/v2/leads/ingest/{org_id}",
        headers={"X-Voicely-API-Key": raw_key},
        json={"name": "After Revoke", "phone": "+919876543211"},
    )
    assert bad_ingest.status_code == 401

    # Superadmin login succeeds on admin routes
    sa_token = auth.create_access_token(
        "superadmin-test",
        user_id="sa-1",
        is_superadmin=True,
        org_id=org_id,
        role="owner",
    )
    sa_headers = {"Authorization": f"Bearer {sa_token}"}
    assert client_env.get("/api/admin/organizations", headers=sa_headers).status_code == 200
    assert client_env.get("/api/system/health-details", headers=sa_headers).status_code == 200


def test_webhook_signature_verification_fails_closed(client_env: TestClient):
    payload = json.dumps({"event": "payment.captured", "payload": {"payment": {"entity": {"id": "pay_1"}}}}).encode("utf-8")

    # Stripe & Razorpay invalid/missing signatures must fail 401
    assert client_env.post("/api/webhooks/stripe", content=payload, headers={"Stripe-Signature": "bad"}).status_code == 401
    assert client_env.post("/api/webhooks/razorpay", content=payload, headers={"X-Razorpay-Signature": "bad"}).status_code == 401

    # Sarvam invalid/missing signature fails 401, valid HMAC succeeds
    assert client_env.post("/api/v2/webhooks/sarvam", content=b'{"interaction_id":"c1"}').status_code == 401
    ts = "1797489000"
    raw_sarvam = b'{"interaction_id":"call_sig_ok","duration":12}'
    sig = hmac.new(b"sarvam_whsec_test_12345", f"{ts}.".encode("utf-8") + raw_sarvam, hashlib.sha256).hexdigest()
    ok_sarvam = client_env.post(
        "/api/v2/webhooks/sarvam/00000000-0000-4000-8000-000000009999",
        content=raw_sarvam,
        headers={"Sarvam-Timestamp": ts, "Sarvam-Signature": sig},
    )
    assert ok_sarvam.status_code == 200
    assert ok_sarvam.json()["received"] is True

    # WhatsApp internal bridge fails closed on invalid HMAC signature
    bad_wa = client_env.post(
        "/api/whatsapp/internal/incoming",
        json={"org_id": "1", "text": "hi", "from": "+919876543210"},
        headers={"X-Internal-Signature": "sha256=deadbeef"},
    )
    assert bad_wa.status_code == 403


def test_migration_010_draft_files_exist_and_have_rls_and_rollback():
    repo = Path(__file__).resolve().parent.parent
    up_sql = (repo / "database" / "migrations" / "drafts" / "010_partners_and_support.up.sql").read_text(encoding="utf-8")
    down_sql = (repo / "database" / "migrations" / "drafts" / "010_partners_and_support.down.sql").read_text(encoding="utf-8")
    rls_sql = (repo / "database" / "policies" / "010_partners_and_support_rls.sql").read_text(encoding="utf-8")

    for tbl in ("partners", "partner_referrals", "partner_commissions", "support_tickets"):
        assert f"CREATE TABLE IF NOT EXISTS {tbl}" in up_sql
        assert f"DROP TABLE IF EXISTS {tbl}" in down_sql
        assert f"ALTER TABLE {tbl} ENABLE ROW LEVEL SECURITY" in rls_sql
