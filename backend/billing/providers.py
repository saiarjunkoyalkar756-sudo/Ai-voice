"""Payment provider abstractions: Stripe, Razorpay, and development-only Manual adapter."""
from __future__ import annotations

from abc import ABC, abstractmethod
from datetime import datetime, timezone
from decimal import Decimal
import hashlib
import hmac
import json
import os
import time
from typing import Any
from urllib.parse import urlencode

import httpx

from backend.billing.models import to_decimal


class PaymentProviderError(RuntimeError):
    """Raised when a payment gateway call is unconfigured or fails."""


def _is_production() -> bool:
    return os.environ.get("ENVIRONMENT", "development").strip().lower() == "production"


def _minor_units(amount: Decimal | str, currency: str) -> int:
    """Convert major currency unit (INR/USD) to minor unit (paise/cents) safely via Decimal."""
    dec = to_decimal(amount)
    return int((dec * Decimal("100")).quantize(Decimal("1")))


class BillingProvider(ABC):
    provider_name: str

    @abstractmethod
    def is_configured(self) -> bool:
        ...

    def public_config(self) -> dict[str, Any]:
        return {"provider": self.provider_name, "configured": self.is_configured()}

    @abstractmethod
    def create_customer(self, org_id: str, email: str, name: str, metadata: dict[str, Any] | None = None) -> dict[str, Any]:
        ...

    @abstractmethod
    def create_checkout_session(
        self,
        org_id: str,
        *,
        checkout_type: str,
        plan_code: str | None = None,
        amount: Decimal | None = None,
        currency: str = "INR",
        customer_id: str | None = None,
        success_url: str = "",
        cancel_url: str = "",
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        ...

    @abstractmethod
    def verify_payment(self, payload: dict[str, Any]) -> dict[str, Any]:
        ...

    @abstractmethod
    def create_subscription(
        self,
        org_id: str,
        plan_code: str,
        customer_id: str,
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        ...

    @abstractmethod
    def cancel_subscription(self, provider_subscription_id: str, immediate: bool = False) -> dict[str, Any]:
        ...

    @abstractmethod
    def pause_subscription(self, provider_subscription_id: str) -> dict[str, Any]:
        ...

    @abstractmethod
    def resume_subscription(self, provider_subscription_id: str) -> dict[str, Any]:
        ...

    @abstractmethod
    def create_refund(
        self,
        provider_payment_id: str,
        amount: Decimal | None = None,
        currency: str = "INR",
        reason: str = "",
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        ...

    @abstractmethod
    def fetch_payment_status(self, provider_payment_id: str) -> dict[str, Any]:
        ...

    @abstractmethod
    def create_invoice(
        self,
        org_id: str,
        customer_id: str,
        amount: Decimal,
        currency: str,
        description: str,
    ) -> dict[str, Any]:
        ...

    @abstractmethod
    def verify_webhook_signature(self, body_bytes: bytes, signature_header: str) -> tuple[bool, str]:
        ...

    def create_billing_portal_session(self, customer_id: str, return_url: str) -> dict[str, Any]:
        return {"url": None, "limitation": f"Billing portal is not supported by {self.provider_name}."}


class ManualBillingProvider(BillingProvider):
    """Development-only manual/admin credit provider (never enabled automatically in production)."""

    provider_name = "manual"

    def is_configured(self) -> bool:
        return not _is_production()

    def create_customer(self, org_id: str, email: str, name: str, metadata: dict[str, Any] | None = None) -> dict[str, Any]:
        return {"provider": self.provider_name, "provider_customer_id": f"man_cus_{org_id[:12]}", "email": email, "name": name}

    def create_checkout_session(
        self,
        org_id: str,
        *,
        checkout_type: str,
        plan_code: str | None = None,
        amount: Decimal | None = None,
        currency: str = "INR",
        customer_id: str | None = None,
        success_url: str = "",
        cancel_url: str = "",
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        if _is_production():
            return {
                "provider": self.provider_name,
                "configured": False,
                "checkout_url": None,
                "limitation": "Manual checkout is disabled in production. Configure PAYMENT_PROVIDER=stripe or razorpay.",
            }
        return {
            "provider": self.provider_name,
            "configured": True,
            "mode": "development_only",
            "checkout_url": None,
            "limitation": "Development manual billing mode active. Configure STRIPE_* or RAZORPAY_* for real gateway checkout; only superadmins can issue manual credits.",
        }

    def verify_payment(self, payload: dict[str, Any]) -> dict[str, Any]:
        return {"verified": False, "status": "rejected", "error": "Manual billing cannot self-verify client payments."}

    def create_subscription(self, org_id: str, plan_code: str, customer_id: str, idempotency_key: str | None = None) -> dict[str, Any]:
        if _is_production():
            raise PaymentProviderError("Manual subscription creation is disabled in production.")
        return {"provider_subscription_id": f"man_sub_{org_id[:12]}", "status": "active", "mode": "development_only"}

    def cancel_subscription(self, provider_subscription_id: str, immediate: bool = False) -> dict[str, Any]:
        return {"provider_subscription_id": provider_subscription_id, "status": "canceled", "cancel_at_period_end": not immediate}

    def pause_subscription(self, provider_subscription_id: str) -> dict[str, Any]:
        return {"provider_subscription_id": provider_subscription_id, "status": "paused"}

    def resume_subscription(self, provider_subscription_id: str) -> dict[str, Any]:
        return {"provider_subscription_id": provider_subscription_id, "status": "active"}

    def create_refund(
        self,
        provider_payment_id: str,
        amount: Decimal | None = None,
        currency: str = "INR",
        reason: str = "",
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        if _is_production():
            raise PaymentProviderError("Manual refund is disabled in production.")
        return {
            "provider_refund_id": f"man_ref_{int(time.time())}",
            "status": "succeeded",
            "amount": str(amount or Decimal("0")),
            "currency": currency,
        }

    def fetch_payment_status(self, provider_payment_id: str) -> dict[str, Any]:
        return {"provider_payment_id": provider_payment_id, "status": "manual_recorded"}

    def create_invoice(self, org_id: str, customer_id: str, amount: Decimal, currency: str, description: str) -> dict[str, Any]:
        return {"provider_invoice_id": "", "status": "open", "hosted_invoice_url": ""}

    def verify_webhook_signature(self, body_bytes: bytes, signature_header: str) -> tuple[bool, str]:
        return False, "Manual provider does not accept external webhooks"


class StripeBillingProvider(BillingProvider):
    """Stripe REST API v1 provider with HMAC-SHA256 webhook verification."""

    provider_name = "stripe"
    BASE_URL = "https://api.stripe.com/v1"

    def __init__(self, transport: httpx.BaseTransport | None = None) -> None:
        self._transport = transport

    def _secret_key(self) -> str:
        return os.environ.get("STRIPE_SECRET_KEY", "").strip()

    def _webhook_secret(self) -> str:
        return os.environ.get("STRIPE_WEBHOOK_SECRET", "").strip()

    def _price_id_for_plan(self, plan_code: str) -> str:
        mapping = {
            "starter": os.environ.get("STRIPE_PRICE_STARTER", "").strip(),
            "pro": os.environ.get("STRIPE_PRICE_PRO", "").strip(),
            "enterprise": os.environ.get("STRIPE_PRICE_ENTERPRISE", "").strip(),
        }
        return mapping.get((plan_code or "").lower(), "")

    def default_currency(self) -> str:
        cur = os.environ.get("STRIPE_CURRENCY", "INR").strip().upper()
        return cur if cur in {"INR", "USD"} else "INR"

    def is_configured(self) -> bool:
        return bool(self._secret_key())

    def _request(
        self,
        method: str,
        path: str,
        data: dict[str, Any] | None = None,
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        key = self._secret_key()
        if not key:
            raise PaymentProviderError("STRIPE_SECRET_KEY is not configured")
        headers = {"Authorization": f"Bearer {key}"}
        if idempotency_key and method.upper() == "POST":
            headers["Idempotency-Key"] = idempotency_key
        with httpx.Client(base_url=self.BASE_URL, timeout=15.0, transport=self._transport) as client:
            if method.upper() == "GET":
                resp = client.get(path, headers=headers, params=data or {})
            else:
                resp = client.request(
                    method.upper(),
                    path,
                    headers={**headers, "Content-Type": "application/x-www-form-urlencoded"},
                    content=urlencode(data or {}, doseq=True),
                )
        try:
            body = resp.json()
        except Exception:
            body = {"raw": resp.text}
        if resp.status_code >= 400:
            err_msg = body.get("error", {}).get("message") if isinstance(body.get("error"), dict) else resp.text
            raise PaymentProviderError(f"Stripe API error ({resp.status_code}): {err_msg}")
        return body

    def create_customer(self, org_id: str, email: str, name: str, metadata: dict[str, Any] | None = None) -> dict[str, Any]:
        payload = {
            "email": email or f"billing+{org_id[:8]}@voicely.app",
            "name": name or "Voicely Workspace",
            "metadata[org_id]": org_id,
        }
        for k, v in (metadata or {}).items():
            payload[f"metadata[{k}]"] = str(v)
        res = self._request("POST", "/customers", payload, idempotency_key=f"cus_{org_id}")
        return {"provider": self.provider_name, "provider_customer_id": res["id"], "email": res.get("email", email)}

    def create_checkout_session(
        self,
        org_id: str,
        *,
        checkout_type: str,
        plan_code: str | None = None,
        amount: Decimal | None = None,
        currency: str = "INR",
        customer_id: str | None = None,
        success_url: str = "",
        cancel_url: str = "",
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        if not self.is_configured():
            return {
                "provider": self.provider_name,
                "configured": False,
                "checkout_url": None,
                "limitation": "STRIPE_SECRET_KEY not configured.",
            }
        cur = (currency or self.default_currency()).lower()
        ok_url = success_url or os.environ.get("STRIPE_SUCCESS_URL", "http://localhost:8000/crm?payment=success&provider=stripe&session_id={CHECKOUT_SESSION_ID}")
        fail_url = cancel_url or os.environ.get("STRIPE_CANCEL_URL", "http://localhost:8000/crm?payment=canceled&provider=stripe")

        form: dict[str, Any] = {
            "success_url": ok_url,
            "cancel_url": fail_url,
            "client_reference_id": org_id,
            "metadata[org_id]": org_id,
            "metadata[checkout_type]": checkout_type,
        }
        if customer_id:
            form["customer"] = customer_id

        if checkout_type == "subscription":
            price_id = self._price_id_for_plan(plan_code or "")
            if not price_id:
                if amount is None or amount <= Decimal("0"):
                    raise PaymentProviderError(f"STRIPE_PRICE_{(plan_code or '').upper()} not configured")
                form["mode"] = "subscription"
                form["line_items[0][price_data][currency]"] = cur
                form["line_items[0][price_data][unit_amount]"] = str(_minor_units(amount, cur))
                form["line_items[0][price_data][product_data][name]"] = f"Voicely {(plan_code or 'starter').title()} Plan"
                form["line_items[0][price_data][recurring][interval]"] = "month"
                form["line_items[0][quantity]"] = "1"
            else:
                form["mode"] = "subscription"
                form["line_items[0][price]"] = price_id
                form["line_items[0][quantity]"] = "1"
            form["metadata[plan_code]"] = plan_code or ""
            form["subscription_data[metadata][org_id]"] = org_id
            form["subscription_data[metadata][plan_code]"] = plan_code or ""
        else:
            if amount is None or amount <= Decimal("0"):
                raise PaymentProviderError("Wallet top-up amount must be positive")
            form["mode"] = "payment"
            form["line_items[0][price_data][currency]"] = cur
            form["line_items[0][price_data][unit_amount]"] = str(_minor_units(amount, cur))
            form["line_items[0][price_data][product_data][name]"] = "Voicely Calling Credits"
            form["line_items[0][quantity]"] = "1"

        res = self._request("POST", "/checkout/sessions", form, idempotency_key=idempotency_key)
        return {
            "provider": self.provider_name,
            "configured": True,
            "session_id": res.get("id", ""),
            "checkout_url": res.get("url"),
            "payment_status": res.get("payment_status", "unpaid"),
            "currency": cur.upper(),
        }

    def verify_payment(self, payload: dict[str, Any]) -> dict[str, Any]:
        session_id = str(payload.get("session_id") or "").strip()
        if not session_id:
            return {"verified": False, "status": "failed", "error": "Stripe session_id is required"}
        session = self._request("GET", f"/checkout/sessions/{session_id}")
        paid = session.get("payment_status") == "paid" or session.get("status") == "complete"
        return {
            "verified": paid,
            "status": "succeeded" if paid else "pending",
            "provider_payment_id": session.get("payment_intent") or session.get("id", ""),
            "provider_subscription_id": session.get("subscription") or "",
            "provider_customer_id": session.get("customer") or "",
            "metadata": session.get("metadata") or {},
        }

    def create_subscription(self, org_id: str, plan_code: str, customer_id: str, idempotency_key: str | None = None) -> dict[str, Any]:
        price_id = self._price_id_for_plan(plan_code)
        if not price_id:
            raise PaymentProviderError(f"STRIPE_PRICE_{plan_code.upper()} not configured")
        res = self._request(
            "POST",
            "/subscriptions",
            {
                "customer": customer_id,
                "items[0][price]": price_id,
                "metadata[org_id]": org_id,
                "metadata[plan_code]": plan_code,
            },
            idempotency_key=idempotency_key,
        )
        return {"provider_subscription_id": res["id"], "status": res.get("status", "incomplete")}

    def cancel_subscription(self, provider_subscription_id: str, immediate: bool = False) -> dict[str, Any]:
        if immediate:
            res = self._request("DELETE", f"/subscriptions/{provider_subscription_id}")
            return {"provider_subscription_id": res["id"], "status": res.get("status", "canceled"), "cancel_at_period_end": False}
        res = self._request("POST", f"/subscriptions/{provider_subscription_id}", {"cancel_at_period_end": "true"})
        return {"provider_subscription_id": res["id"], "status": res.get("status", "active"), "cancel_at_period_end": True}

    def pause_subscription(self, provider_subscription_id: str) -> dict[str, Any]:
        res = self._request(
            "POST",
            f"/subscriptions/{provider_subscription_id}",
            {"pause_collection[behavior]": "mark_uncollectible"},
        )
        return {"provider_subscription_id": res["id"], "status": "paused"}

    def resume_subscription(self, provider_subscription_id: str) -> dict[str, Any]:
        res = self._request("POST", f"/subscriptions/{provider_subscription_id}", {"pause_collection": ""})
        return {"provider_subscription_id": res["id"], "status": res.get("status", "active")}

    def create_refund(
        self,
        provider_payment_id: str,
        amount: Decimal | None = None,
        currency: str = "INR",
        reason: str = "",
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        form: dict[str, Any] = {"payment_intent": provider_payment_id}
        if amount is not None and amount > Decimal("0"):
            form["amount"] = str(_minor_units(amount, currency))
        if reason:
            form["reason"] = "requested_by_customer"
        res = self._request("POST", "/refunds", form, idempotency_key=idempotency_key)
        return {
            "provider_refund_id": res["id"],
            "status": "succeeded" if res.get("status") == "succeeded" else "pending",
            "amount": str(Decimal(res.get("amount", 0)) / Decimal("100")),
            "currency": str(res.get("currency", currency)).upper(),
        }

    def fetch_payment_status(self, provider_payment_id: str) -> dict[str, Any]:
        res = self._request("GET", f"/payment_intents/{provider_payment_id}")
        return {"provider_payment_id": res["id"], "status": res.get("status", "unknown")}

    def create_invoice(self, org_id: str, customer_id: str, amount: Decimal, currency: str, description: str) -> dict[str, Any]:
        inv = self._request("POST", "/invoices", {"customer": customer_id, "metadata[org_id]": org_id, "auto_advance": "true"})
        return {
            "provider_invoice_id": inv["id"],
            "status": inv.get("status", "draft"),
            "hosted_invoice_url": inv.get("hosted_invoice_url") or "",
        }

    def create_billing_portal_session(self, customer_id: str, return_url: str) -> dict[str, Any]:
        res = self._request("POST", "/billing_portal/sessions", {"customer": customer_id, "return_url": return_url})
        return {"url": res.get("url")}

    def verify_webhook_signature(self, body_bytes: bytes, signature_header: str, tolerance_seconds: int = 300) -> tuple[bool, str]:
        secret = self._webhook_secret()
        if not secret:
            return False, "STRIPE_WEBHOOK_SECRET not configured"
        if not signature_header:
            return False, "Missing Stripe-Signature header"
        parts: dict[str, list[str]] = {}
        for item in signature_header.split(","):
            if "=" in item:
                k, v = item.strip().split("=", 1)
                parts.setdefault(k, []).append(v)
        ts_list = parts.get("t") or []
        v1_list = parts.get("v1") or []
        if not ts_list or not v1_list:
            return False, "Malformed Stripe-Signature header"
        try:
            ts = int(ts_list[0])
        except ValueError:
            return False, "Invalid Stripe-Signature timestamp"
        if abs(int(time.time()) - ts) > tolerance_seconds:
            return False, "Stripe-Signature timestamp outside tolerance window"
        signed_payload = f"{ts}.".encode("utf-8") + body_bytes
        expected = hmac.new(secret.encode("utf-8"), signed_payload, hashlib.sha256).hexdigest()
        if any(hmac.compare_digest(expected, cand) for cand in v1_list):
            return True, "ok"
        return False, "Invalid Stripe webhook signature"


class RazorpayBillingProvider(BillingProvider):
    """Razorpay REST API v1 provider with HMAC-SHA256 payment & webhook verification."""

    provider_name = "razorpay"
    BASE_URL = "https://api.razorpay.com/v1"

    def __init__(self, transport: httpx.BaseTransport | None = None) -> None:
        self._transport = transport

    def _key_id(self) -> str:
        return os.environ.get("RAZORPAY_KEY_ID", "").strip()

    def _key_secret(self) -> str:
        return os.environ.get("RAZORPAY_KEY_SECRET", "").strip()

    def _webhook_secret(self) -> str:
        return os.environ.get("RAZORPAY_WEBHOOK_SECRET", "").strip()

    def is_configured(self) -> bool:
        return bool(self._key_id() and self._key_secret())

    def public_config(self) -> dict[str, Any]:
        # Only public key_id may be returned to the browser; key_secret is NEVER returned.
        return {"provider": self.provider_name, "configured": self.is_configured(), "key_id": self._key_id()}

    def _request(self, method: str, path: str, json_body: dict[str, Any] | None = None) -> dict[str, Any]:
        kid, ksec = self._key_id(), self._key_secret()
        if not kid or not ksec:
            raise PaymentProviderError("RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are required")
        with httpx.Client(base_url=self.BASE_URL, timeout=15.0, transport=self._transport) as client:
            resp = client.request(method.upper(), path, auth=(kid, ksec), json=json_body)
        try:
            body = resp.json()
        except Exception:
            body = {"raw": resp.text}
        if resp.status_code >= 400:
            err = body.get("error", {}).get("description") if isinstance(body.get("error"), dict) else resp.text
            raise PaymentProviderError(f"Razorpay API error ({resp.status_code}): {err}")
        return body

    def create_customer(self, org_id: str, email: str, name: str, metadata: dict[str, Any] | None = None) -> dict[str, Any]:
        res = self._request(
            "POST",
            "/customers",
            {
                "name": name or "Voicely Workspace",
                "email": email or f"billing+{org_id[:8]}@voicely.app",
                "fail_existing": 0,
                "notes": {"org_id": org_id, **(metadata or {})},
            },
        )
        return {"provider": self.provider_name, "provider_customer_id": res["id"], "email": res.get("email", email)}

    def create_checkout_session(
        self,
        org_id: str,
        *,
        checkout_type: str,
        plan_code: str | None = None,
        amount: Decimal | None = None,
        currency: str = "INR",
        customer_id: str | None = None,
        success_url: str = "",
        cancel_url: str = "",
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        if not self.is_configured():
            return {
                "provider": self.provider_name,
                "configured": False,
                "checkout_url": None,
                "limitation": "RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET not configured.",
            }
        if checkout_type == "subscription" and plan_code and customer_id:
            plan_env = os.environ.get(f"RAZORPAY_PLAN_{plan_code.upper()}", "").strip()
            if plan_env:
                sub = self.create_subscription(org_id, plan_code, customer_id, idempotency_key=idempotency_key)
                return {
                    "provider": self.provider_name,
                    "configured": True,
                    "key_id": self._key_id(),
                    "subscription_id": sub["provider_subscription_id"],
                    "checkout_url": sub.get("short_url"),
                    "currency": currency if currency in {"INR", "USD"} else "INR",
                    "mode": "razorpay_subscription_checkout",
                }
        if amount is None or amount <= Decimal("0"):
            raise PaymentProviderError("Order amount must be positive")
        cur = currency if currency in {"INR", "USD"} else "INR"
        order = self._request(
            "POST",
            "/orders",
            {
                "amount": _minor_units(amount, cur),
                "currency": cur,
                "receipt": (idempotency_key or f"rcpt_{org_id[:8]}_{int(time.time())}")[:40],
                "notes": {
                    "org_id": org_id,
                    "checkout_type": checkout_type,
                    "plan_code": plan_code or "",
                },
            },
        )
        return {
            "provider": self.provider_name,
            "configured": True,
            "key_id": self._key_id(),
            "order_id": order["id"],
            "amount": order.get("amount"),
            "currency": order.get("currency", cur),
            "checkout_url": None,
            "mode": "razorpay_order_checkout",
        }

    def verify_payment(self, payload: dict[str, Any]) -> dict[str, Any]:
        secret = self._key_secret()
        if not secret:
            raise PaymentProviderError("RAZORPAY_KEY_SECRET is not configured")
        payment_id = str(payload.get("provider_payment_id") or "").strip()
        order_id = str(payload.get("provider_order_id") or "").strip()
        sub_id = str(payload.get("provider_subscription_id") or "").strip()
        signature = str(payload.get("provider_signature") or "").strip()
        if not payment_id or not signature or (not order_id and not sub_id):
            return {"verified": False, "status": "failed", "error": "Missing Razorpay signature verification fields"}

        signed_str = f"{order_id}|{payment_id}" if order_id else f"{payment_id}|{sub_id}"
        expected = hmac.new(secret.encode("utf-8"), signed_str.encode("utf-8"), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(expected, signature):
            return {"verified": False, "status": "failed", "error": "Invalid Razorpay payment signature"}

        result: dict[str, Any] = {
            "verified": True,
            "status": "succeeded",
            "provider_payment_id": payment_id,
            "provider_order_id": order_id,
            "provider_subscription_id": sub_id,
        }

        # Server-side payment fetch to independently verify status, order_id, amount, and currency
        verify_fetch = os.environ.get("RAZORPAY_VERIFY_FETCH", "true").strip().lower() not in {"0", "false", "no", "off"}
        if verify_fetch and self._key_id():
            try:
                payment = self._request("GET", f"/payments/{payment_id}")
            except PaymentProviderError as exc:
                return {"verified": False, "status": "failed", "error": f"Unable to verify payment with Razorpay: {exc}"}
            except Exception:
                return {"verified": False, "status": "failed", "error": "Unable to verify payment with Razorpay"}

            remote_status = str(payment.get("status") or "").strip().lower()
            if remote_status not in {"captured"}:
                return {
                    "verified": False,
                    "status": remote_status or "failed",
                    "error": f"Razorpay payment status is '{remote_status or 'unknown'}', expected 'captured'",
                }

            remote_order_id = str(payment.get("order_id") or "").strip()
            if order_id and remote_order_id != order_id:
                return {
                    "verified": False,
                    "status": "failed",
                    "error": "Razorpay payment does not belong to the specified order",
                }
            if remote_order_id:
                result["provider_order_id"] = remote_order_id

            raw_amt = payment.get("amount")
            if raw_amt is not None:
                try:
                    result["amount"] = str((Decimal(str(raw_amt)) / Decimal("100")).quantize(Decimal("0.01")))
                except Exception:
                    return {"verified": False, "status": "failed", "error": "Invalid amount returned by Razorpay"}
            remote_cur = str(payment.get("currency") or "").upper().strip()
            if remote_cur:
                result["currency"] = remote_cur

        return result

    def create_subscription(self, org_id: str, plan_code: str, customer_id: str, idempotency_key: str | None = None) -> dict[str, Any]:
        plan_env = os.environ.get(f"RAZORPAY_PLAN_{plan_code.upper()}", "").strip()
        if not plan_env:
            raise PaymentProviderError(f"RAZORPAY_PLAN_{plan_code.upper()} not configured")
        res = self._request(
            "POST",
            "/subscriptions",
            {
                "plan_id": plan_env,
                "total_count": 12,
                "customer_id": customer_id,
                "notes": {"org_id": org_id, "plan_code": plan_code},
            },
        )
        return {"provider_subscription_id": res["id"], "status": res.get("status", "created"), "short_url": res.get("short_url")}

    def cancel_subscription(self, provider_subscription_id: str, immediate: bool = False) -> dict[str, Any]:
        res = self._request("POST", f"/subscriptions/{provider_subscription_id}/cancel", {"cancel_at_cycle_end": 0 if immediate else 1})
        return {"provider_subscription_id": res["id"], "status": res.get("status", "canceled"), "cancel_at_period_end": not immediate}

    def pause_subscription(self, provider_subscription_id: str) -> dict[str, Any]:
        res = self._request("POST", f"/subscriptions/{provider_subscription_id}/pause", {"pause_at": "now"})
        return {"provider_subscription_id": res["id"], "status": res.get("status", "paused")}

    def resume_subscription(self, provider_subscription_id: str) -> dict[str, Any]:
        res = self._request("POST", f"/subscriptions/{provider_subscription_id}/resume", {"resume_at": "now"})
        return {"provider_subscription_id": res["id"], "status": res.get("status", "active")}

    def create_refund(
        self,
        provider_payment_id: str,
        amount: Decimal | None = None,
        currency: str = "INR",
        reason: str = "",
        idempotency_key: str | None = None,
    ) -> dict[str, Any]:
        body: dict[str, Any] = {"notes": {"reason": reason}}
        if amount is not None and amount > Decimal("0"):
            body["amount"] = _minor_units(amount, currency)
        res = self._request("POST", f"/payments/{provider_payment_id}/refund", body)
        return {
            "provider_refund_id": res["id"],
            "status": "succeeded" if res.get("status") == "processed" else "pending",
            "amount": str(Decimal(res.get("amount", 0)) / Decimal("100")),
            "currency": currency,
        }

    def fetch_payment_status(self, provider_payment_id: str) -> dict[str, Any]:
        res = self._request("GET", f"/payments/{provider_payment_id}")
        return {"provider_payment_id": res["id"], "status": res.get("status", "unknown")}

    def create_invoice(self, org_id: str, customer_id: str, amount: Decimal, currency: str, description: str) -> dict[str, Any]:
        res = self._request(
            "POST",
            "/invoices",
            {
                "type": "invoice",
                "customer_id": customer_id,
                "currency": currency,
                "line_items": [{"name": description, "amount": _minor_units(amount, currency), "currency": currency, "quantity": 1}],
                "notes": {"org_id": org_id},
            },
        )
        return {
            "provider_invoice_id": res["id"],
            "status": res.get("status", "issued"),
            "hosted_invoice_url": res.get("short_url") or "",
        }

    def verify_webhook_signature(self, body_bytes: bytes, signature_header: str) -> tuple[bool, str]:
        secret = self._webhook_secret()
        if not secret:
            return False, "RAZORPAY_WEBHOOK_SECRET not configured"
        if not signature_header:
            return False, "Missing X-Razorpay-Signature header"
        expected = hmac.new(secret.encode("utf-8"), body_bytes, hashlib.sha256).hexdigest()
        if hmac.compare_digest(expected, signature_header.strip()):
            return True, "ok"
        return False, "Invalid Razorpay webhook signature"


def select_payment_provider(name: str | None = None, *, transport: httpx.BaseTransport | None = None) -> BillingProvider:
    chosen = (name or os.environ.get("PAYMENT_PROVIDER", "")).strip().lower()
    if chosen == "stripe":
        return StripeBillingProvider(transport=transport)
    if chosen == "razorpay":
        return RazorpayBillingProvider(transport=transport)
    if chosen == "manual":
        return ManualBillingProvider()

    stripe = StripeBillingProvider(transport=transport)
    if stripe.is_configured():
        return stripe
    razorpay = RazorpayBillingProvider(transport=transport)
    if razorpay.is_configured():
        return razorpay
    return ManualBillingProvider()
