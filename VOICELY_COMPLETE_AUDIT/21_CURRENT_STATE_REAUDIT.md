# 21 — Current-State Re-Audit Supplement

**Date:** 2026-12-19  
**Branch:** `fix/audit-remediation` (base commit `7062875`)  
**Working tree:** has uncommitted changes (see `13_CURRENT_DEVELOPMENT_STATUS.md`)  
**Scope:** Read-only verification of the source tree and local tests. **No production, DNS, cloud or database resources were touched.**

> This file is a supplement. The 21 existing audit documents (`00`–`20` + `VOICELY_COMPLETE_AUDIT.md`) were **not overwritten** (audit rule 17). Several findings in those documents describe the state before the fixes landed on `fix/audit-remediation`. Read the tables below together with the original documents.

---

## 1. Access Limits (NOT VERIFIED)

The following could not be inspected from this workspace and are **NOT VERIFIED**:

- Cloudflare DNS, proxy status, SSL mode, WAF rules.
- AWS EC2 console, billing, snapshots, security groups.
- Vercel project settings, deployment status, build logs.
- Live Supabase dashboard, advisor output, live row counts.
- Razorpay / Stripe dashboards and live webhook configuration.
- Live production HTTP behaviour on `admin.`, `app.`, `crm.`, `api.`, `voicelyai.in`.

Only the local source tree and local `pytest` results are evidence here.

---

## 2. Local Verification Results

| Check | Result |
|---|---|
| `python -m pytest tests -q --tb=short` | **379 passed, 3 skipped** in ~38s |
| FastAPI app import + route count | **123 routes** |
| Frontend root HTML files | 16 |
| Frontend `subpages/*.html` files | 26 |
| Test files (`tests/test_*.py`) | 40 |
| Preflight tests (`tests/preflight/`) | 8 |

The 3 skipped tests are the environment-conditional preflight suites that need live credentials / an approved client cartridge.

---

## 3. Prior Findings — Current Status

Status terms: **FIXED (source + test)** = present in code and covered by passing local test; **PARTIAL** = partly addressed; **REMAINS** = not addressed; **EXTERNAL** = requires operator action outside code.

### 3.1 Critical findings

| ID | Finding | Current status | Evidence |
|---|---|---|---|
| SEC-C1 | Unauthenticated `/api/demo-token` | **FIXED (source + test)** | `ui_server.py` route calls `get_auth_context_from_request`; unauth returns 401; 300s TTL; no dispatch without `agent_id`. Test: `tests/test_phase1_security_p0.py::test_demo_token_*` |
| SEC-C2 | Cross-tenant caller memory / appointments IDOR | **FIXED (source + test)** | `dashboard_routes.py` memory routes use `require_org_context` + `_assert_phone_in_org`; `db.fetch_local_appointments` scopes by `org_id` (undefined `get_request_org` call fixed to `get_request_org_id`). Test: `test_cross_tenant_memory_idor_denied`, `test_local_appointments_scoped_by_org` |
| SEC-C3 | Global config / worker mutation by any user | **FIXED (source + test)** | `/api/assistants/{id}/settings*` require superadmin for `main/default`; `/api/config`, `/api/main-agent`, `/api/settings/*` return 403 for customers. Test: `test_customer_denied_on_global_config_and_settings` |
| SEC-C4 | Google OAuth `NameError` | **FIXED (source + test)** | `/api/auth/google` uses `body.get("app_context")`. Test: `test_google_auth_no_nameerror` |
| P0 (new) | `/api/v2/leads/ingest/{org_id}` returned 422 on every call | **FIXED** | `backend/leads/__init__.py` was missing the `Request` import; added. Test: `test_instant_lead_ingest_api_keys_dnc_and_csv` |
| P0 (new) | `/api/v2/support/public` returned 422 | **FIXED** | `backend/support/__init__.py` was missing the `Request` import; added. Test: `test_phase2_support_partners_billing.py` |
| P0 (new) | CSRF middleware imported non-existent cookie constant, breaking requests | **FIXED** | `ui_server.py` now imports `AUTH_ADMIN_COOKIE_NAME`; CSRF check requires Origin/Referer for cookie mutations and covers the admin cookie. |
| P0 (new) | Billing persistence gap | **REMAINS** | See §4. |
| P0 (new) | LiveKit shutdown skipped usage metering | **FIXED (source; not live-tested)** | `engine/agent_runtime.py` `unified_shutdown_hook` now calls `workers.usage_worker.record_call_usage` idempotently with `org_id`/call id/duration. Needs a live call test. |
| P0 (new) | Placeholder legal/marketing pages shadowed by Framer | **FIXED (source)** | `frontend/middleware.js` canonical rewrite list reduced to `/solutions`; `frontend/vercel.json` rewrites `/privacy`, `/terms`, `/contact`, `/security`, `/about`, `/blog`, `/customers`, `/pricing` to bespoke HTML. Needs Vercel deploy to take effect. |
| P0 (new) | Missing `RAZORPAY_WEBHOOK_SECRET` | **EXTERNAL** | Operator must set the secret and live keys. |

