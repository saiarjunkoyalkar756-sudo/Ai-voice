-- 003_saas_core_tables.up.sql
-- Integrations, Webhooks, Telephony DIDs, CRM Pipelines/Activities, Campaign Contacts, and Billing/Usage.

CREATE TABLE IF NOT EXISTS integrations (
    id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id                UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    provider              TEXT NOT NULL,
    display_name          TEXT NOT NULL DEFAULT '',
    status                TEXT NOT NULL DEFAULT 'disconnected' CHECK (status IN ('connected', 'disconnected', 'error')),
    encrypted_credentials TEXT NOT NULL DEFAULT '',
    config_json           JSONB NOT NULL DEFAULT '{}'::jsonb,
    last_tested_at        TIMESTAMPTZ,
    created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (org_id, provider)
);

CREATE TABLE IF NOT EXISTS webhook_endpoints (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id           UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    url              TEXT NOT NULL,
    encrypted_secret TEXT NOT NULL DEFAULT '',
    events           JSONB NOT NULL DEFAULT '["call.completed"]'::jsonb,
    is_active        BOOLEAN NOT NULL DEFAULT TRUE,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS webhook_deliveries (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id        UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    endpoint_id   UUID NOT NULL REFERENCES webhook_endpoints(id) ON DELETE CASCADE,
    event_type    TEXT NOT NULL,
    payload       JSONB NOT NULL DEFAULT '{}'::jsonb,
    status        TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'delivered', 'failed', 'dead_letter')),
    attempt_count INTEGER NOT NULL DEFAULT 0,
    http_status   INTEGER,
    last_error    TEXT,
    next_retry_at TIMESTAMPTZ,
    delivered_at  TIMESTAMPTZ,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS phone_numbers (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id            UUID REFERENCES organizations(id) ON DELETE SET NULL,
    e164_number       TEXT UNIQUE NOT NULL,
    provider          TEXT NOT NULL DEFAULT 'livekit_sip',
    provider_sid      TEXT NOT NULL DEFAULT '',
    country           TEXT NOT NULL DEFAULT 'IN',
    capabilities      JSONB NOT NULL DEFAULT '{"voice": true, "inbound": true, "outbound": true}'::jsonb,
    assigned_agent_id UUID,
    status            TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'released', 'pending')),
    monthly_cost_usd  NUMERIC(10, 4) NOT NULL DEFAULT 0,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS plans (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code                TEXT UNIQUE NOT NULL,
    name                TEXT NOT NULL,
    monthly_price_inr   NUMERIC(10, 2) NOT NULL DEFAULT 0,
    monthly_price_usd   NUMERIC(10, 2) NOT NULL DEFAULT 0,
    included_minutes    INTEGER NOT NULL DEFAULT 100,
    overage_per_min_usd NUMERIC(8, 4) NOT NULL DEFAULT 0.0500,
    max_agents          INTEGER NOT NULL DEFAULT 1,
    max_phone_numbers   INTEGER NOT NULL DEFAULT 1,
    features            JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_active           BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS subscriptions (
    id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id                   UUID UNIQUE NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    plan_id                  UUID NOT NULL REFERENCES plans(id),
    provider                 TEXT NOT NULL DEFAULT 'manual',
    provider_customer_id     TEXT NOT NULL DEFAULT '',
    provider_subscription_id TEXT NOT NULL DEFAULT '',
    status                   TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'trialing', 'past_due', 'canceled')),
    current_period_start     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    current_period_end       TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '30 days'),
    created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS usage_records (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id        UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    metric_type   TEXT NOT NULL CHECK (metric_type IN ('call_seconds', 'llm_tokens', 'tts_chars', 'stt_seconds', 'sms_count')),
    quantity      NUMERIC(14, 4) NOT NULL,
    unit_cost_usd NUMERIC(10, 6) NOT NULL DEFAULT 0,
    call_id       TEXT,
    metadata      JSONB NOT NULL DEFAULT '{}'::jsonb,
    recorded_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS invoices (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id              UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    subscription_id     UUID REFERENCES subscriptions(id) ON DELETE SET NULL,
    period_start        TIMESTAMPTZ NOT NULL,
    period_end          TIMESTAMPTZ NOT NULL,
    amount_usd          NUMERIC(12, 2) NOT NULL DEFAULT 0,
    status              TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'open', 'paid', 'void')),
    provider_invoice_id TEXT NOT NULL DEFAULT '',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS crm_pipelines (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id     UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name       TEXT NOT NULL,
    stages     JSONB NOT NULL DEFAULT '["new","contacted","qualified","booked","won","lost"]'::jsonb,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS crm_activities (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id        UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    lead_id       TEXT NOT NULL,
    activity_type TEXT NOT NULL,
    summary       TEXT NOT NULL,
    metadata      JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_by    UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS campaign_contacts (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id          UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    campaign_id     TEXT NOT NULL,
    phone           TEXT NOT NULL,
    name            TEXT NOT NULL DEFAULT '',
    variables       JSONB NOT NULL DEFAULT '{}'::jsonb,
    status          TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'queued', 'dialing', 'completed', 'failed', 'dnc_skipped')),
    attempts        INTEGER NOT NULL DEFAULT 0,
    last_attempt_at TIMESTAMPTZ,
    call_id         TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_integrations_org ON integrations (org_id);
CREATE INDEX IF NOT EXISTS idx_webhooks_org ON webhook_endpoints (org_id);
CREATE INDEX IF NOT EXISTS idx_webhook_deliveries_org_status ON webhook_deliveries (org_id, status);
CREATE INDEX IF NOT EXISTS idx_phone_numbers_org ON phone_numbers (org_id);
CREATE INDEX IF NOT EXISTS idx_usage_records_org_time ON usage_records (org_id, recorded_at);
CREATE INDEX IF NOT EXISTS idx_crm_activities_org_lead ON crm_activities (org_id, lead_id);
CREATE INDEX IF NOT EXISTS idx_campaign_contacts_org_camp ON campaign_contacts (org_id, campaign_id, status);
