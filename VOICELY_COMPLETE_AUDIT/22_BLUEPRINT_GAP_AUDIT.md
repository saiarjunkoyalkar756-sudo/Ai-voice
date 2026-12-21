# 22 — Master Blueprint Gap Audit

**Date:** 19 December 2026  
**Scope:** Compare the Voicely AI Master Blueprint (v1.0, 19 Dec 2026) with the current repository code.  
**Mode:** Read-only code review. No code, production, DNS, or database change was made for this report.  
**Related docs:** Existing audit docs `00`–`20` are unchanged. See `21_CURRENT_STATE_REAUDIT.md` for the earlier re-audit.

**Evidence labels**
- **Verified (code):** Found in repository source or tests.
- **Partial:** Some code exists, but one or more blueprint parts are missing.
- **Missing:** Not found in repository source.
- **Not verified (live):** Needs dashboard, live server, or real provider access. Not checked.

**Baseline:** Branch `fix/audit-remediation`, test run `python -m pytest tests -q --tb=short` → **379 passed, 3 skipped**.

---

## 1. Product overview

| Blueprint capability | Status | Evidence / gap |
|---|---|---|
| AI voice agents, automated calling, conversational AI | Verified (code) | `agent.py`, `engine/agent_runtime.py`, `agent_process.py`, LiveKit pipeline. |
| Speech-to-text | Verified (code) | Soniox (default) and Sarvam in `stt_provider.py`. |
| Text-to-speech | Verified (code) | Cartesia, Gemini, Sarvam in `tts_provider.py`. |
| Voice cloning | Not verified (code) | Blueprint lists it. No dedicated voice-cloning module found in the reviewed files. |
| Customer support automation | Verified (code) | `backend/support/`, support pages and admin tab. |
| Sales automation, CRM and leads | Verified (code) | `backend/crm/`, `backend/leads/`, dashboard CRM and leads pages. |
| Appointment scheduling | Verified (code) | `site_visit_booking.py`, `calendar_tools.py`, calendar dashboard page. |
| Payment / EMI reminders | Partial | Outbound campaigns and calling exist. No dedicated EMI reminder product flow found. |
| Call recordings and transcripts | Partial | Call logs and call history exist. A separate transcript page was not confirmed. |
| Analytics and reporting | Verified (code) | Dashboard analytics, reports, admin revenue views. |
| Target industries | Not built as separate modules | Blueprint lists industries (BFSI, real estate, healthcare, etc.). Current `solutions`/`use-cases` content is general, not one module per industry. |

---

## 2. Domain architecture

| Domain | Blueprint role | Status | Evidence / gap |
|---|---|---|---|
| `voicelyai.in` | Public website | Verified (code in `middleware.js`, `vercel.json`) | Live serving not checked. |
| `www.voicelyai.in` | Alias | Not verified (live) | DNS/redirect not checked. |
| `admin.voicelyai.in` | Superadmin workspace | Verified (code) | `middleware.js` maps host to admin workspace; `frontend/admin/`. |
| `app.voicelyai.in` | Customer app | Verified (code) | `middleware.js` host routing; `frontend/dashboard.html`. |
| `crm.voicelyai.in` | CRM workspace | Partial | `middleware.js` maps to `/client-crm`; files exist in `frontend/client-crm/`. CRM feature depth not fully verified. |
| `api.voicelyai.in` | Backend API | Not verified (live) | Backend routes exist, but DNS and TLS for this subdomain were not checked. |

Workspace separation **exists in code** (`auth.py`, `middleware.js`, admin cookie vs customer cookie, CSRF middleware). Live host isolation is **not verified**.

---

## 3. Technical architecture

