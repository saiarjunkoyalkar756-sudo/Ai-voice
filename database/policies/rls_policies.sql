-- database/policies/rls_policies.sql
-- Strict multi-tenant Row Level Security (RLS) policies for Voicely SaaS.
-- Session variables set per transaction by backend tenancy middleware:
--   SET LOCAL app.current_org_id = '<uuid>';
--   SET LOCAL app.is_superadmin  = 'true' | 'false';

DO $$
DECLARE
    tbl TEXT;
BEGIN
    FOREACH tbl IN ARRAY ARRAY[
        'org_members',
        'org_sessions',
        'api_keys',
        'kb_documents',
        'org_impersonations',
        'agents',
        'call_logs',
        'call_transcripts',
        'active_calls',
        'outbound_campaigns',
        'campaign_contacts',
        'dnc_list',
        'leads',
        'lead_actions',
        'lead_property_signals',
        'lead_objections',
        'calendar_bookings',
        'knowledge_documents',
        'post_call_deliveries',
        'crm_sync_log',
        'crm_pipelines',
        'crm_activities',
        'integrations',
        'crm_integrations',
        'webhook_endpoints',
        'webhook_deliveries',
        'phone_numbers',
        'subscriptions',
        'usage_records',
        'invoices',
        'billing_org_settings',
        'billing_customers',
        'billing_payment_methods',
        'billing_wallets',
        'billing_ledger',
        'billing_subscription_events',
        'billing_transactions',
        'billing_invoices',
        'billing_refunds',
        'billing_call_charges',
        'billing_number_charges',
        'billing_audit_logs',
        'whatsapp_sessions',
        'whatsapp_conversations'
    ]
    LOOP
        IF EXISTS (
            SELECT 1 FROM information_schema.tables
            WHERE table_schema = 'public' AND table_name = tbl
        ) THEN
            EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', tbl);
            EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', tbl);
            EXECUTE format('DROP POLICY IF EXISTS tenant_isolation_policy ON %I', tbl);
            EXECUTE format(
                'CREATE POLICY tenant_isolation_policy ON %I
                 USING (
                     current_setting(''app.is_superadmin'', true) = ''true''
                     OR org_id = NULLIF(current_setting(''app.current_org_id'', true), '''')::uuid
                 )
                 WITH CHECK (
                     current_setting(''app.is_superadmin'', true) = ''true''
                     OR org_id = NULLIF(current_setting(''app.current_org_id'', true), '''')::uuid
                 )',
                tbl
            );
        END IF;
    END LOOP;

    -- billing_pricing: platform defaults (org_id IS NULL) are readable by authenticated tenants; writes restricted to superadmin or own org override.
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'billing_pricing') THEN
        ALTER TABLE billing_pricing ENABLE ROW LEVEL SECURITY;
        ALTER TABLE billing_pricing FORCE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS billing_pricing_read_policy ON billing_pricing;
        DROP POLICY IF EXISTS billing_pricing_write_policy ON billing_pricing;
        CREATE POLICY billing_pricing_read_policy ON billing_pricing FOR SELECT
            USING (
                org_id IS NULL
                OR current_setting('app.is_superadmin', true) = 'true'
                OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid
            );
        CREATE POLICY billing_pricing_write_policy ON billing_pricing FOR ALL
            USING (
                current_setting('app.is_superadmin', true) = 'true'
                OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid
            )
            WITH CHECK (
                current_setting('app.is_superadmin', true) = 'true'
                OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid
            );
    END IF;

    -- billing_webhook_events: superadmin sees all; tenants only see their resolved events.
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'billing_webhook_events') THEN
        ALTER TABLE billing_webhook_events ENABLE ROW LEVEL SECURITY;
        ALTER TABLE billing_webhook_events FORCE ROW LEVEL SECURITY;
        DROP POLICY IF EXISTS billing_webhook_events_policy ON billing_webhook_events;
        CREATE POLICY billing_webhook_events_policy ON billing_webhook_events
            USING (
                current_setting('app.is_superadmin', true) = 'true'
                OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid
            )
            WITH CHECK (
                current_setting('app.is_superadmin', true) = 'true'
                OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid
            );
    END IF;

    -- phone_numbers: tenants see their own DIDs + unowned sellable pool inventory; writes strictly org-scoped or superadmin.
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'phone_numbers') THEN
        DROP POLICY IF EXISTS tenant_isolation_policy ON phone_numbers;
        DROP POLICY IF EXISTS phone_numbers_read_policy ON phone_numbers;
        DROP POLICY IF EXISTS phone_numbers_write_policy ON phone_numbers;
        CREATE POLICY phone_numbers_read_policy ON phone_numbers FOR SELECT
            USING (
                current_setting('app.is_superadmin', true) = 'true'
                OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid
                OR (org_id IS NULL AND pool_listed = TRUE AND status = 'available')
            );
        CREATE POLICY phone_numbers_write_policy ON phone_numbers FOR ALL
            USING (
                current_setting('app.is_superadmin', true) = 'true'
                OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid
            )
            WITH CHECK (
                current_setting('app.is_superadmin', true) = 'true'
                OR org_id = NULLIF(current_setting('app.current_org_id', true), '')::uuid
            );
    END IF;
END $$;
