"""Comprehensive security hardening regression tests (fix/security-hardening-2026-12)."""
from __future__ import annotations

import os
from unittest.mock import MagicMock, patch
from uuid import uuid4

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from backend.auth import ApiKeyStore
from backend.billing.store import BillingError, BillingStore
from backend.campaigns import CampaignEngineStore
from backend.support import router as support_router
from backend.telephony import _EXOTEL_CALL_OWNERS, router as telephony_router
from backend.tenancy import require_org_context, require_org_roles
from prompt_compiler import compile_system_prompt
from providers.manager.fallback_manager import fallback_stt
from providers.stt.deepgram import DeepgramSTTProvider
from tenancy import AuthContext


def _ctx(org_id: str, role: str = "owner", email: str = "owner@test.local") -> AuthContext:
    return AuthContext(user_id=f"u_{org_id}", email=email, org_id=org_id, role=role, is_superadmin=False)


# ── 1. Billing payment verification binding ──────────────────────────────────

def test_billing_verify_blocks_order_mismatch_wrong_org_wrong_provider_and_amount():
    store = BillingStore()
    tx_a = {
        "id": "tx_a",
        "org_id": "org_a",
        "provider": "razorpay",
        "provider_order_id": "order_A",
        "provider_transaction_id": "",
        "amount": "500.00",
        "currency": "INR",
        "status": "pending",
        "plan_code": "wallet_topup",
        "tx_type": "wallet_topup",
        "created_at": "2026-12-21T00:00:00Z",
        "updated_at": "2026-12-21T00:00:00Z",
    }
    store._transactions["tx_a"] = tx_a

    fake_gw = MagicMock()
    fake_gw.is_configured.return_value = True
    actor = {"user_id": "u1", "email": "u1@test.local", "role": "owner"}

    with patch.object(store, "get_provider", return_value=fake_gw):
        # Order A payment attempting to complete tx with order B -> rejected
        fake_gw.verify_payment.return_value = {
            "verified": True,
            "provider_order_id": "order_WRONG",
            "provider_payment_id": "pay_1",
        }
        with pytest.raises(BillingError) as e1:
            store.verify_client_payment("org_a", {"provider": "razorpay", "transaction_id": "tx_a"}, actor)
        assert e1.value.code == "order_mismatch"

        # Wrong organization -> 404
        fake_gw.verify_payment.return_value = {
            "verified": True,
            "provider_order_id": "order_A",
            "provider_payment_id": "pay_1",
        }
        with pytest.raises(BillingError) as e2:
            store.verify_client_payment("org_b", {"provider": "razorpay", "transaction_id": "tx_a"}, actor)
        assert e2.value.status_code == 404

        # Wrong provider -> provider_mismatch
        with pytest.raises(BillingError) as e3:
            store.verify_client_payment("org_a", {"provider": "stripe", "transaction_id": "tx_a"}, actor)
        assert e3.value.code == "provider_mismatch"

        # Wrong amount -> amount_mismatch
        fake_gw.verify_payment.return_value = {
            "verified": True,
            "provider_order_id": "order_A",
            "provider_payment_id": "pay_1",
            "amount": "100.00",
            "currency": "INR",
        }
        with pytest.raises(BillingError) as e4:
            store.verify_client_payment("org_a", {"provider": "razorpay", "transaction_id": "tx_a"}, actor)
        assert e4.value.code == "amount_mismatch"

        # Wrong currency -> currency_mismatch
        fake_gw.verify_payment.return_value = {
            "verified": True,
            "provider_order_id": "order_A",
            "provider_payment_id": "pay_1",
            "amount": "500.00",
            "currency": "USD",
        }
        with pytest.raises(BillingError) as e5:
            store.verify_client_payment("org_a", {"provider": "razorpay", "transaction_id": "tx_a"}, actor)
        assert e5.value.code == "currency_mismatch"

        # Already succeeded with DIFFERENT payment id -> 409 payment_mismatch
        tx_a["status"] = "succeeded"
        tx_a["provider_transaction_id"] = "pay_ORIGINAL"
        fake_gw.verify_payment.return_value = {
            "verified": True,
            "provider_order_id": "order_A",
            "provider_payment_id": "pay_OTHER",
        }
        with pytest.raises(BillingError) as e6:
            store.verify_client_payment("org_a", {"provider": "razorpay", "transaction_id": "tx_a"}, actor)
        assert e6.value.status_code == 409
        assert e6.value.code == "payment_mismatch"

        # Replay with SAME payment id -> idempotent duplicate=True
        fake_gw.verify_payment.return_value = {
            "verified": True,
            "provider_order_id": "order_A",
            "provider_payment_id": "pay_ORIGINAL",
        }
        replay = store.verify_client_payment("org_a", {"provider": "razorpay", "transaction_id": "tx_a"}, actor)
        assert replay["duplicate"] is True


