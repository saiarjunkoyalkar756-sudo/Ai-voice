-- 008_platform_security_and_saas_parity.down.sql

DROP TABLE IF EXISTS emergency_kill_switches CASCADE;
DROP TABLE IF EXISTS org_impersonations CASCADE;
DROP TABLE IF EXISTS kb_documents CASCADE;
DROP TABLE IF EXISTS api_keys CASCADE;

DROP INDEX IF EXISTS idx_billing_call_charges_org_lead;
ALTER TABLE billing_call_charges DROP COLUMN IF EXISTS lead_id;
