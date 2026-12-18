-- Draft RLS Hardening Policies (FOR REVIEW ONLY - DO NOT APPLY WITHOUT BACKUP & APPROVAL)
-- Covers new CRM tables + the 5 pre-existing public tables flagged by Supabase Advisor.

-- 1. New CRM tables (Migration 011)
ALTER TABLE public.crm_companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_companies FORCE ROW LEVEL SECURITY;
CREATE POLICY crm_companies_org_isolation ON public.crm_companies
    USING (current_setting('app.is_superadmin', true) = 'true' OR org_id::text = current_setting('app.current_org_id', true))
    WITH CHECK (current_setting('app.is_superadmin', true) = 'true' OR org_id::text = current_setting('app.current_org_id', true));

ALTER TABLE public.crm_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_contacts FORCE ROW LEVEL SECURITY;
CREATE POLICY crm_contacts_org_isolation ON public.crm_contacts
    USING (current_setting('app.is_superadmin', true) = 'true' OR org_id::text = current_setting('app.current_org_id', true))
    WITH CHECK (current_setting('app.is_superadmin', true) = 'true' OR org_id::text = current_setting('app.current_org_id', true));

ALTER TABLE public.crm_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_tasks FORCE ROW LEVEL SECURITY;
CREATE POLICY crm_tasks_org_isolation ON public.crm_tasks
    USING (current_setting('app.is_superadmin', true) = 'true' OR org_id::text = current_setting('app.current_org_id', true))
    WITH CHECK (current_setting('app.is_superadmin', true) = 'true' OR org_id::text = current_setting('app.current_org_id', true));

ALTER TABLE public.crm_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_notes FORCE ROW LEVEL SECURITY;
CREATE POLICY crm_notes_org_isolation ON public.crm_notes
    USING (current_setting('app.is_superadmin', true) = 'true' OR org_id::text = current_setting('app.current_org_id', true))
    WITH CHECK (current_setting('app.is_superadmin', true) = 'true' OR org_id::text = current_setting('app.current_org_id', true));

-- 2. Remediation for 5 pre-existing public tables (policies BEFORE enabling RLS!)
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
CREATE POLICY organizations_member_read ON public.organizations
    FOR SELECT USING (
        current_setting('app.is_superadmin', true) = 'true'
        OR id::text = current_setting('app.current_org_id', true)
    );

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
CREATE POLICY users_self_or_superadmin ON public.users
    FOR SELECT USING (
        current_setting('app.is_superadmin', true) = 'true'
        OR id::text = current_setting('app.current_user_id', true)
    );

ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY plans_public_read ON public.plans
    FOR SELECT USING (is_active = true OR current_setting('app.is_superadmin', true) = 'true');

ALTER TABLE public.emergency_kill_switches ENABLE ROW LEVEL SECURITY;
CREATE POLICY kill_switches_superadmin_only ON public.emergency_kill_switches
    USING (current_setting('app.is_superadmin', true) = 'true')
    WITH CHECK (current_setting('app.is_superadmin', true) = 'true');

ALTER TABLE public.schema_migrations ENABLE ROW LEVEL SECURITY;
CREATE POLICY schema_migrations_superadmin_only ON public.schema_migrations
    FOR SELECT USING (current_setting('app.is_superadmin', true) = 'true');