| Item | Status | Evidence / gap |
|---|---|---|
| Frontend | Partial | Blueprint says Next.js / React. Current frontend is mostly static HTML plus JS (`frontend/*.html`, `frontend/admin/`, `frontend/app.js`), with a `_next/` folder present. Not a full Next.js app. |
| Backend | Verified (code) | FastAPI in `ui_server.py` plus modular `backend/`. |
| Database | Verified (code) | Supabase/Postgres migrations under `database/migrations/`. |
| Auth | Verified (code) | JWT cookies, Google, OTP, refresh tokens, revoke, rate limiting. |
| Hosting | Not verified (live) | Vercel/AWS/Cloudflare claims not checked from here. |
| Containers / proxy | Verified (code) | `Dockerfile`, `docker-compose.yml`, `Caddyfile`, `.github/workflows/ci.yml`. |
| Voice / AI providers | Verified (code) | LiveKit, Soniox, Sarvam, Cartesia, Gemini, and multiple LLM keys in `.env.example`. |

On the blueprint call flow (customer → frontend → gateway → auth → voice orchestration → LLM → STT → TTS → telephony): the code has these parts. Real end-to-end call flow was not tested in this audit.

---

## 4. AI voice infrastructure (Deepgram)

| Requirement | Status | Evidence / gap |
|---|---|---|
| Deepgram STT (streaming, partial/final, language) | **Missing** | `DEEPGRAM_API_KEY` exists in `.env.example` (line 46). No Deepgram code in `stt_provider.py` or `backend/`. |
| Deepgram Aura TTS | **Missing** | No Deepgram code in `tts_provider.py` or `backend/`. |
| Provider abstraction | Partial | `stt_provider.py` selects between Soniox and Sarvam. `tts_provider.py` selects between Cartesia, Gemini, and Sarvam. No Deepgram class. |
| Telugu / Hindi / mixed language tests | Not verified | Language routing files exist (`language_router.py`, `languages/`), but Deepgram accuracy and latency tests do not exist. |
| Interruption, turn-taking, latency | Verified (code) | Interrupt handler, turn tracking, latency scripts exist for the current providers. Not measured for Deepgram. |
| Separate provider usage tracking | Partial | Call usage metering exists (`workers/usage_worker`). Deepgram cost tracking does not exist because Deepgram is not integrated. |

**Conclusion:** Phase 3 (Deepgram) is not started in code.

---

## 5. Database architecture

| Requirement | Status | Evidence / gap |
|---|---|---|
| Core tables (users, orgs, agents, campaigns, contacts, calls, recordings, transcripts, wallets, transactions, subscriptions, usage, API keys, webhooks, audit logs) | Verified (code) | Migrations `001`–`009` cover tenancy, SaaS core, billing ledger, WhatsApp, CRM integrations, and number pool. |
| Migration management | Partial | 9 `.up.sql` and 9 `.down.sql` files exist for `001`–`009`. Files `010_partners_and_support` and `011_crm_entities_and_admin_hardening` are still in `database/migrations/drafts/` and not applied. |
| Row Level Security | Verified (code), not live | RLS and `FORCE ROW LEVEL SECURITY` patterns are in migrations. Live Supabase policy state was not checked. |
| Customer data isolation | Verified (code) | `org_id` comes from tenant context; IDOR tests exist. |
| Indexes, backup/recovery, retention, customer deletion | **Missing / not verified** | No retention or account-deletion flow found in code. Backup settings live in Supabase dashboard (not verified). |

---

## 6. Authentication and security

| Requirement | Status | Evidence |
|---|---|---|
| Superadmin / customer / CRM role separation | Verified (code) | `require_org_context`, `require_org_roles`, `require_superadmin`; admin cookie separate. |
| JWT validation, expiration, revocation | Verified (code) | `auth.py`, `backend/auth/__init__.py` (refresh rotation, jti revoke, user revoke). |
| HttpOnly / Secure / SameSite cookies, host-only admin cookie | Verified (code) | Cookie helper in `auth.py`; logic tested. |
| OAuth (Google) | Verified (code) | Google auth routes and tests. Real Google login not tested. |
| Role and org access control, API keys | Verified (code) | Route dependencies plus API key scopes. |
| Rate limiting | Verified (code) | `AuthRateLimiter`; now Redis-backed when `REDIS_URL` is set, memory fallback. |
| Audit logging | Verified (code) | Billing/subscription admin audit tables and routes. |
| Secret management | Verified (code) | Env vars only; `.env` is not committed; secrets never printed in code paths. |
| Session/rate-limit shared state | Verified (code) | Redis path added in this pass. Not tested against a live Redis. |

