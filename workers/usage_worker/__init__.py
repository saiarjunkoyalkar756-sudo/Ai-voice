"""Usage worker for metering completed calls, finalizing charges, and recording LLM tokens."""
from __future__ import annotations

from typing import Any

from backend.billing import billing_store


def record_call_usage(
    org_id: str,
    call_id: str,
    duration_seconds: float,
    llm_tokens: int = 0,
    *,
    provider: str = "livekit_sip",
    provider_call_id: str = "",
    campaign_id: str | None = None,
    agent_id: str | None = None,
    phone_number_id: str | None = None,
    connected: bool | None = None,
    failed: bool = False,
    failure_reason: str = "",
) -> dict[str, Any]:
    """Finalize immutable call charge + usage records idempotently for a completed call."""
    raw_sec = max(0, int(round(duration_seconds or 0)))
    is_conn = (raw_sec > 0) if connected is None else connected
    res = billing_store.finalize_call_charge(
        org_id,
        call_id=call_id,
        raw_seconds=raw_sec,
        connected=is_conn,
        failed=failed,
        failure_reason=failure_reason,
        provider=provider,
        provider_call_id=provider_call_id or call_id,
        campaign_id=campaign_id,
        agent_id=agent_id,
        phone_number_id=phone_number_id,
        llm_tokens=llm_tokens,
    )
    summary = billing_store.get_summary(org_id)
    return {
        "minutes_used": summary["minutes_used"],
        "estimated_overage_usd": summary["estimated_overage_usd"],
        "estimated_overage_inr": summary["estimated_overage_inr"],
        "duplicate": res.get("duplicate", False),
        "charge": res.get("charge"),
        "wallet": res.get("wallet"),
    }
