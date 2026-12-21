"""Phase 1 (P0) Security Remediation Regression Tests."""
from __future__ import annotations

import os
from pathlib import Path
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

os.environ.setdefault("JWT_SECRET", "test-jwt-secret-phase1-security-32chars-min")
os.environ.setdefault("ENVIRONMENT", "development")

import auth  # noqa: E402
import db  # noqa: E402
import ui_server  # noqa: E402
from backend.auth import session_manager  # noqa: E402
from backend.security import auth_rate_limiter  # noqa: E402


@pytest.fixture(autouse=True)
def _reset_rate_limits():
    auth_rate_limiter._attempts.clear()
    auth_rate_limiter._lockouts.clear()
    yield
    auth_rate_limiter._attempts.clear()
    auth_rate_limiter._lockouts.clear()


def _client() -> TestClient:
    return TestClient(ui_server.app)


def _make_token(
    email: str = "cust@example.com",
    *,
    user_id: str = "user-1",
    org_id: str = "org-1",
    role: str = "owner",
    is_superadmin: bool = False,
    scope: str = "customer",
) -> str:
    return auth.create_access_token(
        email,
        user_id=user_id,
        org_id=org_id,
        role=role,
        is_superadmin=is_superadmin,
        scope=scope,
    )


def test_demo_token_requires_auth():
    c = _client()
    res = c.get("/api/demo-token")
    assert res.status_code == 401


def test_demo_token_authenticated_short_ttl_and_no_arbitrary_dispatch(monkeypatch):
    c = _client()
    tok = _make_token()
    monkeypatch.setenv("LIVEKIT_API_KEY", "lk_test_key")
    monkeypatch.setenv("LIVEKIT_API_SECRET", "lk_test_secret_32chars_minimum_len")
    dispatched = []

    class _FakeLK:
        class agent_dispatch:
            @staticmethod
            async def create_dispatch(*args, **kwargs):
                dispatched.append((args, kwargs))

        async def aclose(self):
            return None

    import livekit_api_client
    monkeypatch.setattr(livekit_api_client, "create_livekit_api", lambda **kw: _FakeLK())
    monkeypatch.setattr(livekit_api_client, "resolve_livekit_api_url", lambda: "wss://test.livekit.cloud")

    res = c.get("/api/demo-token", headers={"Authorization": f"Bearer {tok}"})
    assert res.status_code == 200
    body = res.json()
    assert "token" in body
    assert dispatched == []

    from jose import jwt as _jose_jwt

    decoded = _jose_jwt.get_unverified_claims(body["token"])
    assert int(decoded["exp"]) - int(decoded["nbf"]) == 300


def test_google_auth_no_nameerror(monkeypatch):
    c = _client()
    monkeypatch.setenv("GOOGLE_CLIENT_ID", "test-google-client-id")

    class _FakeResp:
        status_code = 200

        @staticmethod
        def json():
            return {
                "aud": "test-google-client-id",
                "iss": "https://accounts.google.com",
                "email_verified": "true",
                "email": "guser@example.com",
                "exp": 9999999999,
            }

    class _FakeAsyncClient:
        def __init__(self, *args, **kwargs):
            pass

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            return False

        async def get(self, *args, **kwargs):
            return _FakeResp()

    import httpx
    monkeypatch.setattr(httpx, "AsyncClient", _FakeAsyncClient)

    res = c.post("/api/auth/google", json={"credential": "fake-id-token", "app_context": "admin"})
    assert res.status_code == 403


def test_cross_tenant_memory_idor_denied():
    c = _client()
    tok = _make_token(org_id="org-alpha")
    hdrs = {"Authorization": f"Bearer {tok}"}

    assert c.get("/api/lead-memory?phone=+919999988888", headers=hdrs).status_code == 403
    assert c.get("/api/memory/container?phone=+919999988888", headers=hdrs).status_code == 403
    assert c.post("/api/memory/forget", json={"phone": "+919999988888"}, headers=hdrs).status_code == 403


@pytest.mark.asyncio
async def test_local_appointments_scoped_by_org(monkeypatch, tmp_path):
    apt_file = tmp_path / "appointments.json"
    apt_file.write_text(
        '[{"id":"1","org_id":"org-a","phone":"+919111111111","caller_name":"A","scheduled_at":"2026-12-20T10:00:00Z","status":"confirmed"},'
        '{"id":"2","org_id":"org-b","phone":"+919222222222","caller_name":"B","scheduled_at":"2026-12-20T11:00:00Z","status":"confirmed"}]',
        encoding="utf-8",
    )
    monkeypatch.setattr(db, "_APPOINTMENTS_FILE", apt_file)

    rows_a = await db.fetch_local_appointments(org_id="org-a", is_superadmin=False)
    assert [r["phone_number"] for r in rows_a] == ["+919111111111"]

    rows_none = await db.fetch_local_appointments(org_id=None, is_superadmin=False)
    assert rows_none == []


