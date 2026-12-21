"""Automated tests for Voicely multi-tenant SaaS backend, workers, and security isolation."""
from __future__ import annotations

import hashlib
import hmac
import os

from fastapi.testclient import TestClient

os.environ.setdefault("DASHBOARD_JWT_SECRET", "test-secret-for-voicely-saas-suite-32bytes")

from auth import create_access_token  # noqa: E402
from backend.auth import session_manager  # noqa: E402
from backend.campaigns import campaign_engine_store  # noqa: E402
from backend.integrations import integration_store  # noqa: E402
from backend.telephony import PROVIDERS, phone_number_store  # noqa: E402
from backend.webhooks import webhook_store  # noqa: E402
from ui_server import app  # noqa: E402
from workers.campaign_worker import process_campaign_batch  # noqa: E402
from workers.usage_worker import record_call_usage  # noqa: E402
from workers.webhook_worker import process_pending_webhooks  # noqa: E402


client = TestClient(app)


def _auth_header(user_id: str, email: str, org_id: str | None, role: str, is_superadmin: bool = False) -> dict[str, str]:
    token = create_access_token(
        email,
        user_id=user_id,
        org_id=org_id,
        role=role,
        is_superadmin=is_superadmin,
    )
    return {"Authorization": f"Bearer {token}"}


def test_admin_routes_require_superadmin() -> None:
    member_hdr = _auth_header("u1", "u1@org-a.test", "org-a", "owner", is_superadmin=False)
    r1 = client.get("/api/admin/organizations", headers=member_hdr)
    assert r1.status_code == 403

    super_hdr = _auth_header("sa", "admin@voicely.test", None, "owner", is_superadmin=True)
    r2 = client.get("/api/admin/organizations", headers=super_hdr)
    assert r2.status_code == 200
    assert "organizations" in r2.json()


def test_refresh_token_rotation_is_single_use() -> None:
    raw = session_manager.issue_refresh_token("u1", "u1@org-a.test", "org-a", "owner", False)
    r1 = client.post("/api/v2/auth/refresh", json={"refresh_token": raw})
    assert r1.status_code == 200
    body = r1.json()
    assert body["access_token"]
    assert body["refresh_token"] != raw

    # Reusing the rotated token must fail
    r2 = client.post("/api/v2/auth/refresh", json={"refresh_token": raw})
    assert r2.status_code == 401


def test_cross_tenant_isolation_leads_and_crm() -> None:
    org_a_hdr = _auth_header("ua", "a@a.test", "org-a-iso", "owner")
    org_b_hdr = _auth_header("ub", "b@b.test", "org-b-iso", "owner")
    viewer_hdr = _auth_header("uv", "v@a.test", "org-a-iso", "viewer")

    # Viewer cannot create lead
    r_deny = client.post("/api/v2/leads", json={"name": "X", "phone": "+919000000001"}, headers=viewer_hdr)
    assert r_deny.status_code == 403

    # Org A creates lead
    r_create = client.post("/api/v2/leads", json={"name": "Asha", "phone": "+919000000002"}, headers=org_a_hdr)
    assert r_create.status_code == 201
    lead_id = r_create.json()["lead"]["id"]

    # Org B cannot see or mutate Org A's lead
    assert client.get(f"/api/v2/leads/{lead_id}", headers=org_b_hdr).status_code == 404
    assert client.patch(f"/api/v2/leads/{lead_id}/stage", json={"stage": "qualified"}, headers=org_b_hdr).status_code == 404
    assert client.post("/api/v2/crm/activities", json={"lead_id": lead_id, "summary": "hijack"}, headers=org_b_hdr).status_code == 404

    # Org A can update stage and log CRM activity
    assert client.patch(f"/api/v2/leads/{lead_id}/stage", json={"stage": "qualified"}, headers=org_a_hdr).status_code == 200
    r_act = client.post("/api/v2/crm/activities", json={"lead_id": lead_id, "summary": "Called prospect"}, headers=org_a_hdr)
    assert r_act.status_code == 201


def test_integration_hub_encrypts_credentials() -> None:
    org_hdr = _auth_header("ua", "a@a.test", "org-int", "admin")
    r = client.put(
        "/api/v2/integrations/hubspot",
        json={"credentials": {"api_key": "pat-secret-123"}, "config": {"pipeline": "default"}},
        headers=org_hdr,
    )
    assert r.status_code == 200
    assert r.json()["integration"]["status"] == "connected"

    raw_rec = integration_store._items[("org-int", "hubspot")]
    assert "pat-secret-123" not in raw_rec["encrypted_credentials"]
    assert integration_store.get_decrypted_credentials("org-int", "hubspot") == {"api_key": "pat-secret-123"}


