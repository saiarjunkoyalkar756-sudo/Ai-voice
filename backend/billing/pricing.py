"""Backend pricing model, Decimal usage cost calculation, and minute rounding."""
from __future__ import annotations

from datetime import datetime, timezone
from decimal import Decimal
from typing import Any

from backend.billing.models import (
    ceil_minutes_for_policy,
    dec_float,
    dec_str,
    quantize_display,
    quantize_money,
    to_decimal,
)

DEFAULT_PLANS: dict[str, dict[str, Any]] = {
    "free": {
        "code": "free",
        "name": "Free",
        "monthly_price_inr": "0.00",
        "monthly_price_usd": "0.00",
        "annual_price_inr": "0.00",
        "annual_price_usd": "0.00",
        "included_minutes": 30,
        "included_agents": 1,
        "included_phone_numbers": 0,
        "max_agents": 1,
        "max_phone_numbers": 0,
        "overage_per_min_inr": "6.0000",
        "overage_per_min_usd": "0.0800",
        "max_monthly_spend_inr": "2000.00",
        "max_monthly_spend_usd": "25.00",
        "max_campaign_concurrency": 1,
        "max_calls_per_day": 25,
        "trial_days": 0,
        "features": {
            "voice_cloning": False,
            "whatsapp_inbox": False,
            "webhooks": False,
            "api_access": False,
            "priority_support": False,
        },
        "is_active": True,
    },
    "starter": {
        "code": "starter",
        "name": "Starter",
        "monthly_price_inr": "4999.00",
        "monthly_price_usd": "59.00",
        "included_minutes": 500,
        "included_agents": 2,
        "included_phone_numbers": 1,
        "max_agents": 2,
        "max_phone_numbers": 1,
        "overage_per_min_inr": "4.9900",
        "overage_per_min_usd": "0.0600",
        "max_monthly_spend_inr": "50000.00",
        "max_monthly_spend_usd": "600.00",
        "max_campaign_concurrency": 2,
        "max_calls_per_day": 500,
        "features": {
            "voice_cloning": False,
            "whatsapp_inbox": True,
            "webhooks": True,
            "api_access": True,
            "priority_support": False,
        },
        "is_active": True,
    },
    "pro": {
        "code": "pro",
        "name": "Pro",
        "monthly_price_inr": "10455.00",
        "monthly_price_usd": "125.00",
        "included_minutes": 1500,
        "included_agents": 10,
        "included_phone_numbers": 5,
        "max_agents": 10,
        "max_phone_numbers": 5,
        "overage_per_min_inr": "3.9900",
        "overage_per_min_usd": "0.0450",
        "max_monthly_spend_inr": "200000.00",
        "max_monthly_spend_usd": "2400.00",
        "max_campaign_concurrency": 5,
        "max_calls_per_day": 2500,
        "features": {
            "voice_cloning": False,
            "whatsapp_inbox": True,
            "webhooks": True,
            "api_access": True,
            "priority_support": True,
        },
        "is_active": True,
    },
    "business": {
        "code": "business",
        "name": "Business",
        "monthly_price_inr": "24999.00",
        "monthly_price_usd": "299.00",
        "annual_price_inr": "249990.00",
        "annual_price_usd": "2990.00",
        "included_minutes": 4000,
        "included_agents": 25,
        "included_phone_numbers": 15,
        "max_agents": 25,
        "max_phone_numbers": 15,
        "overage_per_min_inr": "3.2500",
        "overage_per_min_usd": "0.0390",
        "max_monthly_spend_inr": "500000.00",
        "max_monthly_spend_usd": "6000.00",
        "max_campaign_concurrency": 10,
        "max_calls_per_day": 10000,
        "trial_days": 14,
        "features": {
            "voice_cloning": True,
            "whatsapp_inbox": True,
            "webhooks": True,
            "api_access": True,
            "priority_support": True,
        },
        "is_active": True,
    },
    "enterprise": {
        "code": "enterprise",
        "name": "Enterprise",
        "monthly_price_inr": "56119.00",
        "monthly_price_usd": "670.00",
        "included_minutes": 10000,
        "included_agents": 100,
        "included_phone_numbers": 50,
        "max_agents": 100,
        "max_phone_numbers": 50,
        "overage_per_min_inr": "2.5000",
        "overage_per_min_usd": "0.0300",
        "max_monthly_spend_inr": "1000000.00",
        "max_monthly_spend_usd": "12000.00",
        "max_campaign_concurrency": 20,
        "max_calls_per_day": 25000,
        "features": {
            "voice_cloning": True,
            "whatsapp_inbox": True,
            "webhooks": True,
            "api_access": True,
            "priority_support": True,
            "dedicated_trunks": True,
        },
        "is_active": True,
    },
}

