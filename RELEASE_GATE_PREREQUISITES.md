# Voicely — Release Gate Prerequisites (Manual Review Required)

> **Important:** No SQL in this document has been executed against production. Review and run in staging first before applying to production.

## 1. Proposed Database Migrations (Supabase / Postgres)

### A. `billing_transactions` — Cross-worker uniqueness for provider payment IDs
```sql
-- UP
CREATE UNIQUE INDEX IF NOT EXISTS uq_billing_tx_provider_payment_id
  ON billing_transactions (provider, provider_transaction_id)
  WHERE provider_transaction_id IS NOT NULL AND provider_transaction_id <> '';

-- ROLLBACK
DROP INDEX IF EXISTS uq_billing_tx_provider_payment_id;
```

### B. `dnc_list` — Durable cross-worker Do-Not-Call storage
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

### C. `call_logs.config_hash` — Fixes `PGRST204` schema cache warnings
```sql
-- UP
ALTER TABLE call_logs ADD COLUMN IF NOT EXISTS config_hash TEXT;

-- ROLLBACK
ALTER TABLE call_logs DROP COLUMN IF EXISTS config_hash;
```

### D. `support_tickets` — Category check constraint alignment
Ensure the `category` constraint (if present) permits:
`general`, `billing`, `telephony`, `technical`, `bug`, `numbers`, `voices`.

```sql
-- Example (inspect existing constraint name first via \d support_tickets):
-- ALTER TABLE support_tickets DROP CONSTRAINT IF EXISTS support_tickets_category_check;
-- ALTER TABLE support_tickets ADD CONSTRAINT support_tickets_category_check
--   CHECK (category IN ('general','billing','telephony','technical','bug','numbers','voices'));
```

---

## 2. Environment Variables Required (Names Only — Never Values)

- `ENVIRONMENT` (`production` on EC2)
- `SAAS_STORAGE_BACKEND` (`supabase` on EC2)
- `STRICT_PERSISTENCE` (optional `true` to enforce fail-closed persistence outside `production`)
- `ALLOW_SARVAM_STT` (keep unset/`false` until Sarvam credits are replenished)
- `ALLOW_SARVAM_TTS` (keep unset/`false` until Sarvam credits are replenished)
- `STT_PROVIDER` (`deepgram`)
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- `REDIS_URL` (verify Upstash connectivity — logs showed `Redis unavailable` fallback)

---

## 3. Container Dependencies (EC2 `voicely_core`)
- Install `psycopg2-binary` (resolves `No module named 'psycopg2'` warning in `backend/billing/pg_sync.py`).

---

## 4. Sensitive Git History Remediation Recommendation

The following 4 prospect CSV files were **removed from the active tree** in commit `1cabf22` and added to `.gitignore`, but **remain present in earlier Git history**:

| Path | Introduced in | Lines Removed in `1cabf22` |
|---|---|---|
| `data/prospects_clean.csv` | `6dd9c79` | 360 |
| `data/prospects_remaining_emails.csv` | `6dd9c79` | 61 |
| `data/prospects_wave1_emails.csv` | `6dd9c79` | 15 |
| `data/prospects_verified_unsent.csv` | `7573242` | 113 |

### Recommended Actions (Requires Explicit Owner Approval)
1. **Immediate:** If the GitHub repository is public, switch repository visibility to **Private** immediately.
2. **History cleanup:** Only after coordinating with all collaborators, run `git filter-repo` to purge the 4 paths from history, then force-push all branches/tags.
3. **Do NOT** assume deleting from `HEAD` removes exposure from a public repository's commit history or forks.

---

## 5. Staging Validation Checklist
1. Apply the additive SQL migrations above to a **staging** database.
2. Verify `api_key_store`, `dnc_list`, `support_tickets`, and `billing_transactions` fail closed (`503`/blocked) when Supabase is unreachable in `ENVIRONMENT=production`.
3. Confirm concurrent Razorpay test webhooks produce exactly 1 wallet credit / invoice.
4. Confirm cross-org Exotel hangup, Voice Studio assign, and Support ticket reads return `404`.
5. Confirm Deepgram STT + Cartesia `sonic-latest` TTS handle a full multi-turn browser demo call with zero `402` errors and zero `PROMPT-COMPILE` truncation.