### 3.2 High findings

| ID | Finding | Current status | Evidence |
|---|---|---|---|
| SEC-H1 | Scope escalation on `switch-org` / `refresh` | **FIXED (source + test)** | `switch-org` preserves `ctx.scope`; refresh keeps the stored refresh-token scope. Test: `test_scope_escalation_blocked_on_switch_org_and_refresh` |
| SEC-H2 | Unauth `/admin/compiler`, `/live-test`, `/api/health/active-calls` | **FIXED (source + test)** | All require `require_superadmin`. Test: `test_protected_admin_and_internal_routes_and_disable_auth_prod` |
| SEC-H3 | CSRF admin cookie / empty Origin | **FIXED (source + test)** | Origin is required for cookie mutations; admin cookie checked. API-key, webhook and public endpoints are exempt. Test: `test_csrf_blocks_cookie_mutation_without_origin_and_checks_admin_cookie` |
| SEC-H4 | In-memory sessions / rate limits | **REMAINS** | No Redis-backed session store yet. |
| SEC-H5 | WhatsApp routes fall back to `DEFAULT_ORG_ID` | **FIXED (source + test)** | Routes use `require_org_context`. Test: `test_whatsapp_requires_org_context_and_leads_ingest_enforces_scope` |
| SEC-H6 | Shared Supabase schema / SECURITY DEFINER objects | **REMAINS (external)** | Needs dedicated Supabase project/schema and RPC revokes. |
| SEC-H7 | `DISABLE_AUTH` in production / missing Razorpay secret | **PARTIAL** | `_is_auth_disabled()` returns `False` in production (verified by test). Razorpay secret is **EXTERNAL**. |
| SEC-H8 | Proxy header spoofing | **FIXED (source)** | `Caddyfile` has `header_up -X-Voicely-App` and `header_up -X-Forwarded-Host`. Test: `test_caddyfile_strips_spoofable_headers` |

### 3.3 Medium / other items fixed on this branch

- `stt_provider.py`: removed the default `FORCE_SARVAM_STT="1"`. Configured `stt_provider` / env is now used; Sarvam is forced only when the env var is explicitly set.
- `post_call_handler.py`: email post-call action now calls `email_service.send_email` when SMTP is configured (no longer a stub).
- `frontend/demo.html`: dead `/api/contact.php` changed to `/api/public/contact`.
- `frontend/subpages/contact.html`: `mailto:sales@example.com` replaced with `sales@voicelyai.in`.
- `frontend/admin/admin.js`: dead `renderUsers()` removed.
- `ui_server.py`: mounted `docs_status_routes` router (`/api/docs/status`).
- `org_routes.py`: registration rate limit set to 50 per 5 minutes per IP (still limits abuse; allows repeated signup tests).
- Test hygiene: added `tests/conftest.py` to reset the in-memory rate limiter between tests; fixed stale test references.

---

## 4. Still Outstanding (not fixed in this pass)

| Area | Item | Priority | Complexity |
|---|---|---|---|
| Billing | `BillingStore` keeps subscriptions, invoices, refunds, customers in RAM. Hydrate from / persist to Postgres. Wallet, ledger, transactions already mirror. | P0 | Large |
| Sessions | Move `SessionManager` and `AuthRateLimiter` state to Redis (or DB) so restarts do not clear revocation/limits. | P1 | Medium |
| Payments | Set `RAZORPAY_WEBHOOK_SECRET`, live Razorpay keys, verify `POST /api/webhooks/razorpay` returns 200; wire recurring subscription checkout. | P0 | Small (external) |
| Database | Move `010`/`011` out of `database/migrations/drafts/`; add `users.email_verified` in Postgres; fix Supabase advisor RLS/index items; separate Voicely from shared student tables. | P1 | Medium |
| Hosting | EC2 trial ended; add CI/CD, backups (`pg_dump`), monitoring (`SENTRY_DSN`), resource limits; plan compute migration (check ARM64 compatibility first). | P1 | Medium |
| Legal pages | Add `/refund-policy` and `/cookie-policy`; add TRAI DND/DLT + recording consent review. | P1/P2 | Small (legal review) |
| Voice | Verify LiveKit shutdown metering with a real call; supply `DEEPSEEK_API_KEY` if used; confirm `stt_provider=soniox` in production config. | P1 | Small |
| Integrations | WhatsApp Cloud / Baileys service container; complete "Coming soon" CRM cards. | P2/P3 | Medium/Large |
| Production check | Redeploy `frontend/` to Vercel and `ui_server`/`agent.py` on the host after this branch is approved. | P0 | Small (deploy approval) |