DEFAULT_PRICING: dict[str, Any] = {
    "code": "default",
    "currency": "INR",
    "voice_per_min_inr": "3.9900",
    "voice_per_min_usd": "0.0480",
    "stt_per_min_inr": "0.6500",
    "stt_per_min_usd": "0.0080",
    "tts_per_min_inr": "0.7500",
    "tts_per_min_usd": "0.0090",
    "llm_per_min_inr": "0.6000",
    "llm_per_min_usd": "0.0070",
    "telephony_per_min_inr": "0.9900",
    "telephony_per_min_usd": "0.0120",
    "platform_markup_pct": "15.0000",
    "number_rental_inr": "549.00",
    "number_rental_usd": "6.00",
    "sms_charge_inr": "0.2500",
    "sms_charge_usd": "0.0050",
    "rounding_policy": "6_second",
    "connection_fee_enabled": False,
    "connection_fee_amount": "0.0000",
    "min_wallet_balance": "50.0000",
    "call_reservation_amount": "25.0000",
    "tax_rate_pct": "18.000",
    "tax_display_mode": "exclusive",
    "effective_date": datetime(2026, 1, 1, tzinfo=timezone.utc).isoformat(),
    "is_active": True,
    "status": "active",
}


def serialize_plan(plan: dict[str, Any]) -> dict[str, Any]:
    """Serialize a plan dictionary with consistent string + numeric fields."""
    out = dict(plan)
    out["monthly_price_inr"] = dec_str(plan.get("monthly_price_inr", "0"))
    out["monthly_price_usd"] = dec_str(plan.get("monthly_price_usd", "0"))
    out["overage_per_min_inr"] = str(quantize_money(plan.get("overage_per_min_inr", "3.99")))
    out["overage_per_min_usd"] = str(quantize_money(plan.get("overage_per_min_usd", "0.05")))
    out["max_monthly_spend_inr"] = dec_str(plan.get("max_monthly_spend_inr") or "0")
    out["max_monthly_spend_usd"] = dec_str(plan.get("max_monthly_spend_usd") or "0")
    out["included_agents"] = int(plan.get("included_agents") or plan.get("max_agents") or 1)
    out["included_phone_numbers"] = int(plan.get("included_phone_numbers") or plan.get("max_phone_numbers") or 1)
    out["max_agents"] = out["included_agents"]
    out["max_phone_numbers"] = out["included_phone_numbers"]
    out["max_campaign_concurrency"] = int(plan.get("max_campaign_concurrency") or 1)
    out["max_calls_per_day"] = int(plan.get("max_calls_per_day") or 500)
    out["included_minutes"] = int(plan.get("included_minutes") or 0)
    out["is_active"] = bool(plan.get("is_active", True))
    return out