Frontend route protection is not used as the only control. Backend enforces auth and org scope.

---

## 7. Billing and monetisation

| Requirement | Status | Evidence / gap |
|---|---|---|
| Pricing plans, free plan, subscriptions, wallet, top-ups, usage, ledger, invoices, payment history | Verified (code) | `backend/billing/` (`store.py`, `routes.py`, `pg_sync.py`, `providers.py`). Dashboard billing page and admin plans/revenue tabs. |
| Razorpay and Stripe integration | Verified (code) | Providers and webhook routes `/api/webhooks/stripe` and `/api/webhooks/razorpay` exist. |
| Idempotent payments, verified webhooks, no duplicate deductions | Verified (code) | Idempotency keys, ledger uniqueness, signature verification, tests. |
| Refunds, failure handling, admin adjustments with audit | Verified (code) | `create_refund`, webhook DLQ, admin credits and audit logs. |
| Reconciliation | Partial | Transaction status sync and admin revenue views exist. No scheduled reconciliation job was found. |
| Monthly number rental renewal | Verified (code) | Added `workers/billing_worker` and admin endpoint `/api/admin/billing/operations/number-renewals/run`. Not run on live numbers. |
| Postgres persistence of billing objects | Verified (code) | `BillingStore` mirrors and hydrates subscriptions, customers, transactions, invoices, refunds. Not tested on live Postgres. |
| Separate provider cost (Deepgram) from customer billing | Not applicable yet | Deepgram is not integrated. |

**External blockers:** `RAZORPAY_WEBHOOK_SECRET`, live payment keys, and webhook URL setup on the provider dashboards.

---

## 8. Hosting and infrastructure

| Requirement | Status | Evidence / gap |
|---|---|---|
| Docker, compose, reverse proxy | Verified (code) | `Dockerfile`, `docker-compose.yml` (with CPU/memory limits), `Caddyfile`. |
| CI/CD | Verified (code) | `.github/workflows/ci.yml` runs pytest on push and PR. No SSH deploy step. |
| Monitoring and health endpoints | Partial | `/health`, `/api/health/active-calls`, `/metrics` exist. `SENTRY_DSN` and `sentry_sdk` entry exist. No alert rules or dashboard setup in repo. |
| Migration from AWS EC2 to Oracle Cloud / VPS | **Not started** | Requires server access, DNS control, and migration plan. Not done. |
| Backups of code, compose, volumes, env | Not done here | No backup artifacts in repo; `.env` must never be copied into git. |
| x86 vs ARM check | Not verified | Depends on chosen target host. |
| Rollback | Partial | Migration `.down.sql` files exist; no deployment rollback runbook tested. |

---

## 9. Page inventory

### Public website

| Blueprint page | Status | Evidence |
|---|---|---|
| Homepage | Present | `frontend/index.html` |
| Platform | Present | `frontend/platform.html` |
| Features | Present | `frontend/subpages/features.html` |
| Solutions | Present | `frontend/subpages/solutions.html` plus 6 sub-pages |
| Industries | Partial | Covered by solution/use-case pages; no separate `/industries` page found |
| Pricing | Present | `frontend/pricing.html`, `frontend/subpages/pricing.html` |
| About | Present | `frontend/about.html`, `frontend/subpages/about.html` |
| Contact | Present | `frontend/contact.html` |
| Blog | Present | `frontend/blog.html`, `frontend/subpages/blog*.html` |
| FAQ | **Missing** | No FAQ page file |
| Documentation | **Missing** | No public docs page file (API docs status route only) |
| Login / signup / forgot password | Present (in-page) | `frontend/login.html` has register, OTP, Google, and forgot-password flows. No separate signup page file. |
| Terms | Present | `frontend/terms.html` |
| Privacy | Present | `frontend/privacy.html` |
| Refund policy | Present | `frontend/refund-policy.html` (added in this pass) |
| Cookie policy | Present (extra) | `frontend/cookie-policy.html` (added in this pass) |

