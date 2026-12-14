-- 007_billing_payments_ledger.up.sql
-- Production billing, pricing, wallet, immutable ledger, payments, refunds, webhooks, call & number charges.

-- 1. Extend existing plans, subscriptions, and phone_numbers safely (non-destructive)
ALTER TABLE plans ADD COLUMN IF NOT EXISTS included_agents INTEGER NOT NULL DEFAULT 1;
ALTER TABLE plans ADD COLUMN IF NOT EXISTS included_phone_numbers INTEGER NOT NULL DEFAULT 1;
ALTER TABLE plans ADD COLUMN IF NOT EXISTS overage_per_min_inr NUMERIC(10, 4) NOT NULL DEFAULT 3.9900;
ALTER TABLE plans ADD COLUMN IF NOT EXISTS max_monthly_spend_usd NUMERIC(12, 2);
ALTER TABLE plans ADD COLUMN IF NOT EXISTS max_monthly_spend_inr NUMERIC(12, 2);
ALTER TABLE plans ADD COLUMN IF NOT EXISTS max_campaign_concurrency INTEGER NOT NULL DEFAULT 1;
ALTER TABLE plans ADD COLUMN IF NOT EXISTS max_calls_per_day INTEGER NOT NULL DEFAULT 500;
ALTER TABLE plans ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

UPDATE plans SET
    included_agents = COALESCE(NULLIF(included_agents, 1), max_agents, 1),
    included_phone_numbers = COALESCE(NULLIF(included_phone_numbers, 1), max_phone_numbers, 1),
    overage_per_min_inr = CASE code
        WHEN 'starter' THEN 4.9900
        WHEN 'pro' THEN 3.9900
        WHEN 'enterprise' THEN 2.5000
        ELSE 3.9900
    END,
    max_campaign_concurrency = CASE code
        WHEN 'starter' THEN 2
        WHEN 'pro' THEN 5
        WHEN 'enterprise' THEN 20
        ELSE 1
    END,
    max_calls_per_day = CASE code
        WHEN 'starter' THEN 500
        WHEN 'pro' THEN 2500
        WHEN 'enterprise' THEN 25000
        ELSE 500
    END,
    max_monthly_spend_inr = CASE code
        WHEN 'starter' THEN 50000.00
        WHEN 'pro' THEN 200000.00
        WHEN 'enterprise' THEN 1000000.00
        ELSE 50000.00
    END,
    max_monthly_spend_usd = CASE code
        WHEN 'starter' THEN 600.00
        WHEN 'pro' THEN 2400.00
        WHEN 'enterprise' THEN 12000.00
        ELSE 600.00
    END;

ALTER TABLE subscriptions DROP CONSTRAINT IF EXISTS subscriptions_status_check;
ALTER TABLE subscriptions ADD CONSTRAINT subscriptions_status_check
    CHECK (status IN ('trialing', 'active', 'past_due', 'unpaid', 'paused', 'canceled', 'incomplete', 'expired'));
ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS grace_until TIMESTAMPTZ;
ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS canceled_at TIMESTAMPTZ;
ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS billing_cycle_anchor TIMESTAMPTZ;
ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS provider_metadata JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE phone_numbers DROP CONSTRAINT IF EXISTS phone_numbers_status_check;
ALTER TABLE phone_numbers ADD CONSTRAINT phone_numbers_status_check
    CHECK (status IN ('imported', 'pending_verification', 'active', 'suspended', 'released', 'purchase_failed', 'rental_past_due', 'pending'));