# ── 2. Campaign consent & canonical DNC ──────────────────────────────────────

def test_campaign_consent_fails_closed_and_dnc_normalizes_all_formats():
    store = CampaignEngineStore()
    store.add_dnc("org_c", ["+91 98765-43210"])

    assert store.is_dnc("org_c", "9876543210") is True
    assert store.is_dnc("org_c", "919876543210") is True
    assert store.is_dnc("org_c", "+919876543210") is True

    camp = store.create_campaign(
        "org_c",
        "Consent Test",
        "agent_1",
        contacts=[
            {"phone": "+919111111111"},  # missing consent -> skipped
            {"phone": "+919222222222", "consent_status": ""},  # empty -> skipped
            {"phone": "+919333333333", "consent_status": "maybe"},  # unknown -> skipped
            {"phone": "+919444444444", "consent_status": "revoked"},  # revoked -> skipped
            {"phone": "9876543210", "consent_status": "granted"},  # DNC match -> skipped
            {"phone": "+91 95555 55555", "consent_status": "granted"},  # eligible!
        ],
    )
    assert camp["eligible_count"] == 1
    statuses = [c["status"] for c in camp["contacts"]]
    assert statuses.count("pending") == 1
    assert statuses.count("dnc_skipped") == 5

    # Remove DNC using different format clears it consistently
    store.remove_dnc("org_c", "9876543210")
    assert store.is_dnc("org_c", "+919876543210") is False


def test_campaign_consent_revocation_after_creation_blocks_validation():
    store = CampaignEngineStore()
    camp = store.create_campaign(
        "org_d",
        "Revoke Test",
        "agent_1",
        contacts=[{"phone": "+919666666666", "consent_status": "granted"}],
    )
    camp["contacts"][0]["consent_status"] = "revoked"
    with patch("backend.governance.governance_store.is_outbound_blocked", return_value=(False, "")), \
         patch("backend.billing.billing_store.can_use_paid_calls", return_value=(True, "")):
        ok, reasons = store.validate_campaign("org_d", camp["id"])
    assert ok is False
    assert reasons


# ── 3. Telephony call ownership ──────────────────────────────────────────────

def test_exotel_hangup_enforces_org_ownership():
    app = FastAPI()
    app.include_router(telephony_router)
    ctx_a = _ctx("org_a")
    for route in telephony_router.routes:
        dep = getattr(route, "dependant", None)
        if dep:
            for d in dep.dependencies:
                if d.call is not None and "role" in getattr(d.call, "__qualname__", ""):
                    app.dependency_overrides[d.call] = lambda: ctx_a
    client = TestClient(app)

    _EXOTEL_CALL_OWNERS["sid_org_a"] = {"org_id": "org_a", "provider": "exotel", "call_id": "c1"}
    _EXOTEL_CALL_OWNERS["sid_org_b"] = {"org_id": "org_b", "provider": "exotel", "call_id": "c2"}

    with patch("backend.telephony.ExotelProvider.hangup_call", return_value={"ok": True}):
        assert client.post("/api/v2/telephony/exotel/calls/sid_org_a/hangup").status_code == 200
        assert client.post("/api/v2/telephony/exotel/calls/sid_org_b/hangup").status_code == 404
        assert client.post("/api/v2/telephony/exotel/calls/sid_unknown/hangup").status_code == 404


# ── 4. API-key persistence fail-closed ───────────────────────────────────────

