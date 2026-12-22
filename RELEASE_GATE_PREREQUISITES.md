# Voicely — Release Gate Prerequisites (Manual Review Required)

> **Important:** No SQL in this document has been executed against production. Review and run in **staging** first before applying to production. Never put secret values in this document.

---

## 1. Pre-Migration Backup & Recovery Readiness (Mandatory)
> **Warning:** Production Supabase (`nxztbipouwesdiewsnkk`) is on the **Free plan** and reports **no managed automatic backups**. Before any future production DDL:
> 1. Take a logical backup via `pg_dump` (outside this repository, never committed).
> 2. Verify the dump is readable with `pg_restore --list <file>.dump`.
> 3. Confirm expected schema and tables appear in the TOC.
> 4. Store the backup securely outside the repo and document the restore target before running migrations.
> 5. **Do not** run `pg_dump` against production during staging preparation, and **do not** copy production customer data into staging (use synthetic data only).

```bash
pg_dump --format=custom --no-owner --no-privileges \
  --file="voicely_pre_release_$(date +%Y%m%d_%H%M%S).dump" \
  "$STAGING_DATABASE_URL"
pg_restore --list voicely_pre_release_*.dump | head -n 40
```

## 1B. Verification Status Levels
Clearly distinguish what has and has not been run:
1. **Static code verification:** COMPLETED (environment loaders, URL/ref extractors, migration guards, SQL files inspected).
2. **Mocked automated test verification:** COMPLETED (see latest pytest run).
3. **Read-only staging DB verification (`vusgeqnkjadwbjttkmrn`):** NOT YET PERFORMED (requires password rotation + explicit authorization).
4. **Staging migration verification:** NOT YET PERFORMED.
5. **Production release verification (`nxztbipouwesdiewsnkk`):** NOT AUTHORIZED / NOT PERFORMED.

---

## 2. Duplicate-Data Checks (Run Before Migrations)
```sql
-- Check for duplicate provider payment IDs before creating unique index
SELECT provider, provider_transaction_id, COUNT(*)
FROM billing_transactions
WHERE provider_transaction_id IS NOT NULL AND provider_transaction_id <> ''
GROUP BY provider, provider_transaction_id
HAVING COUNT(*) > 1;

-- Check existing support_tickets categories & constraints
SELECT category, COUNT(*) FROM support_tickets GROUP BY category ORDER BY category;
SELECT conname, pg_get_constraintdef(oid)
FROM pg_constraint
WHERE conrelid = 'support_tickets'::regclass;
```
Resolve any duplicate rows before proceeding to Step 3.

---

## 3. Proposed Database Migrations (Execute in Order)

### Order 1 — `dnc_list` (durable cross-worker Do-Not-Call storage)
```sql
-- UP
CREATE TABLE IF NOT EXISTS dnc_list (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  phone TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'manual',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (org_id, phone)
);
CREATE INDEX IF NOT EXISTS idx_dnc_list_org_phone ON dnc_list (org_id, phone);
ALTER TABLE dnc_list ENABLE ROW LEVEL SECURITY;
ALTER TABLE dnc_list FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS tenant_isolation_policy ON dnc_list;
CREATE POLICY tenant_isolation_policy ON dnc_list
  FOR ALL
  USING (
    current_setting('app.is_superadmin', true) = 'true'
    OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid
  )
  WITH CHECK (
    current_setting('app.is_superadmin', true) = 'true'
    OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid
  );

-- ROLLBACK
DROP POLICY IF EXISTS tenant_isolation_policy ON dnc_list;
DROP TABLE IF EXISTS dnc_list;
```
> **Tenant isolation notes:**
> - Reuses the existing `database/policies/rls_policies.sql` convention (`app.current_org_id` / `app.is_superadmin`). `'dnc_list'` is also added to `database/policies/rls_policies.sql` so future policy reapplies cover it automatically.
> - Missing/empty `app.current_org_id` evaluates `NULLIF('', '')::uuid` → `NULL`, which **fails closed** (denies access) unless `app.is_superadmin = 'true'`.
> - Backend service-role connections bypass RLS in Supabase PostgreSQL by default, so application code (`backend/campaigns/__init__.py`) must continue validating and scoping every `dnc_list` query by server-side `org_id`.
> - `idx_dnc_list_org_phone (org_id, phone)` serves both org-scoped listings (leftmost prefix) and exact DNC lookups.

### Order 2 — `billing_transactions` unique provider payment ID index
```sql
-- UP
CREATE UNIQUE INDEX IF NOT EXISTS uq_billing_tx_provider_payment_id
  ON billing_transactions (provider, provider_transaction_id)
  WHERE provider_transaction_id IS NOT NULL AND provider_transaction_id <> '';

-- ROLLBACK
DROP INDEX IF EXISTS uq_billing_tx_provider_payment_id;
```

