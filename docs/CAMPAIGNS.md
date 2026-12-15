# Outbound Campaigns, Compliance & Worker Execution

## 1. Campaign Lifecycle & Validation
States: `draft` -> `validating` -> `scheduled` | `running` -> `paused` -> `completed` | `canceled` | `failed`.

Before launching (`validate_campaign`), the engine enforces:
1. Emergency outbound kill-switch check (`governance_store.is_outbound_blocked(org_id)` — global or org-scoped).
2. Active subscription & wallet quota check (`billing_store.can_use_paid_calls(org_id)`).
3. Non-empty eligible audience (`consent_status != 'revoked'` and phone not in tenant Do-Not-Call set `dnc`).

## 2. Worker Dispatch & Production Dialer (`workers/campaign_worker/__init__.py`)
- `POST /api/v2/campaigns/{campaign_id}/run-batch` and `PATCH /api/v2/campaigns/{campaign_id}/status` (`auto_dispatch=true`) invoke `run_campaign_dispatch`, which wraps `process_campaign_batch` with `make_production_dialer(org_id, campaign)`.
- For every pending contact:
  1. Verifies calling window (`calling_hours_start..calling_hours_end` in campaign `timezone`).
  2. Re-checks org kill-switch and DNC list; skips DNC contacts (`dnc_skipped`).
  3. Checks `max_spend_limit` and places an atomic idempotent wallet reservation (`reserve_call_funds`, `idempotency_key=f"res_{call_id}"`).
  4. Resolves the campaign's `phone_number_id` or agent's assigned DID and routes strictly through configured `TelephonyProvider` adapters. If credentials are missing, no number is assigned, or `CAMPAIGN_DRY_RUN=true`, the dial fails safely and releases the reservation (`release_call_reservation`) without fake success.

## 3. Regulatory Operator Notice
Consent records, calling hours, DNC lists, and audit trails are built-in controls; operators remain responsible for complying with local telecom regulations (TRAI DND/DLT in India, TCPA/GDPR where applicable) and telephony provider terms.
