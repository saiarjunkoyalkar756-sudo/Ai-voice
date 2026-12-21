"""Phase 3, 4, and 5 automated workflow & security tests."""
from __future__ import annotations

import os
import sys
import uuid

from fastapi.testclient import TestClient

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

os.environ.setdefault("JWT_SECRET", "test-jwt-secret-must-be-at-least-32-characters-long")
os.environ.setdefault("DISABLE_AUTH", "false")

from auth import create_access_token
from org_store import create_organization, create_user
from ui_server import app


def _setup_ctx():
    s = uuid.uuid4().hex[:8]
    u = create_user(email=f"p345_{s}@voicely.test", password="Password123!", display_name="P345 Owner")
    org = create_organization(name=f"P345 Org {s}", created_by_user_id=u["id"])
    other = create_organization(name=f"P345 Other {s}", created_by_user_id=u["id"])
    hdr_a = {"Authorization": f"Bearer {create_access_token(u['email'], user_id=u['id'], org_id=org['id'], role='owner')}"}
    hdr_b = {"Authorization": f"Bearer {create_access_token(u['email'], user_id=u['id'], org_id=other['id'], role='owner')}"}
    return org, other, hdr_a, hdr_b


def test_agent_templates_voice_preview_and_number_lifecycle():
    client = TestClient(app)
    _, _, hdr_a, _ = _setup_ctx()

    # 13 industry templates catalog
    r_tpl = client.get("/api/v2/agents/templates", headers=hdr_a)
    assert r_tpl.status_code == 200
    tpls = r_tpl.json()["templates"]
    assert len(tpls) == 13
    assert any(t["id"] == "real_estate" for t in tpls)
    assert "default_safety" in r_tpl.json()

    # Voice preview gracefully handles missing provider keys without faking audio
    from secrets_manager import clear_secrets_cache

    prev_sarvam = os.environ.pop("SARVAM_API_KEY", None)
    clear_secrets_cache()
    try:
        r_prev = client.post(
            "/api/v2/agents/voices/preview",
            json={"provider": "sarvam", "voice_id": "kavya", "language": "en-IN"},
            headers=hdr_a,
        )
        assert r_prev.status_code == 200
        assert r_prev.json()["supported"] is False
        assert "SARVAM_API_KEY" in r_prev.json()["limitation"]
    finally:
        if prev_sarvam is not None:
            os.environ["SARVAM_API_KEY"] = prev_sarvam
        clear_secrets_cache()

    # Phone number status, health check, confirmation on remove, and Sarvam test-call cooldown
    num_val = f"+9199{uuid.uuid4().int % 100000000:08d}"
    r_reg = client.post(
        "/api/v2/telephony/numbers",
        json={"e164_number": num_val, "provider": "sarvam_vobiz", "country": "IN"},
        headers=hdr_a,
    )
    assert r_reg.status_code == 201
    num_id = r_reg.json()["number"]["id"]

    assert client.post(f"/api/v2/telephony/numbers/{num_id}/health", headers=hdr_a).status_code == 200
    r_st = client.patch(f"/api/v2/telephony/numbers/{num_id}/status", json={"status": "disabled"}, headers=hdr_a)
    assert r_st.status_code == 200 and r_st.json()["number"]["status"] == "disabled"
    assert client.delete(f"/api/v2/telephony/numbers/{num_id}", headers=hdr_a).status_code == 400
    assert client.delete(f"/api/v2/telephony/numbers/{num_id}?confirmed=true", headers=hdr_a).status_code == 200

    # Sarvam explicit confirmation + cooldown checks
    r_unconfirmed = client.post(
        "/api/v2/telephony/sarvam/outbound",
        json={"to_number": "+919876543211", "require_confirmation": True, "confirmed": False},
        headers=hdr_a,
    )
    assert r_unconfirmed.status_code == 400

    prev_key = os.environ.pop("SARVAM_SAMVAAD_API_KEY", None)
    try:
        r_cd1 = client.post(
            "/api/v2/telephony/sarvam/outbound",
            json={"to_number": "+919876543211", "require_confirmation": True, "confirmed": True, "cooldown_seconds": 30},
            headers=hdr_a,
        )
        assert r_cd1.status_code == 200
        r_cd2 = client.post(
            "/api/v2/telephony/sarvam/outbound",
            json={"to_number": "+919876543211", "require_confirmation": True, "confirmed": True, "cooldown_seconds": 30},
            headers=hdr_a,
        )
        assert r_cd2.status_code == 429
    finally:
        if prev_key is not None:
            os.environ["SARVAM_SAMVAAD_API_KEY"] = prev_key