ALTER TABLE phone_numbers ADD COLUMN IF NOT EXISTS monthly_cost_inr NUMERIC(12, 4) NOT NULL DEFAULT 0;
ALTER TABLE phone_numbers ADD COLUMN IF NOT EXISTS setup_cost_usd NUMERIC(12, 4) NOT NULL DEFAULT 0;
ALTER TABLE phone_numbers ADD COLUMN IF NOT EXISTS setup_cost_inr NUMERIC(12, 4) NOT NULL DEFAULT 0;
ALTER TABLE phone_numbers ADD COLUMN IF NOT EXISTS billing_currency TEXT NOT NULL DEFAULT 'INR';
ALTER TABLE phone_numbers ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;
ALTER TABLE phone_numbers ADD COLUMN IF NOT EXISTS provider_metadata JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE phone_numbers ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- 2. Organization Billing Settings & Pricing Configuration
CREATE TABLE IF NOT EXISTS billing_org_settings (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id                UUID UNIQUE NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    currency              TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    monthly_spend_limit   NUMERIC(14, 4),
    daily_call_limit      INTEGER CHECK (daily_call_limit IS NULL OR daily_call_limit >= 0),
    grace_hours           INTEGER NOT NULL DEFAULT 48 CHECK (grace_hours >= 0),
    tax_id                TEXT NOT NULL DEFAULT '',
    billing_email         TEXT NOT NULL DEFAULT '',
    alert_email           TEXT NOT NULL DEFAULT '',
    credit_limit          NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (credit_limit >= 0),
    allow_negative_balance BOOLEAN NOT NULL DEFAULT FALSE,
    status                TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'restricted', 'suspended')),
    provider_metadata     JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS billing_pricing (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id                  UUID REFERENCES organizations(id) ON DELETE CASCADE,
    code                    TEXT NOT NULL DEFAULT 'default',
    currency                TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    voice_per_min_inr       NUMERIC(12, 4) NOT NULL DEFAULT 3.9900 CHECK (voice_per_min_inr >= 0),
    voice_per_min_usd       NUMERIC(12, 4) NOT NULL DEFAULT 0.0480 CHECK (voice_per_min_usd >= 0),
    stt_per_min_inr         NUMERIC(12, 4) NOT NULL DEFAULT 0.6500 CHECK (stt_per_min_inr >= 0),
    stt_per_min_usd         NUMERIC(12, 4) NOT NULL DEFAULT 0.0080 CHECK (stt_per_min_usd >= 0),
    tts_per_min_inr         NUMERIC(12, 4) NOT NULL DEFAULT 0.7500 CHECK (tts_per_min_inr >= 0),
    tts_per_min_usd         NUMERIC(12, 4) NOT NULL DEFAULT 0.0090 CHECK (tts_per_min_usd >= 0),
    llm_per_min_inr         NUMERIC(12, 4) NOT NULL DEFAULT 0.6000 CHECK (llm_per_min_inr >= 0),
    llm_per_min_usd         NUMERIC(12, 4) NOT NULL DEFAULT 0.0070 CHECK (llm_per_min_usd >= 0),
    telephony_per_min_inr   NUMERIC(12, 4) NOT NULL DEFAULT 0.9900 CHECK (telephony_per_min_inr >= 0),
    telephony_per_min_usd   NUMERIC(12, 4) NOT NULL DEFAULT 0.0120 CHECK (telephony_per_min_usd >= 0),
    platform_markup_pct     NUMERIC(7, 4) NOT NULL DEFAULT 15.0000 CHECK (platform_markup_pct >= 0),
    number_rental_inr       NUMERIC(12, 2) NOT NULL DEFAULT 499.00 CHECK (number_rental_inr >= 0),
    number_rental_usd       NUMERIC(12, 2) NOT NULL DEFAULT 6.00 CHECK (number_rental_usd >= 0),
    sms_charge_inr          NUMERIC(10, 4) NOT NULL DEFAULT 0.2500 CHECK (sms_charge_inr >= 0),
    sms_charge_usd          NUMERIC(10, 4) NOT NULL DEFAULT 0.0050 CHECK (sms_charge_usd >= 0),
    rounding_policy         TEXT NOT NULL DEFAULT '6_second' CHECK (rounding_policy IN ('exact_seconds', 'per_minute', '6_second', 'provider_duration')),
    connection_fee_enabled  BOOLEAN NOT NULL DEFAULT FALSE,
    connection_fee_amount   NUMERIC(10, 4) NOT NULL DEFAULT 0 CHECK (connection_fee_amount >= 0),
    min_wallet_balance      NUMERIC(12, 4) NOT NULL DEFAULT 50.0000 CHECK (min_wallet_balance >= 0),
    call_reservation_amount NUMERIC(12, 4) NOT NULL DEFAULT 25.0000 CHECK (call_reservation_amount >= 0),
    tax_rate_pct            NUMERIC(6, 3) NOT NULL DEFAULT 18.000 CHECK (tax_rate_pct >= 0),
    tax_display_mode        TEXT NOT NULL DEFAULT 'exclusive' CHECK (tax_display_mode IN ('exclusive', 'inclusive', 'none')),
    effective_date          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    is_active               BOOLEAN NOT NULL DEFAULT TRUE,
    status                  TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'scheduled', 'archived')),
    provider_metadata       JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Payment Customers & Payment Methods (Never stores CVV or raw card PAN)
