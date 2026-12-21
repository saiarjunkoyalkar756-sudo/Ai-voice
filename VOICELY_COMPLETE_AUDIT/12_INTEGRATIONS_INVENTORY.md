# 12 — Integrations Inventory

**Audit Date:** 2026-12-19  
**Note:** "Connected?" reflects verified runtime wiring in code + non-empty config presence; external dashboards not directly queried are marked accordingly. **No secret values are shown.**

| Provider | Purpose | Connected? | Configuration Status | Cost / Tier Notes | Missing Items / Gaps |
|---|---|---|---|---|---|
| **Supabase** | Primary Postgres 17.12 DB, S3 recordings (`call-recordings`, `knowledge-files`), JWKS, Realtime | **Yes (Verified Live)** | Configured in `.env` & EC2 (`nxztbipouwesdiewsnkk`) | Free/Pro SaaS DB tier | Shared with unrelated `students`/`results_marks` & `hub_*` tables; 59 RLS `initplan` warnings |
| **Vercel** | Edge hosting & routing for `voicelyai.in`, `app.`, `crm.`, `admin.`, `status.`, `support.`, `partners.` | **Yes (Verified Live)** | `frontend/vercel.json` + `middleware.js` deployed | Hobby/Pro (Hobby restricts commercial SaaS!) | `middleware.js:124-135` shadows 9 bespoke pages; `billing.` rewrite broken; commercial hosting review needed |
| **AWS EC2** | Runs `voicely_core` (FastAPI + LiveKit Agent) & `voicely_caddy` (`3.27.169.179`) | **Yes (Verified Live)** | Docker Compose + Supervisord | **Paid** (Free trial ended — ongoing billing) | No resource limits; no automated backups; port `8081` in compose |
| **Cloudflare** | DNS, CDN, WAF, SSL/TLS | **NOT VERIFIED** | Historical setup; no CF SDK/code in repo | Free/Pro | Live DNS/WAF/proxy rules could not be queried in this read-only audit |
| **LiveKit Cloud** | WebRTC, Agents SDK, SIP Trunks, Room Composite Egress | **Yes (Configured)** | `LIVEKIT_URL`, `LIVEKIT_API_KEY/SECRET`, `SIP_TRUNK_ID`, `OUTBOUND_TRUNK_ID` set | Usage-based | `GET /api/demo-token` unauthenticated when `agent_id` omitted |
| **Razorpay** | Primary INR payment gateway (wallet top-ups, number pool, plans) | **Partial (Test Mode)** | `rzp_test_*` + `RAZORPAY_PLAN_*` set in `.env` & EC2; Test Mode modal verified | 2% transaction fee (no monthly fee) | **`RAZORPAY_WEBHOOK_SECRET` missing**; subscription flow (`create_subscription`) unwired; live KYC keys needed for prod |
| **Stripe** | International card payments & subscriptions | **No** | Code implemented (`providers.py:207-465`), all `STRIPE_*` vars missing | Transaction fee | All `STRIPE_*` credentials missing; `success_url`/`cancel_url` unvalidated |
| **Google OAuth** | Customer "Continue with Google" SSO | **Broken in Code** | `GOOGLE_CLIENT_ID` set | Free | **`ui_server.py:847` `NameError` (`data` vs `body`)**; live OAuth origins `NOT VERIFIED` |
| **Gemini (LLM & TTS)** | Primary conversational LLM (`gemini-3.5-flash-lite`/`2.5-flash`) & TTS (`gemini-3.1-flash-tts-preview`) | **Yes (Configured)** | `GEMINI_API_KEY` & `GOOGLE_API_KEY` set | Pay-as-you-go API | Model default mismatch (`2.5-flash` vs `3.5-flash-lite`) |
| **Sarvam AI (STT/TTS/Samvaad)** | Indian STT (`saaras:v3`), TTS (`bulbul:v3`), Samvaad telephony | **Yes (Configured)** | `SARVAM_API_KEY`, `SARVAM_SAMVAAD_*` set | Usage-based | `stt_provider.py:154` forces Sarvam STT by default (`FORCE_SARVAM_STT=1`); **`SARVAM_WEBHOOK_SECRET` missing** |
| **Soniox** | Real-time multilingual STT (`stt-rt-v5`) | **Partial** | `SONIOX_API_KEY` set | Usage-based | Overridden by `FORCE_SARVAM_STT=1`; endpoint delay clamped `500..3000ms` |
| **Cartesia** | Low-latency TTS (`sonic-3.5`) & voice clone UUIDs | **Yes (Configured)** | `CARTESIA_API_KEY` set | Usage-based | End-user voice cloning upload UI/API not built |
| **Twilio** | SIP/PSTN calling, SMS, WhatsApp fallback | **Yes (Configured)** | `TWILIO_ACCOUNT_SID`, `AUTH_TOKEN`, `API_KEY_*`, numbers set | Usage-based | `whatsapp-connect.js` shows Twilio Import as "Coming soon" |
| **Telnyx** | Alternative SIP/telephony provider | **Configured** | `TELNYX_API_KEY` set | Usage-based | Less tested than LiveKit SIP / Twilio |
| **Vobiz** | Indian SIP trunking | **No** | Code in `setup_bidirectional_trunk.py` & `telephony` | Paid SIP | All `VOBIZ_*` env vars missing |
| **DeepSeek** | Post-call summarization & memory extraction (`secondary_llm.py`) | **No** | Code wired (`deepseek-v4-flash`) | Usage-based | **`DEEPSEEK_API_KEY` missing** in `.env` |
| **Groq / OpenAI / Anthropic / Deepgram / ElevenLabs** | Optional fallback LLM/STT/TTS providers | **No / Partial** | `GROQ_API_KEY` set; others missing; `elevenlabs` missing from `requirements.txt` | Usage-based | Only Groq key present |
| **Inworld & Smallest AI** | Real-time caller age/gender/emotion profiling (`speaker_profiler.py`) | **Configured** | `INWORLD_API_KEY`, `SMALLEST_API_KEY` set | Usage-based | Disabled unless `SPEAKER_PROFILING_ENABLED` active |
| **Fish Audio** | Alternative TTS | **No (Unwired)** | `FISH_AUDIO_API_KEY` set in `.env` | Usage-based | **Not referenced in `tts_provider.py`** |
| **Upstash Redis** | KV memory cache (`re_voice_memory/kv_store.py`) & rate limit store | **Yes (Configured)** | `REDIS_URL`, `UPSTASH_REDIS_REST_*` set | Free/Pay-as-you-go | Auth `SessionManager` & `AuthRateLimiter` do NOT use Redis yet |
| **SMTP Email** | Verification emails & OTP login/reset (`email_service.py`) | **Yes (Configured)** | `SMTP_*` (6 vars) set in `.env` & EC2 | External mail server | `post_call_handler.py:105-109` email action is still stubbed |
| **Cal.com** | Appointment scheduling (`calendar_tools.py`) | **Partial** | `CAL_API_KEY` set | Free/Pro | `CAL_EVENT_TYPE_ID` missing |
| **WhatsApp (Baileys Sidecar)** | WhatsApp session & chat (`whatsapp_routes.py`) | **No** | Python routes exist; `whatsapp-service` container missing from `Ai-voice/` | Self-hosted | Sidecar source missing from repo; `WHATSAPP_*` env vars unset locally |
| **CRM Connectors (HubSpot, Salesforce, Zoho, Slack, etc.)** | External CRM sync (`backend/integrations/__init__.py`) | **Partial** | Encrypted credential storage (`INTEGRATION_ENCRYPTION_KEY`) | Customer-supplied | `INTEGRATION_ENCRYPTION_KEY` missing in local `.env`; several UI cards are "Coming soon" |
| **Sentry / Prometheus / OTel** | Error tracking & metrics | **No / Partial** | Packages in `requirements.txt`; `/metrics` in `ui_server.py` | Free/Paid | `SENTRY_DSN` & `METRICS_PORT` unset |
