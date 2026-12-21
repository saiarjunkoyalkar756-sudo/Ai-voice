# Voicely Database Migration Plan

## Existing schema
- Migrations `001`–`009` applied (tenancy, SaaS core, billing ledger, WhatsApp, CRM integrations, number pool).  
- Drafts `010` (partners/support) and `011` (CRM entities/admin hardening) not applied.

## Planned tables for voice providers and cloning
1. **voice_provider_configs** — org-level provider settings (provider name, type, enabled, config JSON).  
2. **voice_profiles** — saved voices (id, org_id, name, provider, provider_voice_id, voice_type, clone_type, language, accent, status, verification_status, consent_record_id, created_at, updated_at).  
3. **voice_consent_records** — consent tracking (id, org_id, user_id, consent_text, consent_given_at, consent_revoked_at).  
4. **voice_agent_assignments** — mapping of voice to agent (id, org_id, agent_id, voice_profile_id, created_at).  
5. **provider_usage_events** — usage tracking (id, org_id, provider, provider_type, units, latency_ms, created_at).  
6. **provider_health_events** — health status history (id, provider, provider_type, status, latency_ms, checked_at).  
7. **provider_credential_metadata** — metadata about stored credentials (id, org_id, provider, key_masked, last_tested_at, status).  
8. **voice_clone_audit_logs** — audit trail for clones (id, profile_id, action, actor, timestamp, details).

## Rules
- Tenant-level RLS on all new tables.  
- Foreign-key constraints to `organizations` and `agents`.  
- Indexes on `org_id`, `provider`, `status`.  
- Audit timestamps on all tables.  
- Soft deletion where appropriate.  
- Never store plaintext API keys in ordinary columns.  
- Do not delete or overwrite existing customer records.  
- All migrations must have `.down.sql` rollback scripts.

## Migration approach
1. Inspect current Supabase schema first.  
2. Apply drafts `010` and `011` after review.  
3. Create new migration files `012_voice_provider_tables.up.sql` / `.down.sql`.  
4. Apply with operator approval only.  
5. Verify RLS policies with cross-tenant tests.

## Not done yet
- No migration files created for voice tables.  
- No RLS policies written.  
- No cross-tenant IDOR tests for new tables.
