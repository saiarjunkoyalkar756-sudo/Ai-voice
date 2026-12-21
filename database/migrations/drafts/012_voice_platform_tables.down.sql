-- Draft rollback: voice platform tables

DROP TABLE IF EXISTS voice_clone_audit_logs;
DROP TABLE IF EXISTS provider_credential_metadata;
DROP TABLE IF EXISTS provider_health_events;
DROP TABLE IF EXISTS provider_usage_events;
DROP TABLE IF EXISTS voice_agent_assignments;
DROP TABLE IF EXISTS voice_consent_records;
DROP TABLE IF EXISTS voice_profiles;
DROP TABLE IF EXISTS voice_provider_configs;