### Customer application (dashboard tabs in `frontend/dashboard.html`)

Present tabs: overview, assistants (agents), CRM, leads, hot-leads, campaigns, call-logs, calendar, analytics, performance, reports, billing, integrations, knowledge, lang-presets, organisation, settings (API keys, phone, hours, tone, notifications, etc.), listing-performance.

| Blueprint item | Status |
|---|---|
| Dashboard, agents, agent creation, campaigns, contacts/leads, call history, analytics, billing, wallet, transactions, API keys, integrations, team management, settings, support | Present as tabs/pages (wallet/transactions under billing; API keys and team under settings). |
| Call recordings / transcripts | Partial (call logs; separate pages not confirmed). |
| Voice configuration | Present. |
| Voice cloning | **Missing**. |
| Webhooks (customer UI) | Partial (integrations/settings area; no separate webhooks tab in dashboard). |

### Admin application (`frontend/admin/index.html`)

Present tabs: overview, orgs, users, plans, billing revenue, numbers, voice AI, partners, support, webhooks, governance, health, integrations, settings. This matches most blueprint admin items. Audit logs and usage views need a per-tab check; not all were opened.

### CRM application (`frontend/client-crm/`)

Files: `index.html`, `client-crm.js`, `workspace-ops.js`, `billing.js`. The blueprint CRM features (leads, customers, campaigns, reports, assigned users, client reporting) are **partially present** in the workspace UI. Server-side CRM routes exist in backend modules, but this audit did not map each CRM tab to a backend endpoint.

---

## 10. Integrations

| Integration | Status | Evidence |
|---|---|---|
| Supabase | Connected in config (`.env`), not live-tested here | `SUPABASE_URL`, service role key, `SAAS_STORAGE_BACKEND=supabase`. |
| Deepgram | **Not connected** | Env key only; no provider code. |
| LLM providers | Connected in config | Gemini, OpenAI, Groq, Anthropic, DeepSeek keys in `.env.example`. |
| Telephony | Connected in config | LiveKit, Vobiz/Sarvam, Twilio, Telnyx keys in `.env.example`. |
| Cloudflare | Not verified | No repo evidence. |
| Vercel | Config present (`vercel.json`, `middleware.js`), not verified live | — |
| AWS / replacement host | Not verified | — |
| Razorpay / Stripe | Code present, keys/secrets need operator check | — |
| Email provider | Code present | `email_service.py`, `NOTIFY_EMAIL`. Live delivery not checked. |
| WhatsApp | Code present | `whatsapp_routes.py`, `backend/` WhatsApp tables. Live service not verified. |

---

## 11. Monitoring and reliability

| Requirement | Status | Evidence / gap |
|---|---|---|
| API/backend health | Present | `/health`, `/api/health/active-calls`. |
| Metrics | Present | `/metrics` (Prometheus, protected by internal secret). |
| Error tracking | Partial | `SENTRY_DSN` and `sentry_sdk` dependency exist. Live DSN not verified. |
| Voice engine, telephony, DB, provider availability, backup, deployment monitoring | Not present in repo | No probes/alerts found. |
| Alert rules (downtime, failed calls, webhooks, DB, payment failures, resources, usage, provider outage) | **Missing** | No alert config in repo. Needs external monitoring service. |
| Log retention | Partial | Docker json-file logs with size limits. No central log store. |

---

## 12. Security and compliance