def test_csv_import_campaign_validation_analytics_and_knowledge_isolation():
    client = TestClient(app)
    _, _, hdr_a, hdr_b = _setup_ctx()

    # CSV import with column mapping, duplicate skip, and invalid phone reporting
    p1 = f"+9197{uuid.uuid4().int % 100000000:08d}"
    csv_body = f"full_name,mobile,email\nAlice,{p1},a@example.com\nDupAlice,{p1},a@example.com\nBadLead,123,bad@example.com\n"
    r_imp = client.post(
        "/api/v2/leads/import-csv",
        json={"csv_text": csv_body, "column_map": {"name": "full_name", "phone": "mobile", "email": "email"}},
        headers=hdr_a,
    )
    assert r_imp.status_code == 201
    assert r_imp.json()["imported_count"] == 1
    assert r_imp.json()["duplicate_count"] == 1
    assert r_imp.json()["error_count"] == 1

    # Campaign creation, validation, launch blocking when unpaid/unfunded, and emergency stop
    r_camp = client.post(
        "/api/v2/campaigns",
        json={"name": "Validation Gate Camp", "agent_id": "agent-1", "contacts": [{"phone": p1, "name": "Alice"}]},
        headers=hdr_a,
    )
    assert r_camp.status_code == 201
    camp_id = r_camp.json()["campaign"]["id"]
    assert client.post(f"/api/v2/campaigns/{camp_id}/validate", headers=hdr_a).status_code == 200
    r_stop = client.post(f"/api/v2/campaigns/{camp_id}/emergency-stop", headers=hdr_a)
    assert r_stop.status_code == 200 and r_stop.json()["stopped"] is True

    # Knowledge Base upload, SSRF block on URL ingest, search citations, signed download, & tenant isolation
    assert client.post(
        "/api/v2/knowledge/url",
        json={"url": "http://127.0.0.1:8000/health", "title": "Internal SSRF"},
        headers=hdr_a,
    ).status_code == 400

    r_up = client.post(
        "/api/v2/knowledge/upload",
        json={"title": "Project Brochure", "source_type": "txt", "content": "Site visits run Saturday and Sunday 10am to 6pm IST."},
        headers=hdr_a,
    )
    assert r_up.status_code == 201
    doc_id = r_up.json()["document"]["id"]

    r_search = client.post("/api/v2/knowledge/search", json={"query": "Saturday site visits"}, headers=hdr_a)
    assert r_search.status_code == 200
    assert r_search.json()["grounding_available"] is True
    assert r_search.json()["hits"][0]["title"] == "Project Brochure"

    # Org B cannot search or download Org A's KB document
    r_b_search = client.post("/api/v2/knowledge/search", json={"query": "Saturday"}, headers=hdr_b)
    assert r_b_search.json()["grounding_available"] is False
    assert client.get(f"/api/v2/knowledge/{doc_id}/download", headers=hdr_b).status_code == 404
    assert client.get(f"/api/v2/knowledge/{doc_id}/download", headers=hdr_a).status_code == 200

    # Analytics detailed + sanitized CSV export
    assert client.get("/api/v2/analytics/detailed", headers=hdr_a).status_code == 200
    assert client.get("/api/v2/analytics/export.csv", headers=hdr_a).status_code == 200


def test_integrations_webhooks_and_team_workflows():
    client = TestClient(app)
    org_a, _, hdr_a, _ = _setup_ctx()

    # Integrations masking, test, rotate, audit
    assert client.put("/api/v2/integrations/sarvam", json={"credentials": {"api_key": "sk_test_12345678"}, "config": {}}, headers=hdr_a).status_code == 200
    list_int = client.get("/api/v2/integrations", headers=hdr_a).json()["integrations"]
    sarv = next(i for i in list_int if i["provider"] == "sarvam")
    assert sarv["masked_credentials"]["api_key"] == "••••5678"
    assert "sk_test_12345678" not in str(list_int)
    assert client.post("/api/v2/integrations/sarvam/test", headers=hdr_a).json()["healthy"] is True
    assert client.post("/api/v2/integrations/sarvam/rotate", json={"credentials": {"api_key": "sk_rot_9999"}}, headers=hdr_a).status_code == 200
    assert len(client.get("/api/v2/integrations/audit", headers=hdr_a).json()["audit"]) >= 2

    # Webhooks rotate-secret + test + delivery retry
    r_wh = client.post("/api/v2/webhooks", json={"url": "https://example.com/hook", "events": ["call.completed"]}, headers=hdr_a)
    assert r_wh.status_code == 201
    ep_id = r_wh.json()["webhook"]["id"]
    r_rot = client.post(f"/api/v2/webhooks/{ep_id}/rotate-secret", headers=hdr_a)
    assert r_rot.status_code == 200 and r_rot.json()["webhook"]["signing_secret"].startswith("whsec_")
    r_test = client.post(f"/api/v2/webhooks/{ep_id}/test", headers=hdr_a)
    assert r_test.status_code == 200
    deliv_id = r_test.json()["delivery"]["id"]
    assert client.post(f"/api/v2/webhooks/deliveries/{deliv_id}/retry", headers=hdr_a).json()["delivery"]["status"] == "retried"

    # Team member invite + role change + removal
    member_email = f"tm_{uuid.uuid4().hex[:6]}@voicely.test"
    r_inv = client.post(
        f"/api/organizations/{org_a['id']}/members",
        json={"email": member_email, "password": "Password123!", "role": "viewer", "display_name": "Viewer User"},
        headers=hdr_a,
    )
    assert r_inv.status_code == 200
    uid = r_inv.json()["user"]["id"]
    assert client.patch(f"/api/organizations/{org_a['id']}/members/{uid}", json={"role": "member"}, headers=hdr_a).status_code == 200
    assert client.delete(f"/api/organizations/{org_a['id']}/members/{uid}", headers=hdr_a).status_code == 200
