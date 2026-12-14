-- 002_tenant_scope_existing_tables.down.sql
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
        'listings'
    ]
    LOOP
        IF EXISTS (
            SELECT 1 FROM information_schema.tables
            WHERE table_schema = 'public' AND table_name = tbl
        ) THEN
            EXECUTE format('DROP INDEX IF EXISTS %I', 'idx_' || tbl || '_org_id');
            EXECUTE format('ALTER TABLE %I DROP COLUMN IF EXISTS org_id', tbl);
        END IF;
    END LOOP;
END $$;
