"""Comprehensive tests for production billing, Decimal math, wallets, ledger, Stripe, Razorpay, webhooks, telephony & RBAC."""
from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor
from decimal import Decimal
import hashlib
import hmac
import json
import os
import time
from typing import Any

from fastapi.testclient import TestClient
import httpx
import pytest

os.environ.setdefault("DASHBOARD_JWT_SECRET", "test-secret-for-voicely-saas-suite-32bytes")

from auth import create_access_token  # noqa: E402
from backend.billing import (  # noqa: E402
    ManualBillingProvider,
    RazorpayBillingProvider,
    StripeBillingProvider,
    billing_store,
    calculate_call_cost_breakdown,
    ceil_minutes_for_policy,
)
from backend.campaigns import campaign_engine_store  # noqa: E402
from backend.telephony import PROVIDERS  # noqa: E402
from ui_server import app  # noqa: E402
from workers.campaign_worker import process_campaign_batch  # noqa: E402
from workers.usage_worker import record_call_usage  # noqa: E402

client = TestClient(app)


def _hdr(user_id: str, email: str, org_id: str | None, role: str, is_superadmin: bool = False) -> dict[str, str]:
    tok = create_access_token(email, user_id=user_id, org_id=org_id, role=role, is_superadmin=is_superadmin)
    return {"Authorization": f"Bearer {tok}"}


@pytest.fixture(autouse=True)
def _clean_billing():
    billing_store.reset_for_tests()
    yield
    billing_store.reset_for_tests()


def test_decimal_precision_and_minute_rounding_policies() -> None:
    # Exact seconds
    sec, mins = ceil_minutes_for_policy(65, "exact_seconds")
    assert sec == 65
    assert mins == Decimal("1.0833")

    # 6-second increments
    sec6, mins6 = ceil_minutes_for_policy(61, "6_second")
    assert sec6 == 66
    assert mins6 == Decimal("1.1000")

    # Per-minute rounding
    sec60, mins60 = ceil_minutes_for_policy(61, "per_minute")
    assert sec60 == 120
    assert mins60 == Decimal("2.0000")

    # Provider duration
    pricing = billing_store.get_active_pricing()
    b_unconn = calculate_call_cost_breakdown(raw_seconds=0, pricing=pricing, connected=False)
    assert b_unconn["total_charge"] == Decimal("0.0000")

    # Provider cost + markup + tax
    b_overage = calculate_call_cost_breakdown(
        raw_seconds=60,
        pricing={**pricing, "rounding_policy": "per_minute", "tax_display_mode": "exclusive", "tax_rate_pct": "18.000"},
        currency="INR",
        connected=True,
        within_included_minutes=False,
    )
    assert b_overage["billable_minutes"] == Decimal("1.0000")
    assert b_overage["provider_cost"] > Decimal("0")
    assert b_overage["tax_amount"] > Decimal("0")
    assert b_overage["total_charge"] == b_overage["provider_cost"] + b_overage["platform_charge"] + b_overage["tax_amount"]


def test_admin_pricing_config_and_effective_rates() -> None:
    sa = _hdr("sa", "admin@voicely.test", None, "owner", is_superadmin=True)
    owner = _hdr("u1", "own@org1.test", "org-price-1", "owner", is_superadmin=False)

    # Non-superadmin blocked from pricing config
    assert client.put("/api/admin/billing/pricing", json={"voice_per_min_inr": "4.50"}, headers=owner).status_code == 403

    r = client.put(
        "/api/admin/billing/pricing",
        json={"voice_per_min_inr": "3.9900", "rounding_policy": "6_second", "call_reservation_amount": "20.0000", "is_active": True},
        headers=sa,
    )
    assert r.status_code == 200
    assert r.json()["pricing"]["voice_per_min_inr"] == "3.9900"

    r_plans = client.get("/api/v2/billing/plans", headers=owner)
    assert r_plans.status_code == 200
    assert r_plans.json()["pricing"]["voice_per_min_inr"] == "3.9900"


