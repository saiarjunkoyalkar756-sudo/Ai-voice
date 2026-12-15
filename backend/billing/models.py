"""Decimal money helpers, enums, and Pydantic schemas for Voicely billing."""
from __future__ import annotations

from decimal import Decimal, InvalidOperation, ROUND_CEILING, ROUND_HALF_UP
from typing import Any, Literal
from pydantic import BaseModel, Field, field_validator

MONEY_QUANT = Decimal("0.0001")
DISPLAY_QUANT = Decimal("0.01")

ROUNDING_POLICIES = {"exact_seconds", "per_minute", "6_second", "provider_duration"}
SUBSCRIPTION_STATUSES = {
    "trialing",
    "active",
    "past_due",
    "unpaid",
    "paused",
    "canceled",
    "incomplete",
    "expired",
}
LEDGER_ENTRY_TYPES = {
    "subscription_payment",
    "manual_credit",
    "promotional_credit",
    "call_reservation",
    "call_charge",
    "call_refund",
    "number_purchase",
    "number_rental",
    "number_refund",
    "payment_fee",
    "tax",
    "adjustment",
    "expired_credit",
}
NUMBER_LIFECYCLE_STATUSES = {
    "imported",
    "pending_verification",
    "active",
    "suspended",
    "released",
    "purchase_failed",
    "rental_past_due",
}
SUPPORTED_CURRENCIES = {"INR", "USD"}
PAYMENT_PROVIDERS = {"stripe", "razorpay", "manual"}


def to_decimal(value: Any, default: str = "0") -> Decimal:
    """Safely convert numeric input to Decimal (never using float intermediate)."""
    if isinstance(value, Decimal):
        return value
    if value is None or value == "":
        return Decimal(default)
    try:
        return Decimal(str(value))
    except (InvalidOperation, ValueError, TypeError):
        return Decimal(default)


def quantize_money(value: Any) -> Decimal:
    """Quantize internal financial amount to 4 decimal places."""
    return to_decimal(value).quantize(MONEY_QUANT, rounding=ROUND_HALF_UP)


def quantize_display(value: Any) -> Decimal:
    """Quantize currency display amount to 2 decimal places."""
    return to_decimal(value).quantize(DISPLAY_QUANT, rounding=ROUND_HALF_UP)


def ceil_minutes_for_policy(seconds: int, policy: str) -> tuple[int, Decimal]:
    """Return (billable_seconds, billable_minutes) using Decimal ceiling math."""
    sec = max(0, int(seconds or 0))
    if sec == 0:
        return 0, Decimal("0.0000")

    pol = policy if policy in ROUNDING_POLICIES else "6_second"
    if pol in {"exact_seconds", "provider_duration"}:
        billable_sec = sec
        mins = (Decimal(billable_sec) / Decimal(60)).quantize(MONEY_QUANT, rounding=ROUND_HALF_UP)
        return billable_sec, mins
    if pol == "per_minute":
        units = (Decimal(sec) / Decimal(60)).to_integral_value(rounding=ROUND_CEILING)
        billable_sec = int(units) * 60
        mins = Decimal(int(units)).quantize(MONEY_QUANT)
        return billable_sec, mins

    # Default: 6_second increments
    increments = (Decimal(sec) / Decimal(6)).to_integral_value(rounding=ROUND_CEILING)
    billable_sec = int(increments) * 6
    mins = (Decimal(billable_sec) / Decimal(60)).quantize(MONEY_QUANT, rounding=ROUND_HALF_UP)
    return billable_sec, mins


def dec_float(value: Any) -> float:
    return float(quantize_money(value))


def dec_str(value: Any) -> str:
    return format(quantize_display(value), ".2f")


class CheckoutBody(BaseModel):
    checkout_type: Literal["subscription", "wallet_topup"] = "subscription"
    plan_code: str | None = None
    topup_amount: str | None = None
    currency: Literal["INR", "USD"] | None = None
    provider: Literal["stripe", "razorpay"] | None = None
    success_url: str = ""
    cancel_url: str = ""
    idempotency_key: str | None = None


class VerifyPaymentBody(BaseModel):
    provider: Literal["stripe", "razorpay"]
    transaction_id: str | None = None
    provider_order_id: str | None = None
    provider_payment_id: str | None = None
    provider_subscription_id: str | None = None
    provider_signature: str | None = None
    session_id: str | None = None


class PlanChangeBody(BaseModel):
    plan_code: str
    provider: Literal["stripe", "razorpay", "manual"] | None = None
    idempotency_key: str | None = None


class CancelSubscriptionBody(BaseModel):
    immediate: bool = False
    reason: str = ""


class RefundBody(BaseModel):
    transaction_id: str
    amount: str | None = None
    reason: str = ""
    idempotency_key: str | None = None


