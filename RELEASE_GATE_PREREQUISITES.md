# Voicely — Release Gate Prerequisites (Manual Review Required)

> **Important:** No SQL in this document has been executed against production. Review and run in **staging** first before applying to production. Never put secret values in this document.

---

## 1. Pre-Migration Backup (Mandatory)
Take a logical backup before running any DDL in staging or production:
```bash
pg_dump --format=custom --no-owner --no-privileges \
  --file="voicely_pre_release_$(date +%Y%m%d_%H%M%S).dump" \
  "$DATABASE_URL"
```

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
  org_id UUID NOT NULL,
  phone TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'manual',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (org_id, phone)
);
CREATE INDEX IF NOT EXISTS idx_dnc_list_org_phone ON dnc_list (org_id, phone);
ALTER TABLE dnc_list ENABLE ROW LEVEL SECURITY;

-- ROLLBACK
DROP TABLE IF EXISTS dnc_list;
```

### Order 2 — `billing_transactions` unique provider payment ID index
```sql
-- UP
CREATE UNIQUE INDEX IF NOT EXISTS uq_billing_tx_provider_payment_id
  ON billing_transactions (provider, provider_transaction_id)
  WHERE provider_transaction_id IS NOT NULL AND provider_transaction_id <> '';

-- ROLLBACK
DROP INDEX IF EXISTS uq_billing_tx_provider_payment_id;
```

### Order 3 — `call_logs.config_hash` (fixes `PGRST204` schema cache warnings)
```sql
-- UP
ALTER TABLE call_logs ADD COLUMN IF NOT EXISTS config_hash TEXT;

-- ROLLBACK
ALTER TABLE call_logs DROP COLUMN IF EXISTS config_hash;
```

### Order 4 — `support_tickets` category constraint alignment
```sql
-- UP (only if a category CHECK constraint already exists; verify name from Step 2)
-- ALTER TABLE support_tickets DROP CONSTRAINT IF EXISTS support_tickets_category_check;
-- ALTER TABLE support_tickets ADD CONSTRAINT support_tickets_category_check
--   CHECK (category IN ('general','billing','telephony','technical','bug','numbers','voices'));

-- ROLLBACK
-- Revert to prior constraint definition recorded from Step 2.
```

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