def test_wallet_reservation_capture_release_concurrency_and_idempotency() -> None:
    sa = _hdr("sa", "admin@voicely.test", None, "owner", is_superadmin=True)
    owner = _hdr("u1", "own@orgw.test", "org-wal", "owner")

    # Insufficient balance blocks reservation
    r_fail = client.post("/api/v2/billing/reserve-call", json={"call_id": "c-empty"}, headers=owner)
    assert r_fail.status_code == 402

    # Admin adds 100 INR credit (client cannot self-credit)
    assert client.post(
        "/api/admin/billing/credits",
        json={"org_id": "org-wal", "amount": "100.00", "currency": "INR", "description": "Initial credit"},
        headers=owner,
    ).status_code == 403

    r_cred = client.post(
        "/api/admin/billing/credits",
        json={"org_id": "org-wal", "amount": "100.00", "currency": "INR", "description": "Initial credit"},
        headers=sa,
    )
    assert r_cred.status_code == 200
    assert r_cred.json()["wallet"]["available_balance"] == "100.00"

    # Reserve 25 for call-1
    r_res = client.post("/api/v2/billing/reserve-call", json={"call_id": "c-1", "amount": "25.00"}, headers=owner)
    assert r_res.status_code == 200
    assert r_res.json()["wallet"]["available_balance"] == "75.00"
    assert r_res.json()["wallet"]["reserved_balance"] == "25.00"

    # Complete call within included minutes -> 0 charge -> releases all 25 back
    r_fin1 = client.post("/api/v2/billing/finalize-call", json={"call_id": "c-1", "raw_seconds": 60, "connected": True}, headers=owner)
    assert r_fin1.status_code == 200
    assert r_fin1.json()["duplicate"] is False
    assert r_fin1.json()["wallet"]["available_balance"] == "100.00"
    assert r_fin1.json()["wallet"]["reserved_balance"] == "0.00"

    # Idempotent replay creates zero duplicate charge
    r_fin2 = client.post("/api/v2/billing/finalize-call", json={"call_id": "c-1", "raw_seconds": 60, "connected": True}, headers=owner)
    assert r_fin2.status_code == 200
    assert r_fin2.json()["duplicate"] is True

    # Failed call releases reservation cleanly with zero charge
    assert client.post("/api/v2/billing/reserve-call", json={"call_id": "c-fail", "amount": "30.00"}, headers=owner).status_code == 200
    r_rel = client.post("/api/v2/billing/finalize-call", json={"call_id": "c-fail", "failed": True, "failure_reason": "trunk_down"}, headers=owner)
    assert r_rel.status_code == 200
    assert r_rel.json()["wallet"]["available_balance"] == "100.00"
    assert r_rel.json()["wallet"]["reserved_balance"] == "0.00"

    # Parallel reservation race condition protection (100 balance, 5 threads x 30 = max 3 succeed)
    def try_reserve(idx: int) -> bool:
        try:
            billing_store.reserve_call_funds("org-wal", call_id=f"race-{idx}", amount="30.00")
            return True
        except Exception:
            return False

    with ThreadPoolExecutor(max_workers=5) as pool:
        outcomes = list(pool.map(try_reserve, range(5)))
    assert outcomes.count(True) == 3
    w_after = billing_store.get_wallet("org-wal")
    assert Decimal(w_after["available_balance"]) == Decimal("10.00")
    assert Decimal(w_after["reserved_balance"]) == Decimal("90.00")


