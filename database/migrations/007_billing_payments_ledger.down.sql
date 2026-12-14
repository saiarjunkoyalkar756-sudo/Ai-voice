-- 007_billing_payments_ledger.down.sql
-- Roll back billing/payments/wallet/ledger schema changes non-destructively where tables existed before.

DROP TRIGGER IF EXISTS trg_billing_ledger_immutable ON billing_ledger;
DROP FUNCTION IF EXISTS prevent_billing_ledger_mutation();

DROP TABLE IF EXISTS billing_audit_logs CASCADE;
DROP TABLE IF EXISTS billing_number_charges CASCADE;
DROP TABLE IF EXISTS billing_call_charges CASCADE;
DROP TABLE IF EXISTS billing_webhook_events CASCADE;
DROP TABLE IF EXISTS billing_refunds CASCADE;
DROP TABLE IF EXISTS billing_invoices CASCADE;
DROP TABLE IF EXISTS billing_transactions CASCADE;
DROP TABLE IF EXISTS billing_subscription_events CASCADE;
DROP TABLE IF EXISTS billing_ledger CASCADE;
DROP TABLE IF EXISTS billing_wallets CASCADE;
DROP TABLE IF EXISTS billing_payment_methods CASCADE;
DROP TABLE IF EXISTS billing_customers CASCADE;
DROP TABLE IF EXISTS billing_pricing CASCADE;
DROP TABLE IF EXISTS billing_org_settings CASCADE;

ALTER TABLE phone_numbers
    DROP COLUMN IF EXISTS updated_at,
    DROP COLUMN IF EXISTS provider_metadata,
    DROP COLUMN IF EXISTS verified_at,
    DROP COLUMN IF EXISTS billing_currency,
    DROP COLUMN IF EXISTS setup_cost_inr,
    DROP COLUMN IF EXISTS setup_cost_usd,
    DROP COLUMN IF EXISTS monthly_cost_inr;

ALTER TABLE subscriptions
    DROP COLUMN IF EXISTS provider_metadata,
    DROP COLUMN IF EXISTS billing_cycle_anchor,
    DROP COLUMN IF EXISTS canceled_at,
    DROP COLUMN IF EXISTS cancel_at_period_end,
    DROP COLUMN IF EXISTS grace_until;

ALTER TABLE plans
    DROP COLUMN IF EXISTS updated_at,
    DROP COLUMN IF EXISTS max_calls_per_day,
    DROP COLUMN IF EXISTS max_campaign_concurrency,
    DROP COLUMN IF EXISTS max_monthly_spend_inr,
    DROP COLUMN IF EXISTS max_monthly_spend_usd,
    DROP COLUMN IF EXISTS overage_per_min_inr,
    DROP COLUMN IF EXISTS included_phone_numbers,
    DROP COLUMN IF EXISTS included_agents;