def test_api_key_store_fails_closed_in_production_and_hides_raw_key():
    store = ApiKeyStore()
    fake_sb = MagicMock()
    fake_sb.table.return_value.insert.return_value.execute.side_effect = Exception("db down")
    with patch.dict(os.environ, {"ENVIRONMENT": "production", "SAAS_STORAGE_BACKEND": "supabase"}), \
         patch("backend.auth.get_saas_supabase", return_value=fake_sb):
        with pytest.raises(RuntimeError):
            store.create_key("org_p", "Prod Key")

    # Non-strict mode creates key, hides raw key from list_keys, and revocation works
    with patch.dict(os.environ, {"ENVIRONMENT": "development", "SAAS_STORAGE_BACKEND": "memory"}), \
         patch("backend.auth.get_saas_supabase", return_value=None):
        created = store.create_key("org_dev", "Dev Key")
        raw = created["api_key"]
        listed = store.list_keys("org_dev")
        assert listed and "api_key" not in listed[0] and "key_hash" not in listed[0]
        assert store.verify_key("org_dev", raw) is True
        assert store.revoke_key("org_dev", created["id"]) is True
        assert store.verify_key("org_dev", raw) is False


# ── 5. Support ticket categories & boundaries ────────────────────────────────

def test_support_ticket_accepts_numbers_and_voices_and_enforces_lengths():
    app = FastAPI()
    app.include_router(support_router)
    ctx = _ctx("org_sup")
    app.dependency_overrides[require_org_context] = lambda: ctx
    client = TestClient(app)

    assert client.post(
        "/api/v2/support/tickets",
        json={"subject": "Number buy", "category": "numbers", "priority": "normal", "description": "Testing numbers category ticket."},
    ).status_code == 201
    assert client.post(
        "/api/v2/support/tickets",
        json={"subject": "Voice clone", "category": "voices", "priority": "normal", "description": "Testing voices category ticket."},
    ).status_code == 201
    assert client.post(
        "/api/v2/support/tickets",
        json={"subject": "Bad cat", "category": "invalid_cat", "priority": "normal", "description": "Testing invalid category value."},
    ).status_code == 422
    assert client.post(
        "/api/v2/support/tickets",
        json={"subject": "Short", "category": "general", "priority": "normal", "description": "too short"},
    ).status_code == 422


# ── 6. Provider fallback capability filtering ────────────────────────────────

def test_fallback_filters_language_streaming_and_init_errors():
    assert DeepgramSTTProvider.supports_streaming is False

    bad_prov = MagicMock(side_effect=RuntimeError("init boom"))
    no_te = MagicMock()
    no_te.supports_streaming = False
    no_te.supported_languages.return_value = ["en", "hi"]
    good_te = MagicMock()
    good_te.supports_streaming = True
    good_te.supported_languages.return_value = ["te", "hi", "en"]

    def _get(name):
        if name == "broken":
            return bad_prov()
        if name == "en_only":
            return no_te
        if name == "te_stream":
            return good_te
        return None

    with patch("providers.manager.provider_registry.get_available_stt_providers", return_value=["primary", "broken", "en_only", "te_stream"]), \
         patch("providers.manager.provider_registry.get_stt_provider", side_effect=_get):
        chosen = fallback_stt(primary="primary", language="te-IN", require_streaming=True)
    assert chosen is good_te


# ── 7. Prompt compiler budget preserves large custom instructions ────────────

def test_prompt_compiler_preserves_long_custom_prompt_without_truncating():
    marker = "END_MARKER_MUST_NOT_BE_TRIMMED"
    long_instructions = ("Business rule detail sentence for testing. " * 110) + marker
    live_cfg = {
        "_is_dynamic_db_agent": True,
        "agent_name": "Alex",
        "business_name": "Voicely",
        "agent_purpose": "Lead Qualification",
        "agent_instructions": long_instructions,
        "tts_provider": "cartesia",
    }
    compiled = compile_system_prompt(live_cfg, lang_preset="english")
    assert marker in compiled.text
    assert compiled.budget >= 2400


def test_campaign_worker_blocks_revoked_and_missing_consent_at_dispatch():
    from workers.campaign_worker import process_campaign_batch

    store = CampaignEngineStore()
    camp = store.create_campaign(
        "org_wk_sec",
        "Worker Consent Guard",
        "agent_1",
        contacts=[{"phone": "+919777777777", "consent_status": "granted"}],
    )
    # Simulate consent revoked AFTER campaign creation
    camp["contacts"][0]["consent_status"] = "revoked"
    store.transition("org_wk_sec", camp["id"], "running")

    dial_called = []
    with patch("workers.campaign_worker.campaign_engine_store", store):
        res = process_campaign_batch(
            "org_wk_sec",
            camp["id"],
            dial_fn=lambda _a, c: (dial_called.append(c) or True),
            enforce_wallet=False,
        )
    assert dial_called == []
    assert res["dialed"] == 0
    assert res["skipped"] == 1
    assert camp["contacts"][0]["status"] == "dnc_skipped"


