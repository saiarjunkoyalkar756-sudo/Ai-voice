# 00 — VOICELY AI: Executive Audit Summary

**Audit Date:** 2026-12-19  
**Target Platform:** VOICELY AI (`https://voicelyai.in`)  
**Repository:** `c:\Users\koyal\Downloads\SAIARJUN_GITHUB\Ai-voice` (branch `fix/solutions-refresh-consistency`, commit `7062875`)  
**Audit Mode:** Strictly read-only inspection (no code, DNS, database, or production configurations were modified).

---

## 1. Executive Dashboard

| Metric | Observed Count / Value | Notes |
|---|---|---|
| **Total Top-Level Workspace Projects** | **8** (`Ai-voice` + 6 sibling/legacy folders + `backups/`) | `Ai-voice/` is the active Voicely SaaS; root `frontend/` is abandoned cPanel PHP |
| **Total Domains & Subdomains** | **14** | 9 active/configured on Vercel/EC2, 1 broken (`billing.`), 4 planned/legacy |
| **Total HTML Files (`Ai-voice/`)** | **95** (excl. 27 duplicate `Voicely_landing/` & 1 `_extracted/`) | 68 primary `frontend/` HTMLs + `docs_html/index.html` + inline `/admin/compiler` |
| **Working / Unshadowed Pages** | **~33** | 21 bespoke industry/use-case/language/blog/status/platform/careers + 6 portals/auth + 2 Framer (`features`, `integrations`) + 4 utility |
| **Broken / Shadowed / Placeholder Pages** | **35+** | 9 bespoke pages shadowed by `middleware.js`; 14 Framer placeholders/leftovers; `/demo` (`contact.php`); `/admin/compiler` (404 on Vercel); 4 missing routes |
| **Total Backend Endpoints Discovered** | **165+** | Mounted across `ui_server.py`, 6 root routers, and 15 `backend/*` modular routers |
| **Core Services** | **4** | Vercel (`voicely-frontend`), EC2 `voicely_core` (`ui_server` + `agent.py`), `voicely_caddy`, Supabase (`nxztbipouwesdiewsnkk`) |
| **Critical Issues** | **7** | Unauth `/api/demo-token`, Google OAuth `NameError`, memory/config IDORs, RAM-only billing, LiveKit shutdown skipping `usage_worker`, live Framer placeholder Privacy/Terms/Contact, missing `RAZORPAY_WEBHOOK_SECRET` |
| **High-Priority Issues** | **10** | Scope escalation on `switch-org`/`refresh`, RAM-only sessions/rate-limits, CSRF gaps, unauth `/admin/compiler`, shared Supabase student DB, WhatsApp `DEFAULT_ORG_ID` fallback, no backups/CI |
| **Pending Development Tasks** | **20** | Grouped into Phases 1–6 in `19_MASTER_ACTION_PLAN.md` |
| **Production Readiness Score** | **44% (NO-GO)** | Safe only after resolving Phase 1 Critical blockers |

### Production Readiness Scoring Methodology
| Category | Weight | Score | Weighted | Key Reason |
|---|---|---|---|---|
| **Security & Access Control** | 25% | 30% | 7.5% | Unauth `/api/demo-token`, v1 memory/config IDORs, `switch-org`/`refresh` scope escalation, broken Google OAuth |
| **Billing, Wallet & Metering** | 20% | 35% | 7.0% | `BillingStore` loses subscriptions/invoices on restart; LiveKit shutdown skips `usage_worker`; missing `RAZORPAY_WEBHOOK_SECRET` |
| **Public Site, SEO & Legal** | 15% | 35% | 5.25% | `middleware.js` serves Framer placeholders for Privacy, Terms, Security, Customers, Blog, and broken Contact form |
| **Database & Supabase** | 15% | 60% | 9.0% | Healthy Postgres 17 + RLS enabled, but shared with 136k student rows + 59 RLS `initplan` warnings + local draft drift |
| **AI Voice Engine & Telephony** | 15% | 75% | 11.25% | LiveKit + STT/TTS + BVC + circuit breakers solid; `FORCE_SARVAM_STT=1` override & email post-call stub |
| **DevOps, Backups & Monitoring** | 10% | 40% | 4.0% | Docker + Caddy live, but zero CI/CD, no Sentry/alerts, no automated DB/volume backups, paid EC2 post-trial |
| **Total** | **100%** | — | **44.0%** | **NO-GO for unattended commercial SaaS launch** |

---

## 2. What Voicely AI Is Today (Truthful State)