def calculate_call_cost_breakdown(
    *,
    raw_seconds: int,
    pricing: dict[str, Any],
    currency: str = "INR",
    connected: bool = True,
    provider_duration_seconds: int | None = None,
    plan: dict[str, Any] | None = None,
    within_included_minutes: bool = False,
    sms_count: int = 0,
) -> dict[str, Any]:
    """Calculate component costs, markup, tax, and total charge using Decimal."""
    cur = currency if currency in {"INR", "USD"} else "INR"
    suffix = "inr" if cur == "INR" else "usd"
    policy = str(pricing.get("rounding_policy") or "6_second")

    effective_seconds = provider_duration_seconds if (policy == "provider_duration" and provider_duration_seconds is not None) else raw_seconds
    if not connected:
        billable_seconds, billable_minutes = 0, Decimal("0.0000")
    else:
        billable_seconds, billable_minutes = ceil_minutes_for_policy(effective_seconds, policy)

    conn_fee = Decimal("0.0000")
    if pricing.get("connection_fee_enabled"):
        conn_fee = quantize_money(pricing.get("connection_fee_amount", "0"))

    if not connected and conn_fee == Decimal("0.0000"):
        return {
            "currency": cur,
            "rounding_policy": policy,
            "raw_seconds": max(0, int(raw_seconds or 0)),
            "billable_seconds": 0,
            "billable_minutes": Decimal("0.0000"),
            "voice_cost": Decimal("0.0000"),
            "stt_cost": Decimal("0.0000"),
            "tts_cost": Decimal("0.0000"),
            "llm_cost": Decimal("0.0000"),
            "telephony_cost": Decimal("0.0000"),
            "sms_cost": Decimal("0.0000"),
            "provider_cost": Decimal("0.0000"),
            "platform_charge": Decimal("0.0000"),
            "tax_amount": Decimal("0.0000"),
            "total_charge": Decimal("0.0000"),
        }

    # Component rates per minute from backend pricing configuration
    voice_rate = to_decimal(pricing.get(f"voice_per_min_{suffix}", DEFAULT_PRICING[f"voice_per_min_{suffix}"]))
    stt_rate = to_decimal(pricing.get(f"stt_per_min_{suffix}", DEFAULT_PRICING[f"stt_per_min_{suffix}"]))
    tts_rate = to_decimal(pricing.get(f"tts_per_min_{suffix}", DEFAULT_PRICING[f"tts_per_min_{suffix}"]))
    llm_rate = to_decimal(pricing.get(f"llm_per_min_{suffix}", DEFAULT_PRICING[f"llm_per_min_{suffix}"]))
    tel_rate = to_decimal(pricing.get(f"telephony_per_min_{suffix}", DEFAULT_PRICING[f"telephony_per_min_{suffix}"]))
    sms_rate = to_decimal(pricing.get(f"sms_charge_{suffix}", DEFAULT_PRICING[f"sms_charge_{suffix}"]))
    markup_pct = to_decimal(pricing.get("platform_markup_pct", DEFAULT_PRICING["platform_markup_pct"]))

    stt_cost = quantize_money(billable_minutes * stt_rate)
    tts_cost = quantize_money(billable_minutes * tts_rate)
    llm_cost = quantize_money(billable_minutes * llm_rate)
    telephony_cost = quantize_money(billable_minutes * tel_rate)
    sms_cost = quantize_money(Decimal(max(0, int(sms_count or 0))) * sms_rate)

    provider_cost = quantize_money(stt_cost + tts_cost + llm_cost + telephony_cost + sms_cost)

    if within_included_minutes:
        # Included plan minutes cover usage fee; only optional connection fee applies if configured
        voice_cost = Decimal("0.0000")
        platform_charge = conn_fee
    else:
        overage_rate = to_decimal(plan.get(f"overage_per_min_{suffix}") if plan else voice_rate, str(voice_rate))
        effective_rate = max(overage_rate, voice_rate) if plan is None else overage_rate
        voice_cost = quantize_money(billable_minutes * effective_rate)
        markup_amount = quantize_money(provider_cost * (markup_pct / Decimal("100")))
        # Customer platform fee ensures we at least cover provider + markup or voice rate
        base_subtotal = max(voice_cost, quantize_money(provider_cost + markup_amount))
        platform_charge = quantize_money(max(Decimal("0"), base_subtotal - provider_cost) + conn_fee)

    subtotal = quantize_money(provider_cost + platform_charge) if not within_included_minutes else conn_fee
    tax_rate = to_decimal(pricing.get("tax_rate_pct", "0"))
    tax_mode = str(pricing.get("tax_display_mode") or "exclusive")

    if tax_mode == "exclusive" and subtotal > Decimal("0") and tax_rate > Decimal("0"):
        tax_amount = quantize_money(subtotal * (tax_rate / Decimal("100")))
        total_charge = quantize_money(subtotal + tax_amount)
    elif tax_mode == "inclusive" and subtotal > Decimal("0") and tax_rate > Decimal("0"):
        tax_amount = quantize_money(subtotal - (subtotal / (Decimal("1") + (tax_rate / Decimal("100")))))
        total_charge = subtotal
    else:
        tax_amount = Decimal("0.0000")
        total_charge = subtotal

    return {
        "currency": cur,
        "rounding_policy": policy,
        "raw_seconds": max(0, int(raw_seconds or 0)),
        "billable_seconds": billable_seconds,
        "billable_minutes": billable_minutes,
        "voice_cost": voice_cost,
        "stt_cost": stt_cost,
        "tts_cost": tts_cost,
        "llm_cost": llm_cost,
        "telephony_cost": telephony_cost,
        "sms_cost": sms_cost,
        "provider_cost": provider_cost,
        "platform_charge": platform_charge,
        "tax_amount": tax_amount,
        "total_charge": total_charge,
    }


def serialize_pricing(pricing: dict[str, Any]) -> dict[str, Any]:
    out = dict(pricing)
    for k in (
        "voice_per_min_inr",
        "voice_per_min_usd",
        "stt_per_min_inr",
        "stt_per_min_usd",
        "tts_per_min_inr",
        "tts_per_min_usd",
        "llm_per_min_inr",
        "llm_per_min_usd",
        "telephony_per_min_inr",
        "telephony_per_min_usd",
        "platform_markup_pct",
        "connection_fee_amount",
        "min_wallet_balance",
        "call_reservation_amount",
        "sms_charge_inr",
        "sms_charge_usd",
    ):
        if k in out and out[k] is not None:
            out[k] = str(quantize_money(out[k]))
    for k in ("number_rental_inr", "number_rental_usd", "tax_rate_pct"):
        if k in out and out[k] is not None:
            out[k] = dec_str(quantize_display(out[k]))
    out["effective_rate_display_inr"] = dec_str(out.get("voice_per_min_inr", "3.99"))
    out["effective_rate_display_usd"] = dec_str(out.get("voice_per_min_usd", "0.05"))
    out["monthly_rental_inr_num"] = dec_float(out.get("number_rental_inr", "549.00"))
    return out
