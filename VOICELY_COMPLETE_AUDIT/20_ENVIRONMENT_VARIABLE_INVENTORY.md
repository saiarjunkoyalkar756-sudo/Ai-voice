# 20 — Environment Variable Inventory

**Audit Date:** 2026-12-19  
**Security Rule:** Variable names, code usage, requirement level, and presence status ONLY. **Zero secret values are included.**  
**Local `.env` Hygiene Note:** Local `Ai-voice/.env` contains 2 stray malformed tokens (`nu` on line 36, `is` on line 46).

---

## 1. Core, Security, Auth & Edge
| Variable | Used In | Req / Opt | Local `.env` | EC2 `.env` |
|---|---|---|---|---|
| `ENVIRONMENT` | `ui_server.py:44`, `auth.py`, `providers.py` | Optional (`production` in prod) | SET (`development`) | SET (`production`) |
| `JWT_SECRET` | `auth.py:137-144` | **REQUIRED** | MISSING | SET |
| `DASHBOARD_USERNAME` | `org_store.py`, `env_manager.py:120` | Recommended | MISSING | SET |
| `DASHBOARD_PASSWORD` | `org_store.py`, `env_manager.py:121` | Recommended | MISSING | SET |
| `API_SETTINGS_PASSWORD` | `dashboard_routes.py`, `env_manager.py:123` | Optional | MISSING | NOT VERIFIED |
| `DISABLE_AUTH` | `auth.py:133-134` | Optional (must be unset/false in prod) | MISSING | NOT VERIFIED |
| `ALLOW_PUBLIC_REGISTRATION` | `org_routes.py:212` | Optional | MISSING | SET |
| `ALLOWED_ORIGINS` | `ui_server.py:102`, `backend/billing/routes.py:79` | **REQUIRED in prod** | MISSING | SET |
| `AUTH_COOKIE_DOMAIN` | `auth.py:60-72` | Optional | MISSING | SET |
| `GOOGLE_CLIENT_ID` | `ui_server.py:797`, `backend/auth/__init__.py` | Required for Google SSO | SET | SET |
| `INTEGRATION_ENCRYPTION_KEY` | `backend/integrations/__init__.py:54-60` | **REQUIRED in prod** | MISSING | NOT VERIFIED |
| `INTERNAL_METRICS_SECRET` | `ui_server.py:3445` | Optional | MISSING | NOT VERIFIED |
| `WHATSAPP_INTERNAL_SECRET` | `whatsapp_routes.py:122`, `whatsapp_chat_routes.py:211` | Required if WhatsApp enabled | MISSING | SET |
| `GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_GA_ID`, `KB_ALLOWED_DOMAINS`, `DASHBOARD_RATE_LIMIT_BACKEND`, `CLIENT_ID`, `LOG_LEVEL` | `.env.example`, `seo_build.mjs`, `secrets_manager.py` | Optional | Only `LOG_LEVEL` SET | Only `LOG_LEVEL` SET |

## 2. Database, Supabase, Storage & Redis
| Variable | Used In | Req / Opt | Local `.env` | EC2 `.env` |
|---|---|---|---|---|
| `DATABASE_URL` | `database/migrator.py`, `backend/billing/pg_sync.py:22` | **REQUIRED** | SET | SET (synced) |
| `SAAS_STORAGE_BACKEND` | `backend/supabase_store.py:44` | **REQUIRED (`supabase`)** | SET | SET (synced) |
| `SUPABASE_URL`, `SUPABASE_KEY`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_JWKS_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `db.py`, `agents_db.py`, `backend/supabase_store.py` | **REQUIRED** | ALL SET | ALL SET |
| `SUPABASE_S3_ACCESS_KEY`, `SUPABASE_S3_SECRET_KEY`, `SUPABASE_S3_ENDPOINT`, `SUPABASE_S3_REGION` | `recording.py:22-25` | Required for call recordings | ALL SET | ALL SET |
| `SUPABASE_DB_SCHEMA`, `SUPABASE_BUCKET`, `SUPABASE_RECORDINGS_BUCKET` | `recording.py:28-29`, `.env.example` | Optional | MISSING | NOT VERIFIED |
| `REDIS_URL`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | `re_voice_memory/kv_store.py`, `phone_utils.py` | Recommended | ALL SET | ALL SET |
| `PLATFORM_REDIS_URL` | `.env.example:72` | Optional | MISSING | NOT VERIFIED |