def test_telephony_abstraction_and_did_routing() -> None:
    org_hdr = _auth_header("ua", "a@a.test", "org-tel", "owner")
    r = client.post(
        "/api/v2/telephony/numbers",
        json={"e164_number": "+914012345678", "provider": "livekit_sip", "assigned_agent_id": "agent-1"},
        headers=org_hdr,
    )
    assert r.status_code == 201
    route = phone_number_store.resolve_inbound_route("+914012345678")
    assert route is not None and route["org_id"] == "org-tel" and route["assigned_agent_id"] == "agent-1"

    # Unconfigured provider reports clean limitation rather than faking
    res = PROVIDERS["twilio"].provision_number()
    assert res["e164_number"] is None
    assert "limitation" in res


def test_webhook_worker_hmac_signing_and_dead_letter() -> None:
    ep = webhook_store.create_endpoint("org-wh", "https://example.com/hook", ["call.completed"], secret="whsec_test")
    webhook_store.enqueue_event("org-wh", "call.completed", {"call_id": "c-1"})

    seen: list[tuple[bytes, dict[str, str]]] = []

    def ok_post(_url: str, body: bytes, headers: dict[str, str]) -> int:
        seen.append((body, headers))
        return 200

    res = process_pending_webhooks(max_attempts=3, post_fn=ok_post)
    assert res["delivered"] == 1
    body, hdrs = seen[0]
    expected = "sha256=" + hmac.new(b"whsec_test", body, hashlib.sha256).hexdigest()
    assert hdrs["X-Voicely-Signature"] == expected

    # Failure moves to dead_letter after max_attempts
    webhook_store.enqueue_event("org-wh", "call.completed", {"call_id": "c-2"})
    for _ in range(2):
        r_fail = process_pending_webhooks(max_attempts=2, post_fn=lambda u, b, h: 500)
    assert r_fail["dead_lettered"] == 1
    assert ep["id"]


def test_campaign_worker_and_usage_billing() -> None:
    from backend.billing import billing_store

    billing_store.admin_add_manual_credit(
        org_id="org-camp",
        entry_type="manual_credit",
        amount="500.00",
        currency="INR",
        description="Test credits for campaign worker",
        actor={"user_id": "sa", "email": "admin@voicely.test", "role": "superadmin"},
    )
    campaign_engine_store.add_dnc("org-camp", ["+919999999999"])
    camp = campaign_engine_store.create_campaign(
        org_id="org-camp",
        name="Q4 Followup",
        agent_id="agent-1",
        contacts=[
            {"phone": "+919999999999", "name": "DNC User", "consent_status": "granted"},
            {"phone": "+918888888888", "name": "Valid User", "consent_status": "granted"},
        ],
    )
    campaign_engine_store.transition("org-camp", camp["id"], "running")

    res = process_campaign_batch("org-camp", camp["id"], dial_fn=lambda _aid, _c: True)
    assert res["dialed"] == 1 and res["failed"] == 0
    updated = [c for c in campaign_engine_store.list_campaigns("org-camp") if c["id"] == camp["id"]][0]
    assert updated["status"] == "completed"
    statuses = {c["phone"]: c["status"] for c in updated["contacts"]}
    assert statuses["+919999999999"] == "dnc_skipped"
    assert statuses["+918888888888"] == "completed"

    # Usage & Billing
    usage = record_call_usage("org-camp", "call-1", duration_seconds=600, llm_tokens=1500)
    assert usage["minutes_used"] == 10.0
    org_hdr = _auth_header("uc", "c@camp.test", "org-camp", "owner")
    r_bill = client.get("/api/v2/billing/summary", headers=org_hdr)
    assert r_bill.status_code == 200
    assert r_bill.json()["minutes_used"] == 10.0


