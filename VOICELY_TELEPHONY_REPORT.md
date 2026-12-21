# VOICELY TELEPHONY REPORT

**Date:** 2026-12-19  
**Scope:** `backend/telephony/__init__.py`, `backend/webhooks/__init__.py`, LiveKit SIP, Sarvam Samvaad, Twilio, Telnyx, Exotel.

## Summary
- **Exotel (`ExotelProvider`)**: Implemented credential validation, `health_check()` (`GET /v1/Accounts/{EXOTEL_ACCOUNT_SID}.json`), `trigger_outbound_call()`, `hangup_call()`, `GET /api/v2/telephony/exotel/health`, `POST /api/v2/telephony/exotel/outbound`, `POST /api/v2/telephony/exotel/calls/{call_sid}/hangup`, and webhooks `POST /api/v2/webhooks/exotel/inbound` & `/status` (duration metering + recording URL + `call.completed` event).
- **Manual Configuration Needed for Live Exotel**: Set `EXOTEL_ACCOUNT_SID` and `EXOTEL_CALLER_ID` (and optional `EXOTEL_WEBHOOK_SECRET`) in `.env`.
- **No real outbound calls were placed during testing.**