def test_concurrent_billing_verify_completes_exactly_once():
    import concurrent.futures

    store = BillingStore()
    tx = {
        "id": "tx_conc",
        "org_id": "org_conc",
        "provider": "razorpay",
        "provider_order_id": "order_CONC",
        "provider_transaction_id": "",
        "amount": "250.00",
        "currency": "INR",
        "status": "pending",
        "plan_code": "wallet_topup",
        "transaction_type": "wallet_topup",
        "created_at": "2026-12-21T00:00:00Z",
        "updated_at": "2026-12-21T00:00:00Z",
    }
    store._transactions["tx_conc"] = tx
    fake_gw = MagicMock()
    fake_gw.is_configured.return_value = True
    fake_gw.verify_payment.return_value = {
        "verified": True,
        "provider_order_id": "order_CONC",
        "provider_payment_id": "pay_CONC",
        "amount": "250.00",
        "currency": "INR",
    }
    actor = {"user_id": "u1", "email": "u1@test.local", "role": "owner"}

    with patch.object(store, "get_provider", return_value=fake_gw):
        with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex:
            results = list(
                ex.map(
                    lambda _: store.verify_client_payment(
                        "org_conc",
                        {"provider": "razorpay", "transaction_id": "tx_conc"},
                        actor,
                    ),
                    range(5),
                )
            )
    duplicates = sum(1 for r in results if r.get("duplicate"))
    non_duplicates = sum(1 for r in results if not r.get("duplicate"))
    assert non_duplicates == 1
    assert duplicates == 4


def test_voice_studio_assign_fails_closed_in_production():
    from unittest.mock import AsyncMock
    from backend.voice_studio.routes import router as vs_router

    app = FastAPI()
    app.include_router(vs_router)
    ctx = _ctx("org_vs_prod", role="owner")
    for route in vs_router.routes:
        dep = getattr(route, "dependant", None)
        if dep:
            for d in dep.dependencies:
                if d.call is not None and "role" in getattr(d.call, "__qualname__", ""):
                    app.dependency_overrides[d.call] = lambda: ctx
    client = TestClient(app)

    with patch.dict(os.environ, {"ENVIRONMENT": "production"}), \
         patch("agents_db.get_agent_row", new=AsyncMock(return_value=None)):
        assert client.post(
            "/api/v2/voice-studio/assign",
            json={"agent_id": "missing-ag", "voice_profile_id": "vp-1"},
        ).status_code == 404

    with patch.dict(os.environ, {"ENVIRONMENT": "production"}), \
         patch("agents_db.get_agent_row", new=AsyncMock(side_effect=RuntimeError("db down"))):
        assert client.post(
            "/api/v2/voice-studio/assign",
            json={"agent_id": "any-ag", "voice_profile_id": "vp-1"},
        ).status_code == 503

    with patch.dict(os.environ, {"ENVIRONMENT": "production"}), \
         patch("agents_db.get_agent_row", new=AsyncMock(return_value={"id": "other-ag", "org_id": "org_other"})):
        assert client.post(
            "/api/v2/voice-studio/assign",
            json={"agent_id": "other-ag", "voice_profile_id": "vp-1"},
        ).status_code == 404


def test_dnc_storage_fails_closed_when_supabase_unavailable_in_strict_mode():
    store = CampaignEngineStore()
    org_uuid = str(uuid4())
    fake_sb = MagicMock()
    fake_sb.table.return_value.select.return_value.eq.return_value.in_.return_value.limit.return_value.execute.side_effect = Exception("db outage")
    with patch.dict(os.environ, {"ENVIRONMENT": "production", "SAAS_STORAGE_BACKEND": "supabase"}), \
         patch("backend.campaigns.get_saas_supabase", return_value=fake_sb):
        # Fail closed: outage treats number as DNC-blocked rather than dialing
        assert store.is_dnc(org_uuid, "+919876543210") is True


def test_exotel_ownership_fails_closed_on_supabase_error():
    from backend.telephony import _verify_call_ownership

    fake_sb = MagicMock()
    fake_sb.table.return_value.select.return_value.eq.return_value.eq.return_value.limit.return_value.execute.side_effect = Exception("db down")
    with patch("backend.supabase_store.get_saas_supabase", return_value=fake_sb):
        assert _verify_call_ownership("sid_not_in_mem", "org_a", provider="exotel") is False
