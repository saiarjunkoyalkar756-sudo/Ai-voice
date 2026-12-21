# Voicely Phase 3 Database Report

**Date:** 19 December 2026  
**Scope:** Database persistence, Supabase repository, migration 012.

## Implemented
- `backend/voice_profiles/__init__.py` now has Supabase-backed persistence with in-memory fallback.
  - `list_profiles(org_id)` — reads from Supabase `voice_profiles` table; falls back to memory.
  - `get_profile(org_id, profile_id)` — single profile lookup.
  - `create_profile(org_id, name, provider, ...)` — inserts into Supabase if configured.
  - `update_profile(org_id, profile_id, updates)` — updates Supabase row.
  - `soft_delete_profile(org_id, profile_id)` — sets `deleted_at` in Supabase.
- Draft migration `database/migrations/drafts/012_voice_platform_tables.up.sql` includes:
  - `voice_provider_configs`, `voice_profiles`, `voice_consent_records`, `voice_agent_assignments`, `provider_usage_events`, `provider_health_events`, `provider_credential_metadata`, `voice_clone_audit_logs`.
  - Indexes on `org_id`, `provider`, `status`.
  - RLS enabled on all new tables.
- Migration `012` is **not applied** — requires operator approval.

## Not yet implemented
- Supabase sync for provider usage events.
- Supabase sync for provider health events.
- Supabase sync for voice clone audit logs.
- Supabase sync for provider credential metadata.

## Test evidence
- `python -m pytest tests -q --tb=short` → 394 passed, 3 skipped.
- Voice profile store uses Supabase when `SAAS_STORAGE_BACKEND=supabase`; falls back to memory in tests.

## Production blockers
- Migration 012 must be reviewed and applied manually.
- Supabase RLS policies must be tested with live cross-tenant queries.
- Voice file storage (Supabase Storage) not yet wired.