CREATE TABLE IF NOT EXISTS billing_customers (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id               UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    provider             TEXT NOT NULL CHECK (provider IN ('stripe', 'razorpay', 'manual')),
    provider_customer_id TEXT NOT NULL,
    email                TEXT NOT NULL DEFAULT '',
    name                 TEXT NOT NULL DEFAULT '',
    status               TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'deleted')),
    provider_metadata    JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (org_id, provider)
);

CREATE TABLE IF NOT EXISTS billing_payment_methods (
    id                         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id                     UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    customer_id                UUID REFERENCES billing_customers(id) ON DELETE SET NULL,
    provider                   TEXT NOT NULL CHECK (provider IN ('stripe', 'razorpay', 'manual')),
    provider_payment_method_id TEXT NOT NULL,
    method_type                TEXT NOT NULL DEFAULT 'card',
    brand                      TEXT NOT NULL DEFAULT '',
    last4                      TEXT NOT NULL DEFAULT '',
    exp_month                  INTEGER,
    exp_year                   INTEGER,
    is_default                 BOOLEAN NOT NULL DEFAULT FALSE,
    status                     TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'detached')),
    provider_metadata          JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at                 TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at                 TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (org_id, provider, provider_payment_method_id)
);

-- 4. Organization Credit Wallets & Immutable Credit Ledger
CREATE TABLE IF NOT EXISTS billing_wallets (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id                UUID UNIQUE NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    currency              TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    available_balance     NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (available_balance >= 0),
    reserved_balance      NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (reserved_balance >= 0),
    credit_limit          NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (credit_limit >= 0),
    low_balance_threshold NUMERIC(14, 4) NOT NULL DEFAULT 100.0000 CHECK (low_balance_threshold >= 0),
    auto_recharge_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    auto_recharge_amount  NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (auto_recharge_amount >= 0),
    status                TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'frozen', 'closed')),
    provider_metadata     JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS billing_ledger (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id            UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    wallet_id         UUID REFERENCES billing_wallets(id) ON DELETE RESTRICT,
    entry_type        TEXT NOT NULL CHECK (entry_type IN (
        'subscription_payment',
        'manual_credit',
        'promotional_credit',
        'call_reservation',
        'call_charge',
        'call_refund',
        'number_purchase',
        'number_rental',
        'number_refund',
        'payment_fee',
        'tax',
        'adjustment',
        'expired_credit'
    )),
    amount            NUMERIC(14, 4) NOT NULL,
    currency          TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    balance_before    NUMERIC(14, 4) NOT NULL,
    balance_after     NUMERIC(14, 4) NOT NULL,
    reference_type    TEXT NOT NULL DEFAULT '',
    reference_id      TEXT NOT NULL DEFAULT '',
    idempotency_key   TEXT NOT NULL,
    created_by        TEXT NOT NULL DEFAULT 'system',
    description       TEXT NOT NULL DEFAULT '',
    status            TEXT NOT NULL DEFAULT 'posted' CHECK (status IN ('posted')),
    provider_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (org_id, idempotency_key)
);

-- Enforce strict immutability on billing_ledger
CREATE OR REPLACE FUNCTION prevent_billing_ledger_mutation()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'billing_ledger is immutable; create a compensating adjustment entry instead';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_billing_ledger_immutable ON billing_ledger;
CREATE TRIGGER trg_billing_ledger_immutable
    BEFORE UPDATE OR DELETE ON billing_ledger
    FOR EACH ROW EXECUTE FUNCTION prevent_billing_ledger_mutation();