class AutoRechargeBody(BaseModel):
    enabled: bool
    amount: str = "0"
    low_balance_threshold: str = "100"

    @field_validator("amount", "low_balance_threshold")
    @classmethod
    def _non_negative(cls, v: str) -> str:
        if to_decimal(v) < Decimal("0"):
            raise ValueError("Amount cannot be negative")
        return str(quantize_money(v))


class OrgBillingSettingsBody(BaseModel):
    currency: Literal["INR", "USD"] | None = None
    monthly_spend_limit: str | None = None
    daily_call_limit: int | None = Field(default=None, ge=0)
    tax_id: str | None = None
    billing_email: str | None = None
    alert_email: str | None = None


class NumberPurchaseBody(BaseModel):
    provider: str
    country: str = "IN"
    e164_number: str | None = None
    area_code: str | None = None
    assigned_agent_id: str | None = None
    confirmed: bool = False
    idempotency_key: str | None = None


class PoolNumberPurchaseBody(BaseModel):
    number_id: str
    assigned_agent_id: str | None = None
    payment_mode: Literal["auto", "wallet", "razorpay"] = "auto"
    confirmed: bool = False
    idempotency_key: str | None = None


class NumberReleaseBody(BaseModel):
    number_id: str
    confirmed: bool = False


class EstimateCallBody(BaseModel):
    agent_id: str | None = None
    phone_number_id: str | None = None
    to_number: str = ""
    provider: str = "livekit_sip"
    estimated_minutes: int = Field(default=3, ge=1, le=120)
    currency: Literal["INR", "USD"] | None = None


class ReserveCallBody(BaseModel):
    call_id: str
    agent_id: str | None = None
    campaign_id: str | None = None
    phone_number_id: str | None = None
    lead_id: str | None = None
    provider: str = "livekit_sip"
    amount: str | None = None
    idempotency_key: str | None = None


class FinalizeCallBody(BaseModel):
    call_id: str
    raw_seconds: int = Field(default=0, ge=0)
    provider_duration_seconds: int | None = Field(default=None, ge=0)
    connected: bool = True
    failed: bool = False
    failure_reason: str = ""
    provider: str = "livekit_sip"
    provider_call_id: str = ""
    campaign_id: str | None = None
    agent_id: str | None = None
    phone_number_id: str | None = None
    lead_id: str | None = None
    started_at: str | None = None
    answered_at: str | None = None
    ended_at: str | None = None
    llm_tokens: int = Field(default=0, ge=0)
    stt_seconds: int = Field(default=0, ge=0)
    tts_chars: int = Field(default=0, ge=0)
    sms_count: int = Field(default=0, ge=0)
    idempotency_key: str | None = None


class AdminManualCreditBody(BaseModel):
    org_id: str
    entry_type: Literal["manual_credit", "promotional_credit", "adjustment"] = "manual_credit"
    amount: str
    currency: Literal["INR", "USD"] = "INR"
    description: str = Field(min_length=3, max_length=500)
    idempotency_key: str | None = None


class AdminPricingUpdateBody(BaseModel):
    code: str = "default"
    currency: Literal["INR", "USD"] = "INR"
    voice_per_min_inr: str | None = None
    voice_per_min_usd: str | None = None
    stt_per_min_inr: str | None = None
    stt_per_min_usd: str | None = None
    tts_per_min_inr: str | None = None
    tts_per_min_usd: str | None = None
    llm_per_min_inr: str | None = None
    llm_per_min_usd: str | None = None
    telephony_per_min_inr: str | None = None
    telephony_per_min_usd: str | None = None
    platform_markup_pct: str | None = None
    number_rental_inr: str | None = None
    number_rental_usd: str | None = None
    sms_charge_inr: str | None = None
    sms_charge_usd: str | None = None
    rounding_policy: Literal["exact_seconds", "per_minute", "6_second", "provider_duration"] | None = None
    connection_fee_enabled: bool | None = None
    connection_fee_amount: str | None = None
    min_wallet_balance: str | None = None
    call_reservation_amount: str | None = None
    tax_rate_pct: str | None = None
    tax_display_mode: Literal["exclusive", "inclusive", "none"] | None = None
    effective_date: str | None = None
    is_active: bool | None = None


class AdminPlanUpdateBody(BaseModel):
    name: str | None = None
    monthly_price_inr: str | None = None
    monthly_price_usd: str | None = None
    included_minutes: int | None = Field(default=None, ge=0)
    included_agents: int | None = Field(default=None, ge=0)
    included_phone_numbers: int | None = Field(default=None, ge=0)
    overage_per_min_inr: str | None = None
    overage_per_min_usd: str | None = None
    max_monthly_spend_inr: str | None = None
    max_monthly_spend_usd: str | None = None
    max_campaign_concurrency: int | None = Field(default=None, ge=1)
    max_calls_per_day: int | None = Field(default=None, ge=1)
    features: dict[str, Any] | None = None
    is_active: bool | None = None
