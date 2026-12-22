# Voicely — Isolated Staging Environment Setup & Baseline Migration Guide

> **Safety Rule:** Production Supabase project **`nxztbipouwesdiewsnkk`** (`ap-northeast-2`) is strictly off-limits for staging work. Never copy production customer data, credentials, or phone numbers into staging.

---

## 1. Known Project Identities & Required Environment Variables (Names Only)
- **Production (OFF-LIMITS):** `nxztbipouwesdiewsnkk` (`ap-northeast-2`, Free plan — no managed backups)
- **Staging (isolated):** `vusgeqnkjadwbjttkmrn` (`voicely-staging`, `ap-northeast-2`, fresh empty DB)

Create a separate local `.env.staging` (gitignored, never committed) with values from **`voicely-staging` (`vusgeqnkjadwbjttkmrn`)** only. If a staging database password was ever exposed in chat or logs, **rotate it in Supabase Dashboard → Project Settings → Database** before populating `.env.staging`.

- `ENVIRONMENT=staging`
- `SAAS_STORAGE_BACKEND=supabase`
- `STAGING_SUPABASE_URL` *(must be `https://vusgeqnkjadwbjttkmrn.supabase.co`)*
- `STAGING_SUPABASE_SERVICE_ROLE_KEY` *(staging service-role key only)*
- `STAGING_DATABASE_URL` *(staging Postgres URI only — direct `db.vusgeqnkjadwbjttkmrn.supabase.co:5432/postgres` or pooler `postgres.vusgeqnkjadwbjttkmrn@aws-0-ap-northeast-2.pooler.supabase.com:(5432|6543)/postgres`)*
- `PRODUCTION_SUPABASE_PROJECT_REF=nxztbipouwesdiewsnkk` *(deny-list guard)*

**Local development default:** Keep `SAAS_STORAGE_BACKEND=memory` in local `.env` so local runs never touch production.

---

## 2. How Environment Isolation Is Enforced
- **`resolve_supabase_config()`** ([backend/supabase_store.py](backend/supabase_store.py)):
  - In `staging`, **requires** valid `STAGING_SUPABASE_URL` (`https://<ref>.supabase.co`) and `STAGING_SUPABASE_SERVICE_ROLE_KEY`, **never** falls back to `SUPABASE_*`, and rejects `nxztbipouwesdiewsnkk`.
  - In `development` with `SAAS_STORAGE_BACKEND=supabase`, rejects `nxztbipouwesdiewsnkk` unless `ALLOW_PROD_SUPABASE_IN_DEV=true`.
- **`resolve_database_dsn()`** ([backend/supabase_store.py](backend/supabase_store.py)):
  - Used by `backend/billing/pg_sync.py` and `backend/billing/store.py`.
  - In `staging`, reads **only** `STAGING_DATABASE_URL` (never `DATABASE_URL`) and validates it via `assert_safe_for_migrations()`.
  - In `development`, rejects `nxztbipouwesdiewsnkk` unless `ALLOW_PROD_SUPABASE_IN_DEV=true`.
- **`assert_safe_for_migrations()`** ([backend/supabase_store.py](backend/supabase_store.py)):
  - Called before `_connect()` in both `database/migrator.py::apply_up()` and `apply_down()`.
  - Enforces `ENVIRONMENT=staging`, valid Supabase API URL, valid direct/pooler Postgres URL (scheme, host, port `5432`/`6543`, `/postgres` DB, non-empty unambiguous username), exact `url_ref == db_ref`, and rejects `nxztbipouwesdiewsnkk`.
- **`re_voice_memory/migrate.py`**:
  - Uses `resolve_supabase_config()` instead of reading `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` directly.

---

## 3. Bringing Staging to Production Schema Baseline (`011`) — Schema Only, Zero Prod Data
Once your new staging Supabase project is created and `assert_safe_for_migrations()` passes, apply the repo migrations in exact order:

1. `database/migrations/001_tenancy_users_memberships.up.sql`
2. `database/migrations/002_tenant_scope_existing_tables.up.sql`
3. `database/migrations/003_saas_core_tables.up.sql`
4. `database/migrations/004_client_crm_persistence.up.sql`
5. `database/migrations/005_whatsapp_tables.up.sql`
6. `database/migrations/006_crm_integrations.up.sql`
7. `database/migrations/007_billing_payments_ledger.up.sql`
8. `database/migrations/008_platform_security_and_saas_parity.up.sql`
9. `database/migrations/009_sarvam_number_pool_marketplace.up.sql`
10. `database/migrations/drafts/010_partners_and_support.up.sql`
11. `database/migrations/drafts/011_crm_entities_and_admin_hardening.up.sql`

Then apply the additive release-gate migrations from [RELEASE_GATE_PREREQUISITES.md](RELEASE_GATE_PREREQUISITES.md):
1. `dnc_list` table + `UNIQUE (org_id, phone)` + RLS
2. `uq_billing_tx_provider_payment_id` partial unique index
3. `call_logs.config_hash`
4. `support_tickets` category check alignment (`numbers`, `voices`)

*(Note: `drafts/012_voice_platform_tables.up.sql` is separate and not yet applied in production — test independently after `011` baseline matches.)*
