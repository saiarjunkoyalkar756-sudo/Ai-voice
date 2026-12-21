# VOICELY SECURITY REPORT

**Date:** 2026-12-19  
**Scope:** Phase 1 P0 fixes, API key encryption, RLS, Voice Studio consent safeguards, multi-tenancy.

## Verified Hardening
- `/api/demo-token` requires auth, IP+user rate limits, 5-min TTL, and no arbitrary room dispatch when `agent_id` is omitted.
- `POST /api/auth/google` `NameError` fixed (`body.get("app_context")`).
- Cross-tenant IDORs closed on `/api/lead-memory`, `/api/memory/*`, `/api/bookings`, `appointments.json`, WhatsApp routes (`require_org_context`), and `/api/v2/leads/ingest/{org_id}` (`leads:write` scope + IP check).
- Scope escalation closed on `switch-org` and `/api/v2/auth/refresh`; `DISABLE_AUTH` blocked in `ENVIRONMENT=production`; `/admin/compiler`, `/live-test`, and `/api/health/active-calls` gated behind `require_superadmin`.
- CSRF checks both `voicely_auth` and `voicely_admin_auth` and requires `Origin`/`Referer`; `Caddyfile` strips `X-Voicely-App` and `X-Forwarded-Host`.
- Voice Studio cloning enforces active consent record (`has_active_consent`), revocation (`revoke_consent`), audit logging, and hourly rate limit (`5/3600s`).
- Fixed `012_voice_platform_tables.up.sql` RLS policies (`app.is_superadmin = 'true'` + `NULLIF(current_setting('app.current_org_id', true), '')::uuid`) across all 7 RLS-enabled tables.