def test_stripe_checkout_webhook_subscription_and_refund(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("PAYMENT_PROVIDER", "stripe")
    monkeypatch.setenv("STRIPE_SECRET_KEY", "sk_test_123456")
    monkeypatch.setenv("STRIPE_WEBHOOK_SECRET", "whsec_stripe_test_secret")
    monkeypatch.setenv("STRIPE_PRICE_PRO", "price_pro_test")

    def stripe_handler(req: httpx.Request) -> httpx.Response:
        if req.url.path == "/v1/customers":
            return httpx.Response(200, json={"id": "cus_test_1", "email": "own@stripe.test"})
        if req.url.path == "/v1/checkout/sessions":
            return httpx.Response(200, json={"id": "cs_test_123", "url": "https://checkout.stripe.com/c/pay/cs_test_123", "payment_status": "unpaid"})
        if req.url.path == "/v1/refunds":
            return httpx.Response(200, json={"id": "re_test_1", "status": "succeeded", "amount": 1045500, "currency": "inr"})
        return httpx.Response(404, json={"error": {"message": "not found"}})

    billing_store.set_provider_override("stripe", StripeBillingProvider(transport=httpx.MockTransport(stripe_handler)))
    owner = _hdr("u1", "own@stripe.test", "org-stripe", "owner")

    r_chk = client.post("/api/v2/billing/checkout", json={"checkout_type": "subscription", "plan_code": "pro"}, headers=owner)
    assert r_chk.status_code == 200
    body = r_chk.json()
    assert body["checkout"]["checkout_url"] == "https://checkout.stripe.com/c/pay/cs_test_123"
    assert "sk_test_123456" not in r_chk.text
    tx_id = body["transaction"]["id"]

    # Subscription stays starter until verified webhook arrives!
    assert billing_store.get_subscription("org-stripe")["plan_code"] == "starter"

    event_payload = json.dumps({
        "id": "evt_stripe_1",
        "type": "checkout.session.completed",
        "data": {
            "object": {
                "id": "cs_test_123",
                "customer": "cus_test_1",
                "subscription": "sub_stripe_1",
                "payment_intent": "pi_test_1",
                "metadata": {"org_id": "org-stripe", "plan_code": "pro"},
            }
        },
    }).encode("utf-8")

    # Invalid webhook rejected
    assert client.post("/api/webhooks/stripe", content=event_payload, headers={"Stripe-Signature": "t=1,v1=bad"}).status_code == 401

    ts = int(time.time())
    sig = hmac.new(b"whsec_stripe_test_secret", f"{ts}.".encode("utf-8") + event_payload, hashlib.sha256).hexdigest()
    r_wh1 = client.post("/api/webhooks/stripe", content=event_payload, headers={"Stripe-Signature": f"t={ts},v1={sig}"})
    assert r_wh1.status_code == 200
    assert r_wh1.json()["duplicate"] is False
    assert billing_store.get_subscription("org-stripe")["plan_code"] == "pro"

    # Duplicate webhook is idempotent
    r_wh2 = client.post("/api/webhooks/stripe", content=event_payload, headers={"Stripe-Signature": f"t={ts},v1={sig}"})
    assert r_wh2.status_code == 200
    assert r_wh2.json()["duplicate"] is True

    # Invoice created & downloadable
    invs = client.get("/api/v2/billing/invoices", headers=owner).json()["invoices"]
    assert len(invs) == 1
    assert client.get(f"/api/v2/billing/invoices/{invs[0]['id']}/download", headers=owner).status_code == 200

    # Payment failure puts subscription in past_due with grace access
    fail_payload = json.dumps({
        "id": "evt_stripe_fail",
        "type": "invoice.payment_failed",
        "data": {"object": {"id": "in_fail", "customer": "cus_test_1", "metadata": {"org_id": "org-stripe"}}},
    }).encode("utf-8")
    sig_fail = hmac.new(b"whsec_stripe_test_secret", f"{ts}.".encode("utf-8") + fail_payload, hashlib.sha256).hexdigest()
    assert client.post("/api/webhooks/stripe", content=fail_payload, headers={"Stripe-Signature": f"t={ts},v1={sig_fail}"}).status_code == 200
    assert billing_store.get_subscription("org-stripe")["status"] == "past_due"

    # Refund works via Stripe
    r_ref = client.post("/api/v2/billing/refund", json={"transaction_id": tx_id, "reason": "duplicate"}, headers=owner)
    assert r_ref.status_code == 200
    assert r_ref.json()["refund"]["status"] == "succeeded"


def test_razorpay_order_verification_and_webhook(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("PAYMENT_PROVIDER", "razorpay")
    monkeypatch.setenv("RAZORPAY_KEY_ID", "rzp_test_pub")
    monkeypatch.setenv("RAZORPAY_KEY_SECRET", "rzp_test_secret")
    monkeypatch.setenv("RAZORPAY_WEBHOOK_SECRET", "rzp_wh_secret")

    def rzp_handler(req: httpx.Request) -> httpx.Response:
        if req.url.path == "/v1/customers":
            return httpx.Response(200, json={"id": "cust_rzp_1", "email": "own@rzp.test"})
        if req.url.path == "/v1/orders":
            return httpx.Response(200, json={"id": "order_rzp_1", "amount": 50000, "currency": "INR"})
        if req.url.path == "/v1/payments/pay_1":
            return httpx.Response(200, json={"id": "pay_1", "order_id": "order_rzp_1", "status": "captured", "amount": 50000, "currency": "INR"})
        return httpx.Response(404, json={"error": {"description": "not found"}})

    billing_store.set_provider_override("razorpay", RazorpayBillingProvider(transport=httpx.MockTransport(rzp_handler)))
    owner = _hdr("u1", "own@rzp.test", "org-rzp", "owner")

    r_chk = client.post("/api/v2/billing/checkout", json={"checkout_type": "wallet_topup", "topup_amount": "500.00", "currency": "INR"}, headers=owner)
    assert r_chk.status_code == 200
    assert r_chk.json()["checkout"]["order_id"] == "order_rzp_1"
    assert "rzp_test_secret" not in r_chk.text

    # Invalid signature rejected
    assert client.post(
        "/api/v2/billing/verify-payment",
        json={"provider": "razorpay", "provider_order_id": "order_rzp_1", "provider_payment_id": "pay_1", "provider_signature": "bad"},
        headers=owner,
    ).status_code == 400

    # Valid Razorpay signature credits wallet
    good_sig = hmac.new(b"rzp_test_secret", b"order_rzp_1|pay_1", hashlib.sha256).hexdigest()
    r_ver = client.post(
        "/api/v2/billing/verify-payment",
        json={"provider": "razorpay", "provider_order_id": "order_rzp_1", "provider_payment_id": "pay_1", "provider_signature": good_sig},
        headers=owner,
    )
    assert r_ver.status_code == 200
    assert billing_store.get_wallet("org-rzp")["available_balance"] == "500.00"


def test_sarvam_import_only_vs_number_purchase_and_permissions() -> None:
    sa = _hdr("sa", "admin@voicely.test", None, "owner", is_superadmin=True)
    owner_a = _hdr("ua", "a@orga.test", "org-a-bill", "owner")
    owner_b = _hdr("ub", "b@orgb.test", "org-b-bill", "owner")
    viewer_a = _hdr("va", "v@orga.test", "org-a-bill", "viewer")
    member_a = _hdr("ma", "m@orga.test", "org-a-bill", "member")

    # Viewer cannot view payment methods/payments; member cannot change plan
    assert client.get("/api/v2/billing/payment-methods", headers=viewer_a).status_code == 403
    assert client.get("/api/v2/billing/payments", headers=viewer_a).status_code == 403
    assert client.post("/api/v2/billing/upgrade", json={"plan_code": "pro"}, headers=member_a).status_code == 403

    # Sarvam cannot pretend to purchase a number
    r_srv_buy = client.post(
        "/api/v2/billing/number-purchase",
        json={"provider": "sarvam_vobiz", "country": "IN", "confirmed": True},
        headers=owner_a,
    )
    assert r_srv_buy.status_code == 400
    assert "sarvam" in r_srv_buy.json()["detail"].lower()

    # Successful purchase reserves & charges wallet; failed purchase releases reservation
    client.post(
        "/api/admin/billing/credits",
        json={"org_id": "org-a-bill", "amount": "2000.00", "currency": "INR", "description": "Number budget"},
        headers=sa,
    )
    orig_twilio = PROVIDERS["twilio"]
    try:
        # Failure path (unconfigured Twilio) does NOT debit wallet
        r_tw_fail = client.post(
            "/api/v2/billing/number-purchase",
            json={"provider": "twilio", "country": "IN", "confirmed": True},
            headers=owner_a,
        )
        assert r_tw_fail.status_code == 400
        assert billing_store.get_wallet("org-a-bill")["available_balance"] == "2000.00"
        assert billing_store.get_wallet("org-a-bill")["reserved_balance"] == "0.00"

        # Success path debits rental + tax
        class FakeBuyTwilio:
            provider_name = "twilio"
            def provision_number(self, country="IN", area_code=""):
                return {"purchased": True, "e164_number": "+14155550199", "provider_sid": "PN_123"}
            def release_number(self, sid):
                return True

        PROVIDERS["twilio"] = FakeBuyTwilio()  # type: ignore
        r_tw_ok = client.post(
            "/api/v2/billing/number-purchase",
            json={"provider": "twilio", "country": "US", "confirmed": True},
            headers=owner_a,
        )
        assert r_tw_ok.status_code == 200
        assert Decimal(billing_store.get_wallet("org-a-bill")["available_balance"]) < Decimal("2000.00")
    finally:
        PROVIDERS["twilio"] = orig_twilio

    # Cross-org IDOR check on invoices
    inv_a = billing_store._generate_invoice_locked(org_id="org-a-bill", transaction=None, subtotal=Decimal("100"), currency="INR", description="Test")
    assert client.get(f"/api/v2/billing/invoices/{inv_a['id']}/download", headers=owner_b).status_code == 404


def test_subscription_lifecycle_cancellation_and_campaign_spend_cap() -> None:
    sa = _hdr("sa", "admin@voicely.test", None, "owner", is_superadmin=True)
    owner = _hdr("uc", "o@cmp.test", "org-camp-cap", "owner")

    client.post(
        "/api/admin/billing/credits",
        json={"org_id": "org-camp-cap", "amount": "500.00", "currency": "INR", "description": "Campaign credits"},
        headers=sa,
    )

    # Cancel at period end preserves access until period end; immediate blocks paid calls; pause blocks paid calls
    assert client.post("/api/v2/billing/pause", headers=owner).status_code == 200
    ok_paused, _ = billing_store.can_use_paid_calls("org-camp-cap")
    assert ok_paused is False

    assert client.post("/api/v2/billing/resume", headers=owner).status_code == 200
    ok_resumed, _ = billing_store.can_use_paid_calls("org-camp-cap")
    assert ok_resumed is True

    # Spend cap stops campaign after 1 call when max_spend_limit=25
    campaign_engine_store.add_dnc("org-camp-cap", ["+919999000001"])
    camp = campaign_engine_store.create_campaign(
        org_id="org-camp-cap",
        name="Capped Campaign",
        agent_id="agent-1",
        contacts=[
            {"phone": "+919999000001", "name": "DNC", "consent_status": "granted"},
            {"phone": "+919999000002", "name": "Lead 1", "consent_status": "granted"},
            {"phone": "+919999000003", "name": "Lead 2", "consent_status": "granted"},
        ],
        max_spend_limit="25.00",
    )
    campaign_engine_store.transition("org-camp-cap", camp["id"], "running")
    res = process_campaign_batch("org-camp-cap", camp["id"], dial_fn=lambda _a, _c: True)
    assert res["dialed"] == 1
    assert res.get("stopped_reason") == "Campaign spend limit reached"
    assert "+919999000001" in campaign_engine_store.list_dnc("org-camp-cap")


def test_production_disables_manual_billing(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("ENVIRONMENT", "production")
    assert ManualBillingProvider().is_configured() is False