def test_customer_denied_on_global_config_and_settings():
    c = _client()
    tok = _make_token(org_id="org-1", role="owner", is_superadmin=False, scope="customer")
    hdrs = {"Authorization": f"Bearer {tok}"}

    assert c.get("/api/config", headers=hdrs).status_code == 403
    assert c.get("/api/main-agent", headers=hdrs).status_code == 403
    assert c.get("/api/assistants/main/settings", headers=hdrs).status_code == 403
    assert c.put("/api/assistants/main/settings", json={"name": "hack"}, headers=hdrs).status_code == 403
    assert c.post("/api/assistants/main/settings/apply", json={}, headers=hdrs).status_code == 403
    assert c.get("/api/settings/business-hours", headers=hdrs).status_code == 403
    assert c.post("/api/settings/business-hours", json={}, headers=hdrs).status_code == 403
    assert c.get("/api/settings/notifications", headers=hdrs).status_code == 403
    assert c.get("/api/settings/tone", headers=hdrs).status_code == 403
    assert c.get("/api/settings/phone-numbers", headers=hdrs).status_code == 403
    assert c.get("/api/memory/remember", headers=hdrs).status_code == 403
    assert c.post("/api/memory/remember", json={"enabled": False}, headers=hdrs).status_code == 403


def test_scope_escalation_blocked_on_switch_org_and_refresh(monkeypatch):
    c = _client()
    import org_routes
    import org_store

    fake_user = {"id": "sa-1", "email": "sa@example.com", "is_superadmin": True}
    monkeypatch.setattr(org_store, "get_user_by_id", lambda uid: fake_user)
    monkeypatch.setattr(org_routes, "resolve_auth_org", lambda uid, oid, is_superadmin=False: ("org-2", "owner"))
    monkeypatch.setattr(org_routes, "get_organization", lambda oid: {"id": oid, "name": "Org 2"})

    cust_sa_tok = _make_token("sa@example.com", user_id="sa-1", org_id="org-1", is_superadmin=True, scope="customer")
    res = c.post(
        "/api/auth/switch-org",
        json={"org_id": "org-2"},
        headers={"Authorization": f"Bearer {cust_sa_tok}"},
    )
    assert res.status_code == 200
    switched_payload = auth.decode_token_payload(res.json()["access_token"])
    assert switched_payload.get("scope") == "customer"

    # Refresh token issued under customer scope must ignore client app_context=admin / X-Voicely-App: admin
    rtok = session_manager.issue_refresh_token("sa-1", "sa@example.com", "org-1", "owner", True, scope="customer")
    r_res = c.post(
        "/api/v2/auth/refresh",
        json={"refresh_token": rtok, "app_context": "admin"},
        headers={"X-Voicely-App": "admin", "Origin": "http://testserver"},
    )
    assert r_res.status_code == 200
    refreshed_payload = auth.decode_token_payload(r_res.json()["access_token"])
    assert refreshed_payload.get("scope") == "customer"


def test_protected_admin_and_internal_routes_and_disable_auth_prod(monkeypatch):
    c = _client()
    assert c.get("/admin/compiler").status_code == 401
    assert c.get("/live-test").status_code == 401
    assert c.get("/api/health/active-calls").status_code == 401

    monkeypatch.setenv("ENVIRONMENT", "production")
    monkeypatch.setenv("DISABLE_AUTH", "true")
    assert auth._is_auth_disabled() is False


def test_csrf_blocks_cookie_mutation_without_origin_and_checks_admin_cookie():
    c = _client()
    admin_tok = _make_token("sa@example.com", is_superadmin=True, scope="admin")
    c.cookies.set(auth.AUTH_ADMIN_COOKIE_NAME, admin_tok)
    res = c.post("/api/admin/kill-switch", json={"enabled": True})
    assert res.status_code == 403


def test_caddyfile_strips_spoofable_headers():
    caddy_text = Path(__file__).resolve().parents[1].joinpath("Caddyfile").read_text(encoding="utf-8")
    assert "header_up -X-Voicely-App" in caddy_text
    assert "header_up -X-Forwarded-Host" in caddy_text


def test_rate_limits_and_stripe_redirect_allowlist():
    c = _client()
    # Public contact rate limit (10/300s)
    for _ in range(10):
        r = c.post("/api/public/contact", json={"name": "A", "email": "a@b.com", "phone": "+919876543210"})
        assert r.status_code == 200
    assert c.post("/api/public/contact", json={"name": "A", "email": "a@b.com", "phone": "+919876543210"}).status_code == 429

    # Stripe checkout redirect URL allowlist
    tok = _make_token(role="owner", scope="customer")
    bad = c.post(
        "/api/v2/billing/checkout",
        json={"checkout_type": "wallet_topup", "topup_amount": "500", "success_url": "https://evil.example/steal"},
        headers={"Authorization": f"Bearer {tok}"},
    )
    assert bad.status_code == 400


def test_whatsapp_requires_org_context_and_leads_ingest_enforces_scope(monkeypatch):
    c = _client()
    no_org_tok = auth.create_access_token("u@example.com", user_id="u-1", org_id=None, role="member", scope="customer")
    res = c.get("/api/whatsapp/numbers", headers={"Authorization": f"Bearer {no_org_tok}"})
    assert res.status_code == 403

    from backend.auth import api_key_store
    created = api_key_store.create_key("org-1", "read-only-key", scopes=["read:basic"])
    bad_ingest = c.post(
        "/api/v2/leads/ingest/org-1",
        json={"name": "Lead", "phone": "+919876543210"},
        headers={"X-Voicely-API-Key": created["api_key"]},
    )
    assert bad_ingest.status_code == 401
