"""Phase 2 security, RBAC, IDOR, SSRF, path traversal, CSRF, kill-switch, and impersonation tests."""
from __future__ import annotations

import hashlib
import os
import sys
import uuid
from unittest.mock import patch

import httpx
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

os.environ.setdefault("JWT_SECRET", "test-jwt-secret-must-be-at-least-32-characters-long")
os.environ.setdefault("DISABLE_AUTH", "false")

from auth import create_access_token
from backend.governance import governance_store
from backend.security import (
    safe_http_get,
    safe_subpath,
    sanitize_csv_cell,
    sanitize_csv_row,
    sanitize_postgrest_query,
    validate_safe_external_url,
)
from org_store import add_org_member, create_organization, create_user
from ui_server import app


def _client() -> TestClient:
    return TestClient(app)


def _make_org_users():
    suffix = uuid.uuid4().hex[:8]
    owner_user = create_user(
        email=f"owner_{suffix}@sec-test.voicely",
        password="Password123!",
        display_name="Owner Sec",
        is_superadmin=False,
    )
    org_a = create_organization(name=f"Sec Org A {suffix}", created_by_user_id=owner_user["id"])
    org_b = create_organization(name=f"Sec Org B {suffix}", created_by_user_id=owner_user["id"])

    viewer = add_org_member(org_id=org_a["id"], email=f"viewer_{suffix}@sec-test.voicely", password="Password123!", role="viewer")["user"]
    member = add_org_member(org_id=org_a["id"], email=f"member_{suffix}@sec-test.voicely", password="Password123!", role="member")["user"]
    admin_b = add_org_member(org_id=org_b["id"], email=f"adminb_{suffix}@sec-test.voicely", password="Password123!", role="owner")["user"]
    superadmin = create_user(
        email=f"super_{suffix}@sec-test.voicely",
        password="Password123!",
        display_name="Super Sec",
        is_superadmin=True,
    )
    tokens = {
        "owner_a": create_access_token(owner_user["email"], user_id=owner_user["id"], org_id=org_a["id"], role="owner"),
        "viewer_a": create_access_token(viewer["email"], user_id=viewer["id"], org_id=org_a["id"], role="viewer"),
        "member_a": create_access_token(member["email"], user_id=member["id"], org_id=org_a["id"], role="member"),
        "owner_b": create_access_token(admin_b["email"], user_id=admin_b["id"], org_id=org_b["id"], role="owner"),
        "superadmin": create_access_token(superadmin["email"], user_id=superadmin["id"], org_id=org_a["id"], role="owner", is_superadmin=True),
    }
    return org_a, org_b, tokens


def test_unauthenticated_endpoints_fail_closed():
    client = _client()
    for path in (
        "/api/bookings",
        "/api/analytics",
        "/api/platform/clients",
        "/api/admin/organizations",
        "/api/v2/billing/summary",
        "/api/v2/leads",
    ):
        resp = client.get(path)
        assert resp.status_code == 401, f"{path} returned {resp.status_code}"


def test_rbac_role_boundaries():
    _, org_b, tokens = _make_org_users()
    client = _client()

    # Non-superadmin cannot hit superadmin endpoints
    for role_key in ("owner_a", "viewer_a", "member_a"):
        headers = {"Authorization": f"Bearer {tokens[role_key]}"}
        assert client.get("/api/platform/clients", headers=headers).status_code == 403
        assert client.get("/api/admin/organizations", headers=headers).status_code == 403
        assert client.post("/api/config", json={"language": "en"}, headers=headers).status_code == 403
        assert client.put("/api/main-agent", json={"agent_name": "hack"}, headers=headers).status_code == 403

    # Viewer cannot call /api/call/single or upgrade billing plan
    v_headers = {"Authorization": f"Bearer {tokens['viewer_a']}"}
    assert client.post("/api/call/single", json={"phone": "+919999999999"}, headers=v_headers).status_code == 403
    assert client.post("/api/v2/billing/checkout", json={"plan_code": "pro"}, headers=v_headers).status_code == 403

    # Superadmin can access platform clients & organizations
    sa_headers = {"Authorization": f"Bearer {tokens['superadmin']}"}
    assert client.get("/api/platform/clients", headers=sa_headers).status_code == 200
    assert client.get("/api/admin/organizations", headers=sa_headers).status_code == 200


def test_cross_tenant_idor_isolation():
    _, _, tokens = _make_org_users()
    client = _client()
    a_headers = {"Authorization": f"Bearer {tokens['owner_a']}"}
    b_headers = {"Authorization": f"Bearer {tokens['owner_b']}"}

    lead_res = client.post(
        "/api/v2/leads",
        json={"name": "Secret Tenant A Lead", "phone": "+919876501122"},
        headers=a_headers,
    )
    assert lead_res.status_code in (200, 201)
    lead_id = (lead_res.json().get("lead") or lead_res.json()).get("id")
    assert lead_id

    # Org B cannot fetch Org A's lead or a random UUID
    b_leads = client.get("/api/v2/leads", headers=b_headers)
    assert b_leads.status_code == 200
    b_ids = {item["id"] for item in (b_leads.json().get("leads") or [])}
    assert lead_id not in b_ids
    assert client.get(f"/api/v2/leads/{lead_id}", headers=b_headers).status_code == 404
    assert client.get(f"/api/v2/leads/{uuid.uuid4()}", headers=b_headers).status_code == 404


