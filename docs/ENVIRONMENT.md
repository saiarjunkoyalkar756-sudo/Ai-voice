# Environment Variables & External Prerequisites

Never commit real secrets to git. Use `.env` locally or your host's secret manager in staging/production.

## Core Security & Auth
- `ENVIRONMENT`: `development` or `production` (`production` enforces secure cookies, HSTS, mandatory `JWT_SECRET`, mandatory `INTEGRATION_ENCRYPTION_KEY`, and blocks manual test billing)
- `JWT_SECRET` / `DASHBOARD_JWT_SECRET`: High-entropy HS256 signing secret
- `INTEGRATION_ENCRYPTION_KEY`: Key used to derive the Fernet cipher for stored integration and webhook secrets
- `GOOGLE_CLIENT_ID`: Google Identity Services Web Client ID (origin must be authorized in Google Cloud Console)
- `COOKIE_SECURE`: `true` in HTTPS production

## Supabase & PostgreSQL
- `SUPABASE_URL`: Project HTTPS REST endpoint
- `SUPABASE_SERVICE_ROLE_KEY`: Server-side only; never exposed to browser JS
- `SUPABASE_ANON_KEY`: Public anon key for Supabase client auth flows when enabled
- `DATABASE_URL` / `SUPABASE_DB_URL`: Direct PostgreSQL URI used by `database/migrator.py` and transactional billing sync (`backend/billing/pg_sync.py`)

## LiveKit Voice & AI Pipeline
- `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`: LiveKit Cloud/self-hosted room & agent dispatch
- `LIVEKIT_SIP_INBOUND_TRUNK_ID`, `LIVEKIT_SIP_OUTBOUND_TRUNK_ID`: Separate SIP trunk identifiers for inbound vs outbound
- `GEMINI_API_KEY` / `GOOGLE_API_KEY`, `SONIOX_API_KEY`, `CARTESIA_API_KEY`, `SARVAM_API_KEY`: LLM/STT/TTS keys
- `COHERE_API_KEY` *(optional)*: Enables Stage-2 Cohere Rerank v2 in `backend/knowledge` (`COHERE_RERANK_MODEL` defaults to `rerank-v3.5`); falls back deterministically offline to hybrid BM25 + cross-signal reranking

## Telephony (Sarvam Samvaad / Vobiz)
- `SARVAM_SAMVAAD_API_KEY`, `SARVAM_ORG_ID`, `SARVAM_WORKSPACE_ID`, `SARVAM_APP_ID`, `SARVAM_APP_VERSION`, `SARVAM_CONNECTION_ID`
- `SARVAM_AGENT_PHONE`, `SARVAM_AGENT_PHONES`, `SARVAM_WEBHOOK_SECRET`
- **External Limitation:** Sarvam number purchases must be completed inside `indus.sarvam.ai/samvaad`; platform admins import inventory into the Voicely ₹549/mo pool (`/admin`), and tenants rent/assign numbers from `/crm?tab=numbers`.

## Billing & Payments
- `PAYMENT_PROVIDER`: `razorpay` | `stripe` | `manual` (`manual` blocked when `ENVIRONMENT=production`)
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_STARTER`, `STRIPE_PRICE_PRO`, `STRIPE_PRICE_ENTERPRISE`, `STRIPE_CURRENCY`
