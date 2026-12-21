# 08 — AI Voice Engine and Telephony Audit

**Audit Date:** 2026-12-19  
**Core Files:** `agent.py`, `engine/agent_runtime.py`, `stt_*.py`, `tts_*.py`, `gemini_*.py`, `cartesia_tts.py`, `recording.py`, `post_call_handler.py`, `re_voice_memory/`, `setup_bidirectional_trunk.py`

---

## 1. Voice Engine & Pipeline Architecture

- **Worker Entry (`agent.py:32-62`, `supervisord.conf:15-16`):** Launches LiveKit `cli.run_app(WorkerOptions(...))` with `AGENT_NUM_IDLE_PROCESSES` (default `4`, max `16`). `worker_pool.py` (default `15` workers) exists but is unused by `supervisord.conf`.
- **Runtime (`engine/agent_runtime.py:1-4722`):**
  - `AgentTools` (`:865-1521`): 11 LLM function tools (`transfer_call`, `end_call`, `save_booking_intent`, `check_availability`, `get_business_hours`, `schedule_viewing`, `send_listing`, `capture_offer_intent`, `log_objection`, `check_price_history`, `escalate_to_agent`).
  - `VoiceAgentAssistant` (`:1527-2674`): Compiles 7-layer budgeted prompt (`prompt_compiler.py`), tees audio to `speaker_profiler.py` (Inworld/Smallest AI), runs `llm_node` with dynamic temperature + `tiered_llm_stream` (`llm_tiered_guard.py`: 1500ms soft retry, 3000ms hard cap), and `tts_node` with `IndicSentenceTokenizer`, `greeting_cache`/`reply_cache`, and PCM frame generation.
  - `AgentSession` (`:3270-3340`): Uses `TurnHandlingOptions(turn_detection="stt")`, `PreemptiveGenerationOptions(enabled=True)`, and LiveKit `BVC()` noise cancellation.
  - `unified_shutdown_hook` (`:3979-4695`): Stops recording egress (5s wait), triggers `N8N_WEBHOOK_URL`, generates `raw.md`, runs `re_voice_memory` extract/dream, exports `turn_metrics`, saves `call_logs` (`db.save_call_log`), and backfills `call_transcripts`.

---

## 2. End-to-End Call Flow & Implementation Status

```text
Customer -> Dashboard (/crm or /api/call/single) -> LiveKit API Dispatch / Sarvam Samvaad
  -> Voice Agent (agent_runtime.py) -> Telephony SIP Trunk (LiveKit/Vobiz/Twilio/Telnyx)
  -> STT (Sarvam / Soniox) -> LLM (Gemini / DeepSeek fallback) -> TTS (Gemini / Cartesia / Sarvam)
  -> Audio Call + S3 Recording (Supabase S3) -> Shutdown Hook -> call_logs + call_transcripts + Webhook -> Dashboard
```

| Stage | Implementation Status | Evidence & Issues |
|---|---|---|
| **Inbound SIP** | **Implemented** | `setup_bidirectional_trunk.py` (`3hut7r5rhrj.sip.livekit.cloud`, `call-*` prefix) -> `entrypoint` |
| **Outbound SIP (LiveKit / Twilio)** | **Implemented** | `ui_server.py:/api/call/single:3005` -> `_perform_outbound_sip_dial` (`agent_runtime.py:412-496`), retries once on SIP 486/600 |
| **Outbound (Sarvam Samvaad)** | **Implemented** | `backend/telephony/__init__.py:802-865` + `backend/webhooks/__init__.py` |
| **WebRTC Browser Demo** | **Implemented (Auth Bug)** | `ui_server.py:/api/demo-token:3306` — **unauthenticated when `agent_id` omitted** |
| **STT** | **Implemented (Config Drift)** | `stt_provider.py:154` defaults `FORCE_SARVAM_STT="1"` (overrides Soniox); clamps Soniox `max_endpoint_delay_ms` to `500..3000` (`:180`) |
| **LLM** | **Implemented** | `gemini_llm.py` (`gemini-3.5-flash-lite` / `2.5-flash`) + `secondary_llm.py` (`deepseek-v4-flash`, **Note: `DEEPSEEK_API_KEY` missing in `.env`**) |
| **TTS** | **Implemented** | `gemini_tts.py` (`gemini-3.1-flash-tts-preview`, multi-key rotation), `cartesia_tts.py` (`sonic-3.5`), `tts_stream.py` (`bulbul:v3` REST PCM fallback). **Fish Audio** key in `.env` is unwired |
| **Voice Cloning** | **Partial (ID-only)** | `cartesia_tts.py:94-127` resolves pre-created Cartesia voice UUIDs; no end-user audio upload/cloning API or UI |
| **Call Recording & Transcripts** | **Implemented** | `recording.py:91-179` -> LiveKit `RoomCompositeEgressRequest` -> Supabase S3 `recordings/{room}.ogg` -> `/api/calls/{id}/recording` |
| **Post-Call Actions** | **Partial** | Webhook delivery works (`post_call_handler.py:61`); **Email action (`:105-109`) is stubbed** (`"(SMTP integration pending)"`) |
| **Usage / Minute Billing** | **Partial (Wiring Gap)** | Sarvam webhooks call `record_call_usage` (`backend/webhooks/__init__.py:400`); **LiveKit `unified_shutdown_hook` skips `usage_worker` / `finalize_call_charge`** |

---

## 3. Concurrency, Reliability & Operational Risks

- **Concurrency:**
  - Voice worker supports `1..16` idle processes (`agent.py:32-62`), bulk dialer throttles `1..20` concurrent calls (`ui_server.py:3156`), and `active_calls.py` tracks live rooms.
  - **Bottleneck:** `ui_server.py` runs with `--workers 1` (`supervisord.conf:28`) and stores active billing/rate-limit/session state in RAM, limiting horizontal scaling.
- **Resilience:**
  - Strong per-provider circuit breakers & `DeadAirGuard` (`circuit_breaker.py:1-648`), LLM soft/hard TTFT guards (`1500ms`/`3000ms`), and Supabase 3x retry + `PGRST204` fallback (`db.py:40-56`).
- **Operational Risks:**
  - `DEEPSEEK_API_KEY` is missing in `.env`, disabling DeepSeek post-call memory extraction/summarization fallback (`secondary_llm.py:22`).
  - `VOBIZ_*` and `SARVAM_WEBHOOK_SECRET` are missing in `.env`.
  - `scripts/canary_rollout.sh:23` runs `docker compose restart agent` (invalid service name).