### Order 3 — `call_logs.config_hash` (nullable; fixes `PGRST204` schema cache warnings)
```sql
-- UP
ALTER TABLE call_logs ADD COLUMN IF NOT EXISTS config_hash TEXT;

-- ROLLBACK
ALTER TABLE call_logs DROP COLUMN IF EXISTS config_hash;
```
> Must remain **nullable** so existing `call_logs` rows and legacy writers continue to succeed.

### Order 4 — `support_tickets` category constraint alignment
```sql
-- UP (only if a category CHECK constraint already exists; verify exact name and existing values from Step 2 first)
-- Preserves all existing categories ('general','billing','telephony','technical','bug') and adds 'numbers','voices'.
-- ALTER TABLE support_tickets DROP CONSTRAINT IF EXISTS support_tickets_category_check;
-- ALTER TABLE support_tickets ADD CONSTRAINT support_tickets_category_check
--   CHECK (category IN ('general','billing','telephony','technical','bug','numbers','voices'));

-- ROLLBACK
-- Revert to prior constraint definition recorded from Step 2 (ensure no rows use 'numbers' or 'voices' first).
```

### Notes on Draft Migration `012` (`provider_health_events`)
- `provider_health_events` in `database/migrations/drafts/012_voice_platform_tables.up.sql` is intentionally **platform-global** (no `org_id`), and currently has **no application readers/writers**.
- Before applying draft `012` in any environment, add `ENABLE ROW LEVEL SECURITY`, `FORCE ROW LEVEL SECURITY`, and a **superadmin-only** policy (`current_setting('app.is_superadmin', true) = 'true'`) so non-superadmin tenants cannot read raw upstream `error_message` details or spoof health rows.

### Legacy Utility Note (`re_voice_memory/migrate.py`)
- No active callers exist in the repository. It has been updated to use `resolve_supabase_config()` so it cannot silently access production during `staging` or `development`. Recommend keeping it deprecated (or archiving in a later cleanup commit with owner approval).

---

## 4. Required Environment Variables (Names Only — Never Values)
- `ENVIRONMENT` (`production` on EC2; `staging` on staging)
- `SAAS_STORAGE_BACKEND` (`supabase`)
- `STRICT_PERSISTENCE` (optional `true` outside `production`)
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- `RAZORPAY_VERIFY_FETCH` (default `true`; fetches `GET /payments/{id}` to verify `status=captured`, `order_id`, `amount`, and `currency`)
- `STT_PROVIDER` (`deepgram`)
- `ALLOW_SARVAM_STT` (keep unset/`false` until Sarvam credits are topped up)
- `ALLOW_SARVAM_TTS` (keep unset/`false` until Sarvam credits are topped up)
- `REDIS_URL` (verify Upstash connectivity — prior logs showed fallback warnings)

---

## 5. Container Dependencies (EC2 `voicely_core`)
- Install `psycopg2-binary` (resolves `No module named 'psycopg2'` warning in `backend/billing/pg_sync.py`).

---

## 6. Sensitive Git History Remediation Recommendation
The following 4 prospect CSV files were **removed from the active tree** in commit `1cabf22` and added to `.gitignore`, but **remain present in earlier Git history**:

| Path | Introduced in | Lines Removed |
|---|---|---|
| `data/prospects_clean.csv` | `6dd9c79` | 360 |
| `data/prospects_remaining_emails.csv` | `6dd9c79` | 61 |
| `data/prospects_wave1_emails.csv` | `6dd9c79` | 15 |
| `data/prospects_verified_unsent.csv` | `7573242` | 113 |

1. If the GitHub repository is public, switch visibility to **Private** immediately.
2. Only after collaborator coordination and explicit owner approval, run `git filter-repo` to purge those 4 paths from history.

---

## 7. Staging Verification Commands & Health Checks
```bash
# Backend health
curl -fsS https://api.voicelyai.in/health

# Confirm auth gate on AI Agent Studio builder
curl -s -o /dev/null -w "%{http_code}\n" https://api.voicelyai.in/api/v2/agents/builder/drafts
# Expected: 401

# Run full automated suite locally / in CI
python -m pytest tests -q --tb=short
```

---

## 8. Production Release Checklist
- [ ] Pre-migration `pg_dump` backup completed and verified.
- [ ] Duplicate-data checks returned 0 rows.
- [ ] Migrations 1–4 applied to **staging** and verified.
- [ ] `psycopg2-binary` installed in `voicely_core`.
- [ ] `ENVIRONMENT=production`, `SAAS_STORAGE_BACKEND=supabase`, `RAZORPAY_VERIFY_FETCH=true` confirmed.
- [ ] Concurrent Razorpay test webhook replay produces exactly 1 credit / invoice.
- [ ] Cross-org Exotel hangup, Voice Studio assign, and Support ticket reads return `404`.
- [ ] Deepgram STT + Cartesia `sonic-latest` TTS verified with a live browser demo call.
- [ ] GitHub repo visibility & history cleanup decision recorded by owner.
