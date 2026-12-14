-- 001_tenancy_users_memberships.down.sql
DROP TABLE IF EXISTS org_sessions CASCADE;
DROP TABLE IF EXISTS org_members CASCADE;
DROP TABLE IF EXISTS users CASCADE;
-- Note: organizations is only dropped if empty/safe in full teardown:
-- DROP TABLE IF EXISTS organizations CASCADE;
