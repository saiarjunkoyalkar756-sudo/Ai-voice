"""Campaign worker processing pending contacts with quota, spend-limit, reservation, & DNC enforcement."""
from __future__ import annotations

from decimal import Decimal
from typing import Callable

from backend.billing import BillingError, billing_store, dec_str, to_decimal
from backend.campaigns import campaign_engine_store


def process_campaign_batch(
    org_id: str,
    campaign_id: str,
    dial_fn: Callable[[str, dict], bool],
    batch_size: int = 5,
    *,
    enforce_wallet: bool = True,
) -> dict[str, int | str]:
    """Process up to batch_size pending contacts for a running campaign with reservation & DNC checks."""
    campaigns = [c for c in campaign_engine_store.list_campaigns(org_id) if c["id"] == campaign_id]
    if not campaigns:
        return {"dialed": 0, "failed": 0, "skipped": 0}
    camp = campaigns[0]
    if camp["status"] != "running":
        return {"dialed": 0, "failed": 0, "skipped": 0}

    allowed, reason = billing_store.check_quota(org_id)
    if not allowed:
        campaign_engine_store.transition(org_id, campaign_id, "paused")
        return {"dialed": 0, "failed": 0, "skipped": len(camp["contacts"]), "stopped_reason": reason}

    max_spend = to_decimal(camp.get("max_spend_limit") or "0")
    spent_so_far = to_decimal(camp.get("spent_amount") or "0")
    reserved_so_far = to_decimal(camp.get("reserved_amount") or "0")
    reserve_est = billing_store.estimate_call(org_id, estimated_minutes=2)
    per_call_res = to_decimal(reserve_est["recommended_reservation"])

    dialed = failed = skipped = 0
    stopped_reason = ""
    for contact in camp["contacts"]:
        if dialed + failed >= batch_size:
            break
        if contact["status"] != "pending":
            continue
        if campaign_engine_store.is_dnc(org_id, contact["phone"]):
            contact["status"] = "dnc_skipped"
            skipped += 1
            continue
        if max_spend > Decimal("0") and (spent_so_far + reserved_so_far + per_call_res) > max_spend:
            stopped_reason = "Campaign spend limit reached"
            campaign_engine_store.transition(org_id, campaign_id, "paused")
            break

        call_id = f"cmp_{campaign_id[:8]}_{contact['id'][:8]}"
        if enforce_wallet:
            try:
                billing_store.reserve_call_funds(
                    org_id,
                    call_id=call_id,
                    campaign_id=campaign_id,
                    agent_id=camp["agent_id"],
                    provider="livekit_sip",
                    amount=str(per_call_res),
                    idempotency_key=f"res_{call_id}",
                )
            except BillingError as exc:
                stopped_reason = str(exc)
                campaign_engine_store.transition(org_id, campaign_id, "paused")
                break

        contact["attempts"] += 1
        try:
            ok = dial_fn(camp["agent_id"], contact)
            contact["status"] = "completed" if ok else "failed"
            contact["call_id"] = call_id
            if ok:
                dialed += 1
                if enforce_wallet:
                    reserved_so_far += per_call_res
            else:
                failed += 1
                if enforce_wallet:
                    billing_store.release_call_reservation(org_id, call_id, reason="dial_failed")
        except Exception as exc:
            contact["status"] = "failed"
            failed += 1
            if enforce_wallet:
                billing_store.release_call_reservation(org_id, call_id, reason=str(exc))

    camp["reserved_amount"] = dec_str(reserved_so_far)
    camp["spent_amount"] = dec_str(spent_so_far)
    pending_left = any(c["status"] == "pending" for c in camp["contacts"])
    if not stopped_reason and not pending_left and camp["status"] == "running":
        campaign_engine_store.transition(org_id, campaign_id, "completed")
    return {
        "dialed": dialed,
        "failed": failed,
        "skipped": skipped,
        "reserved_amount": camp["reserved_amount"],
        "spent_amount": camp["spent_amount"],
        **({"stopped_reason": stopped_reason} if stopped_reason else {}),
    }