Voicely AI has a **strong, feature-rich engineering core** — a real-time LiveKit voice engine (`engine/agent_runtime.py`) with multi-provider STT/TTS/LLM circuit breakers, a clean 14-tab Customer CRM (`frontend/client-crm/`), a comprehensive Superadmin Control Tower (`frontend/admin/`), and a working ₹549/mo Phone Number Marketplace with Razorpay Test Mode checkout.

However, it is **NOT yet safe for unattended commercial production** due to 7 critical gaps:
1. **Security & Auth:** `GET /api/demo-token` is unauthenticated without `agent_id`; `POST /api/auth/google` crashes with `NameError` (`ui_server.py:847`); v1 routes (`/api/lead-memory`, `/api/memory/*`, `/api/assistants/{id}/settings*`) expose cross-tenant memory and global `config.json`/worker control; `switch-org` and `refresh` allow admin/customer scope escalation.
2. **Billing Persistence & Metering:** `BillingStore` holds subscriptions, invoices, refunds, and revenue only in RAM, losing them on restart; LiveKit's `unified_shutdown_hook` does not trigger `usage_worker` / `finalize_call_charge`; `RAZORPAY_WEBHOOK_SECRET` is unset.
3. **Public Site & Legal:** `frontend/middleware.js:124-135` overrides 9 bespoke pages (`privacy`, `terms`, `contact`, `security`, `customers`, `blog`, `pricing`, `about`, `solutions`) with Framer `subpages/*` — putting **"Review pending" placeholder Privacy/Terms** and a **broken Contact form** live on `voicelyai.in`.
4. **Database & Infra:** Supabase `nxztbipouwesdiewsnkk` is shared with unrelated student exam tables (`136,680` rows in `results_marks`); local `tenancy.db`/`auth_otps.db` SQLite files and RAM sessions prevent multi-worker scaling; AWS EC2 free trial has ended with no automated backups or CI/CD.

---

## 3. Complete Document Index (`VOICELY_COMPLETE_AUDIT/`)

- `01_COMPLETE_PROJECT_INVENTORY.md` — Workspace & `Ai-voice/` module inventory
- `02_ALL_DOMAINS_AND_SUBDOMAINS.md` — All 14 domains/subdomains & architecture diagram
- `03_COMPLETE_WEBSITE_PAGE_INVENTORY.md` — All 95 HTML files, SEO, status & broken routes
- `04_FRONTEND_ARCHITECTURE.md` — Hybrid Framer/Vanilla JS/Bespoke architecture & refresh split
- `05_BACKEND_AND_API_INVENTORY.md` — Complete 165+ endpoint inventory & v1/v2 collisions
- `06_AUTHENTICATION_AND_ACCESS_CONTROL.md` — Cookies, JWT, OAuth, RBAC & scope escalation findings
- `07_DATABASE_AND_SUPABASE_AUDIT.md` — Live Supabase tables, migrations, RLS & advisor lints
- `08_AI_VOICE_ENGINE_AUDIT.md` — LiveKit runtime, STT/TTS/LLM, memory, recording & call flow
- `09_BILLING_WALLET_AND_PAYMENTS.md` — Razorpay/Stripe, wallet ledger, & persistence gaps
- `10_HOSTING_AND_DEVOPS_AUDIT.md` — Vercel, EC2, Docker, Caddy, Supervisord & CI/CD gaps
- `11_SECURITY_AUDIT.md` — Classified Critical/High/Medium/Low security findings
- `12_INTEGRATIONS_INVENTORY.md` — 20+ third-party integrations & readiness status
- `13_CURRENT_DEVELOPMENT_STATUS.md` — Git branches, uncommitted state & workstream verification
- `14_TESTING_AND_PRODUCTION_READINESS.md` — Test suite inventory & Go/No-Go checklist
- `15_BUSINESS_AND_SAAS_READINESS.md` — Commercial, legal, DPDPA & TRAI compliance review
- `16_MISSING_FEATURES_AND_REQUIREMENTS.md` — Categorized gap analysis (A–M)
- `17_ARCHITECTURE_DIAGRAMS.md` — 5 Mermaid architecture, auth, call, billing & ER diagrams
- `18_MIGRATION_READINESS.md` — AWS EC2 exit & x86_64 vs ARM64 compatibility assessment
- `19_MASTER_ACTION_PLAN.md` — Phased 1–6 roadmap with dependencies & effort
- `20_ENVIRONMENT_VARIABLE_INVENTORY.md` — Complete redacted env var matrix
