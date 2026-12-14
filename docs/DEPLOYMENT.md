# Voicely SaaS — Production Deployment, Provider Setup, Backup & Rollback Guide

## 1. Environment Configuration
1. Copy `.env.example` to `.env` and populate all production secrets via a secrets manager or host environment variables. Never commit `.env`.
2. Required production security settings:
   - `ENVIRONMENT=production`
   - `DISABLE_AUTH=false`
   - `ALLOW_PUBLIC_REGISTRATION=false` (unless open self-signup is intended)
   - `JWT_SECRET` (strong 64+ hex characters; rotate periodically)
   - `INTEGRATION_ENCRYPTION_KEY` (dedicated Fernet key derivation secret)
   - `ALLOWED_ORIGINS=https://app.yourdomain.com` (strict HTTPS origins only)
   - `KB_ALLOWED_DOMAINS=docs.yourdomain.com` (restrict SSRF URL ingest in production)
   - `WHATSAPP_INTERNAL_SECRET` & `INTERNAL_METRICS_SECRET` (required internal HMAC/bearer secrets)

## 2. Database Migrations, RLS & Rollback (`001` through `008`)
```bash
# Inspect all paired up/down migrations
python database/migrator.py list

# Apply all pending migrations and PostgreSQL RLS policies
DATABASE_URL="$DATABASE_URL" python database/migrator.py up

# Roll back N migrations safely without touching earlier data
DATABASE_URL="$DATABASE_URL" python database/migrator.py down --steps 1
```
- Set `SAAS_STORAGE_BACKEND=supabase` in production (after running `001`–`008` and applying `database/policies/rls_policies.sql`).
- Keep `SAAS_STORAGE_BACKEND=memory` when running isolated unit/workflow tests.
- All billing wallet mutations sync to PostgreSQL with `SELECT ... FOR UPDATE` row locking via `backend/billing/pg_sync.py`.

## 3. Provider Setup Guides
### Google Identity Services (OAuth)
1. Configure an OAuth 2.0 Web Client ID in Google Cloud Console.
2. Restrict Authorized JavaScript Origins strictly to your production HTTPS domain (`https://app.yourdomain.com`).
3. Set `GOOGLE_CLIENT_ID` in `.env`. Never put client secrets into frontend bundles.

### Sarvam Samvaad Telephony
1. Purchase or provision your outbound/inbound DID numbers in the Sarvam Console (Voicely imports already-owned numbers and does not fake DID purchases).
2. Configure `SARVAM_SAMVAAD_API_KEY`, `SARVAM_ORG_ID`, `SARVAM_WORKSPACE_ID`, `SARVAM_APP_ID`, `SARVAM_APP_VERSION`, `SARVAM_CONNECTION_ID`, and `SARVAM_WEBHOOK_SECRET`.
3. Point your Sarvam webhook callback to `https://app.yourdomain.com/api/v2/webhooks/sarvam` with HMAC signature headers (`Sarvam-Signature`, `Sarvam-Timestamp`).

### LiveKit WebRTC & SIP
1. Set `LIVEKIT_URL=wss://...`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, and `LIVEKIT_AGENT_NAME`.
2. Ensure `/api/demo-token` works for zero-carrier-cost WebRTC browser rehearsal.

### Stripe / Razorpay Billing Webhooks
1. Set `PAYMENT_PROVIDER=stripe` (or `razorpay`).
2. For Stripe: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_STARTER`, `STRIPE_PRICE_PRO`, `STRIPE_PRICE_ENTERPRISE`, `STRIPE_CURRENCY`. Webhook URL: `https://app.yourdomain.com/api/webhooks/stripe`.
3. For Razorpay: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`. Webhook URL: `https://app.yourdomain.com/api/webhooks/razorpay`.

## 4. Backup, Restore & Health Monitoring
- **Postgres Backups:** Run daily automated `pg_dump --format=custom --no-owner "$DATABASE_URL"` snapshots to encrypted object storage and verify restore weekly against a staging database.
- **Health & Monitoring Probes:**
  - `GET /health` — liveness probe (`status: ok | degraded`)
  - `GET /ready` — readiness probe verifying DB + frontend assets
  - `GET /metrics` — Prometheus metrics (protected by `require_superadmin`)
- **Running Docker Compose:**
  ```bash
  docker compose up -d --build
  ```
  - Client CRM Workspace: `/crm`
  - Platform Admin Console: `/admin`
  - Superadmin KB Compiler: `/admin/compiler`
