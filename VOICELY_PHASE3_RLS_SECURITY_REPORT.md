# Voicely Phase 3 RLS Security Report

**Date:** 19 December 2026  
**Scope:** Row Level Security, tenant isolation, IDOR prevention.

## Implemented
- Draft migration 012 includes `ENABLE ROW LEVEL SECURITY` on all new voice tables.
- RLS policies added for `voice_profiles`:
  - Customers can SELECT/INSERT/UPDATE only rows where `org_id = current_setting('app.current_org_id')::uuid`.
  - Admins can manage all profiles via `is_admin()` function.
- Admin provider management endpoints (`/api/admin/providers/*`) require `require_superadmin`.
- Voice Studio endpoints (`/api/v2/voice-studio/*`) require `require_org_context`.
- Voice profile store scopes all operations to `org_id`.

## IDOR prevention
- `list_profiles(org_id)` filters by `org_id` in both Supabase and in-memory.
- `get_profile(org_id, profile_id)` checks `org_id` match.
- `update_profile(org_id, profile_id, updates)` filters by `org_id` in Supabase.
- `soft_delete_profile(org_id, profile_id)` filters by `org_id`.
- `assign_voice_to_agent(org_id, agent_id, voice_profile_id)` validates org isolation.

## Cross-tenant tests
- Not yet implemented for voice tables (no live Supabase test).
- Existing IDOR tests in `tests/test_phase1_security_p0.py` cover org scoping for other resources.

## Production blockers
- RLS policies must be tested with live Supabase cross-tenant queries.
- `is_admin()` function must exist in Supabase (verify or create).
- Service-role key must never be exposed to frontend.
- Voice file access (Supabase Storage signed URLs) not yet implemented.
