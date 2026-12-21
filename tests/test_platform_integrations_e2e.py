"""Phase 11 E2E Integration & Security Tests for Voicely AI APIs."""
from __future__ import annotations

import hashlib
import hmac
import json
import os
from decimal import Decimal

import pytest
from fastapi.testclient import TestClient

os.environ.setdefault("JWT_SECRET", "test-jwt-secret-phase11-e2e-32chars-min")
os.environ.setdefault("ENVIRONMENT", "development")

import auth  # noqa: E402
import email_service  # noqa: E402
import ui_server  # noqa: E402


def _client() -> TestClient:
    return TestClient(ui_server.app)


def _tok(*, org_id: str = "org-1", role: str = "owner", is_superadmin: bool = False, scope: str = "customer") -> str:
    return auth.create_access_token(
        "tester@voicelyai.in",
        user_id="user-1",
        org_id=org_id,
        role=role,
        is_superadmin=is_superadmin,
        scope=scope,
    )


def test_provider_registry_resolves_camelcase_providers(monkeypatch):
    from providers.manager.provider_registry import get_available_llm_providers, get_available_stt_providers, get_available_tts_providers

    monkeypatch.setenv("ASSEMBLYAI_API_KEY", "test-aai")
    monkeypatch.setenv("ELEVENLABS_API_KEY", "test-el")
    monkeypatch.setenv("GEMINI_API_KEY", "test-gem")
    assert "assemblyai" in get_available_stt_providers()
    assert "elevenlabs" in get_available_tts_providers()
    assert "gemini" in get_available_llm_providers()


def test_exotel_health_and_webhooks(monkeypatch):
    c = _client()
    monkeypatch.setenv("EXOTEL_API_KEY", "ek")
    monkeypatch.setenv("EXOTEL_API_TOKEN", "et")
    monkeypatch.delenv("EXOTEL_ACCOUNT_SID", raising=False)
    monkeypatch.delenv("EXOTEL_CALLER_ID", raising=False)

    res = c.get("/api/v2/telephony/exotel/health", headers={"Authorization": f"Bearer {_tok()}"})
    assert res.status_code == 200
    body = res.json()
    assert body["configured"] is False
    assert "EXOTEL_ACCOUNT_SID" in body["missing"]

    inb = c.post("/api/v2/webhooks/exotel/inbound/org-1", json={"From": "+919876543210", "To": "+918040001111"})
    assert inb.status_code == 200
    assert inb.json()["provider"] == "exotel"

    st = c.post(
        "/api/v2/webhooks/exotel/status/org-1",
        json={"CallSid": "exo-call-1", "From": "+919876543210", "To": "+918040001111", "Status": "completed", "ConversationDuration": 45},
    )
    assert st.status_code == 200
    assert st.json()["provider"] == "exotel"


def test_resend_email_configured_and_logged(monkeypatch):
    import httpx

    monkeypatch.setenv("RESEND_API_KEY", "re_test_key")
    monkeypatch.setenv("EMAIL_PROVIDER", "resend")
    assert email_service.is_email_configured() is True

    class _FakeResp:
        status_code = 200
        content = b'{"id":"email_123"}'

        @staticmethod
        def json():
            return {"id": "email_123"}

    monkeypatch.setattr(httpx, "post", lambda *a, **kw: _FakeResp())
    ok = email_service.send_email("test@example.com", "Test Subject", "Hello")
    assert ok is True
    logs = email_service.get_email_logs(5)
    assert logs and logs[0]["message_id"] == "email_123"


