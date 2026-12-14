-- 002_tenant_scope_existing_tables.up.sql
-- Ensure all tenant-owned domain tables have org_id and fix global single-active-agent trigger.

DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'leads',
        'lead_actions',
        'lead_property_signals',
        'lead_objections',
        'call_transcripts',
        'active_calls',
        'calendar_bookings',
        'knowledge_documents',
        'post_call_deliveries',
        'crm_sync_log',
        'listings',
        'agents',
        'call_logs',
        'outbound_campaigns'
    ]
    LOOP
        IF EXISTS (
            SELECT 1 FROM information_schema.tables
            WHERE table_schema = 'public' AND table_name = tbl
        ) THEN
            EXECUTE format(
                'ALTER TABLE %I ADD COLUMN IF NOT EXISTS org_id UUID REFERENCES organizations(id) ON DELETE CASCADE',
                tbl
            );
            EXECUTE format(
                'CREATE INDEX IF NOT EXISTS %I ON %I (org_id)',
                'idx_' || tbl || '_org_id',
                tbl
            );
        END IF;
    END LOOP;
END $$;

-- Scope single-active-agent enforcement per organization instead of globally.
CREATE OR REPLACE FUNCTION enforce_single_active_agent()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.is_active = TRUE THEN
        UPDATE agents
        SET is_active = FALSE
        WHERE id <> NEW.id
          AND is_active = TRUE
          AND org_id IS NOT DISTINCT FROM NEW.org_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;