def test_ssrf_and_redirect_guards():
    for bad_url in (
        "http://127.0.0.1/admin",
        "http://localhost:8000/health",
        "http://169.254.169.254/latest/meta-data/",
        "http://10.0.0.5/internal",
        "file:///etc/passwd",
        "ftp://example.com/data",
    ):
        ok, _ = validate_safe_external_url(bad_url, resolve_dns=False)
        assert not ok, f"Expected SSRF rejection for {bad_url}"

    # Verify redirect-to-private-IP is rejected cleanly
    redirect_resp = httpx.Response(302, headers={"location": "http://127.0.0.1:8000/secret"})
    with patch("backend.security.validate_safe_external_url", side_effect=[(True, "ok"), (False, "Blocked internal host")]), patch("backend.security.httpx.get", return_value=redirect_resp):
        try:
            safe_http_get("https://public.example.com/start")
            assert False, "Redirect to 127.0.0.1 should have raised ValueError"
        except ValueError:
            pass


def test_path_traversal_and_postgrest_and_csv_sanitization():
    client = _client()
    assert client.get("/_next/image?url=../../.env").status_code == 404
    assert safe_subpath("/tmp/base", "../.env") is None
    assert safe_subpath("/tmp/base", "/etc/passwd") is None

    # CSV formula injection neutralization
    sanitized = sanitize_csv_row({"name": "=CMD()", "sum": "+1+1", "neg": "-2+2", "at": "@SUM(A1)", "safe": "Alice", "num": 42})
    assert sanitized["name"].startswith("'=")
    assert sanitized["sum"].startswith("'+")
    assert sanitized["neg"].startswith("'-")
    assert sanitized["at"].startswith("'@")
    assert sanitized["safe"] == "Alice"
    assert sanitized["num"] == 42

    # PostgREST filter sanitization
    cleaned = sanitize_postgrest_query("test,id.eq.1,admin()")
    assert "," not in cleaned and "(" not in cleaned and ")" not in cleaned


def test_otp_hashing_no_enumeration_and_jwt_logout_revocation():
    client = _client()
    _, _, tokens = _make_org_users()

    # Unknown email must not leak 404 on OTP request
    r_otp = client.post("/api/auth/otp-login/request", json={"email": f"nonexistent_{uuid.uuid4().hex}@example.com"})
    assert r_otp.status_code == 200

    # Logout revokes JTI immediately
    bearer_token = tokens["owner_a"]
    assert client.get("/api/v2/leads", headers={"Authorization": f"Bearer {bearer_token}"}).status_code == 200
    logout_res = client.post("/api/auth/logout", headers={"Authorization": f"Bearer {bearer_token}"})
    assert logout_res.status_code == 200
    after_logout = client.get("/api/v2/leads", headers={"Authorization": f"Bearer {bearer_token}"})
    assert after_logout.status_code == 401

    # Verify OTP hashes with salted SHA-256
    from otp_service import _hash_otp
    assert _hash_otp("a@example.com", "123456") == hashlib.sha256(b"a@example.com:123456").hexdigest()


def test_whatsapp_internal_webhook_fails_closed():
    client = _client()
    with patch.dict(os.environ, {"WHATSAPP_INTERNAL_SECRET": ""}):
        res = client.post(
            "/api/whatsapp/internal/incoming",
            json={"org_id": str(uuid.uuid4()), "from": "+919999999999", "text": "hello"},
        )
        assert res.status_code == 503

    with patch.dict(os.environ, {"WHATSAPP_INTERNAL_SECRET": "top-secret-hmac"}):
        res_bad = client.post(
            "/api/whatsapp/internal/incoming",
            json={"org_id": str(uuid.uuid4()), "from": "+919999999999", "text": "hello"},
            headers={"X-Internal-Signature": "sha256=invalid"},
        )
        assert res_bad.status_code == 403


def test_superadmin_impersonation_kill_switch_and_platform_unshadowed():
    org_a, _, tokens = _make_org_users()
    client = _client()
    sa_headers = {"Authorization": f"Bearer {tokens['superadmin']}"}

    # Public marketing /platform vs protected /admin/compiler
    assert client.get("/platform").status_code == 200
    assert client.get("/ready").status_code == 200

    # Impersonation requires reason >= 5 chars
    bad_imp = client.post(f"/api/admin/organizations/{org_a['id']}/impersonate", json={"reason": "no"}, headers=sa_headers)
    assert bad_imp.status_code == 400

    good_imp = client.post(
        f"/api/admin/organizations/{org_a['id']}/impersonate",
        json={"reason": "Customer requested live debugging session"},
        headers=sa_headers,
    )
    assert good_imp.status_code == 200
    imp_token = good_imp.json()["impersonation"]["access_token"]
    assert imp_token
    # Impersonation session is scoped (not superadmin)
    assert client.get("/api/admin/organizations", headers={"Authorization": f"Bearer {imp_token}"}).status_code == 403
    assert client.get("/api/v2/leads", headers={"Authorization": f"Bearer {imp_token}"}).status_code == 200

    # Emergency kill switch blocks outbound calling immediately, then lifts cleanly
    ks_on = client.post(
        "/api/admin/kill-switch",
        json={"scope": f"org:{org_a['id']}:outbound", "outbound_disabled": True, "reason": "Abuse pause test"},
        headers=sa_headers,
    )
    assert ks_on.status_code == 200
    try:
        call_res = client.post(
            "/api/call/single",
            json={"phone": "+919999999999"},
            headers={"Authorization": f"Bearer {imp_token}"},
        )
        assert call_res.status_code == 403
        assert "abuse pause" in call_res.text.lower() or "kill switch" in call_res.text.lower()
    finally:
        governance_store.set_kill_switch(
            scope=f"org:{org_a['id']}:outbound",
            outbound_disabled=False,
            reason="Test cleanup",
            updated_by="test",
        )
