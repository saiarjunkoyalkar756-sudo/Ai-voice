"""Campaign worker processing pending contacts with quota, spend-limit, reservation, & DNC enforcement."""
from __future__ import annotations

from datetime import datetime, timezone
from decimal import Decimal
import os
from typing import Callable

from backend.billing import BillingError, billing_store, dec_str, to_decimal
from backend.campaigns import campaign_engine_store


def _within_calling_window(camp: dict) -> bool:
    """Verify current UTC/local time sits inside campaign calling_hours_start..end when set."""
    start_s = str(camp.get("calling_hours_start") or "").strip()
    end_s = str(camp.get("calling_hours_end") or "").strip()
    if not start_s or not end_s or camp.get("respect_window") is False:
        return True
    try:
        from zoneinfo import ZoneInfo

        tz = ZoneInfo(str(camp.get("timezone") or "Asia/Kolkata"))
        now_t = datetime.now(tz).time()
    except Exception:
        now_t = datetime.now(timezone.utc).time()
    try:
        sh, sm = (int(x) for x in start_s.split(":", 1))
        eh, em = (int(x) for x in end_s.split(":", 1))
        cur_m = now_t.hour * 60 + now_t.minute
        s_m = sh * 60 + sm
        e_m = eh * 60 + em
        if s_m <= e_m:
            return s_m <= cur_m <= e_m
        return cur_m >= s_m or cur_m <= e_m
    except Exception:
        return True


def make_production_dialer(org_id: str, campaign: dict) -> Callable[[str, dict], bool]:
    """Create a production dial_fn backed by TelephonyProvider adapters (no fake call success)."""
    from backend.governance import governance_store
    from backend.telephony import PROVIDERS, phone_number_store

    def _dial(agent_id: str, contact: dict) -> bool:
        phone = str(contact.get("phone") or "").strip()
        if not phone:
            return False
        blocked, reason = governance_store.is_outbound_blocked(org_id)
        if blocked:
            contact["last_error"] = reason
            return False
        if campaign_engine_store.is_dnc(org_id, phone):
            contact["last_error"] = "Recipient is on Do-Not-Call list"
            return False
        if os.environ.get("CAMPAIGN_DRY_RUN", "").strip().lower() in {"1", "true", "yes"}:
            contact["last_error"] = "CAMPAIGN_DRY_RUN active — live PSTN dial skipped"
            return False

        numbers = phone_number_store.list_numbers(org_id)
        selected_num = next(
            (
                n
                for n in numbers
                if (campaign.get("phone_number_id") and n.get("id") == campaign.get("phone_number_id"))
                or (agent_id and n.get("assigned_agent_id") == agent_id)
            ),
            None,
        )
        if not selected_num:
            contact["last_error"] = "No active caller number assigned to campaign or agent"
            return False

        provider_name = str(selected_num.get("provider") or "sarvam_vobiz")
        adapter = PROVIDERS.get(provider_name)
        if not adapter or not adapter.is_configured():
            contact["last_error"] = f"Provider '{provider_name}' credentials not configured"
            return False

        if provider_name == "sarvam_vobiz":
            res = adapter.trigger_outbound_call(
                to_number=phone,
                from_number=str(selected_num.get("e164_number") or ""),
                variables=contact.get("variables") or {},
            )
            ok = bool(res.get("triggered"))
            if not ok:
                contact["last_error"] = str(res.get("limitation") or f"Sarvam HTTP {res.get('http_status', 'error')}")
            return ok

        contact["last_error"] = f"Automated campaign worker dial unsupported for '{provider_name}'"
        return False

    return _dial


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
        from backend.campaigns import _canonical_phone, _contact_consent_eligible

        canon_phone = _canonical_phone(contact.get("phone"))
        consent_ok, _ = _contact_consent_eligible(contact)
        if not canon_phone or not consent_ok or campaign_engine_store.is_dnc(org_id, canon_phone):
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


def run_campaign_dispatch(
    org_id: str,
    campaign_id: str,
    *,
    batch_size: int = 5,
    enforce_wallet: bool = True,
    respect_window: bool = True,
) -> dict[str, int | str]:
    """Production entrypoint wiring CampaignEngineStore to real TelephonyProvider adapters."""
    campaigns = [c for c in campaign_engine_store.list_campaigns(org_id) if c["id"] == campaign_id]
    if not campaigns:
        return {"dialed": 0, "failed": 0, "skipped": 0, "stopped_reason": "Campaign not found"}
    camp = campaigns[0]
    if camp["status"] != "running":
        return {"dialed": 0, "failed": 0, "skipped": 0, "stopped_reason": f"Campaign status is '{camp['status']}'"}
    if respect_window and not _within_calling_window(camp):
        return {"dialed": 0, "failed": 0, "skipped": 0, "stopped_reason": "Outside configured campaign calling hours"}
    dial_fn = make_production_dialer(org_id, camp)
    result = process_campaign_batch(org_id, campaign_id, dial_fn=dial_fn, batch_size=batch_size, enforce_wallet=enforce_wallet)
    campaign_engine_store.sync_campaign_to_db(camp)
    return result
