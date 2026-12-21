"""Regression tests for Razorpay server-side payment fetch verification."""
from __future__ import annotations

import hashlib
import hmac
import os
from unittest.mock import patch

from backend.billing.providers import PaymentProviderError, RazorpayBillingProvider as RazorpayProvider


def _sign(order_id: str, payment_id: str, secret: str) -> str:
    return hmac.new(secret.encode("utf-8"), f"{order_id}|{payment_id}".encode("utf-8"), hashlib.sha256).hexdigest()


def test_razorpay_verify_fetches_payment_and_returns_rupee_amount():
    secret = "test_secret_123"
    prov = RazorpayProvider()
    sig = _sign("order_1", "pay_1", secret)

    with patch.dict(
        os.environ,
        {"RAZORPAY_KEY_ID": "rzp_test_dummy", "RAZORPAY_KEY_SECRET": secret, "RAZORPAY_VERIFY_FETCH": "true"},
    ), patch.object(
        prov,
        "_request",
        return_value={"id": "pay_1", "order_id": "order_1", "status": "captured", "amount": 50000, "currency": "INR"},
    ):
        res = prov.verify_payment(
            {
                "provider_order_id": "order_1",
                "provider_payment_id": "pay_1",
                "provider_signature": sig,
            }
        )
    assert res["verified"] is True
    assert res["amount"] == "500.00"
    assert res["currency"] == "INR"
    assert res["provider_order_id"] == "order_1"


def test_razorpay_verify_rejects_mismatched_remote_order_id():
    secret = "test_secret_123"
    prov = RazorpayProvider()
    sig = _sign("order_1", "pay_1", secret)

    with patch.dict(
        os.environ,
        {"RAZORPAY_KEY_ID": "rzp_test_dummy", "RAZORPAY_KEY_SECRET": secret, "RAZORPAY_VERIFY_FETCH": "true"},
    ), patch.object(
        prov,
        "_request",
        return_value={"id": "pay_1", "order_id": "order_OTHER", "status": "captured", "amount": 50000, "currency": "INR"},
    ):
        res = prov.verify_payment(
            {"provider_order_id": "order_1", "provider_payment_id": "pay_1", "provider_signature": sig}
        )
    assert res["verified"] is False
    assert "order" in res["error"].lower()


def test_razorpay_verify_rejects_non_captured_status():
    secret = "test_secret_123"
    prov = RazorpayProvider()
    sig = _sign("order_1", "pay_1", secret)

    for bad_status in ("failed", "refunded", "created"):
        with patch.dict(
            os.environ,
            {"RAZORPAY_KEY_ID": "rzp_test_dummy", "RAZORPAY_KEY_SECRET": secret, "RAZORPAY_VERIFY_FETCH": "true"},
        ), patch.object(
            prov,
            "_request",
            return_value={"id": "pay_1", "order_id": "order_1", "status": bad_status, "amount": 50000, "currency": "INR"},
        ):
            res = prov.verify_payment(
                {"provider_order_id": "order_1", "provider_payment_id": "pay_1", "provider_signature": sig}
            )
        assert res["verified"] is False


def test_razorpay_verify_fails_closed_on_provider_api_error():
    secret = "test_secret_123"
    prov = RazorpayProvider()
    sig = _sign("order_1", "pay_1", secret)

    with patch.dict(
        os.environ,
        {"RAZORPAY_KEY_ID": "rzp_test_dummy", "RAZORPAY_KEY_SECRET": secret, "RAZORPAY_VERIFY_FETCH": "true"},
    ), patch.object(prov, "_request", side_effect=PaymentProviderError("timeout")):
        res = prov.verify_payment(
            {"provider_order_id": "order_1", "provider_payment_id": "pay_1", "provider_signature": sig}
        )
    assert res["verified"] is False


def test_razorpay_verify_rejects_invalid_signature_without_fetching():
    secret = "test_secret_123"
    prov = RazorpayProvider()

    with patch.dict(
        os.environ,
        {"RAZORPAY_KEY_ID": "rzp_test_dummy", "RAZORPAY_KEY_SECRET": secret, "RAZORPAY_VERIFY_FETCH": "true"},
    ), patch.object(prov, "_request") as mock_req:
        res = prov.verify_payment(
            {"provider_order_id": "order_1", "provider_payment_id": "pay_1", "provider_signature": "bad_sig"}
        )
    assert res["verified"] is False
    mock_req.assert_not_called()