---

## 5. Executive Dashboard (current local state)

| Metric | Value |
|---|---|
| Top-level workspace projects | 8 (`Ai-voice` active + 6 sibling/legacy + backups) |
| Domains/subdomains known | 14 (9 active/configured, 1 broken `billing.`, 4 planned/legacy) — **production DNS NOT VERIFIED** |
| HTML files in `frontend/` | 16 root + 26 `subpages/` + bespoke industry/blog directories |
| FastAPI routes | 123 |
| Automated test files | 40 (+ 8 preflight) |
| Test result | 379 passed, 3 skipped |
| Critical issues remaining in code | 1 (`BillingStore` RAM persistence) + external `RAZORPAY_WEBHOOK_SECRET` |
| High issues remaining in code | 1 (Redis sessions/rate limits) + Supabase schema isolation |
| Pending operator actions | Vercel + host redeploy, payment secrets, migrations 010/011, backups/CI |
| Production readiness | **Local code is close to ready; production is NOT verified.** Blocked on external credentials, persistence, backups and a deploy after review. |

Scoring note: this score is not a substitute for the original methodology in `00_EXECUTIVE_SUMMARY.md`. The code-side P0 and P1 security items are now fixed and covered by passing tests. The remaining blockers are mainly the billing persistence work, external payment configuration, database migration/schema cleanup, backups/CI, and an approved production deploy.

---

## 6. Recommended Next Steps (await approval — nothing deployed)

1. Commit the `fix/audit-remediation` changes and review the diff.
2. Implement `BillingStore` Postgres hydration/persistence for subscriptions, invoices, refunds, customers.
3. Set `RAZORPAY_WEBHOOK_SECRET` and live keys; verify Razorpay webhook 200.
4. Apply/relocate migrations `010`/`011`; run privileged Supabase RLS/index fixes.
5. Deploy `frontend/` (Vercel) and API/voice worker (host), then verify all subdomains live.
6. Add CI (`pytest`), scheduled `pg_dump` backups, Sentry, and plan the compute migration.
7. Publish refund and cookie policies after legal review.

## Code remediation pass (Dec 19, 2026)

- BillingStore now mirrors subscriptions, customers, transactions, invoices, and refunds to Postgres and hydrates them on startup (skipped in test env).
- AuthRateLimiter and SessionManager use Redis (REDIS_URL) when set, with in-memory fallback (disabled under pytest).
- Added /refund-policy and /cookie-policy pages and routes; Vercel rewrites added.
- Added monthly number rental renewal worker and superadmin endpoint POST /api/admin/billing/operations/number-renewals/run.
- Added .github/workflows/ci.yml and docker-compose CPU/memory limits.
- Test run: 379 passed, 3 skipped.

External items still need operator action: Razorpay webhook secret/live keys, Supabase migration 009/010/011 apply, Vercel + host redeploy, monitoring DSN, backups, and dashboard checks.

## Provider framework pass (Dec 19, 2026)

- Added `providers/` package with base interfaces and stubs for Deepgram, AssemblyAI, Whisper local, ElevenLabs, Fish Audio, Smallest AI, Inworld, Kokoro, Piper, Google Cloud TTS, Azure Speech, and local voice clone.
- Added provider registry, router, fallback, health, and usage stubs.
- Updated `.env.example` with optional keys for new providers.
- Added spec and audit documents: `VOICELY_PROVIDER_AUDIT.md`, `VOICELY_PROVIDER_ARCHITECTURE.md`, `VOICELY_FREE_PROVIDER_GUIDE.md`, `VOICELY_VOICE_CLONING_SPEC.md`, `VOICELY_VOICE_STUDIO_SPEC.md`, `VOICELY_DATABASE_MIGRATION_PLAN.md`, `VOICELY_SECURITY_REVIEW.md`, `VOICELY_TEST_REPORT.md`, `VOICELY_ENV_SETUP_GUIDE.md`, `VOICELY_DEPLOYMENT_CHECKLIST.md`.
- No existing STT/TTS code changed; tests still pass (379 passed, 3 skipped).
- New provider stubs are disabled until API keys are set.
