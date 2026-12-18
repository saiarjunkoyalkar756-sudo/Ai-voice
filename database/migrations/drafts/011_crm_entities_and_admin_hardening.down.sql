-- Rollback for Draft Migration 011
DROP TABLE IF EXISTS public.crm_notes;
DROP TABLE IF EXISTS public.crm_tasks;
DROP TABLE IF EXISTS public.crm_contacts;
DROP TABLE IF EXISTS public.crm_companies;
ALTER TABLE public.users DROP COLUMN IF EXISTS last_login_at;
ALTER TABLE public.users DROP COLUMN IF EXISTS admin_notes;
ALTER TABLE public.users DROP COLUMN IF EXISTS is_active;