-- 5. Subscription Events, Payment Transactions, Invoices, Refunds & Webhook Events
CREATE TABLE IF NOT EXISTS billing_subscription_events (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id            UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    subscription_id   UUID REFERENCES subscriptions(id) ON DELETE SET NULL,
    event_type        TEXT NOT NULL,
    previous_status   TEXT NOT NULL DEFAULT '',
    new_status        TEXT NOT NULL DEFAULT '',
    status            TEXT NOT NULL DEFAULT 'recorded',
    idempotency_key   TEXT UNIQUE NOT NULL,
    provider_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_by        TEXT NOT NULL DEFAULT 'system',
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS billing_transactions (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id                  UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    provider                TEXT NOT NULL CHECK (provider IN ('stripe', 'razorpay', 'manual')),
    transaction_type        TEXT NOT NULL CHECK (transaction_type IN ('subscription', 'wallet_topup', 'number_purchase', 'refund')),
    provider_transaction_id TEXT NOT NULL DEFAULT '',
    provider_order_id       TEXT NOT NULL DEFAULT '',
    plan_code               TEXT NOT NULL DEFAULT '',
    amount                  NUMERIC(14, 4) NOT NULL CHECK (amount > 0),
    currency                TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    status                  TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'requires_action', 'succeeded', 'failed', 'refunded', 'partially_refunded', 'canceled')),
    idempotency_key         TEXT UNIQUE NOT NULL,
    provider_metadata       JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_by              TEXT NOT NULL DEFAULT 'system',
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS billing_invoices (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id              UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    subscription_id     UUID REFERENCES subscriptions(id) ON DELETE SET NULL,
    transaction_id      UUID REFERENCES billing_transactions(id) ON DELETE SET NULL,
    invoice_number      TEXT UNIQUE NOT NULL,
    provider            TEXT NOT NULL DEFAULT 'manual',
    provider_invoice_id TEXT NOT NULL DEFAULT '',
    hosted_invoice_url  TEXT NOT NULL DEFAULT '',
    period_start        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    period_end          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    subtotal            NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
    tax_amount          NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
    total_amount        NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
    currency            TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    status              TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'open', 'paid', 'void', 'uncollectible', 'failed', 'refunded')),
    line_items          JSONB NOT NULL DEFAULT '[]'::jsonb,
    idempotency_key     TEXT UNIQUE NOT NULL,
    provider_metadata   JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS billing_refunds (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id             UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    transaction_id     UUID NOT NULL REFERENCES billing_transactions(id) ON DELETE CASCADE,
    provider           TEXT NOT NULL CHECK (provider IN ('stripe', 'razorpay', 'manual')),
    provider_refund_id TEXT NOT NULL DEFAULT '',
    amount             NUMERIC(14, 4) NOT NULL CHECK (amount > 0),
    currency           TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    reason             TEXT NOT NULL DEFAULT '',
    status             TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'succeeded', 'failed')),
    idempotency_key    TEXT UNIQUE NOT NULL,
    provider_metadata  JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_by         TEXT NOT NULL DEFAULT 'system',
    created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS billing_webhook_events (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id            UUID REFERENCES organizations(id) ON DELETE SET NULL,
    provider          TEXT NOT NULL CHECK (provider IN ('stripe', 'razorpay')),
    provider_event_id TEXT NOT NULL,
    payload_hash      TEXT NOT NULL,
    event_type        TEXT NOT NULL,
    status            TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'processed', 'failed', 'dead_letter')),
    attempt_count     INTEGER NOT NULL DEFAULT 0,
    last_error        TEXT NOT NULL DEFAULT '',
    redacted_summary  JSONB NOT NULL DEFAULT '{}'::jsonb,
    provider_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    idempotency_key   TEXT UNIQUE NOT NULL,
    processed_at      TIMESTAMPTZ,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (provider, provider_event_id)
);