## 3. LiveKit, SIP & Telephony
| Variable | Used In | Req / Opt | Local `.env` | EC2 `.env` |
|---|---|---|---|---|
| `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `LIVEKIT_AGENT_NAME`, `LIVEKIT_SIP_DOMAIN` | `agent.py`, `livekit_api_client.py`, `recording.py` | **REQUIRED** | ALL SET | ALL SET |
| `SIP_TRUNK_ID`, `OUTBOUND_TRUNK_ID`, `SIP_DISPATCH_RULE_ID` | `engine/agent_runtime.py:315`, `setup_bidirectional_trunk.py` | Required for SIP | ALL SET | ALL SET |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_CALLER_ID`, `TWILIO_OUTBOUND_NUMBER`, `TWILIO_API_KEY_SID`, `TWILIO_API_KEY_SECRET` | `backend/telephony/__init__.py`, `twilio_template.py` | Optional (Twilio) | ALL SET | ALL SET |
| `TELNYX_API_KEY` | `backend/telephony/__init__.py` | Optional (Telnyx) | SET | SET |
| `SARVAM_SAMVAAD_API_KEY`, `SARVAM_ORG_ID`, `SARVAM_WORKSPACE_ID`, `SARVAM_APP_ID`, `SARVAM_APP_VERSION`, `SARVAM_CONNECTION_ID`, `SARVAM_AGENT_PHONE`, `SARVAM_AGENT_PHONES` | `backend/telephony/__init__.py` | Optional (Sarvam telephony) | ALL SET | ALL SET (synced) |
| `SARVAM_WEBHOOK_SECRET` | `backend/webhooks/__init__.py` | **REQUIRED for Sarvam webhooks** | MISSING | MISSING |
| `VOBIZ_SIP_DOMAIN`, `VOBIZ_USERNAME`, `VOBIZ_PASSWORD`, `VOBIZ_AUTH_ID`, `VOBIZ_AUTH_TOKEN`, `VOBIZ_OUTBOUND_NUMBER`, `VOBIZ_TRUNK_ID`, `VOBIZ_INBOUND_TRUNK_ID` | `env_manager.py:81-84` | Optional (Vobiz) | ALL MISSING | NOT VERIFIED |

## 4. AI (LLM / STT / TTS / Profiling)
| Variable | Used In | Req / Opt | Local `.env` | EC2 `.env` |
|---|---|---|---|---|
| `GEMINI_API_KEY`, `GOOGLE_API_KEY` | `gemini_llm.py`, `gemini_tts.py` | **REQUIRED (Primary LLM/TTS)** | SET | SET |
| `SARVAM_API_KEY`, `STT_PROVIDER` | `stt_provider.py`, `tts_stream.py` | Required if Sarvam STT/TTS | SET | SET |
| `SONIOX_API_KEY` | `stt_provider.py:41`, `stt_soniox.py` | Optional (Soniox STT) | SET | SET |
| `CARTESIA_API_KEY` | `cartesia_tts.py`, `tts_provider.py` | Optional (Cartesia TTS) | SET | SET |
| `GROQ_API_KEY`, `INWORLD_API_KEY`, `SMALLEST_API_KEY`, `FISH_AUDIO_API_KEY` | `speaker_profiler.py`, `.env.example` | Optional (`FISH_AUDIO` unwired) | ALL SET | ALL SET |
| `DEEPSEEK_API_KEY` | `secondary_llm.py:22` | Recommended (post-call summary/memory) | **MISSING** | NOT VERIFIED |
| `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `DEEPGRAM_API_KEY`, `TTS_PROVIDER`, `LLM_PROVIDER`, `CARTESIA_TTS_MODEL` | `env_manager.py`, `.env.example` | Optional | MISSING | NOT VERIFIED |

## 5. Billing, Email, Calendar & Observability
| Variable | Used In | Req / Opt | Local `.env` | EC2 `.env` |
|---|---|---|---|---|
| `PAYMENT_PROVIDER`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_PLAN_STARTER`, `RAZORPAY_PLAN_PRO`, `RAZORPAY_PLAN_ENTERPRISE` | `backend/billing/providers.py`, `routes.py` | **REQUIRED for Razorpay** | ALL SET (`rzp_test_*`) | ALL SET (synced) |
| `RAZORPAY_WEBHOOK_SECRET` | `backend/billing/providers.py:483,660` | **REQUIRED for Razorpay webhooks** | **MISSING** | **MISSING** |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_*`, `STRIPE_CURRENCY` | `backend/billing/providers.py:217-231` | Optional (Stripe) | ALL MISSING | NOT VERIFIED |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_EMAIL`, `SMTP_FROM_NAME` | `email_service.py` | Required for verification/OTP emails | ALL SET | ALL SET (synced) |
| `CAL_API_KEY` | `calendar_tools.py` | Optional | SET | SET |
| `SENTRY_DSN`, `METRICS_PORT`, `NOTIFY_EMAIL`, `AGENT_NOTIFICATION_URL` | `engine/agent_runtime.py`, `re_voice_memory/metrics.py` | Recommended for prod observability | ALL MISSING | NOT VERIFIED |
| `DEFAULT_AGENT_ID` | `ui_server.py`, `env_manager.py:126` | Optional | SET | SET |
