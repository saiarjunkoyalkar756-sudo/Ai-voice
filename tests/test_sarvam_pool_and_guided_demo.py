"""Tests for ₹549 Sarvam Number Pool Marketplace, Guided Agent Q&A Setup & Scoped Browser Demo."""
from __future__ import annotations

from decimal import Decimal
import hashlib
import hmac
import json
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch
import uuid

import httpx
from fastapi.testclient import TestClient

from auth import create_access_token
from backend.billing import billing_store
from backend.billing.providers import RazorpayBillingProvider
from backend.telephony import phone_number_store
from ui_server import app

client = TestClient(app)


def _hdr(uid: str, email: str, org_id: str | None, role: str = "owner", *, is_superadmin: bool = False) -> dict[str, str]:
    tok = create_access_token(email, user_id=uid, org_id=org_id, role=role, is_superadmin=is_superadmin)
    return {"Authorization": f"Bearer {tok}"}


def test_admin_posts_sarvam_pool_and_client_buys_with_wallet_and_releases() -> None:
    sa = _hdr("sa-pool", "admin@voicely.test", None, "owner", is_superadmin=True)
    owner_a = _hdr("u-pool-a", "a@pool.test", "org-pool-a", "owner")
    owner_b = _hdr("u-pool-b", "b@pool.test", "org-pool-b", "owner")

    # Non-superadmin cannot post into global admin pool
    r_forbid = client.post(
        "/api/admin/telephony/pool",
        json={"e164_number": "+918064279991", "provider": "sarvam_vobiz", "price_inr": "549.00"},
        headers=owner_a,
    )
    assert r_forbid.status_code == 403

    # Superadmin posts Sarvam DID at ₹549/mo
    r_post = client.post(
        "/api/admin/telephony/pool",
        json={
            "e164_number": "+918064279991",
            "provider": "sarvam_vobiz",
            "price_inr": "549.00",
            "sarvam_app_id": "app-secret-123",
            "sarvam_connection_id": "conn-secret-456",
        },
        headers=sa,
    )
    assert r_post.status_code == 201
    num_id = r_post.json()["number"]["id"]

    # Client pool endpoint shows DID at ₹549 flat WITHOUT leaking internal sarvam_app_id
    r_list = client.get("/api/v2/telephony/pool", headers=owner_a)
    assert r_list.status_code == 200
    found = next(n for n in r_list.json()["numbers"] if n["id"] == num_id)
    assert found["pool_price_inr"] == "549.00"
    assert found["tax_inclusive"] is True
    assert "sarvam_app_id" not in found

    # Insufficient wallet balance fails safely with 402 when Razorpay is unconfigured
    with patch.dict("os.environ", {"RAZORPAY_KEY_ID": "", "RAZORPAY_KEY_SECRET": ""}, clear=False):
        r_low = client.post(
            "/api/v2/billing/pool-numbers/purchase",
            json={"number_id": num_id, "confirmed": True},
            headers=owner_a,
        )
        assert r_low.status_code == 402

    # Fund org-pool-a wallet and buy number atomically for ₹549.00 flat
    client.post(
        "/api/admin/billing/credits",
        json={"org_id": "org-pool-a", "amount": "1000.00", "currency": "INR", "description": "DID budget"},
        headers=sa,
    )
    r_buy = client.post(
        "/api/v2/billing/pool-numbers/purchase",
        json={"number_id": num_id, "confirmed": True},
        headers=owner_a,
    )
    assert r_buy.status_code == 200
    body = r_buy.json()
    assert body["purchased"] is True
    assert body["mode"] == "wallet"
    assert body["number"]["org_id"] == "org-pool-a"
    assert Decimal(body["wallet"]["available_balance"]) == Decimal("451.00")

    # Concurrent / second workspace attempt cannot buy the already-claimed DID (409)
    client.post(
        "/api/admin/billing/credits",
        json={"org_id": "org-pool-b", "amount": "1000.00", "currency": "INR"},
        headers=sa,
    )
    r_conflict = client.post(
        "/api/v2/billing/pool-numbers/purchase",
        json={"number_id": num_id, "confirmed": True},
        headers=owner_b,
    )
    assert r_conflict.status_code == 409

    # Releasing a pool-purchased DID returns it cleanly to available pool
    r_rel = client.post(
        "/api/v2/billing/number-release",
        json={"number_id": num_id, "confirmed": True},
        headers=owner_a,
    )
    assert r_rel.status_code == 200
    assert r_rel.json()["returned_to_pool"] is True
    assert any(n["id"] == num_id for n in client.get("/api/v2/telephony/pool", headers=owner_b).json()["numbers"])