| Area | Status | Notes |
|---|---|---|
| Data privacy, consent, AI voice disclosure | Partial | Legal pages (privacy, terms, refund, cookie) exist. Call recording consent and AI disclosure depend on agent prompt/config; not all call flows were checked. |
| Customer isolation, secure API, secrets | Verified (code) | See section 6. |
| Data retention, deletion, customer export | **Missing** | No retention or delete-account flow found in code. |
| Incident response | **Missing** | No runbook in repo. |
| Indian telecom (TRAI DND/DLT) | **Missing in code** | No DLT/DND provider integration found. Live telephony compliance not verified. |
| Legal/regulatory review | Not done | Needs qualified review. |

---

## 13. Roadmap phases — current status

| Phase | Status | Reason |
|---|---|---|
| Phase 1 — Complete audit | Mostly done (code) | Audit docs exist; live dashboards/DNS not checked. |
| Phase 2 — Core functionality | Partial | Customer, admin, CRM UIs exist. Voice cloning page missing. FAQ/docs pages missing. |
| Phase 3 — Deepgram | **Not started** | No Deepgram STT/TTS code. |
| Phase 4 — Billing | Mostly done (code) | Ledger, gateway, subscription, refund, invoices, renewal job written. Live secrets and reconciliation job pending. |
| Phase 5 — Infrastructure | Partial | Docker, Caddy, CI, limits done. Hosting migration, backups, monitoring alerts not done. |
| Phase 6 — Production readiness | Not done | No live security, load, voice, payment, domain, or rollback testing in this audit. |
| Phase 7 — Growth | Partial | Analytics/reports and integrations exist. Onboarding, enterprise, multi-language voice expansion not complete. |

---

## 14. Master task tracker

| ID | Task | Priority | Status | Evidence |
|---|---|---|---|---|
| VY-001 | Complete architecture audit | Critical | Done (code), live pending | This report and docs `00`–`21`. |
| VY-002 | Complete domain inventory | Critical | Done (code), live pending | `middleware.js`, `vercel.json`, `Caddyfile`. |
| VY-003 | Complete page inventory | High | Done (code) | Section 9. Missing FAQ, docs, voice cloning pages. |
| VY-004 | Verify admin/customer separation | Critical | Done (code), live pending | Auth, middleware, IDOR tests. |
| VY-005 | Audit Supabase security | Critical | Code done, live pending | Migrations include RLS; live policies and 010/011 drafts pending. |
| VY-006 | Audit voice engine | High | Done (code) | Pipeline files and providers reviewed. |
| VY-007 | Assess Deepgram integration | High | Done (assessment) | Missing in code; needs implementation. |
| VY-008 | Audit wallet and billing | Critical | Done (code), live pending | Billing store, routes, tests. |
| VY-009 | Hosting migration assessment | Critical | Pending | Not started. |
| VY-010 | Production readiness | Critical | Pending | Needs all above plus live tests. |

---

## 15. Final checklist (code view)

- [x] Auth verified in code (tests pass).
- [x] Admin/customer isolation verified in code.
- [x] Wallet ledger, billing, payments, and webhooks verified in code.
- [x] CI workflow present.
- [x] Refund and cookie legal pages present.
- [ ] All domains/subdomains verified live.
- [ ] All public pages: FAQ, documentation, separate signup missing.
- [ ] Supabase RLS verified live; migrations 010/011 not applied.
- [ ] Deepgram STT/TTS integrated and tested.
- [ ] Live voice/STT/TTS calls verified.
- [ ] Payments verified live (Razorpay webhook secret, live keys).
- [ ] Hosting migration completed.
- [ ] Backups verified; monitoring alerts enabled.
- [ ] Retention, deletion, export, incident response implemented.
- [ ] Rollback procedure tested.

---

## 16. Recommended next steps (smallest first)

1. Add missing public pages: FAQ, documentation, and a dedicated signup route (if wanted).
2. Implement Deepgram STT/TTS behind the existing provider abstraction, with config and dry tests.
3. Apply/confirm Supabase migrations including drafts `010` and `011`, with operator approval.
4. Set live payment secrets and test Razorpay webhooks.
5. Add retention, account deletion, and export flows.
6. Write the hosting migration plan and backup/rollback runbook.
7. Add external monitoring and alerts.
