# Telephony Architecture & Provider Topology

## 1. Browser WebRTC Demo Path (`/demo` -> `/api/demo-token`)
1. Authenticated/public visitors open `/demo` (or `/demo?agent_id=<uuid>` from an AI Employee card in `/crm`).
2. When `agent_id` is supplied, `GET /api/demo-token` verifies `org_id` ownership (`403` on cross-tenant UUID mismatch, `404` if missing), compiles agent voice/language metadata + optional top-5 reranked KB grounding (`knowledge_store.build_agent_grounding_block`), mints a 1-hour LiveKit `AccessToken`, dispatches the LiveKit voice agent room, and returns `{token, room, url, agent}`.
3. No paid PSTN minutes are consumed on browser WebRTC demos.

## 2. Sarvam Samvaad / Vobiz Topology & ₹549 Number Pool
- **Important Platform Distinction:** Purchasing phone numbers is **not** exposed via Sarvam API. Operators purchase virtual numbers in Sarvam (`indus.sarvam.ai/samvaad`), import them into the global **Phone Number Pool** (`/admin` -> `POST /api/admin/telephony/pool`), and customers rent available pool numbers at **₹549.00/mo** flat tax-inclusive (`POST /api/v2/telephony/pool/{number_id}/purchase`).
- Purchased pool numbers are funded via tenant wallet balance (`Decimal` reservation + immutable `number_purchase` ledger entry) or one-click Razorpay order creation + signature verification auto-claim. Releasing a pool number returns it cleanly to `pool_available`.
- Outbound test calls from `/crm` show exact destination, estimated cost, require explicit UI confirmation, enforce E.164 normalization, DNC check, and per-org emergency kill switch (`backend/governance.py`), and invoke `SarvamSamvaadProvider.trigger_outbound_call`.

## 3. LiveKit SIP Inbound/Outbound Separation
- Inbound and outbound SIP trunk IDs remain separated (`LIVEKIT_SIP_INBOUND_TRUNK_ID` vs `LIVEKIT_SIP_OUTBOUND_TRUNK_ID`).
- Provider callbacks verify HMAC-SHA256 signatures (`verify_sarvam_signature`), update `synced_call_store` + `usage_records`, and finalize wallet reservations idempotently (`call_settlement` keyed on call ID + event ID).