-- 6. Call Charges & Phone Number Charges
CREATE TABLE IF NOT EXISTS billing_call_charges (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id           UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    call_id          TEXT NOT NULL,
    campaign_id      TEXT,
    agent_id         TEXT,
    phone_number_id  TEXT,
    provider         TEXT NOT NULL DEFAULT 'livekit_sip',
    provider_call_id TEXT NOT NULL DEFAULT '',
    started_at       TIMESTAMPTZ,
    answered_at      TIMESTAMPTZ,
    ended_at         TIMESTAMPTZ,
    raw_seconds      INTEGER NOT NULL DEFAULT 0 CHECK (raw_seconds >= 0),
    billable_seconds INTEGER NOT NULL DEFAULT 0 CHECK (billable_seconds >= 0),
    billable_minutes NUMERIC(12, 4) NOT NULL DEFAULT 0 CHECK (billable_minutes >= 0),
    rounding_policy  TEXT NOT NULL DEFAULT '6_second',
    voice_cost       NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (voice_cost >= 0),
    stt_cost         NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (stt_cost >= 0),
    tts_cost         NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (tts_cost >= 0),
    llm_cost         NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (llm_cost >= 0),
    telephony_cost   NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (telephony_cost >= 0),
    provider_cost    NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (provider_cost >= 0),
    platform_charge  NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (platform_charge >= 0),
    tax_amount       NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
    total_charge     NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (total_charge >= 0),
    reserved_amount  NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (reserved_amount >= 0),
    released_amount  NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (released_amount >= 0),
    currency         TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    status           TEXT NOT NULL DEFAULT 'reserved' CHECK (status IN ('reserved', 'completed', 'failed', 'refunded', 'released')),
    failure_reason   TEXT NOT NULL DEFAULT '',
    idempotency_key  TEXT NOT NULL,
    provider_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (org_id, idempotency_key)
);

CREATE TABLE IF NOT EXISTS billing_number_charges (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id            UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    phone_number_id   UUID REFERENCES phone_numbers(id) ON DELETE SET NULL,
    e164_number       TEXT NOT NULL DEFAULT '',
    provider          TEXT NOT NULL,
    charge_type       TEXT NOT NULL CHECK (charge_type IN ('purchase', 'rental', 'refund')),
    setup_amount      NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (setup_amount >= 0),
    rental_amount     NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (rental_amount >= 0),
    tax_amount        NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (tax_amount >= 0),
    total_amount      NUMERIC(14, 4) NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
    currency          TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD')),
    status            TEXT NOT NULL DEFAULT 'reserved' CHECK (status IN ('reserved', 'completed', 'failed', 'refunded', 'released')),
    provider_order_id TEXT NOT NULL DEFAULT '',
    idempotency_key   TEXT NOT NULL,
    provider_metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (org_id, idempotency_key)
);

-- 7. Billing Audit Logs (superadmin pricing, manual credits, refunds, plan changes, failures)
CREATE TABLE IF NOT EXISTS billing_audit_logs (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id            UUID REFERENCES organizations(id) ON DELETE SET NULL,
    actor_user_id     TEXT NOT NULL,
    actor_email       TEXT NOT NULL DEFAULT '',
    actor_role        TEXT NOT NULL DEFAULT '',
    action            TEXT NOT NULL,
    target_type       TEXT NOT NULL DEFAULT '',
    target_id         TEXT NOT NULL DEFAULT '',
    details           JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Seed initial default backend pricing row if none active
INSERT INTO billing_pricing (code, currency, is_active, status)
SELECT 'default', 'INR', TRUE, 'active'
WHERE NOT EXISTS (SELECT 1 FROM billing_pricing WHERE org_id IS NULL AND code = 'default');

-- Indexes for fast tenant-scoped queries
CREATE INDEX IF NOT EXISTS idx_billing_org_settings_org ON billing_org_settings (org_id);
CREATE INDEX IF NOT EXISTS idx_billing_pricing_active ON billing_pricing (is_active, effective_date DESC);
CREATE INDEX IF NOT EXISTS idx_billing_customers_org ON billing_customers (org_id);
CREATE INDEX IF NOT EXISTS idx_billing_payment_methods_org ON billing_payment_methods (org_id);
CREATE INDEX IF NOT EXISTS idx_billing_wallets_org ON billing_wallets (org_id);
CREATE INDEX IF NOT EXISTS idx_billing_ledger_org_time ON billing_ledger (org_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_billing_sub_events_org_time ON billing_subscription_events (org_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_billing_tx_org_time ON billing_transactions (org_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_billing_invoices_org_time ON billing_invoices (org_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_billing_refunds_org_time ON billing_refunds (org_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_billing_webhook_events_status ON billing_webhook_events (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_billing_webhook_events_org ON billing_webhook_events (org_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_billing_call_charges_org_time ON billing_call_charges (org_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_billing_call_charges_call ON billing_call_charges (org_id, call_id);
CREATE INDEX IF NOT EXISTS idx_billing_number_charges_org_time ON billing_number_charges (org_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_billing_audit_logs_org_time ON billing_audit_logs (org_id, created_at DESC);