def test_pool_number_purchase_razorpay_fallback_claims_on_verified_payment() -> None:
    sa = _hdr("sa-rzp-pool", "admin@voicely.test", None, "owner", is_superadmin=True)
    owner = _hdr("u-rzp-pool", "rzp@pool.test", "org-rzp-pool", "owner")

    r_post = client.post(
        "/api/admin/telephony/pool",
        json={"e164_number": "+918064279992", "provider": "sarvam_vobiz", "price_inr": "549.00"},
        headers=sa,
    )
    assert r_post.status_code == 201
    num_id = r_post.json()["number"]["id"]

    def rzp_handler(req: httpx.Request) -> httpx.Response:
        if req.url.path == "/v1/customers":
            return httpx.Response(200, json={"id": "cust_pool_1", "email": "rzp@pool.test"})
        if req.url.path == "/v1/orders":
            return httpx.Response(200, json={"id": "order_pool_549", "amount": 54900, "currency": "INR"})
        if req.url.path == "/v1/payments/pay_pool_ok":
            return httpx.Response(200, json={"id": "pay_pool_ok", "order_id": "order_pool_549", "status": "captured", "amount": 54900, "currency": "INR"})
        return httpx.Response(404, json={"error": {"description": "not found"}})

    with patch.dict(
        "os.environ",
        {"PAYMENT_PROVIDER": "razorpay", "RAZORPAY_KEY_ID": "rzp_test_pool", "RAZORPAY_KEY_SECRET": "sec_pool_123"},
        clear=False,
    ):
        billing_store.set_provider_override("razorpay", RazorpayBillingProvider(transport=httpx.MockTransport(rzp_handler)))
        try:
            r_chk = client.post(
                "/api/v2/billing/pool-numbers/purchase",
                json={"number_id": num_id, "confirmed": True},
                headers=owner,
            )
            assert r_chk.status_code == 200
            chk_body = r_chk.json()
            assert chk_body["mode"] == "razorpay_checkout"
            assert chk_body["price_inr"] == "549.00"
            tx_id = chk_body["transaction"]["id"]

            sig = hmac.new(b"sec_pool_123", b"order_pool_549|pay_pool_ok", hashlib.sha256).hexdigest()
            r_ver = client.post(
                "/api/v2/billing/verify-payment",
                json={
                    "provider": "razorpay",
                    "transaction_id": tx_id,
                    "provider_order_id": "order_pool_549",
                    "provider_payment_id": "pay_pool_ok",
                    "provider_signature": sig,
                },
                headers=owner,
            )
            assert r_ver.status_code == 200
            ver_body = r_ver.json()
            assert ver_body["purchased"] is True
            assert ver_body["number"]["org_id"] == "org-rzp-pool"
            assert Decimal(ver_body["wallet"]["available_balance"]) == Decimal("0.00")
        finally:
            billing_store.set_provider_override("razorpay", None)


def test_guided_agent_qa_and_scoped_browser_demo_idor() -> None:
    org_a = str(uuid.uuid4())
    org_b = str(uuid.uuid4())
    agent_id = str(uuid.uuid4())
    owner_a = _hdr("u-qa-a", "a@qa.test", org_a, "owner")
    owner_b = _hdr("u-qa-b", "b@qa.test", org_b, "owner")

    created_holder: dict = {}

    async def _fake_create_agent(payload):
        created_holder["payload"] = payload
        payload_dict = payload.model_dump(mode="json")
        payload_dict["agent"]["id"] = agent_id
        payload_dict["agent"]["org_id"] = org_a
        return SimpleNamespace(
            model_dump=lambda mode="json": payload_dict,
            merged_system_prompt=lambda: "Generated system prompt",
        )

    with patch("agents_db.create_agent", side_effect=_fake_create_agent):
        r_qa = client.post(
            "/api/agents/create-from-description",
            json={
                "business_name": "Green Park Realty",
                "agent_name": "Priya",
                "description": "Qualify real-estate buyers for 2BHK and 3BHK apartments and book site visits.",
                "greeting": "Namaste! Welcome to Green Park Realty, this is Priya.",
                "qualification_questions": ["What is your budget?", "Which location do you prefer?"],
                "escalation_rule": "Never quote unverified discounts; escalate complaints.",
                "language": "en-in",
                "tts_provider": "sarvam",
                "tts_voice_id": "kavya",
            },
            headers=owner_a,
        )
    assert r_qa.status_code == 200
    assert created_holder["payload"].agent.name == "Priya"
    assert "Green Park Realty" in (created_holder["payload"].agent.welcome_message or "")
    assert created_holder["payload"].agent.metadata["business_name"] == "Green Park Realty"
    assert len(created_holder["payload"].agent.metadata["qualification_questions"]) == 2

    fake_row = {
        "id": agent_id,
        "org_id": org_a,
        "name": "Priya",
        "purpose": "Real Estate Advisor",
        "languages": ["en-in"],
        "tts_provider": "sarvam",
        "tts_voice_id": "kavya",
        "welcome_message": "Namaste!",
    }

    with patch("agents_db.get_agent_row", new=AsyncMock(return_value=fake_row)):
        # Unauthenticated agent_id demo fails cleanly with 401
        r_unauth = client.get(f"/api/demo-token?agent_id={agent_id}")
        assert r_unauth.status_code == 401

        # Cross-org IDOR fails cleanly with 403
        r_idor = client.get(f"/api/demo-token?agent_id={agent_id}", headers=owner_b)
        assert r_idor.status_code == 403

        # Authorized org receives agent-scoped LiveKit token & dispatch metadata
        mock_lk = MagicMock()
        mock_lk.agent_dispatch.create_dispatch = AsyncMock(return_value=True)
        mock_lk.aclose = AsyncMock(return_value=None)
        with patch.dict(
            "os.environ",
            {"LIVEKIT_API_KEY": "lk_key_test", "LIVEKIT_API_SECRET": "lk_secret_test_1234567890123456789012", "LIVEKIT_URL": "wss://test.livekit.cloud"},
            clear=False,
        ), patch("livekit_api_client.create_livekit_api", return_value=mock_lk):
            r_ok = client.get(f"/api/demo-token?agent_id={agent_id}", headers=owner_a)
            assert r_ok.status_code == 200
            tok_data = r_ok.json()
            assert tok_data["agent"]["id"] == agent_id
            assert tok_data["agent"]["name"] == "Priya"
            assert tok_data["room"].startswith("demo-")
            req_arg = mock_lk.agent_dispatch.create_dispatch.call_args[0][0]
            disp_meta = json.loads(req_arg.metadata)
            assert disp_meta["agent_id"] == agent_id
            assert disp_meta["agent_name"] == "Priya"
            assert disp_meta["is_demo"] is True