def test_instant_lead_ingest_api_keys_dnc_and_csv() -> None:
    org_hdr = _auth_header("ui", "i@inst.test", "org-inst", "owner")

    # Create API key
    r_key = client.post("/api/v2/auth/api-keys", json={"name": "Meta Ads"}, headers=org_hdr)
    assert r_key.status_code == 201
    key_obj = r_key.json()["api_key"]
    raw_key = key_obj["api_key"]

    # Reject missing/wrong key on webhook ingest
    assert client.post("/api/v2/leads/ingest/org-inst", json={"phone": "+919111111111"}).status_code == 401
    assert client.post(
        "/api/v2/leads/ingest/org-inst",
        json={"phone": "+919111111111"},
        headers={"X-Voicely-API-Key": "wrong"},
    ).status_code == 401

    # Valid API key ingests lead
    r_ing = client.post(
        "/api/v2/leads/ingest/org-inst",
        json={"name": "Meta Lead", "phone": "+919111111111", "source": "meta_ads"},
        headers={"X-Voicely-API-Key": raw_key},
    )
    assert r_ing.status_code == 201
    assert r_ing.json()["queued_for_instant_call"] is True

    # CSV export includes ingested lead
    r_csv = client.get("/api/v2/leads/export.csv", headers=org_hdr)
    assert r_csv.status_code == 200
    assert "Meta Lead" in r_csv.text

    # DNC add / list / remove
    assert client.post("/api/v2/campaigns/dnc", json={"phones": ["+919000000000"]}, headers=org_hdr).status_code == 201
    assert "+919000000000" in client.get("/api/v2/campaigns/dnc", headers=org_hdr).json()["phones"]
    assert client.delete("/api/v2/campaigns/dnc?phone=%2B919000000000", headers=org_hdr).status_code == 200
    assert "+919000000000" not in client.get("/api/v2/campaigns/dnc", headers=org_hdr).json()["phones"]

    # Revoke API key blocks subsequent ingest
    assert client.delete(f"/api/v2/auth/api-keys/{key_obj['id']}", headers=org_hdr).status_code == 200
    assert client.post(
        "/api/v2/leads/ingest/org-inst",
        json={"phone": "+919222222222"},
        headers={"X-Voicely-API-Key": raw_key},
    ).status_code == 401


def test_sarvam_samvaad_numbers_outbound_and_webhook_sync() -> None:
    default_org = "00000000-0000-4000-8000-000000000001"
    org_hdr = _auth_header("sa", "admin@local.voicely", default_org, "owner", is_superadmin=True)

    # Both Sarvam Vobiz numbers registered for default workspace
    r_nums = client.get("/api/v2/telephony/numbers", headers=org_hdr)
    assert r_nums.status_code == 200
    nums = {n["e164_number"]: n for n in r_nums.json()["numbers"]}
    assert "+917965862764" in nums
    assert "+918064273365" in nums
    assert nums["+917965862764"]["provider"] == "sarvam_vobiz"

    # Outbound adapter returns clean limitation when SARVAM_SAMVAAD_API_KEY is unset
    prev_key = os.environ.pop("SARVAM_SAMVAAD_API_KEY", None)
    try:
        r_out = client.post(
            "/api/v2/telephony/sarvam/outbound",
            json={"to_number": "+919876543210"},
            headers=org_hdr,
        )
        assert r_out.status_code == 200
        assert r_out.json()["triggered"] is False
        assert "SARVAM_SAMVAAD_API_KEY" in r_out.json()["limitation"]
    finally:
        if prev_key is not None:
            os.environ["SARVAM_SAMVAAD_API_KEY"] = prev_key

    # Sarvam post-call webhook fails closed without valid signature
    os.environ["SARVAM_WEBHOOK_SECRET"] = "whsec_sarvam_test"
    payload = (
        b'{"interaction_id":"sarvam-int-1","agent_phone_number":"+917965862764",'
        b'"user_phone_number":"+919811122233","duration":90,'
        b'"interaction_transcript":[{"role":"user","en_text":"Hello"}],'
        b'"output_agent_variables":{"name":"Rohan","summary":"Asked for pricing"}}'
    )
    assert client.post("/api/v2/webhooks/sarvam", content=payload).status_code == 401

    ts = "1700000000"
    sig = hmac.new(b"whsec_sarvam_test", f"{ts}.".encode("utf-8") + payload, hashlib.sha256).hexdigest()
    r_wh = client.post(
        "/api/v2/webhooks/sarvam",
        content=payload,
        headers={"Sarvam-Timestamp": ts, "Sarvam-Signature": sig},
    )
    assert r_wh.status_code == 200
    body = r_wh.json()
    assert body["received"] is True
    assert body["org_id"] == default_org
    assert body["usage"]["minutes_used"] == 1.5

    # Synced call appears in /api/v2/calls and lead in /api/v2/leads
    calls = client.get("/api/v2/calls", headers=org_hdr).json()["calls"]
    assert any(c["id"] == "sarvam-int-1" and c["summary"] == "Asked for pricing" for c in calls)
    leads = client.get("/api/v2/leads", headers=org_hdr).json()["leads"]
    assert any(l["phone"] == "+919811122233" and l["source"] == "sarvam_samvaad" for l in leads)