def test_meta_whatsapp_cloud_routes_and_webhook_signature(monkeypatch):
    import httpx

    c = _client()
    monkeypatch.setenv("META_WHATSAPP_ACCESS_TOKEN", "meta-tok")
    monkeypatch.setenv("META_WHATSAPP_PHONE_NUMBER_ID", "123456")
    monkeypatch.setenv("META_WHATSAPP_APP_SECRET", "meta-secret")
    monkeypatch.setenv("META_WHATSAPP_VERIFY_TOKEN", "verify-123")

    class _FakeResp:
        status_code = 200
        content = b'{"messages":[{"id":"wamid.1"}]}'

        @staticmethod
        def json():
            return {"messages": [{"id": "wamid.1"}]}

    monkeypatch.setattr(httpx.Client, "post", lambda *a, **kw: _FakeResp())

    hdrs = {"Authorization": f"Bearer {_tok(org_id='org-wa')}"}
    r = c.post("/api/v2/whatsapp/cloud/send-text", json={"to": "+919876543210", "text": "Hi"}, headers=hdrs)
    assert r.status_code == 200
    assert r.json()["wamid"] == "wamid.1"

    logs = c.get("/api/v2/whatsapp/cloud/logs", headers=hdrs)
    assert logs.status_code == 200
    assert len(logs.json()["items"]) >= 1

    ch = c.get("/api/v2/whatsapp/cloud/webhook?hub.mode=subscribe&hub.verify_token=verify-123&hub.challenge=999")
    assert ch.status_code == 200 and ch.text == "999"

    payload = b'{"entry":[{"changes":[{"value":{"statuses":[{"id":"wamid.1","status":"delivered","recipient_id":"919876543210"}]}}]}]}'
    sig = "sha256=" + hmac.new(b"meta-secret", payload, hashlib.sha256).hexdigest()
    assert c.post("/api/v2/whatsapp/cloud/webhook", content=payload, headers={"X-Hub-Signature-256": sig}).status_code == 200
    assert c.post("/api/v2/whatsapp/cloud/webhook", content=payload, headers={"X-Hub-Signature-256": "sha256=bad"}).status_code == 401


def test_razorpay_subscription_checkout_mode(monkeypatch):
    from backend.billing.providers import RazorpayBillingProvider

    monkeypatch.setenv("RAZORPAY_KEY_ID", "rzp_test_123")
    monkeypatch.setenv("RAZORPAY_KEY_SECRET", "rzp_secret_123")
    monkeypatch.setenv("RAZORPAY_PLAN_STARTER", "plan_starter_123")
    p = RazorpayBillingProvider()
    monkeypatch.setattr(p, "_request", lambda method, path, payload=None: {"id": "sub_123", "status": "created", "short_url": "https://rzp.io/i/sub"})
    res = p.create_checkout_session("org-1", checkout_type="subscription", plan_code="starter", amount=Decimal("999"), customer_id="cust_1")
    assert res["mode"] == "razorpay_subscription_checkout"
    assert res["subscription_id"] == "sub_123"


def test_admin_provider_control_center_and_masking():
    c = _client()
    cust_hdr = {"Authorization": f"Bearer {_tok(is_superadmin=False, scope='customer')}"}
    admin_hdr = {"Authorization": f"Bearer {_tok(is_superadmin=True, scope='admin')}"}

    assert c.get("/api/admin/providers", headers=cust_hdr).status_code == 403
    r = c.post("/api/admin/providers/deepgram/key", json={"api_key": "super-secret-value-9876"}, headers=admin_hdr)
    assert r.status_code == 200
    assert "super-secret" not in r.text
    assert r.json()["masked_key"].endswith("9876")

    assert c.post("/api/admin/providers/deepgram/primary", headers=admin_hdr).status_code == 200
    assert c.get("/api/admin/providers/usage", headers=admin_hdr).status_code == 200
    assert c.get("/api/admin/providers/errors", headers=admin_hdr).status_code == 200


def test_voice_studio_consent_and_library_isolation():
    c = _client()
    hdr_a = {"Authorization": f"Bearer {_tok(org_id='org-vs-a')}"}
    hdr_b = {"Authorization": f"Bearer {_tok(org_id='org-vs-b')}"}

    # Cloned voice without consent must be blocked
    bad = c.post(
        "/api/v2/voice-studio/library",
        json={"name": "Clone", "provider": "elevenlabs", "voice_type": "cloned"},
        headers=hdr_a,
    )
    assert bad.status_code == 403

    consent = c.post(
        "/api/v2/voice-studio/clone/consent",
        json={"consent_text": "I authorize Voicely to clone my voice for org-vs-a."},
        headers=hdr_a,
    )
    assert consent.status_code == 201
    cid = consent.json()["consent"]["id"]

    created = c.post(
        "/api/v2/voice-studio/library",
        json={"name": "Owner Voice", "provider": "elevenlabs", "voice_type": "cloned", "consent_record_id": cid},
        headers=hdr_a,
    )
    assert created.status_code == 200
    pid = created.json()["profile"]["id"]

    # Cross-tenant org-vs-b cannot see or delete org-vs-a's voice profile
    assert c.delete(f"/api/v2/voice-studio/library/{pid}", headers=hdr_b).status_code == 404
    assert c.post("/api/v2/voice-studio/assign", json={"agent_id": "ag-1", "voice_profile_id": pid}, headers=hdr_b).status_code == 404
    assert c.post("/api/v2/voice-studio/assign", json={"agent_id": "ag-1", "voice_profile_id": pid}, headers=hdr_a).status_code == 200
    assert c.get("/voice-studio").status_code == 200
