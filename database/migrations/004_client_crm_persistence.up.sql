-- Durable client CRM fields for the SaaS API stores.
ALTER TABLE leads ADD COLUMN IF NOT EXISTS org_id UUID REFERENCES organizations(id) ON DELETE CASCADE;
ALTER TABLE leads ADD COLUMN IF NOT EXISTS name TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS email TEXT NOT NULL DEFAULT '';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS stage TEXT NOT NULL DEFAULT 'new';
ALTER TABLE leads ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'manual';

UPDATE leads SET name = stable_name WHERE name = '' AND stable_name <> '';
UPDATE leads SET stage = CASE deal_stage
    WHEN 'aware' THEN 'contacted'
    WHEN 'interested' THEN 'qualified'
    WHEN 'viewing' THEN 'booked'
    WHEN 'hot' THEN 'qualified'
    WHEN 'offer' THEN 'won'
    WHEN 'closed' THEN 'won'
    WHEN 'lost' THEN 'lost'
    ELSE 'new'
END;

CREATE INDEX IF NOT EXISTS idx_leads_org_stage_updated
    ON leads (org_id, stage, updated_at DESC);

INSERT INTO plans (code, name, monthly_price_inr, monthly_price_usd, included_minutes, overage_per_min_usd, max_agents, max_phone_numbers)
VALUES
    ('starter', 'Starter', 4999, 59, 500, 0.06, 2, 1),
    ('pro', 'Pro', 10455, 125, 1500, 0.045, 10, 5),
    ('enterprise', 'Enterprise', 56119, 670, 10000, 0.03, 100, 50)
ON CONFLICT (code) DO UPDATE SET
    name = EXCLUDED.name,
    monthly_price_inr = EXCLUDED.monthly_price_inr,
    monthly_price_usd = EXCLUDED.monthly_price_usd,
    included_minutes = EXCLUDED.included_minutes,
    overage_per_min_usd = EXCLUDED.overage_per_min_usd,
    max_agents = EXCLUDED.max_agents,
    max_phone_numbers = EXCLUDED.max_phone_numbers;
