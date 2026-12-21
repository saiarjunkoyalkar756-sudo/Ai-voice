# 00 â€” VOICELY AI: Executive Audit Summary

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
| **Pending Development Tasks** | **20** | Grouped into Phases 1â€“6 in `19_MASTER_ACTION_PLAN.md` |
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
| **Total** | **100%** | â€” | **44.0%** | **NO-GO for unattended commercial SaaS launch** |

---

## 2. What Voicely AI Is Today (Truthful State)

Voicely AI has a **strong, feature-rich engineering core** â€” a real-time LiveKit voice engine (`engine/agent_runtime.py`) with multi-provider STT/TTS/LLM circuit breakers, a clean 14-tab Customer CRM (`frontend/client-crm/`), a comprehensive Superadmin Control Tower (`frontend/admin/`), and a working â‚¹549/mo Phone Number Marketplace with Razorpay Test Mode checkout.

However, it is **NOT yet safe for unattended commercial production** due to 7 critical gaps:
1. **Security & Auth:** `GET /api/demo-token` is unauthenticated without `agent_id`; `POST /api/auth/google` crashes with `NameError` (`ui_server.py:847`); v1 routes (`/api/lead-memory`, `/api/memory/*`, `/api/assistants/{id}/settings*`) expose cross-tenant memory and global `config.json`/worker control; `switch-org` and `refresh` allow admin/customer scope escalation.
2. **Billing Persistence & Metering:** `BillingStore` holds subscriptions, invoices, refunds, and revenue only in RAM, losing them on restart; LiveKit's `unified_shutdown_hook` does not trigger `usage_worker` / `finalize_call_charge`; `RAZORPAY_WEBHOOK_SECRET` is unset.
3. **Public Site & Legal:** `frontend/middleware.js:124-135` overrides 9 bespoke pages (`privacy`, `terms`, `contact`, `security`, `customers`, `blog`, `pricing`, `about`, `solutions`) with Framer `subpages/*` â€” putting **"Review pending" placeholder Privacy/Terms** and a **broken Contact form** live on `voicelyai.in`.
4. **Database & Infra:** Supabase `nxztbipouwesdiewsnkk` is shared with unrelated student exam tables (`136,680` rows in `results_marks`); local `tenancy.db`/`auth_otps.db` SQLite files and RAM sessions prevent multi-worker scaling; AWS EC2 free trial has ended with no automated backups or CI/CD.

---

## 3. Complete Document Index (`VOICELY_COMPLETE_AUDIT/`)

- `01_COMPLETE_PROJECT_INVENTORY.md` â€” Workspace & `Ai-voice/` module inventory
- `02_ALL_DOMAINS_AND_SUBDOMAINS.md` â€” All 14 domains/subdomains & architecture diagram
- `03_COMPLETE_WEBSITE_PAGE_INVENTORY.md` â€” All 95 HTML files, SEO, status & broken routes
- `04_FRONTEND_ARCHITECTURE.md` â€” Hybrid Framer/Vanilla JS/Bespoke architecture & refresh split
- `05_BACKEND_AND_API_INVENTORY.md` â€” Complete 165+ endpoint inventory & v1/v2 collisions
- `06_AUTHENTICATION_AND_ACCESS_CONTROL.md` â€” Cookies, JWT, OAuth, RBAC & scope escalation findings
- `07_DATABASE_AND_SUPABASE_AUDIT.md` â€” Live Supabase tables, migrations, RLS & advisor lints
- `08_AI_VOICE_ENGINE_AUDIT.md` â€” LiveKit runtime, STT/TTS/LLM, memory, recording & call flow
- `09_BILLING_WALLET_AND_PAYMENTS.md` â€” Razorpay/Stripe, wallet ledger, & persistence gaps
- `10_HOSTING_AND_DEVOPS_AUDIT.md` â€” Vercel, EC2, Docker, Caddy, Supervisord & CI/CD gaps
- `11_SECURITY_AUDIT.md` â€” Classified Critical/High/Medium/Low security findings
- `12_INTEGRATIONS_INVENTORY.md` â€” 20+ third-party integrations & readiness status
- `13_CURRENT_DEVELOPMENT_STATUS.md` â€” Git branches, uncommitted state & workstream verification
- `14_TESTING_AND_PRODUCTION_READINESS.md` â€” Test suite inventory & Go/No-Go checklist
- `15_BUSINESS_AND_SAAS_READINESS.md` â€” Commercial, legal, DPDPA & TRAI compliance review
- `16_MISSING_FEATURES_AND_REQUIREMENTS.md` â€” Categorized gap analysis (Aâ€“M)
- `17_ARCHITECTURE_DIAGRAMS.md` â€” 5 Mermaid architecture, auth, call, billing & ER diagrams
- `18_MIGRATION_READINESS.md` â€” AWS EC2 exit & x86_64 vs ARM64 compatibility assessment
- `19_MASTER_ACTION_PLAN.md` â€” Phased 1â€“6 roadmap with dependencies & effort
- `20_ENVIRONMENT_VARIABLE_INVENTORY.md` â€” Complete redacted env var matrix


---

# 01 â€” Complete Project Inventory

**Audit Date:** 2026-12-19  
**Workspace Root:** `c:\Users\koyal\Downloads\SAIARJUN_GITHUB`  
**Scope:** Strictly read-only inspection of all workspace repositories, subprojects, archives, and deployment artifacts.

---

## 1. Workspace-Level Projects (`c:\Users\koyal\Downloads\SAIARJUN_GITHUB`)

| Project Name | Repository / Path | Technology | Purpose | Dependencies | Status | Deployment | Issues | Missing Work |
|---|---|---|---|---|---|---|---|---|
| **VOICELY AI (`Ai-voice`)** | `Ai-voice/` (branch `fix/solutions-refresh-consistency`, HEAD `7062875`) | Python 3.11, FastAPI, LiveKit Agents, Vanilla JS, Static/Framer HTML, Supabase Postgres, Redis | Multi-tenant AI Phone Agents & SaaS CRM platform (`voicelyai.in`) | `fastapi`, `uvicorn`, `livekit-agents`, `google-genai`, `sarvamai`, `soniox`, `twilio`, `psycopg2`, `supabase`, `httpx`, `redis` | **Partial / Active Production** | Vercel (`voicely-frontend`) + AWS EC2 (`3.27.169.179`, Docker `voicely_core` + `caddy`) + Supabase (`nxztbipouwesdiewsnkk`) | In-memory billing/session state; Framer placeholder pages shadowing bespoke pages; Google OAuth `NameError`; unauthenticated `/api/demo-token` | Wire PG billing persistence, fix security/tenant IDORs, remove Framer placeholders, add CI/CD |
| **Legacy cPanel `frontend/`** | `frontend/` (workspace root, untracked) | Static HTML + PHP (`demo.html`, `api/*.php`) | Older cPanel-era Voicely demo & PHP webhook/lead stubs | PHP runtime (none local) | **Abandoned / Broken** | Not deployed | `demo.html:109` calls `/api/contact.php` which is missing from `frontend/api/` | Archive or remove to avoid confusion with `Ai-voice/frontend/` |
| **ApplyPilot** | `ApplyPilot/` | Next.js 14.1.0, Tailwind, Python CLI, FastAPI (`:8003`, `:8004`, `:8006`) | Autonomous AI job-search & application copilot | Next.js, React, Lucide, FastAPI | **Partial / Prototype** | Local-only | Hardcodes `http://localhost:8003/8004/8006` and static mock arrays (`frontend/src/app/page.tsx:24-58`) | Separate repo; unrelated to Voicely |
| **DART-AI** | `DART-AI/` | Astro 5.4.2 SSR + FastAPI + Legacy PWA (`app/static/`) | Unified multi-model Generative AI Studio | Astro, FastAPI | **Complete (local)** | Local `:8005` (`PROJECTS_TEST_AUDIT.md`) | Unrelated sibling project | Separate repo |
| **GEMINIRECON-** | `GEMINIRECON-/` | React 18 + Vite 5 + TS + FastAPI + CLI/TUI | AI-assisted cybersecurity reconnaissance scanner | React, Vite, FastAPI | **Complete** | Vercel (`PROJECTS_TEST_AUDIT.md`) | Unrelated sibling project | Separate repo |
| **PhantomNet-v4.0** | `PhantomNet-v4.0/` | FastAPI + Neo4j + Redpanda + React 19 Vite SPA + Next.js 16.3.1 | Autonomous SOC / Cyber-Defense & SOAR Platform | React, Next.js, Neo4j, Redpanda | **Complete** | Local `:8006` (`PROJECTS_TEST_AUDIT.md`) | Unrelated sibling project | Separate repo |
| **secureai** | `secureai/` | React 19 + Vite 8 + Express + Docker Sandbox | Sandboxed AI code execution & AST threat inspection | React, Express, Docker | **Partial / Refactor** | Vercel landing | 13 failing tests (`PROJECTS_TEST_AUDIT.md`) | Separate repo |
| **Backups & Archives** | `backups/`, root `*.tar.gz`, `*.html`, `*.png`, `scratch/` | Zip, Git bundle, tarballs, screenshots | Historical "Speaksy" -> "Voicely" rebrand archives & browser captures | None | **Archive** | None | Clutters workspace root (includes stray `-C` file) | Move to cold storage outside repo |

---

## 2. `Ai-voice/` Internal Modules & Subprojects

| Component | Path | Technology | Purpose | Status | Issues / Notes |
|---|---|---|---|---|---|
| **Backend API Server** | `Ai-voice/ui_server.py`, `org_routes.py`, `dashboard_routes.py`, `platform_routes.py`, `docs_routes.py`, `whatsapp_*.py`, `backend/` | Python 3.11 + FastAPI + Uvicorn (1 worker) | Multi-tenant REST API (`/api/auth/*`, `/api/v2/*`, `/api/admin/*`), static/HTML serving | **Partial / Production** | Parallel v1 (`/api/*`) and v2 (`/api/v2/*`) routes; critical auth/IDOR gaps on v1 routes; `docs_status_routes.py` unmounted |
| **AI Voice Engine** | `Ai-voice/agent.py`, `engine/`, `stt_*.py`, `tts_*.py`, `gemini_*.py`, `cartesia_tts.py`, `re_voice_memory/`, `recording.py`, `post_call_handler.py` | LiveKit Agents SDK (`>=1.6.4`), Silero VAD, Gemini/DeepSeek/Groq, Soniox/Sarvam, Cartesia/Gemini/Sarvam TTS | Real-time inbound/outbound SIP & WebRTC voice agent runtime + memory + recording | **Partial / Production** | `FORCE_SARVAM_STT=1` default override; LiveKit call shutdown skips `usage_worker`; `post_call_handler.py:105-109` email action stubbed |
| **SaaS Customer Workspace (`app` / `crm`)** | `Ai-voice/frontend/client-crm/`, `frontend/shared/` | Vanilla ES6 Modules + CSS (`styles.css`, `vercel-ui.css`) + Lucide + LiveKit UMD | 14-tab tenant dashboard (Agents, Leads, CRM, Calls, Campaigns, Numbers, Knowledge, Analytics, Integrations, Team, Billing, Settings, Developers) | **Complete (UI) / Partial (Backend persistence)** | Deployed to Vercel & EC2; `whatsapp-connect.js` shows 3 "Coming soon" cards |
| **Super Admin Portal (`admin`)** | `Ai-voice/frontend/admin/` | Vanilla ES6 Modules + CSS | Platform administration (Orgs, Users, Number Pool, Billing, Kill Switches, Flags, Impersonation, Audit, Support, Partners) | **Complete (UI) / Partial (Backend persistence)** | `admin.js:156-177` dead `renderUsers()`; `/admin/compiler` (`platform_routes.py:492`) is unauthenticated and 404 on Vercel |
| **Public Marketing Site & Framer Export** | `Ai-voice/frontend/index.html`, `frontend/subpages/` (27 files) | Framer static HTML/JS bundle + `shared/voicely-audio.js` | Public marketing pages (`voicelyai.in`) | **Partial / Broken** | **8 subpages + homepage contain explicit placeholder text**; `subpages/contact.html:538` form is dead (`mailto:*@example.com`) |
| **Bespoke SEO & Industry Pages** | `Ai-voice/frontend/{solutions,use-cases,languages,blog}/*.html`, `pricing.html`, `contact.html`, `privacy.html`, `terms.html` | Static HTML + `shared/voicely-theme.css` + `shared/site-nav.js` | SEO-optimized India-focused industry, use-case, language, legal, and demo pages | **Complete (Source) / Partially Shadowed** | `frontend/middleware.js:124-135` shadows 9 bespoke pages (`contact`, `pricing`, `privacy`, `terms`, `security`, `customers`, `blog`, `about`, `solutions`) with Framer `subpages/*` |
| **Legacy Client Portals** | `Ai-voice/frontend/dashboard.html`, `frontend/tinglish-vk-realty/`, `frontend/demo.html` | Legacy HTML + JS (`app.js`, `vk-realty-*.js`) | Older Cyberhost / VK Realty microsites & dashboards | **Outdated / Duplicate** | Displays "Cyberhost" branding; `demo.html:109` calls dead `/api/contact.php` |
| **Support & Partner Portals** | `Ai-voice/frontend/support/`, `frontend/partners/`, `frontend/status/` | Static HTML + Vanilla JS | Dedicated portals for `support.`, `partners.`, `status.voicelyai.in` | **Complete** | `status/index.html` lacks `noindex` on main domain |
| **API Documentation App** | `Ai-voice/docs_html/`, `docs/`, `docs_routes.py` | Static HTML/JSON + FastAPI | Interactive developer API docs (`/docs`, `/docs/view`) | **Partial** | Collides with FastAPI `docs_url="/docs"` in non-prod; lacks mobile responsive CSS |
| **Framer Raw Export Archive** | `Ai-voice/Voicely_landing/` | Framer export + Node `serve.js` | Original export of `particular-reassurance-420724.framer.app` | **Duplicate / Archive** | Retains Framer preview canonicals |
| **Speaksy Legacy Archive** | `Ai-voice/_extracted/` | Extracted JSON, HTML, zip bundles | Pre-Voicely "Speaksy" client configs & pentest/secrets zips | **Abandoned / Security Risk** | Contains `SPEAKSY_SECRETS_BUNDLE*.zip` and `SPEAKSY_SECRETS_INVENTORY.txt` in repo tree |
| **Background Workers** | `Ai-voice/workers/{campaign_worker,usage_worker,webhook_worker}/` | Python async modules | Outbound batch dialing, usage metering, webhook retries/DLQ | **Partial** | In-process only (no dedicated worker queue/Celery/Redis worker daemon) |
| **Database Migrations** | `Ai-voice/database/`, `Ai-voice/sql/` | PostgreSQL SQL + `psycopg2` `migrator.py` | Multi-tenant schema (`001`â€“`009` + `010`/`011` drafts) & RLS policies | **Partial** | Drafts `010`/`011` applied to Supabase via MCP (`20261218*`), but still in `drafts/` locally; `sql/` contains legacy permissive `anon` scripts |


---

# 02 â€” Complete Domain and Subdomain Inventory

**Audit Date:** 2026-12-19  
**Note on Verification:** Domain routing, middleware, Vercel config, Caddy config, and backend cookie/CORS logic are **VERIFIED** from source code. Live Cloudflare DNS/WAF settings, GoDaddy DNS records, and Vercel Dashboard domain bindings could not be queried directly in this read-only audit and are marked **NOT VERIFIED** where applicable.

---

## 1. Domain & Subdomain Inventory

| Domain / Subdomain | Intended Purpose | Actual Current Purpose | Hosting Provider | DNS Record / Target | Proxy / CDN & SSL | App Connected | Backend / API Connection | Auth Method & Cookie Scope | CORS & Redirects | Status & Issues | Required / Optional |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **`voicelyai.in`** | Public marketing website & SEO hub | Serves Framer homepage (`frontend/index.html`) + Framer/bespoke subpages | **Vercel** (`voicely-frontend`) | NOT VERIFIED (Vercel apex A/ALIAS) | Cloudflare/Vercel Edge (`NOT VERIFIED` CF proxy) | `frontend/index.html` + `middleware.js` + `vercel.json` | Proxies `/api/*`, `/static/*`, `/health`, `/dashboard` to `https://api.voicelyai.in` (`vercel.json:198-216`) | Public; `/login` redirects post-login to `app.voicelyai.in` | `ALLOWED_ORIGINS` env | **Partial / Broken**: `middleware.js:124-135` forces placeholder Framer `subpages/*` over 9 bespoke pages (`contact`, `pricing`, `privacy`, `terms`, `security`, `customers`, `blog`, `about`, `solutions`) | **Required** |
| **`www.voicelyai.in`** | WWW alias for marketing site | Permanent 308 redirect to `https://voicelyai.in` (`vercel.json:5-13`) | **Vercel** | NOT VERIFIED (CNAME) | Vercel/CF TLS | Redirect only | None | None | 308 -> `https://voicelyai.in/$1` | **Verified in source**; live DNS/SSL `NOT VERIFIED` | **Required** |
| **`app.voicelyai.in`** | Primary Customer SaaS Workspace | Serves `frontend/client-crm/index.html` (`vercel.json:74-88`, `middleware.js:55-68`) | **Vercel** (UI) + **EC2 Caddyfile** (`Caddyfile:17-37`) | NOT VERIFIED | Vercel/CF TLS (`noindex, nofollow`, `no-store`) | Customer CRM 14-tab SPA | `/api/*` proxied to `https://api.voicelyai.in/api/*` | JWT `voicely_auth` cookie (`HttpOnly`, `SameSite=Lax`, `Secure`, optional `AUTH_COOKIE_DOMAIN`) + Bearer + Google SSO | `X-Voicely-App: customer`; blocks `/admin` | **Working** (verified in browser during session); **Issue**: `Caddyfile:17-37` also still defines `app.voicelyai.in` -> `localhost:8000` | **Required** |
| **`crm.voicelyai.in`** | Customer CRM subdomain | Rewrites `/` -> `/client-crm/index.html` (`vercel.json:89-103`) â€” same Customer Workspace as `app.` | **Vercel** | NOT VERIFIED | Vercel/CF TLS (`noindex, nofollow`) | Customer CRM SPA | Proxied to `api.voicelyai.in` | `voicely_auth` (`customer` scope) | `X-Voicely-App: customer` | **Working (in config)**; overlaps functionally with `app.voicelyai.in` | **Optional / Alias** |
| **`admin.voicelyai.in`** | Superadmin Platform Control Tower | Serves `frontend/admin/index.html` & `frontend/admin/login.html` (`vercel.json:104-113`, `middleware.js:70-89`) | **Vercel** (UI) + **EC2 API** | NOT VERIFIED | Vercel/CF TLS (`noindex, nofollow`) | Platform Admin SPA | Proxied to `api.voicelyai.in` | Host-only `voicely_admin_auth` cookie (`domain=None`, `HttpOnly`, `SameSite=Lax`, `sa=True`, Google SSO disabled) | `X-Voicely-App: admin`; redirects `/crm` -> `/`; blocks customer tokens | **Working** (verified in browser); **Issue**: `/admin/compiler` (`platform_routes.py:492`) 404s on Vercel; global CSRF skips `voicely_admin_auth` | **Required** |
| **`api.voicelyai.in`** | Backend FastAPI REST & Webhook API | Reverse-proxies all backend routes, WebSockets, recordings, and webhooks to `voicely_core:8000` | **AWS EC2** (`3.27.169.179`) + **Caddy** (`Caddyfile:1-15`) | NOT VERIFIED (A record -> `3.27.169.179`) | Caddy Let's Encrypt TLS (`NOT VERIFIED` CF proxy) | FastAPI `ui_server.py:45` | Direct origin `:8000` | Bearer JWT / cookies / `X-Voicely-API-Key` / HMAC webhooks | `CORSMiddleware` omits `X-Voicely-App` in `allow_headers` (`ui_server.py:108`) | **Working**; **Security Risk**: `Caddyfile` does not strip spoofable `X-Voicely-App` / `X-Forwarded-Host` headers | **Required** |
| **`status.voicelyai.in`** | Public System Status Page | Rewrites `/` -> `/status/index.html` (`vercel.json:114-122`, `middleware.js:91-97`) | **Vercel** | NOT VERIFIED | Vercel/CF TLS | `frontend/status/index.html` | Calls `GET /api/public/status` | Public (no auth) | `vercel.json:64` omits `status.` from `noindex` header | **Verified in source**; live DNS `NOT VERIFIED` | **Optional / Recommended** |
| **`support.voicelyai.in`** | Customer & Public Support Portal | Rewrites `/` -> `/support/index.html` (`vercel.json:144-153`, `middleware.js:99-105`) | **Vercel** | NOT VERIFIED | Vercel/CF TLS (`noindex, nofollow`) | `frontend/support/index.html` | Calls `/api/v2/support/tickets` & `/api/v2/support/public` | Optional `voicely_auth` | `middleware.js` rewrites root | **Verified in source**; live DNS `NOT VERIFIED` | **Optional** |
| **`partners.voicelyai.in`** | Partner & Reseller Portal | Rewrites `/` -> `/partners/index.html` (`vercel.json:154-163`, `middleware.js:107-113`) | **Vercel** | NOT VERIFIED | Vercel/CF TLS (`noindex, nofollow`) | `frontend/partners/index.html` | Calls `/api/v2/partners/*` | `voicely_auth` | `middleware.js` rewrites root | **Verified in source**; live DNS `NOT VERIFIED` | **Optional** |
| **`clients.voicelyai.in`** | Legacy/Alias Client Portal | Listed in `vercel.json:64` (`noindex` header) and `middleware.js:7` (`CUSTOMER_HOSTS`) | **Vercel** | NOT VERIFIED | Vercel/CF TLS | Customer CRM SPA | Proxied to `api.voicelyai.in` | `voicely_auth` | Same as `app.` | **Partial**: listed in `middleware.js:7` & `vercel.json:64`, but lacks dedicated root rewrite block in `vercel.json:73-163` | **Optional / Legacy** |
| **`billing.voicelyai.in`** | Dedicated Billing Portal Alias | Rewrites `/` -> `/billing` (`vercel.json:123-133`), listed in `middleware.js:7` | **Vercel** | NOT VERIFIED | Vercel/CF TLS (`noindex, nofollow`) | **Broken rewrite** (`/billing` has no `billing.html` in `frontend/`!) | Proxied | `voicely_auth` | Same as `app.` | **Broken in config**: `vercel.json:126` rewrites `/` to `/billing`, which is not a standalone HTML page | **Unused / Broken** |
| **`docs.voicelyai.in`** | Developer API Docs | Mentioned in architecture plans/user requests; **NOT in `vercel.json` or `middleware.js`** | Not configured on Vercel | NOT VERIFIED | N/A | Currently served at `voicelyai.in/docs` / `api.voicelyai.in/docs` | `docs_routes.py` | Public | N/A | **Missing / Planned** | **Optional / Planned** |
| **`engine.voicelyai.in` / `voice.voicelyai.in` / `webhooks.voicelyai.in`** | Internal Voice Engine, LiveKit/WebRTC, Dedicated Webhooks | Mentioned in Phase 1 user constraints; **not in `Caddyfile` or `vercel.json`** | Not configured | NOT VERIFIED | N/A | Port `8081` on EC2 is exposed in `docker-compose.yml:12` | LiveKit/FastAPI | N/A | N/A | **Unconfigured / Planned**; port `8081` should remain restricted | **Planned** |
| **`api-maruthi.pikachuhosting.online`** | Legacy/SMTP host | Referenced in `Ai-voice/Caddyfile` (EC2 history) and `.env:70` (`SMTP_HOST`) | External Mail / Legacy VPS | NOT VERIFIED | TLS | SMTP server (`mail.api-maruthi.pikachuhosting.online:465`) | Outbound OTP/verification emails | SMTP Auth | N/A | Active as `SMTP_HOST` in `.env` | **Legacy Infra** |

---

## 2. Domain & Routing Architecture Diagram

```mermaid
flowchart TB
    User["End Users & Browsers"] --> CF["Cloudflare DNS / WAF (Live Status NOT VERIFIED)"]
    CF -->|"voicelyai.in / www -> 308"| Vercel["Vercel Edge Network (middleware.js + vercel.json)"]
    CF -->|"app. / crm. / admin. / status. / support. / partners."| Vercel
    CF -->|"api.voicelyai.in"| EC2Caddy["AWS EC2 3.27.169.179 (Caddy :80/:443)"]

    Vercel -->|"Marketing Static + Framer subpages/*"| StaticUI["Public Website & SEO Pages"]
    Vercel -->|"Host Routing: admin. -> /admin/*"| AdminUI["Admin SPA (Host-only voicely_admin_auth)"]
    Vercel -->|"Host Routing: app./crm. -> /client-crm/*"| ClientUI["Customer CRM SPA (voicely_auth)"]
    Vercel -->|"Proxy /api/*, /static/*, /health, /dashboard"| EC2Caddy

    EC2Caddy -->|"http://localhost:8000"| FastAPI["voicely_core: FastAPI ui_server.py"]
    FastAPI -->|"SQL / REST / S3"| Supabase["Supabase nxztbipouwesdiewsnkk (ap-northeast-2)"]
    FastAPI -->|"KV / Rate Limit"| Redis["Upstash Redis (rediss://)"]
    FastAPI -->|"Agent Dispatch / SIP"| LiveKit["LiveKit Cloud + SIP Trunks"]
```


---

# 03 â€” Complete Website Page Inventory

**Audit Date:** 2026-12-19  
**Scope:** All 95 HTML files in `Ai-voice/` plus inline HTML routes in `ui_server.py` and `platform_routes.py`. Planned/missing pages are separated in Section 5.

---

## 1. Public Marketing Pages â€” Framer Export (`frontend/index.html` & `frontend/subpages/*.html`)

All 27 Framer pages share Framer static runtime JS, `shared/voicely-audio.js` (on audio-enabled pages), and responsive breakpoints (`>=1200px`, `810â€“1199.98px`, `<=809.98px`).

| URL (Vercel) | File Path | `<title>` | Type | Functionality & API Deps | SEO | Mobile | Status | Missing / Issues |
|---|---|---|---|---|---|---|---|---|
| `/` | `frontend/index.html` | `Voicely \| AI phone agents for Indian businesses` | Public | Hero, audio demos (`/audio/usecases/*.mp3`), workflow preview | Canonical `voicelyai.in/`, desc present, `index` | Yes | **Partial** | Contains `"Illustrative outcome"` and `"Placeholder showcase... Customer name / Role and company pending"` (`:674,692`) |
| `/solutions` | `frontend/subpages/solutions.html` | `Voicely solutions \| AI calling for your business workflows` | Public | Framer solutions overview | Canonical, desc | Yes | **Partial** | Shadows bespoke `frontend/solutions/index.html` via `middleware.js:125` |
| `/pricing` | `frontend/subpages/pricing.html` | `Voicely pricing \| AI calling from â‚¹3.99 per live minute` | Public | Framer pricing overview | Canonical, desc | Yes | **Partial** | Shadows `frontend/pricing.html` on Vercel (FastAPI serves `frontend/pricing.html` â€” split rendering!) |
| `/features` | `frontend/subpages/features.html` | `Voicely features \| Multilingual calling and CRM automation` | Public | Feature showcase | Canonical, desc, in `sitemap.xml` | Yes | **Working** | No bespoke counterpart |
| `/integrations` | `frontend/subpages/integrations.html` | `Voicely integrations \| Connect calls to your existing stack` | Public | Integration showcase | Canonical, desc, in `sitemap.xml` | Yes | **Working** | No bespoke counterpart |
| `/about` | `frontend/subpages/about.html` | `About Voicely \| Built for Indian business conversations` | Public | Company page | Canonical, desc | Yes | **Partial** | Shadows `frontend/about.html` |
| `/contact` | `frontend/subpages/contact.html` | `Book a live demo \| Voicely AI phone agents` | Public | **Broken form** (`method="post"` no backend `action`) | Canonical, desc | Yes | **Broken** | Form does not call `/api/public/contact`; has `mailto:*@example.com`; shadows working `frontend/contact.html` |
| `/customers` | `frontend/subpages/customers.html` | `Voicely customer stories \| Showcase placeholders` | Public | Template placeholder cards | Canonical, desc | Yes | **Broken / Placeholder** | Explicitly says `"not verified customer results"`; shadows `frontend/customers.html` |
| `/blog` | `frontend/subpages/blog.html` | `Voicely blog \| Editorial placeholders` | Public | Template blog cards | Canonical, desc | Yes | **Broken / Placeholder** | Shadows `frontend/blog.html` and orphans the 3 real `/blog/*.html` guides |
| `/security` | `frontend/subpages/security.html` | `Voicely security \| Review and approval pending` | Public | Placeholder security copy | Canonical, desc | Yes | **Broken / Placeholder** | Shadows `frontend/security.html` |
| `/privacy` | `frontend/subpages/privacy.html` | `Privacy policy \| Voicely \| Review pending` | Public | Placeholder privacy policy | Canonical, desc | Yes | **Broken / Placeholder** | Critical legal bug: shadows real `frontend/privacy.html` on Vercel |
| `/terms` | `frontend/subpages/terms.html` | `Terms of service \| Voicely \| Review pending` | Public | Placeholder terms | Canonical, desc | Yes | **Broken / Placeholder** | Critical legal bug: shadows real `frontend/terms.html` on Vercel |
| `/compare` | `frontend/subpages/compare.html` | `Compare calling workflows \| Voicely` | Public | Placeholder comparison | In `sitemap.xml` | Yes | **Broken / Placeholder** | Template placeholder in sitemap |
| `/changelog` | `frontend/subpages/changelog.html` | `Voicely product updates \| Release placeholders` | Public | Placeholder releases | Not in `sitemap.xml` | Yes | **Broken / Placeholder** | Retained template examples |
| `/download` | `frontend/subpages/download.html` | `Get started with Voicely \| Book a live demo` | Public | Placeholder app download | Not in `sitemap.xml` | Yes | **Broken / Placeholder** | States app download sections are placeholders |
| `/solutions/sales` | `frontend/subpages/solutions_sales.html` | `Voicely for Lead follow-up \| AI calling workflows` | Public | Lead follow-up page | Not in `sitemap.xml` | Yes | **Partial** | Legacy `sales` slug mismatch |
| `/solutions/customer-success` | `frontend/subpages/solutions_customer-success.html` | `Voicely for Appointments \| AI calling workflows` | Public | Appointments page | Not in `sitemap.xml` | Yes | **Partial** | Legacy `customer-success` slug mismatch |
| `/solutions/founders` | `frontend/subpages/solutions_founders.html` | `Voicely for EMI reminders \| AI calling workflows` | Public | EMI reminders page | Not in `sitemap.xml` | Yes | **Partial** | Legacy `founders` slug mismatch |
| `/solutions/managers` | `frontend/subpages/solutions_managers.html` | `Voicely for Site visits \| AI calling workflows` | Public | Site visits page | Not in `sitemap.xml` | Yes | **Partial** | Legacy `managers` slug mismatch |
| `/solutions/product-teams` | `frontend/subpages/solutions_product-teams.html` | `Voicely for Policy renewals \| AI calling workflows` | Public | Policy renewals page | Not in `sitemap.xml` | Yes | **Partial** | Legacy `product-teams` slug mismatch |
| `/solutions/recruiting` | `frontend/subpages/solutions_recruiting.html` | `Voicely for COD confirmation \| AI calling workflows` | Public | COD confirmation page | Not in `sitemap.xml` | Yes | **Partial** | Legacy `recruiting` slug mismatch |
| `/blog/why-we-never-send-a-bot` (+ 5 other `subpages/blog_*.html`) | `frontend/subpages/blog_*.html` (6 files) | Meeting notetaker template titles | Public | Leftover Framer meeting-notetaker template articles | Not in `sitemap.xml` | Yes | **Broken / Irrelevant** | Off-brand meeting-notes template leftovers |

---

## 2. Bespoke SEO, Industry, Language & Utility Pages (`frontend/`)

All bespoke pages use `shared/voicely-theme.css` + `shared/site-nav.js`, full OG/Twitter/JSON-LD SEO tags, and responsive `@media` grids.

| URL | File Path | `<title>` | Status | Notes |
|---|---|---|---|---|
| `/platform` | `frontend/platform.html` | `Platform & Control Tower Â· Voicely (From â‚¹3.99/min)` | **Working** | Live on Vercel & FastAPI |
| `/careers` | `frontend/careers.html` | `Careers Â· Voicely` | **Working** | Live |
| `/thank-you` | `frontend/thank-you.html` | `Demo Request Received Â· Voicely` | **Working** | `noindex, nofollow` |
| `/404` | `frontend/404.html` | `Page Not Found (404) Â· Voicely` | **Working** | `noindex, nofollow` |
| `/demo` | `frontend/demo.html` | `Voicely Live Interactive Voice Demo` | **Broken** | Line `:109` calls dead `fetch('/api/contact.php')` (masked by `.catch()` fallback) |
| `/lab` | `frontend/lab/index.html` | `Voice Lab Archive Â· Voicely` | **Working** | `noindex, nofollow` |
| `/status` (`status.voicelyai.in`) | `frontend/status/index.html` | `System Status â€” Voicely AI` | **Working** | Calls `GET /api/public/status` (`:164`) |
| `/solutions` *(shadowed)* | `frontend/solutions/index.html` | `Industry AI Voice Solutions (From â‚¹3.99/min) Â· Voicely` | **Shadowed** | Shadowed by Framer `subpages/solutions.html` |
| `/solutions/{real-estate,bfsi-lending,ecommerce,healthcare,insurance}` | `frontend/solutions/*.html` (5 files) | Industry-specific titles | **Working** | Live, indexed, in `sitemap.xml` |
| `/use-cases` + 4 subpages | `frontend/use-cases/*.html` (5 files) | Use-case titles (`emi-reminders`, `cod-confirmation`, `lead-followup`, `appointment-booking`) | **Working** | Live, indexed, in `sitemap.xml` |
| `/languages` + 10 subpages | `frontend/languages/*.html` (11 files) | `hindi`, `hinglish`, `marathi`, `telugu`, `tamil`, `gujarati`, `kannada`, `bengali`, `malayalam`, `punjabi` | **Working** | `explore.html` 308-redirects -> `/languages` |
| `/blog/{dnd-compliance-ai-calling-india,hinglish-voice-ai-lead-qualification,reduce-rto-cod-confirmation-calls}` | `frontend/blog/*.html` (3 files) | Indian Voice AI guides | **Working (Orphaned)** | Live at direct URLs, but orphaned by `subpages/blog.html` shadowing `frontend/blog.html` |
| `/contact`, `/pricing`, `/privacy`, `/terms`, `/security`, `/customers`, `/about`, `/blog` *(bespoke)* | `frontend/*.html` (8 files) | Bespoke titles | **Shadowed** | Replaced on Vercel by Framer `subpages/*` via `middleware.js:124-135` |
| `/docs`, `/docs/view` | `docs_html/index.html` | `Voicely API & Voice Engine Documentation` | **Partial** | Collides with FastAPI `/docs`; lacks mobile `@media` CSS; back-link goes to `/` |

---

## 3. Private Portals, Auth, Customer App, Admin App & Legacy Dashboards

| URL | File Path | Purpose | Auth Required | API Deps | Status & Issues |
|---|---|---|---|---|---|
| `/login` | `frontend/login.html` | Customer login, Google SSO, OTP, forgot password, signup | Public | `/api/auth/*` | **Partial**: Google SSO fails with `NameError` at `ui_server.py:847` |
| `app.voicelyai.in/` (`crm.voicelyai.in/`, `/crm`, `/client-crm`) | `frontend/client-crm/index.html` | 14-tab Customer Workspace (Overview, AI Employees, Leads, Contacts & Tasks, Conversations, Campaigns, Phone Numbers, Knowledge, Analytics, Integrations, Team, Billing, Settings, Developers) | Customer JWT (`voicely_auth`) | `/api/v2/*`, `/api/auth/*`, `/api/demo-token`, `/api/call/single`, `/api/organizations/*` | **Working** (verified in Chrome); `whatsapp-connect.js` has 3 "Coming soon" cards |
| `admin.voicelyai.in/login` (`/admin/login`) | `frontend/admin/login.html` | Superadmin login (Google SSO disabled) | Public (admin host) | `/api/auth/{login,me,sync-cookie}` | **Working** |
| `admin.voicelyai.in/` (`/admin`) | `frontend/admin/index.html` | Superadmin Control Tower (Orgs, Users, Number Pool, Billing, Voice AI, Support, Partners, Webhooks, Health, Governance, Settings) | Superadmin JWT (`voicely_admin_auth`) | `/api/admin/*`, `/api/system/health-details` | **Working**; dead `renderUsers()` at `admin.js:156-177` |
| `/admin/compiler` | `platform_routes.py:492` | Client cartridge/KB compiler UI | **Missing Auth** | `/api/admin/compiler*` | **Broken / Unsecured**: 404 on Vercel; no auth check; reads wrong token key |
| `support.voicelyai.in/` (`/support`) | `frontend/support/index.html` | Customer & public support tickets | Optional | `/api/v2/support/*` | **Working** |
| `partners.voicelyai.in/` (`/partners`) | `frontend/partners/index.html` | Partner & reseller dashboard | Customer JWT | `/api/v2/partners/*` | **Working** |
| `/dashboard` | `frontend/dashboard.html` | Legacy Cyberhost / VK Realty dashboard | JWT | `/api/agents*`, `/api/calls*`, `/api/whatsapp/*` | **Outdated / Duplicate**: hardcoded "Cyberhost" branding |
| `/tinglish-vk-realty*` | `frontend/tinglish-vk-realty/{index,login,dashboard}.html` | Legacy Hyderabad real-estate microsite | Mixed | `/api/auth/*`, `/api/*` | **Outdated / Duplicate**: `login.html` lacks `noindex` |

---

## 4. Missing / Registered-but-404 Routes & Planned Pages

- **Registered in `ui_server.py` but target HTML missing (404):** `/v2` (`index-v2.html`), `/realestate`, `/insurance`, `/fintech` (`frontend/{realestate,insurance,fintech}/index.html`).
- **Broken Vercel rewrite:** `billing.voicelyai.in/` -> `/billing` (`vercel.json:126` has no `billing.html`).
- **Planned / Not Built as Standalone Pages:** Refund Policy (`/refund-policy`), Cookie Policy (`/cookie-policy`), Dedicated Voice Cloning UI page (only voice ID config exists in `cartesia_tts.py`), Dedicated `docs.voicelyai.in` host routing.


---

# 04 â€” Frontend Architecture Audit

**Audit Date:** 2026-12-19  
**Frontend Root:** `c:\Users\koyal\Downloads\SAIARJUN_GITHUB\Ai-voice\frontend`

---

## 1. Framework, Stack & Build Configuration

- **Architecture:** No React/Next.js build in `Ai-voice/frontend/` (`package.json` is minimal for `seo_build.mjs`). Instead, `frontend/` is a **hybrid multi-app static bundle** combining:
  1. **Customer & Admin SPAs** (`client-crm/`, `admin/`): Vanilla ES6 Modules (`<script type="module">`), shared helper `frontend/shared/api.js`, shared CSS (`styles.css`, `vercel-ui.css`), Lucide icons (`/static/vendor/lucide/lucide.min.js`), and LiveKit WebRTC UMD (`livekit-client.umd.min.js`).
  2. **Framer Static Export** (`index.html`, `subpages/*.html`): Pre-rendered Framer HTML/React hydration bundles + `shared/voicely-audio.js` (`:1-416`).
  3. **Bespoke Static SEO Pages** (`solutions/*.html`, `use-cases/*.html`, `languages/*.html`, `blog/*.html`, `pricing.html`, `contact.html`, `privacy.html`, `terms.html`): Pure HTML5 + `shared/voicely-theme.css` + `shared/site-nav.js`.
  4. **Legacy Cyberhost/VK Realty App** (`dashboard.html`, `tinglish-vk-realty/`, `app.js`, `dashboard.js`, `whatsapp-connect.js`).
- **Build Command (`vercel.json:2-4`):** `node scripts/seo_build.mjs`, `outputDirectory: "."`, `cleanUrls: true`.
- **Edge Middleware (`frontend/middleware.js:1-146`):** Runs before static files and `vercel.json` rewrites. Isolates `ADMIN_HOSTS` (`admin.voicelyai.in`) from `CUSTOMER_HOSTS` (`app.`, `crm.`, `clients.`, `billing.voicelyai.in`) and marketing hosts.

---

## 2. State Management, API Communication & Auth Handling

- **Shared API Client (`frontend/shared/api.js`):**
  - Sends `credentials: "include"` (cookies) + optional `Authorization: Bearer` header + `X-Voicely-App` header (`customer` or `admin`) on every request (`api.js:36`).
  - Automatically attempts token refresh via `POST /api/v2/auth/refresh` on `401`.
  - **CORS Mismatch Risk (`ui_server.py:108`):** `CORSMiddleware` omits `X-Voicely-App` from `allow_headers`. Currently masked because Vercel proxies `/api/*` same-origin, but direct cross-origin requests to `api.voicelyai.in` fail preflight.
- **Session Storage:**
  - Customer portal uses `voicely_auth` (`HttpOnly` cookie) + `voicely-auth-token` / `voicely_org_id` in `localStorage`.
  - Admin portal uses host-only `voicely_admin_auth` (`HttpOnly` cookie) + `voicely-admin-auth-token`.
  - **Legacy Mismatch:** `platform_routes.py:492` (`/admin/compiler`) reads `voicely-auth-token` instead of `voicely-admin-auth-token`.

---

## 3. Refresh Behavior, Dual-Personality Routing & Hydration Bugs

1. **`middleware.js` vs `vercel.json` vs `ui_server.py` Dual-Personality Split:**
   - `frontend/middleware.js:124-135` unconditionally rewrites 9 slugs (`/solutions`, `/pricing`, `/security`, `/blog`, `/about`, `/contact`, `/customers`, `/privacy`, `/terms`) to `/subpages/${slug}.html`.
   - Meanwhile `ui_server.py:3898-3907` only prefers `subpages/` for 5 slugs (`solutions`, `security`, `customers`, `about`, `blog`).
   - **Impact:** `/pricing`, `/privacy`, `/terms` render **bespoke HTML on EC2 FastAPI** and **Framer placeholder HTML on Vercel**. On `/contact`, `subpages/contact.html:538` shadows `frontend/contact.html`, breaking `POST /api/public/contact`.
2. **Framer Direct-Link Navigation vs Refresh:**
   - `frontend/index.html:674,692` and Framer navbars link directly to `/subpages/*.html` in places while clean URLs rewrite via `middleware.js`/`vercel.json` (`SOLUTIONS_REFRESH_BUG_REPORT.md:1-74`).
3. **Cache-Busting Strategy:**
   - `client-crm/index.html` and `admin/index.html` use manual query-string cache busters (`?v=20261218e`). Any edit without bumping the query string risks stale browser module caching.
4. **DOM XSS Risks:**
   - `ui_server.py:2941,2953` (`DEMO_PAGE_HTML`) injects `e.message` via `innerHTML`.
   - `frontend/login.html:1323` writes `data.message` into `errorEl.innerHTML`.

---

## 4. Accessibility, Responsive Design & Dead Code

- **Responsive Design:**
  - `client-crm/index.html:32-39` and `styles.css:7947-8010` collapse sidebars/tables at `960px`, `900px`, `640px`.
  - Bespoke SEO pages collapse cleanly across `720pxâ€“1020px` via `voicely-theme.css`.
  - Framer pages handle `1200px` / `810px` / `809px` breakpoints.
  - **Gap:** `docs_html/index.html` uses `.grid { grid-template-columns: 1fr 1fr }` with **no `@media` mobile breakpoint**.
- **Dead Code & Unused Assets:**
  - `frontend/admin/admin.js:156-177`: Unused `renderUsers()` function.
  - `frontend/demo.html:109`: Calls dead `/api/contact.php`.
  - `frontend/whatsapp-connect.js:87,93`: 3 `"Coming soon"` placeholder integration cards.
  - `frontend/app.js:28-37,57`: Hardcoded `Cyberhost Main Agent` & fallback site-visit properties.
  - `Ai-voice/Voicely_landing/`: Duplicate Framer export archive retaining `particular-reassurance-420724.framer.app` canonicals.


---

# 05 â€” Backend and API Inventory

**Audit Date:** 2026-12-19  
**Backend Entry Point:** `Ai-voice/ui_server.py:45` (`FastAPI`, single Uvicorn worker on `:8000` via `supervisord.conf:27-28`)

---

## 1. Backend Architecture Summary

- **Routers Mounted (`ui_server.py:690-744`):**
  - Legacy/Root routers: `dashboard_routes.py` (no prefix), `org_routes.py` (`/api`), `platform_routes.py` (no prefix), `docs_routes.py` (no prefix), `whatsapp_routes.py` (`/api`), `whatsapp_chat_routes.py` (`/api/whatsapp`).
  - Modular v2/Admin routers: `backend/auth` (`/api/v2/auth`), `backend/organizations` (`/api/admin`), `backend/leads` (`/api/v2/leads`), `backend/crm` (`/api/v2/crm`), `backend/agents` (`/api/v2/agents`), `backend/calls` (`/api/v2/calls`), `backend/analytics` (`/api/v2/analytics`), `backend/knowledge` (`/api/v2/knowledge`), `backend/telephony` (`/api/v2/telephony`, `/api/admin/telephony`), `backend/integrations` (`/api/v2/integrations`), `backend/webhooks` (`/api/v2/webhooks`), `backend/campaigns` (`/api/v2/campaigns`), `backend/billing/routes.py` (`/api/v2/billing`, `/api/admin/billing`, `/api/webhooks`), `backend/support` (`/api/v2/support`, `/api/admin/support`), `backend/partners` (`/api/v2/partners`, `/api/admin/partners`).
  - **Unmounted Dead Router:** `docs_status_routes.py:17` duplicates `/api/docs/status` and `/docs-tab`.
- **Exception Handling & Leakage:** Raw `str(exc)` returned in HTTP responses across `ui_server.py` (lines `1296-1297, 2047, 2141, 2175, 2208, 2319, 2380, 3072, 3399`), `dashboard_routes.py` (`231, 371, 481, 719, 761`), `platform_routes.py` (`224, 303`), `backend/knowledge` (`676`), `backend/agents` (`300`), and `backend/billing/routes.py` (`93, 409`).

---

## 2. Complete API Endpoint Inventory

### A. Authentication (`/api/auth/*`, `/api/v2/auth/*`)
| Method | Route | File:Line | Auth / Role | Purpose & Notes |
|---|---|---|---|---|
| `POST` | `/api/auth/login` | `ui_server.py:757` | Public (rate-limited by email) | Password login; enforces `app_context=="admin"` -> `is_superadmin` |
| `POST` | `/api/auth/logout` | `ui_server.py:778` | Public | Revokes `jti` in RAM (`SessionManager`) & clears cookie |
| `GET` | `/api/auth/google/config` | `ui_server.py:797` | Public | Returns `GOOGLE_CLIENT_ID` |
| `POST` | `/api/auth/google` | `ui_server.py:808` | Public (IP rate-limited) | **BROKEN (`NameError` at `:847`: `data.get(...)` instead of `body.get(...)`)** |
| `POST` | `/api/auth/register` | `org_routes.py:212` | Public (no rate limit!) | Creates user + org + verification email; blocked on admin host |
| `GET` | `/api/auth/verify-email` | `org_routes.py:281` | Public (signed JWT) | Marks user email verified |
| `POST` | `/api/auth/verify-email/resend` | `org_routes.py:301` | Public (3/120s) | Resends verification email |
| `POST` | `/api/auth/sync-cookie` | `org_routes.py:323` | `require_auth_context` | Syncs Bearer token to `HttpOnly` cookie |
| `POST` | `/api/auth/switch-org` | `org_routes.py:342` | `require_auth_context` | **HIGH BUG**: issues token with `scope=None` (scope escalation risk) |
| `GET` | `/api/auth/me` | `org_routes.py:383` | `require_auth_context` | Returns user, orgs, active org, role |
| `POST` | `/api/auth/forgot-password/request` & `/reset` | `org_routes.py:689,707` | Public (OTP cooldown / 8/300s) | Password reset via email OTP |
| `POST` | `/api/auth/otp-login/request` & `/verify` | `org_routes.py:733,751` | Public (blocked on admin host) | Passwordless email OTP login |
| `POST` | `/api/v2/auth/refresh` | `backend/auth/__init__.py:243` | Public (refresh token, no rate limit) | **HIGH BUG**: trusts client `app_context` / `X-Voicely-App` |
| `POST` | `/api/v2/auth/revoke` | `backend/auth/__init__.py:266` | `require_auth_context` | Revokes session in RAM |
| `GET/POST/DELETE` | `/api/v2/auth/api-keys*` | `backend/auth/__init__.py:275-296` | `org_context` / `owner,admin` | Tenant API key CRUD |

### B. Organizations & Workspaces (`org_routes.py`)
- `GET /api/organizations` (`:389`), `POST /api/organizations` (`:473`, superadmin), `GET/PATCH /api/organizations/{org_id}` (`:483,497`), `GET/POST/PATCH/DELETE /api/organizations/{org_id}/members*` (`:512-559`), `GET/POST/PATCH /api/organizations/{org_id}/workspaces*` (`:413-452`), `GET /api/portal/features` (`:400`, Public).

### C. Voice Agents & Settings (`ui_server.py`, `dashboard_routes.py`, `backend/agents/__init__.py`)
- **v1 Agents & Global Config:** `GET/POST /api/config` (`ui_server.py:906,910`), `GET/PUT /api/main-agent` (`:951,961`), `GET /api/assistants/settings/catalog` (`:1053`), `GET/PUT/POST /api/assistants/{id}/settings*` (`:1060,1074,1101` â€” **CRITICAL: `require_auth` only, mutates global `config.json` and restarts worker!**), `GET/PUT/POST /api/lang-presets*` (`:1138-1192`), `GET/POST/PUT/DELETE /api/agents*` (`:1389-1888`), `POST /api/agents/create-from-description` (`:1412`), `POST /api/agents/{id}/{toggle,assign-knowledge}` (`dashboard_routes.py:702,727`).
- **v1 Global Settings (`dashboard_routes.py`):** `GET/POST /api/settings/{business-hours,notifications,tone}` (`:509-572`, leaks/mutates global `config.json`), `POST /api/settings/api-keys/unlock` & `GET/PUT /api/settings/api-keys` (`:619-645`, superadmin + `X-API-Settings-Token`), `GET /api/settings/phone-numbers` (`:686`).
- **v2 Agents (`backend/agents/__init__.py`):** `GET /api/v2/agents/templates` (`:234`), `POST /api/v2/agents/voices/preview` (`:243`), `GET /api/v2/agents` (`:384`), `GET /api/v2/agents/{id}` (`:396`), `PATCH .../lifecycle` (`:406`), `POST .../safety` (`:424`), `GET .../versions/diff` (`:441`).

### D. Calls, Logs, Telephony & Campaigns
- **Calls & Logs:** `GET /api/calls` (`ui_server.py:1982`), `GET /api/calls/export/csv` (`:2050`), `GET /api/calls/{id}` (`:2144`), `GET /api/calls/{id}/recording-url` (`:2178`), `GET /api/calls/{id}/recording` (`:2249`), `POST /api/calls/{id}/summarise` (`:2278`), `GET /api/logs` (`:2322`), `GET /api/logs/{id}/transcript` (`:2343`), `POST /api/call/single` (`:3005`), `GET /api/demo-token` (`:3306` â€” **CRITICAL: unauthenticated when `agent_id` omitted!**), `GET /api/v2/calls` & `/export.csv` (`backend/calls/__init__.py:60,69`).
- **Telephony (`backend/telephony/__init__.py`):** `GET /api/v2/telephony/{providers,numbers,pool}` (`:675,685,710`), `POST /api/v2/telephony/numbers` (`:729`), `PATCH .../agent` (`:748`), `PATCH .../status` (`:760`), `DELETE .../numbers/{id}` (`:775`), `POST .../health` (`:788`), `POST /api/v2/telephony/sarvam/outbound` (`:802`).
- **Campaigns:** `POST /api/call/bulk` (`ui_server.py:3105`), `GET /api/campaigns*` (`:3267-3286`), `GET/POST/DELETE /api/v2/campaigns/dnc` (`backend/campaigns/__init__.py:301-316`), `GET/POST /api/v2/campaigns` (`:326,332`), `POST .../{validate,emergency-stop,run-batch}` (`:356,365,403`), `PATCH .../status` (`:376`).

### E. Leads, Contacts, Memory & CRM
- **v1 (`ui_server.py`, `dashboard_routes.py`):** `GET /api/bookings` (`:2400`), `GET/POST/PATCH /api/site-visits*` (`:2411-2509`), `GET /api/bootstrap` (`:2783`), `GET /api/contacts` (`:2824`), `GET /api/leads`, `/hot`, `POST /api/leads/{id}/action`, `GET/POST /api/leads/export/excel` (`dashboard_routes.py:173,298,321,381,392`), `GET/POST /api/lead-memory`, `/api/memory/{remember,forget,container}` (`dashboard_routes.py:213-283` â€” **CRITICAL IDOR: no `org_id` check on `phone`!**).
- **v2 Leads & CRM (`backend/leads`, `backend/crm`):** `GET /api/v2/leads/export.csv` (`:228`), `POST /api/v2/leads/ingest` (`:245`), `POST /api/v2/leads/ingest/{org_id}` (`:264`, `X-Voicely-API-Key` â€” skips scope/IP check), `GET/POST /api/v2/leads` (`:285,296`), `POST .../import-csv` (`:322`), `GET/PATCH/DELETE /api/v2/leads/{id}*` (`:383-406`), `GET/POST /api/v2/crm/{pipelines,activities,summary,contacts*,companies*,tasks*,notes}` (`backend/crm/__init__.py:413-541`).

### F. Billing, Wallet & Payments (`backend/billing/routes.py`)
- `GET /api/v2/billing/{plans,pricing,summary,usage,ledger,invoices,invoices/{id}/download,payments,payment-methods,settings,number-pricing}` (`:97-213,455`).
- `PUT /api/v2/billing/settings` (`:218`), `POST /api/v2/billing/{checkout,verify-payment,subscribe,upgrade,downgrade,cancel,pause,resume,portal,refund,wallet/auto-recharge,number-purchase,pool-numbers/purchase,number-release,estimate-call,reserve-call,finalize-call}` (`:233-612`).

### G. Analytics, Integrations, Knowledge, WhatsApp, Support & Partners
- **Analytics:** `GET /api/stats` (`ui_server.py:2529`), `GET /api/analytics` (`:2838`), `GET /api/analytics/{summary,performance,campaigns}` (`dashboard_routes.py:117-156`), `GET/POST /api/reports/*` (`:399-443`), `GET /api/v2/analytics/{overview,detailed,export.csv}` (`backend/analytics/__init__.py:40,57,130`).
- **Integrations & Knowledge:** `GET/PUT/POST/DELETE /api/v2/integrations*` (`backend/integrations/__init__.py:222-283`), `GET/POST/DELETE /api/v2/knowledge*` (`backend/knowledge/__init__.py:614-720`).
- **WhatsApp (`whatsapp_routes.py`, `whatsapp_chat_routes.py`):** `POST/GET /api/whatsapp/session/*` (`:79-98`), `GET/POST/PATCH /api/whatsapp/{numbers,{number_id}/conversations*,{number_id}/events}` (`:81-176` â€” **Issue**: uses `require_auth_context`, falls back to `DEFAULT_ORG_ID` when `ctx.org_id` is None).
- **Support & Partners:** `GET/POST /api/v2/support/tickets*` (`backend/support/__init__.py:167-189`), `POST /api/v2/support/public` (`:200`, unauthenticated, no rate limit), `POST/GET/PATCH /api/v2/partners/*` (`backend/partners/__init__.py:309-369`).

### H. Superadmin, Webhooks & Health
- **Admin (`backend/organizations`, `backend/billing/routes.py`, `backend/telephony`, `backend/support`, `backend/partners`, `ui_server.py`, `platform_routes.py`):**
  - `/api/admin/{organizations*,impersonations*,kill-switch,feature-flags,audit-logs,users*,overview,voice/*,system/*,integrations}`
  - `/api/admin/billing/{plans*,pricing,credits,webhooks*,audit-logs,revenue}`
  - `/api/admin/telephony/{numbers,pool*}`, `/api/admin/support/tickets*`, `/api/admin/partners*`
  - `/api/system/{restart-agent,agent-status,kill-agent,run-dev,agent-logs,health-details}`, `/api/local/{live-calls,live-events,agent-log-tail}`, `/api/platform/clients*`
  - **CRITICAL:** `GET /admin/compiler` (`platform_routes.py:492`) is unauthenticated!
- **Webhooks & Internal:** `POST /api/webhooks/{stripe,razorpay}`, `POST /api/v2/webhooks/sarvam*`, `GET/POST/DELETE /api/v2/webhooks*`, `POST /internal/record-call` (`ui_server.py:3445`), `POST /api/whatsapp/internal/{incoming,message-ingested}`.
- **Docs & Health:** `GET /health` (`:3495`), `GET /ready` (`:3510`), `GET /api/public/status` (`:3548`), `POST /api/public/contact` (`:3860`), `GET /api/health/active-calls` (`:3483` â€” unauthenticated), `GET /docs*` (`docs_routes.py:54-197`, collides with FastAPI `/docs`).


---

# 06 â€” Authentication and Access Control Audit

**Audit Date:** 2026-12-19  
**Scope:** JWT lifecycle, cookies, Google OAuth, OTP/reset, RBAC, Admin/Customer separation, and org isolation.

---

## 1. Authentication Implementation Status Matrix

| Mechanism | Implemented in Source | Tested Locally (Unit Tests) | Deployed | Verified in Production |
|---|---|---|---|---|
| **Password Login (`POST /api/auth/login`)** | Yes (`ui_server.py:757`, `org_routes.py:580`) | Yes (`tests/test_admin_customer_separation.py`) | Yes | **VERIFIED** (Admin & Customer login tested in Chrome) |
| **Admin / Customer Cookie & Scope Separation** | Yes (`auth.py:19-126`, `middleware.js:35-103`) | Yes (`tests/test_admin_customer_separation.py`) | Yes | **VERIFIED** (Admin & Customer isolated tabs tested) |
| **Google OAuth (`POST /api/auth/google`)** | **BROKEN** (`ui_server.py:847` `NameError: data`) | Partial | Yes | **BROKEN / NOT VERIFIED** (`data` undefined at line `:847`) |
| **Email Verification (`GET /api/auth/verify-email`)** | Yes (`org_routes.py:281`, `auth.py:329`) | Yes | Yes | **PARTIALLY VERIFIED** |
| **OTP Login & Forgot Password** | Yes (`org_routes.py:689-760`, `otp_service.py`) | Partial | Yes | **NOT VERIFIED** |
| **Refresh Token Rotation (`POST /api/v2/auth/refresh`)** | Partial (`backend/auth/__init__.py:243`, RAM-only) | Yes | Yes | **PARTIALLY VERIFIED** (resets on restart) |
| **API Keys (`X-Voicely-API-Key`)** | Partial (`backend/auth/__init__.py:174-207`) | Yes | Yes | **NOT VERIFIED** (`leads/ingest/{org_id}` skips scope/IP checks) |

---

## 2. Cookies, JWT & Session Lifecycle

- **Cookies (`auth.py:19-126`):**
  - Customer/default cookie: `voicely_auth` (`HttpOnly=True`, `SameSite="lax"`, `Max-Age=86400`, `Path="/"`). `domain` uses `AUTH_COOKIE_DOMAIN` if host matches.
  - Admin cookie: `voicely_admin_auth` (`HttpOnly=True`, `SameSite="lax"`, `Max-Age=86400`, `Path="/"`). **`domain=None` (strictly host-only)** when `is_admin_scope` or `is_admin_host` (`auth.py:60-72`), preventing customer subdomains from receiving admin cookies.
  - `Secure`: `False` only on `localhost`/`127.0.0.1`/`::1` non-HTTPS; `True` on `X-Forwarded-Proto: https` or `ENVIRONMENT=production` (`auth.py:75-84`).
- **JWT (`auth.py:15-17, 137-202`):**
  - `HS256` signed with `JWT_SECRET` (refuses `"dev-secret-change-in-prod"`).
  - Claims: `sub` (email), `jti` (uuid4 hex), `iat`, `exp` (`24h`), `uid`, `oid` (org_id), `role` (`owner`/`admin`/`member`/`viewer`), `sa` (bool), `imp_by`, `scope` (`"admin"` / `"customer"`).
- **Session Revocation (`backend/auth/__init__.py:25-93`):**
  - `SessionManager` stores `_revoked_jtis`, `_user_revoked_before`, and `_refresh_tokens` **only in Python process memory** â€” lost on container/Uvicorn restart and incompatible with multi-worker scaling.

---

## 3. Admin / Customer Separation & Authorization Boundaries

- **Edge & Rewrite Layer (`frontend/middleware.js:35-103`, `frontend/vercel.json:60-153`):**
  - `admin.voicelyai.in` routes to `/admin/*` and redirects `/crm` -> `/`.
  - `app.voicelyai.in` / `crm.voicelyai.in` route to `/client-crm/*` and return `403` on `/admin`.
- **Backend Guard (`auth.py:282-293`, `ui_server.py:178-196`):**
  - `require_superadmin` checks `ctx.is_superadmin and ctx.scope != "customer"`.
  - `POST /api/auth/register`, `POST /api/auth/google`, and `POST /api/auth/otp-login/verify` reject `app_context == "admin"`.

### Critical & High Authorization Weaknesses Discovered
1. **Customer-to-Admin Scope Escalation (`org_routes.py:342-380`, `backend/auth/__init__.py:49-62, 243-263`):**
   - `POST /api/auth/switch-org` issues a new JWT with `scope=None` (`:360`). A superadmin logged into `app.voicelyai.in` (`scope="customer"`) can call `switch-org` and receive an unscoped token that passes `require_superadmin`.
   - `rotate_refresh_token` does not record or enforce original `scope`, and `POST /api/v2/auth/refresh` trusts client-supplied `app_context` / `X-Voicely-App`.
2. **Header Spoofing Trust (`auth.py:27-38`):**
   - `is_admin_host` trusts `X-Voicely-App` and `X-Forwarded-Host`, and `Caddyfile` does not strip client-supplied `X-Voicely-App` / `X-Forwarded-Host`.
3. **Global Config & Worker Mutation by Any Customer (`ui_server.py:1074, 1101`, `dashboard_routes.py:509-686`):**
   - `PUT /api/assistants/{id}/settings` and `POST .../apply` only require `require_auth`; any authenticated user can pass `assistant_id="main"` to overwrite global `config.json` and restart the voice worker.
4. **Cross-Tenant IDOR on Caller Memory & Local Appointments (`dashboard_routes.py:213-295`, `db.py:713-716`):**
   - `/api/lead-memory`, `/api/memory/container`, `/api/memory/forget` accept any `phone` with zero `org_id` check.
   - `fetch_local_appointments()` leaks `appointments.json` across tenants.
5. **CSRF Middleware Gaps (`ui_server.py:260-277`, `backend/billing/routes.py:64-86`):**
   - Global CSRF middleware checks `voicely_auth` ONLY (`voicely_admin_auth` is unchecked) and allows mutations when `Origin`/`Referer` are absent.
6. **Production `DISABLE_AUTH` Fails Open (`auth.py:133-135, 257-260`):**
   - If `DISABLE_AUTH=true` is accidentally set in production, all requests become `superadmin` + `owner`.
7. **Unauthenticated `/admin/compiler` (`platform_routes.py:492`):**
   - Serves compiler HTML with no auth dependency.


---

# 07 â€” Database and Supabase Audit

**Audit Date:** 2026-12-19  
**Supabase Project:** `nxztbipouwesdiewsnkk` (`ap-northeast-2`, PostgreSQL `17.12.0`, status `ACTIVE_HEALTHY` â€” verified via Supabase MCP)

---

## 1. Live Supabase State vs. Local Migrations

- **Applied Migrations in Supabase (`schema_migrations` via MCP `list_migrations`):**
  - `20261201042200` `create_student_lookup_tables` *(unrelated student portal tables!)*
  - `20261212123708`â€“`20261213163244` `add_hub_*` *(unrelated marketing hub tables!)*
  - `20261218084730` `010_partners_and_support_and_rls`
  - `20261218103121` `011_crm_entities_and_admin_hardening`
  - `20261218103140` `011_crm_and_core_rls_hardening`
- **Local `database/migrations/` (`database/migrator.py:1-121`):**
  - `001` through `009` are in `database/migrations/`; `010_*` and `011_*` are still in `database/migrations/drafts/` locally even though they were applied to Supabase on `2026-12-18`.
  - **Shared Multi-Project Contamination:** Supabase `nxztbipouwesdiewsnkk` currently hosts **unrelated student exam tables** (`results_marks`: 136,680 rows; `students`: 2,512 rows; `results_cgpa`: 2,052 rows; `user_details`: 493 rows; `web_logs`: 606 rows; `bot_users`: 5 rows) and `hub_*` marketing tables in the same `public` schema as Voicely SaaS!

---

## 2. Voicely Table Inventory (Verified Live via Supabase MCP `list_tables`)

All Voicely tables below have `rls_enabled: true` in live Supabase:

| Category | Tables (Live Row Count) | Purpose & Notes |
|---|---|---|
| **Tenancy & Auth** | `organizations` (443), `users` (811), `org_members` (862), `org_sessions` (0), `org_impersonations` (0), `api_keys` (0), `emergency_kill_switches` (0) | Core multi-tenant org/user/RBAC & governance. Note: `users.email_verified` in SQLite `org_store.py:109` is missing from `001` Postgres migration |
| **Voice Agents & KB** | `agents` (4), `conversational_flows` (4), `call_configurations` (4), `post_call_actions` (4), `knowledge_documents` (0), `agent_knowledge_files` (0), `agent_knowledge_assignments` (0), `kb_documents` (0) | Agent prompts, LLM/STT/TTS config, RAG/KB documents |
| **Calls & Transcripts** | `call_logs` (10), `call_transcripts` (7), `active_calls` (10), `post_call_deliveries` (0), `calendar_bookings` (0) | Call history, live transcripts, active room tracking |
| **Leads & CRM** | `leads` (1), `lead_property_signals` (0), `lead_objections` (0), `lead_actions` (3), `crm_pipelines` (0), `crm_activities` (0), `crm_sync_log` (0), `crm_companies` (0), `crm_contacts` (0), `crm_tasks` (0), `crm_notes` (0) | Lead profiles, real-estate signals, CRM entities |
| **Campaigns & Catalog** | `outbound_campaigns` (0), `campaign_numbers` (0), `campaign_contacts` (0), `campaign_listings` (0), `listings` (0), `pin_to_pim_mappings` (0), `call_listing_mentions` (0) | Outbound bulk dialing & PIM property catalog |
| **Telephony & WhatsApp** | `phone_numbers` (3), `whatsapp_sessions` (0), `whatsapp_conversations` (0), `whatsapp_messages` (0) | DID pool (`â‚¹549/mo` marketplace) & Baileys WhatsApp state |
| **Billing & Ledger** | `plans` (3), `subscriptions` (2), `usage_records` (0), `invoices` (0), `billing_org_settings` (0), `billing_pricing` (1), `billing_customers` (0), `billing_payment_methods` (0), `billing_wallets` (0), `billing_ledger` (0), `billing_subscription_events` (0), `billing_transactions` (2), `billing_invoices` (0), `billing_refunds` (0), `billing_webhook_events` (0), `billing_call_charges` (0), `billing_number_charges` (0), `billing_audit_logs` (0) | Immutable `billing_ledger` (`BEFORE UPDATE OR DELETE` trigger). **Gap:** `BillingStore` in RAM does not hydrate or persist most of these tables |
| **Support, Partners, Integrations & System** | `support_tickets` (0), `partners` (0), `partner_referrals` (0), `partner_commissions` (0), `integrations` (0), `crm_integrations` (0), `webhook_endpoints` (0), `webhook_deliveries` (0), `app_settings` (0), `app_kv_store` (0), `schema_migrations` (8) | Support, partner program, encrypted integrations (`integrations` & duplicate `crm_integrations`) |

---

## 3. Supabase Security & Performance Advisor Findings (Live MCP)

- **Security Advisor (`get_advisors`):**
  1. **ERROR â€” `security_definer_view`:** `public.v_pin_pim_resolved` uses `SECURITY DEFINER`, bypassing querying user's RLS.
  2. **WARN (9x) â€” `anon_security_definer_function_executable` & `authenticated_security_definer_function_executable`:** Legacy student/hub RPCs (`consume_api_quota`, `get_admin_analytics_rpc`, `get_dashboard_data`, `get_student_results_rpc`, `init_user_rpc`, `replace_project_apis`, `search_students_rpc`) are callable by `anon` via `/rest/v1/rpc/*`.
  3. **WARN (9x) â€” `function_search_path_mutable`:** Functions including `set_updated_at`, `enforce_single_active_agent`, and `prevent_billing_ledger_mutation` lack `SET search_path`.
  4. **INFO (2x) â€” `rls_enabled_no_policy`:** `hub_private.server_keys`, `public.bot_users`.
- **Performance Advisor (`get_advisors`):**
  1. **WARN (59x) â€” `auth_rls_initplan`:** `tenant_isolation_policy` across 59 tables re-evaluates `current_setting('app.current_org_id', true)` / `auth.*()` per row instead of `(select current_setting(...))`.
  2. **INFO (55x) â€” `unindexed_foreign_keys`:** Missing covering indexes on FKs across `active_calls`, `billing_*`, `crm_*`, `leads`, `organizations`, `subscriptions`, `webhook_deliveries`.
- **Storage Buckets (`sql/supabase_schema.sql:799-828`):**
  - `call-recordings` (`public=false`) & `knowledge-files`, accessed via S3 (`SUPABASE_S3_*`) and signed proxy routes (`/api/calls/{id}/recording`).
- **Backend RLS Bypass Pattern & Local SQLite Split:**
  - Python stores (`db.py`, `whatsapp_db.py`, `backend/supabase_store.py`, `pg_sync.py`) use `SUPABASE_SERVICE_ROLE_KEY` or `postgres` pooler without setting `app.current_org_id`.
  - `org_store.py` writes to local SQLite `data/tenancy.db` and mirrors to Supabase; `otp_service.py` uses local SQLite `data/auth_otps.db`; `campaign_store.py` uses local JSON `data/campaigns/*.json` â€” creating state-loss risks if EC2 container/disk is replaced.


---

# 08 â€” AI Voice Engine and Telephony Audit

**Audit Date:** 2026-12-19  
**Core Files:** `agent.py`, `engine/agent_runtime.py`, `stt_*.py`, `tts_*.py`, `gemini_*.py`, `cartesia_tts.py`, `recording.py`, `post_call_handler.py`, `re_voice_memory/`, `setup_bidirectional_trunk.py`

---

## 1. Voice Engine & Pipeline Architecture

- **Worker Entry (`agent.py:32-62`, `supervisord.conf:15-16`):** Launches LiveKit `cli.run_app(WorkerOptions(...))` with `AGENT_NUM_IDLE_PROCESSES` (default `4`, max `16`). `worker_pool.py` (default `15` workers) exists but is unused by `supervisord.conf`.
- **Runtime (`engine/agent_runtime.py:1-4722`):**
  - `AgentTools` (`:865-1521`): 11 LLM function tools (`transfer_call`, `end_call`, `save_booking_intent`, `check_availability`, `get_business_hours`, `schedule_viewing`, `send_listing`, `capture_offer_intent`, `log_objection`, `check_price_history`, `escalate_to_agent`).
  - `VoiceAgentAssistant` (`:1527-2674`): Compiles 7-layer budgeted prompt (`prompt_compiler.py`), tees audio to `speaker_profiler.py` (Inworld/Smallest AI), runs `llm_node` with dynamic temperature + `tiered_llm_stream` (`llm_tiered_guard.py`: 1500ms soft retry, 3000ms hard cap), and `tts_node` with `IndicSentenceTokenizer`, `greeting_cache`/`reply_cache`, and PCM frame generation.
  - `AgentSession` (`:3270-3340`): Uses `TurnHandlingOptions(turn_detection="stt")`, `PreemptiveGenerationOptions(enabled=True)`, and LiveKit `BVC()` noise cancellation.
  - `unified_shutdown_hook` (`:3979-4695`): Stops recording egress (5s wait), triggers `N8N_WEBHOOK_URL`, generates `raw.md`, runs `re_voice_memory` extract/dream, exports `turn_metrics`, saves `call_logs` (`db.save_call_log`), and backfills `call_transcripts`.

---

## 2. End-to-End Call Flow & Implementation Status

```text
Customer -> Dashboard (/crm or /api/call/single) -> LiveKit API Dispatch / Sarvam Samvaad
  -> Voice Agent (agent_runtime.py) -> Telephony SIP Trunk (LiveKit/Vobiz/Twilio/Telnyx)
  -> STT (Sarvam / Soniox) -> LLM (Gemini / DeepSeek fallback) -> TTS (Gemini / Cartesia / Sarvam)
  -> Audio Call + S3 Recording (Supabase S3) -> Shutdown Hook -> call_logs + call_transcripts + Webhook -> Dashboard
```

| Stage | Implementation Status | Evidence & Issues |
|---|---|---|
| **Inbound SIP** | **Implemented** | `setup_bidirectional_trunk.py` (`3hut7r5rhrj.sip.livekit.cloud`, `call-*` prefix) -> `entrypoint` |
| **Outbound SIP (LiveKit / Twilio)** | **Implemented** | `ui_server.py:/api/call/single:3005` -> `_perform_outbound_sip_dial` (`agent_runtime.py:412-496`), retries once on SIP 486/600 |
| **Outbound (Sarvam Samvaad)** | **Implemented** | `backend/telephony/__init__.py:802-865` + `backend/webhooks/__init__.py` |
| **WebRTC Browser Demo** | **Implemented (Auth Bug)** | `ui_server.py:/api/demo-token:3306` â€” **unauthenticated when `agent_id` omitted** |
| **STT** | **Implemented (Config Drift)** | `stt_provider.py:154` defaults `FORCE_SARVAM_STT="1"` (overrides Soniox); clamps Soniox `max_endpoint_delay_ms` to `500..3000` (`:180`) |
| **LLM** | **Implemented** | `gemini_llm.py` (`gemini-3.5-flash-lite` / `2.5-flash`) + `secondary_llm.py` (`deepseek-v4-flash`, **Note: `DEEPSEEK_API_KEY` missing in `.env`**) |
| **TTS** | **Implemented** | `gemini_tts.py` (`gemini-3.1-flash-tts-preview`, multi-key rotation), `cartesia_tts.py` (`sonic-3.5`), `tts_stream.py` (`bulbul:v3` REST PCM fallback). **Fish Audio** key in `.env` is unwired |
| **Voice Cloning** | **Partial (ID-only)** | `cartesia_tts.py:94-127` resolves pre-created Cartesia voice UUIDs; no end-user audio upload/cloning API or UI |
| **Call Recording & Transcripts** | **Implemented** | `recording.py:91-179` -> LiveKit `RoomCompositeEgressRequest` -> Supabase S3 `recordings/{room}.ogg` -> `/api/calls/{id}/recording` |
| **Post-Call Actions** | **Partial** | Webhook delivery works (`post_call_handler.py:61`); **Email action (`:105-109`) is stubbed** (`"(SMTP integration pending)"`) |
| **Usage / Minute Billing** | **Partial (Wiring Gap)** | Sarvam webhooks call `record_call_usage` (`backend/webhooks/__init__.py:400`); **LiveKit `unified_shutdown_hook` skips `usage_worker` / `finalize_call_charge`** |

---

## 3. Concurrency, Reliability & Operational Risks

- **Concurrency:**
  - Voice worker supports `1..16` idle processes (`agent.py:32-62`), bulk dialer throttles `1..20` concurrent calls (`ui_server.py:3156`), and `active_calls.py` tracks live rooms.
  - **Bottleneck:** `ui_server.py` runs with `--workers 1` (`supervisord.conf:28`) and stores active billing/rate-limit/session state in RAM, limiting horizontal scaling.
- **Resilience:**
  - Strong per-provider circuit breakers & `DeadAirGuard` (`circuit_breaker.py:1-648`), LLM soft/hard TTFT guards (`1500ms`/`3000ms`), and Supabase 3x retry + `PGRST204` fallback (`db.py:40-56`).
- **Operational Risks:**
  - `DEEPSEEK_API_KEY` is missing in `.env`, disabling DeepSeek post-call memory extraction/summarization fallback (`secondary_llm.py:22`).
  - `VOBIZ_*` and `SARVAM_WEBHOOK_SECRET` are missing in `.env`.
  - `scripts/canary_rollout.sh:23` runs `docker compose restart agent` (invalid service name).


---

# 09 â€” Billing, Wallet, and Payments Audit

**Audit Date:** 2026-12-19  
**Modules Audited:** `backend/billing/{models,pricing,providers,pg_sync,store,routes}.py`, `workers/usage_worker/__init__.py`, `database/migrations/007_billing_payments_ledger.up.sql`, `009_sarvam_number_pool_marketplace.up.sql`

---

## 1. Implemented Monetisation Architecture

- **Pricing & Plans (`backend/billing/pricing.py:17-308`):**
  - Tiers in code: `free`, `starter`, `pro`, `business`, `enterprise` (`free` & `business` are missing from SQL seed `004_client_crm_persistence.up.sql`).
  - Default rates (`DEFAULT_PRICING`, `:152-180`): Voice `â‚¹3.99/min`, STT `â‚¹0.65`, TTS `â‚¹0.75`, LLM `â‚¹0.60`, Telephony `â‚¹0.99`, SMS `â‚¹0.25`, Markup `15%`, Number rental `â‚¹549.00/mo`, Min wallet `â‚¹50.00`, Call reservation `â‚¹25.00`, GST `18%` (`exclusive` or `inclusive`).
  - Rounding policies (`:217-223`): `6_second` (default), `per_minute`, `exact_seconds`, `provider_duration`.
- **Payment Gateways (`backend/billing/providers.py`):**
  - **Razorpay (`:467-669`):** `RazorpayBillingProvider` implements `/customers`, `/orders`, HMAC-SHA256 payment verification, `/subscriptions`, `/refund`, `/invoices`, and `X-Razorpay-Signature` webhook verification. (`rzp_test_*` keys configured on EC2 & local `.env`; verified Test Mode checkout modal opens for â‚¹549 number purchase in Chrome).
  - **Stripe (`:207-465`):** `StripeBillingProvider` implements Checkout Sessions, subscriptions, refunds, invoices, billing portal, and `Stripe-Signature` HMAC verification (`STRIPE_*` env vars currently unset).
  - **Manual (`:160-205`):** Blocked when `ENVIRONMENT=production`.
- **Two-Phase Wallet Deduction (`store.py:1880-1975`, `pg_sync.py:58-288`):**
  - `reserve_call_funds()` moves `â‚¹25.00` from `available_balance` to `reserved_balance` using `SELECT ... FOR UPDATE` on `billing_wallets` (`pg_sync.py:58-64`).
  - `finalize_call_charge()` settles actual call charge and releases excess reservation (or refunds on failure).
  - Immutable `billing_ledger` enforced by Postgres trigger `trg_billing_ledger_immutable` (`007_billing_payments_ledger.up.sql:215-218`) with `UNIQUE (org_id, idempotency_key)`.

---

## 2. Critical Gaps, Bugs & Financial Risks

1. **[CRITICAL] In-Memory State Lost on Restart (`store.py:78-113`):**
   - `BillingStore.__init__` initializes `_subscriptions`, `_transactions`, `_invoices`, `_refunds`, `_webhook_events`, `_call_charges`, `_number_charges`, `_org_settings`, `_customers`, `_payment_methods`, `_plans`, `_pricing_configs`, and `_audit_logs` as **empty in-memory dicts** and never hydrates them from Postgres on startup.
   - Only wallet balances (`pg_load_wallet`, `pg_atomic_credit/reserve/settle`) and partial `_mirror_pg_insert` calls (`billing_audit_logs`, `billing_pricing`, `billing_ledger`, `billing_transactions`, `usage_records`) hit Postgres. Subscription updates, transaction status updates, invoices, refunds, and number charges are NOT persisted/updated in Postgres.
   - `admin_billing_revenue` (`routes.py:763-807`) aggregates only in-memory dicts!
2. **[CRITICAL] `RAZORPAY_WEBHOOK_SECRET` Missing in `.env` (Local & EC2):**
   - `POST /api/webhooks/razorpay` fails signature verification (`providers.py:660-663` -> 401), so asynchronous Razorpay events (`payment.captured`, `subscription.charged`, `refund.processed`) cannot be processed.
3. **[CRITICAL] LiveKit Call Shutdown Skips Billing Settlement (`engine/agent_runtime.py:3979-4695`):**
   - Sarvam webhooks call `workers/usage_worker/__init__.py:record_call_usage`, but LiveKit `unified_shutdown_hook` does NOT call `record_call_usage` or `finalize_call_charge` â€” meaning LiveKit calls do not reliably deduct per-minute wallet credits at shutdown.
4. **[HIGH] Dead Idempotency Check (`pg_sync.py:183`):**
   - `pg_atomic_reserve()` checks `SELECT 1 FROM billing_call_charges WHERE org_id = %s AND idempotency_key = %s`, but nothing ever inserts rows into `billing_call_charges`.
5. **[HIGH] Razorpay Subscription Flow Unwired (`providers.py:520-605`):**
   - `create_checkout_session()` always creates a one-time `/orders` order even when `checkout_type="subscription"`; `create_subscription()` is never called by `store.py` or `routes.py`.
6. **[HIGH] Post-Call Overdraw Risk (`store.py:1945-1949`):**
   - Inbound LiveKit calls without pre-call reservation can subtract `extra_needed` in memory without balance validation, causing `billing_wallets` PG `CHECK (available_balance >= 0)` to fail silently in `pg_atomic_settle`.
7. **[MEDIUM] Missing Recurring Workers & Open Redirect:**
   - `auto_recharge_enabled` and monthly â‚¹549/mo number renewals have no scheduled background worker.
   - `CheckoutBody` (`models.py:110-111`) accepts unvalidated `success_url` / `cancel_url` for Stripe.
   - `_payment_methods` (`store.py:94`) is never populated.


---

# 10 â€” Hosting and DevOps Audit

**Audit Date:** 2026-12-19  
**Note:** Live AWS EC2 Console billing/security groups, Vercel Dashboard env vars, and Cloudflare Dashboard DNS/WAF settings are **NOT VERIFIED** (read-only API/dashboard access unavailable). Local Docker, Caddy, Vercel config, and EC2 SSH host inspection (performed earlier in session) are **VERIFIED**.

---

## 1. Current Hosting Topology

| Layer | Provider / Host | Verified Configuration | Status & Risks |
|---|---|---|---|
| **Frontend & Edge Routing** | **Vercel** (`dart-ais-projects/voicely-frontend`) | `frontend/vercel.json` (`seo_build.mjs`, `cleanUrls: true`) + `frontend/middleware.js` | **Active** (latest prod deploy `dpl_FH9MzJft9oofV6z3fi3MASnYZNnU`). Proxies `/api/*`, `/static/*`, `/health`, `/dashboard` to `https://api.voicelyai.in`. |
| **Backend & Voice Engine** | **AWS EC2** (`3.27.169.179`, `ubuntu`, `docker-compose.yml`) | 2 containers: `voicely_core` (`python:3.11-slim` + `supervisord`) and `voicely_caddy` (`caddy:2-alpine`) | **Active** (`agent` pid 7 running 11+ days; `ui_server` running `:8000`). **Billing Risk:** EC2 free-trial period ended; generates ongoing AWS charges. |
| **Database, Auth JWKS & S3** | **Supabase** (`nxztbipouwesdiewsnkk`, `ap-northeast-2`) | Postgres 17.12, S3 (`call-recordings`, `knowledge-files`), Realtime | **Active & Healthy** (verified via Supabase MCP). Shared with unrelated student/hub tables. |
| **Cache / KV** | **Upstash Redis** (`rediss://` + REST) | `REDIS_URL`, `UPSTASH_REDIS_REST_*` | **Configured** in `.env` & EC2. |
| **DNS / CDN / WAF** | **Cloudflare** | Historical setup | **NOT VERIFIED** (no Cloudflare API credentials configured in this audit). |
| **CI/CD** | **GitHub Actions** | **NONE** (`.github/` directory does not exist in `Ai-voice/`) | **Missing** â€” deployments are manual (`vercel --prod` + `scp`/`docker cp`). |

---

## 2. Docker, Supervisord & Caddyfile Analysis

- **`Dockerfile` (`1-39`):** Multi-stage `python:3.11-slim`; installs `build-essential`, `libopus-dev`, `ffmpeg` in builder and `supervisor`, `ffmpeg`, `libopus0`, `curl` in runtime; exposes `8000 8081`; entrypoint `supervisord`.
- **`docker-compose.yml` (`1-47`):**
  - `voicely` (`voicely_core`): `restart: always`, `ports: "8000:8000", "8081:8081"`, `env_file: .env`, healthcheck `curl -f http://localhost:8000/health` (30s interval). **No CPU/memory resource limits** (`deploy.resources` unset).
  - `caddy` (`voicely_caddy`): `restart: always`, `ports: "80:80", "443:443"`, mounts `./Caddyfile`, `caddy_data`, `caddy_config`.
- **`supervisord.conf` (`1-37`):**
  - `[program:agent]`: `python agent.py start` (`stopwaitsecs=30`, `startretries=10`).
  - `[program:ui_server]`: `uvicorn ui_server:app --host 0.0.0.0 --port 8000 --workers 1` (`stopwaitsecs=15`, `startretries=5`).
- **`Caddyfile` (`1-42`):**
  - Proxies `api.voicelyai.in` and `app.voicelyai.in` to `localhost:8000` (Note: on EC2 `docker-compose.yml`, `caddy` proxies to `voicely:8000`; `app.voicelyai.in` in `Caddyfile` is redundant with Vercel's `app.voicelyai.in` host routing).
  - **Missing in Caddyfile:** No rate limiting, no stripping of `X-Voicely-App` / `X-Forwarded-Host` spoofable headers.

---

## 3. Infrastructure & Operational Gaps

1. **Port `8081` Exposed in `docker-compose.yml:12`:** Exposes Prometheus metrics port publicly on the Docker host unless blocked by AWS Security Group (`NOT VERIFIED`).
2. **Broken Rollout Script:** `scripts/canary_rollout.sh:23` runs `docker compose restart agent` (invalid service name; should be `docker exec voicely_core supervisorctl restart agent`).
3. **Env Sync Trap:** `docker-compose.yml` uses `env_file: .env` (not a volume mount), while `ui_server.py:56` calls `load_dotenv("/app/.env")`. Updating `~/voicely/.env` on EC2 without `docker cp` to `/app/.env` or `docker compose up -d` leaves `voicely_core` stale.
4. **Local State Outside Postgres:** `data/tenancy.db`, `data/auth_otps.db`, `data/campaigns/*.json`, `data/agent_config_versions.json`, `config.json`, `MEMORY_DIR` live inside container/host filesystem with no automated off-box backup cron.
5. **No Automated CI/CD or Offsite Backup Pipeline:** Zero GitHub Actions workflows for `pytest`, linting, `vercel` deploy, or `pg_dump`/volume snapshots.


---

# 11 â€” Security Audit

**Audit Date:** 2026-12-19  
**Methodology:** Defensive static code inspection + Supabase Security Advisor MCP check. No credential guessing, brute force, or destructive production tests were performed. **Zero secret values are printed.**

---

## 1. Critical Findings

| ID | Finding & Evidence | Affected Component | Impact | Safe Verification | Recommended Fix | Prod Exposure |
|---|---|---|---|---|---|---|
| **SEC-C1** | **Unauthenticated LiveKit Token & Agent Dispatch** (`ui_server.py:3306-3399`) | `GET /api/demo-token` | Any anonymous user can mint 1-hour LiveKit JWTs and spawn live AI agent calls/LLM/TTS usage when `agent_id` is omitted. | Inspect `ui_server.py:3306-3399` | Require authentication or strict CAPTCHA + IP rate limit + short TTL (`5m`) and disable arbitrary room dispatch for unauthenticated callers. | **Confirmed in Source & Prod** |
| **SEC-C2** | **Cross-Tenant IDOR on Caller Memory & Local Appointments** (`dashboard_routes.py:213-295`, `re_voice_memory/memory_admin.py:33-75`, `db.py:713-716`) | `/api/lead-memory`, `/api/memory/container`, `/api/memory/forget`, `/api/bookings` | Any authenticated tenant user can read or permanently delete another tenant's caller memory by supplying a `phone` number; `appointments.json` leaks across orgs. | Inspect `dashboard_routes.py:213-295` | Scope `MEMORY_DIR` and `appointments.json` records by `org_id` and validate org ownership in all handlers. | **Confirmed in Source** |
| **SEC-C3** | **Global Config & Worker Mutation by Any Customer** (`ui_server.py:1074, 1101`, `dashboard_routes.py:509-686`) | `PUT/POST /api/assistants/{id}/settings*`, `/api/settings/*`, `/api/config` | Any authenticated user (even `viewer`) passing `assistant_id="main"` can overwrite global `config.json` and restart the shared voice agent worker. | Inspect `ui_server.py:1074-1120` | Require `require_superadmin` on global `config.json` / `main` assistant routes and scope tenant settings to `org_id`. | **Confirmed in Source** |
| **SEC-C4** | **Broken Google OAuth Handler (`NameError`)** (`ui_server.py:847`) | `POST /api/auth/google` | Line `:823` parses `body`, line `:847` references undefined `data.get("app_context")`, causing 500 on Google Sign-In. | Inspect `ui_server.py:823-850` | Replace `data.get(...)` with `body.get(...)`. | **Confirmed in Source** |

---

## 2. High Findings

| ID | Finding & Evidence | Impact | Recommended Fix |
|---|---|---|---|
| **SEC-H1** | **Customer-to-Admin Scope Escalation** (`org_routes.py:342-380`, `backend/auth/__init__.py:49-62, 243-263`) | `switch-org` emits `scope=None` JWTs; `refresh` trusts client `app_context`/`X-Voicely-App`, allowing a customer-originated superadmin session to escalate to admin scope. | Preserve original `scope` inside refresh tokens and `switch-org`; reject `app_context="admin"` when refresh token originated on customer scope. |
| **SEC-H2** | **Unauthenticated `/admin/compiler`, `/api/health/active-calls`, `/live-test`** (`platform_routes.py:492`, `ui_server.py:3473,3483`) | Exposes internal compiler UI and active call snapshots without authentication. | Gate `/admin/compiler` & `/live-test` with `require_superadmin`; restrict `/api/health/active-calls` to boolean/count or superadmin. |
| **SEC-H3** | **CSRF Middleware Skips Admin Cookie & Empty Origins** (`ui_server.py:260-277`, `backend/billing/routes.py:64-86`) | `voicely_admin_auth` is unchecked by global CSRF middleware; mutations without `Origin`/`Referer` pass. | Check both `voicely_auth` and `voicely_admin_auth`; require `Origin`/`Referer` or CSRF token on cookie-authenticated mutations. |
| **SEC-H4** | **In-Memory Session Revocation & Rate Limiting** (`backend/auth/__init__.py:25-93`, `backend/security.py:150-186`) | Revoked JWTs, refresh tokens, and login rate limits reset on every `ui_server` restart. | Persist JTI blocklist, refresh tokens, and rate-limit buckets in Upstash Redis. |
| **SEC-H5** | **WhatsApp Routes Missing `require_org_context`** (`whatsapp_routes.py:80-106`, `whatsapp_chat_routes.py:82-184`, `whatsapp_db.py:27-28`) | Falls back to `DEFAULT_ORG_ID` when `ctx.org_id` is None. | Enforce `require_org_context` on all WhatsApp tenant routes. |
| **SEC-H6** | **Supabase Shared Schema & `SECURITY DEFINER` RPCs/View** (Supabase Advisor) | `public.v_pin_pim_resolved` is `SECURITY DEFINER`; 9 legacy student/hub `SECURITY DEFINER` RPCs are executable by `anon`/`authenticated`; `sql/supabase_fix_rls.sql` grants `TO anon` full access if ever re-run. | Separate Voicely into its own dedicated Supabase project or schema, convert view to `SECURITY INVOKER`, revoke `anon` execute on legacy RPCs. |
| **SEC-H7** | **Missing `RAZORPAY_WEBHOOK_SECRET` & Unchecked `DISABLE_AUTH`** (`providers.py:660`, `auth.py:133-135`) | Razorpay webhooks fail 401; `DISABLE_AUTH=true` is not blocked in `ENVIRONMENT=production`. | Configure `RAZORPAY_WEBHOOK_SECRET`; block `DISABLE_AUTH` when `ENVIRONMENT=production`. |
| **SEC-H8** | **Header Spoofing (`X-Voicely-App`, `X-Forwarded-Host`)** (`auth.py:27-38`, `Caddyfile`) | Caddy does not strip client-supplied `X-Voicely-App` / `X-Forwarded-Host` headers. | Strip/overwrite `X-Voicely-App` and `X-Forwarded-Host` at Caddy/edge proxy. |

---

## 3. Medium, Low & Informational Findings

- **Medium:**
  - `POST /api/v2/leads/ingest/{org_id}` (`backend/leads/__init__.py:264`) skips `required_scope="leads:write"` and `client_ip` checks in `verify_key`.
  - `POST /api/v2/webhooks/sarvam` (`backend/webhooks/__init__.py:371`) does not validate `Sarvam-Timestamp` replay window and defaults unmapped calls to `DEFAULT_ORG_ID`.
  - No rate limiting on `/api/auth/register`, `/api/public/contact`, `/api/v2/support/public`, `/api/v2/auth/refresh`, `/api/call/single`, `/api/call/bulk`.
  - `CheckoutBody` (`backend/billing/models.py:110-111`) accepts arbitrary Stripe `success_url`/`cancel_url` (open redirect).
  - CSP allows `'unsafe-inline'` (`ui_server.py:237-303`); DOM XSS via `innerHTML` in `DEMO_PAGE_HTML` (`:2941,2953`) and `login.html:1323`.
  - Raw `str(exc)` error leakage in multiple endpoints (`ui_server.py`, `dashboard_routes.py`, `platform_routes.py`, `backend/billing/routes.py`).
  - `Caddyfile` / `docker-compose.yml` exposes port `8081` (Prometheus metrics) on the host.
- **Low / Informational:**
  - Legacy fallback passwords/keys in code (`org_store.py:192` `"change-me-now"`, `backend/knowledge/__init__.py:590` `"voicely-kb-signing"`).
  - `_extracted/speaksy-core/speaksy/` contains `SPEAKSY_SECRETS_BUNDLE*.zip` and `SPEAKSY_SECRETS_INVENTORY.txt` in the repo tree (never commit or deploy archives).
  - Local `.env` missing `JWT_SECRET`, `INTEGRATION_ENCRYPTION_KEY`, `ALLOWED_ORIGINS` (present on EC2 `~/voicely/.env`).


---

# 12 â€” Integrations Inventory

**Audit Date:** 2026-12-19  
**Note:** "Connected?" reflects verified runtime wiring in code + non-empty config presence; external dashboards not directly queried are marked accordingly. **No secret values are shown.**

| Provider | Purpose | Connected? | Configuration Status | Cost / Tier Notes | Missing Items / Gaps |
|---|---|---|---|---|---|
| **Supabase** | Primary Postgres 17.12 DB, S3 recordings (`call-recordings`, `knowledge-files`), JWKS, Realtime | **Yes (Verified Live)** | Configured in `.env` & EC2 (`nxztbipouwesdiewsnkk`) | Free/Pro SaaS DB tier | Shared with unrelated `students`/`results_marks` & `hub_*` tables; 59 RLS `initplan` warnings |
| **Vercel** | Edge hosting & routing for `voicelyai.in`, `app.`, `crm.`, `admin.`, `status.`, `support.`, `partners.` | **Yes (Verified Live)** | `frontend/vercel.json` + `middleware.js` deployed | Hobby/Pro (Hobby restricts commercial SaaS!) | `middleware.js:124-135` shadows 9 bespoke pages; `billing.` rewrite broken; commercial hosting review needed |
| **AWS EC2** | Runs `voicely_core` (FastAPI + LiveKit Agent) & `voicely_caddy` (`3.27.169.179`) | **Yes (Verified Live)** | Docker Compose + Supervisord | **Paid** (Free trial ended â€” ongoing billing) | No resource limits; no automated backups; port `8081` in compose |
| **Cloudflare** | DNS, CDN, WAF, SSL/TLS | **NOT VERIFIED** | Historical setup; no CF SDK/code in repo | Free/Pro | Live DNS/WAF/proxy rules could not be queried in this read-only audit |
| **LiveKit Cloud** | WebRTC, Agents SDK, SIP Trunks, Room Composite Egress | **Yes (Configured)** | `LIVEKIT_URL`, `LIVEKIT_API_KEY/SECRET`, `SIP_TRUNK_ID`, `OUTBOUND_TRUNK_ID` set | Usage-based | `GET /api/demo-token` unauthenticated when `agent_id` omitted |
| **Razorpay** | Primary INR payment gateway (wallet top-ups, number pool, plans) | **Partial (Test Mode)** | `rzp_test_*` + `RAZORPAY_PLAN_*` set in `.env` & EC2; Test Mode modal verified | 2% transaction fee (no monthly fee) | **`RAZORPAY_WEBHOOK_SECRET` missing**; subscription flow (`create_subscription`) unwired; live KYC keys needed for prod |
| **Stripe** | International card payments & subscriptions | **No** | Code implemented (`providers.py:207-465`), all `STRIPE_*` vars missing | Transaction fee | All `STRIPE_*` credentials missing; `success_url`/`cancel_url` unvalidated |
| **Google OAuth** | Customer "Continue with Google" SSO | **Broken in Code** | `GOOGLE_CLIENT_ID` set | Free | **`ui_server.py:847` `NameError` (`data` vs `body`)**; live OAuth origins `NOT VERIFIED` |
| **Gemini (LLM & TTS)** | Primary conversational LLM (`gemini-3.5-flash-lite`/`2.5-flash`) & TTS (`gemini-3.1-flash-tts-preview`) | **Yes (Configured)** | `GEMINI_API_KEY` & `GOOGLE_API_KEY` set | Pay-as-you-go API | Model default mismatch (`2.5-flash` vs `3.5-flash-lite`) |
| **Sarvam AI (STT/TTS/Samvaad)** | Indian STT (`saaras:v3`), TTS (`bulbul:v3`), Samvaad telephony | **Yes (Configured)** | `SARVAM_API_KEY`, `SARVAM_SAMVAAD_*` set | Usage-based | `stt_provider.py:154` forces Sarvam STT by default (`FORCE_SARVAM_STT=1`); **`SARVAM_WEBHOOK_SECRET` missing** |
| **Soniox** | Real-time multilingual STT (`stt-rt-v5`) | **Partial** | `SONIOX_API_KEY` set | Usage-based | Overridden by `FORCE_SARVAM_STT=1`; endpoint delay clamped `500..3000ms` |
| **Cartesia** | Low-latency TTS (`sonic-3.5`) & voice clone UUIDs | **Yes (Configured)** | `CARTESIA_API_KEY` set | Usage-based | End-user voice cloning upload UI/API not built |
| **Twilio** | SIP/PSTN calling, SMS, WhatsApp fallback | **Yes (Configured)** | `TWILIO_ACCOUNT_SID`, `AUTH_TOKEN`, `API_KEY_*`, numbers set | Usage-based | `whatsapp-connect.js` shows Twilio Import as "Coming soon" |
| **Telnyx** | Alternative SIP/telephony provider | **Configured** | `TELNYX_API_KEY` set | Usage-based | Less tested than LiveKit SIP / Twilio |
| **Vobiz** | Indian SIP trunking | **No** | Code in `setup_bidirectional_trunk.py` & `telephony` | Paid SIP | All `VOBIZ_*` env vars missing |
| **DeepSeek** | Post-call summarization & memory extraction (`secondary_llm.py`) | **No** | Code wired (`deepseek-v4-flash`) | Usage-based | **`DEEPSEEK_API_KEY` missing** in `.env` |
| **Groq / OpenAI / Anthropic / Deepgram / ElevenLabs** | Optional fallback LLM/STT/TTS providers | **No / Partial** | `GROQ_API_KEY` set; others missing; `elevenlabs` missing from `requirements.txt` | Usage-based | Only Groq key present |
| **Inworld & Smallest AI** | Real-time caller age/gender/emotion profiling (`speaker_profiler.py`) | **Configured** | `INWORLD_API_KEY`, `SMALLEST_API_KEY` set | Usage-based | Disabled unless `SPEAKER_PROFILING_ENABLED` active |
| **Fish Audio** | Alternative TTS | **No (Unwired)** | `FISH_AUDIO_API_KEY` set in `.env` | Usage-based | **Not referenced in `tts_provider.py`** |
| **Upstash Redis** | KV memory cache (`re_voice_memory/kv_store.py`) & rate limit store | **Yes (Configured)** | `REDIS_URL`, `UPSTASH_REDIS_REST_*` set | Free/Pay-as-you-go | Auth `SessionManager` & `AuthRateLimiter` do NOT use Redis yet |
| **SMTP Email** | Verification emails & OTP login/reset (`email_service.py`) | **Yes (Configured)** | `SMTP_*` (6 vars) set in `.env` & EC2 | External mail server | `post_call_handler.py:105-109` email action is still stubbed |
| **Cal.com** | Appointment scheduling (`calendar_tools.py`) | **Partial** | `CAL_API_KEY` set | Free/Pro | `CAL_EVENT_TYPE_ID` missing |
| **WhatsApp (Baileys Sidecar)** | WhatsApp session & chat (`whatsapp_routes.py`) | **No** | Python routes exist; `whatsapp-service` container missing from `Ai-voice/` | Self-hosted | Sidecar source missing from repo; `WHATSAPP_*` env vars unset locally |
| **CRM Connectors (HubSpot, Salesforce, Zoho, Slack, etc.)** | External CRM sync (`backend/integrations/__init__.py`) | **Partial** | Encrypted credential storage (`INTEGRATION_ENCRYPTION_KEY`) | Customer-supplied | `INTEGRATION_ENCRYPTION_KEY` missing in local `.env`; several UI cards are "Coming soon" |
| **Sentry / Prometheus / OTel** | Error tracking & metrics | **No / Partial** | Packages in `requirements.txt`; `/metrics` in `ui_server.py` | Free/Paid | `SENTRY_DSN` & `METRICS_PORT` unset |


---

# 13 â€” Current Development Status

**Audit Date:** 2026-12-19  
**Active Git Branch:** `fix/solutions-refresh-consistency` (HEAD `7062875`)  
**Backup Branches Present:** `backup/pre-admin-crm-hardening`, `backup/pre-admin-customer-separation`, `backup/pre-solutions-fix`  
**Feature Branches Present:** `feat/admin-crm-hardening`, `feat/phase1-subdomains-docs-status`, `fix/admin-customer-separation`, `main`

---

## 1. Uncommitted Workspace State (`Ai-voice/`)
- **Modified tracked files:** `data/outreach_sent_log.csv`, `scripts/send_verified_batch.py` (outreach scripts unrelated to SaaS runtime).
- **Untracked files/folders:** `ADMIN_CUSTOMER_DEPLOYMENT_REPORT.md`, `ADMIN_CUSTOMER_PRODUCTION_READINESS.md`, `CLAUDE.md`, `Voicely_landing/`, `data/prospects_verified_unsent.csv`, `implement.md`, `scripts/check_inbox.py`, `tools/`, `.claude/`.

---

## 2. Workstream Verification Status (Code & Deployment vs. Reports)

| Task / Workstream | Claimed / Recent Work | Verified Status | Evidence & Remaining Work | Priority |
|---|---|---|---|---|
| **Admin / Customer Separation** | Commits `c4f42c4`, `f6e27b4`, `2c6e439`, `93d1d30` | **Partial (Needs Hardening)** | Host-only `voicely_admin_auth`, `middleware.js` isolation, and disabled Admin Google SSO are deployed & verified in Chrome. **Remaining:** Fix `switch-org` (`scope=None`) & `refresh` scope escalation, CSRF on `voicely_admin_auth`, and unauthenticated `/admin/compiler`. | **P0 (Critical)** |
| **â‚¹549/mo Number Pool Marketplace** | Commit `7062875`, `009` migration, Razorpay Test Mode | **Partial (Working UI/Checkout)** | Admin posting (`livekit_sip` etc.), Client `All/Mobile/Landline` filter, and Razorpay Test Mode â‚¹549 checkout verified in Chrome. **Remaining:** Add `RAZORPAY_WEBHOOK_SECRET`, switch to live Razorpay keys for prod, build monthly recurring billing cron. | **P1 (High)** |
| **Billing & Wallet Ledger** | `007` migration, `backend/billing/*` | **Partial (Major Persistence Gap)** | `billing_ledger` trigger & `pg_atomic_*` wallet ops exist, **but `BillingStore` keeps subscriptions, invoices, refunds, customers, and revenue stats only in RAM**; LiveKit call shutdown skips `usage_worker`. | **P0 (Critical)** |
| **Customer Workspace (`app.voicelyai.in`)** | 14-tab SPA (`client-crm/`) | **Partial** | Core tabs load & call APIs cleanly; outbound LiveKit SIP UI added (`2f7a31b`); **Remaining:** Fix Google OAuth `NameError` (`ui_server.py:847`), fix v1 memory/config IDORs, implement "Coming soon" WhatsApp/Twilio cards. | **P0 (Critical)** |
| **Super Admin Panel (`admin.voicelyai.in`)** | `frontend/admin/`, `backend/organizations/` | **Partial** | Orgs, users, pool, governance, support, partners UI & APIs work; **Remaining:** Remove dead `renderUsers()`, secure `/admin/compiler`, persist billing revenue queries to Postgres. | **P1 (High)** |
| **Marketing Site & `/solutions` Refresh** | Commits `b3d151b`, `90ceaa4` | **Partial / Broken Pages Live** | `/solutions` refresh consistency fixed via `middleware.js`, **but `middleware.js:124-135` still serves 8 Framer placeholder pages** (including placeholder Privacy, Terms, Security, Customers, Blog, and broken Contact form) over bespoke HTML! | **P0 (Critical)** |
| **CRM Signup & Email Verification** | Commits `7989765`, `3b3030b`, `62bb2ef`, `c5adb33` | **Partial** | Email verification link flow & Supabase org sync deployed. **Remaining:** Sync `users.email_verified` column to Postgres (`001` migration lacked it); fix Google OAuth `NameError`. | **P1 (High)** |
| **Database & RLS Hardening** | `010` & `011` applied via Supabase MCP (`20261218*`) | **Partial** | Tables & RLS exist in live Supabase, **but `010`/`011` are still in `database/migrations/drafts/` locally**; Supabase project `nxztbipouwesdiewsnkk` still shares schema with 136k student rows; 59 `auth_rls_initplan` & `v_pin_pim_resolved` security definer warnings open. | **P1 (High)** |
| **Voice Engine (No-Sarvam / Multi-Provider)** | Commit `2f7a31b` | **Partial** | LiveKit SIP & Gemini TTS preview work; **Remaining:** `stt_provider.py:154` still defaults `FORCE_SARVAM_STT="1"`; `DEEPSEEK_API_KEY` unset; `post_call_handler.py` email action stubbed. | **P2 (Medium)** |
| **Hosting Migration & Backups** | EC2 free-trial ended | **Not Started** | Audit & migration assessment only; zero CI/CD workflows or automated off-box backups exist. | **P1 (High)** |


---

# 14 â€” Testing and Production Readiness

**Audit Date:** 2026-12-19  
**Note:** Local `pytest` execution was not re-run in this turn due to a local `C:` disk-space shim error during `run_command` (`There is not enough space on the disk`). Test file inventory and live browser/Supabase/EC2 verifications below are directly observed.

---

## 1. Automated Test Suite Inventory (`Ai-voice/tests/`)

- **Configuration (`pytest.ini:1-8`):** `testpaths = tests`, `python_files = test_*.py`, markers `timeout`, `integration`.
- **Coverage Breadth (46 test files total):**
  - **Preflight (`tests/preflight/`, 8 files):** `test_dashboard_secrets.py`, `test_engine_imports.py`, `test_packager_unit.py`, `test_production_config.py`, `test_runtime_gates.py`, `test_ship_e2e.py`, `test_ship_safety.py`, `test_template_hygiene.py`.
  - **SaaS, Security & Billing:** `test_admin_customer_separation.py`, `test_admin_panel_and_crm_hardening.py`, `test_billing_and_payments.py`, `test_database_migrations_and_rls.py`, `test_phase1_subdomains_auth_status_docs.py`, `test_phase2_support_partners_billing.py`, `test_phase3_4_5_workflows.py`, `test_phase7_rag_worker_hardening.py`, `test_saas_platform_workflows.py`, `test_sarvam_pool_and_guided_demo.py`, `test_security_and_isolation.py`, `test_public_marketing_pages.py`.
  - **Voice Engine & Latency:** `test_engine_complete.py`, `test_engine_foundation.py`, `test_golden_calls.py`, `test_latency_pipeline_30s.py`, `test_llm_tiered_guard.py`, `test_p2_latency.py`, `test_partial_turn_tracker.py`, `test_phase2_latency.py`, `test_reply_cache.py`, `test_speaker_profiler.py`, `test_stt_adaptive.py`, `test_tinglish_eval_suite.py`, `test_tts_normalizer.py`, `test_tts_normalizer_golden.py`, `test_turn_context_injection.py`, `test_whatsapp_chat.py`, `test_whatsapp_routes.py`.
- **Test Caveat (`backend/supabase_store.py`):** Supabase persistence is disabled during `pytest` unless `VOICELY_ALLOW_SUPABASE_IN_TESTS=1`, meaning most billing/CRM tests exercise **in-memory** paths and did NOT catch the `BillingStore` Postgres restart/hydration gap!
- **CI/CD Pipelines:** **None** (`.github/workflows/` missing).

---

## 2. Production Readiness Checklist

| Domain | Status | Evidence / Blockers |
|---|---|---|
| **Functional Completeness** | **FAIL (Partial)** | Customer CRM & Admin portals work, but Google OAuth crashes (`NameError`), `/contact` Framer form is dead, `/demo` calls `contact.php`, and 8 Framer placeholder pages are live. |
| **Authentication & Separation** | **FAIL (High Risks)** | Admin/Customer cookies are separated, but `switch-org` / `refresh` allow scope escalation, `SessionManager` is RAM-only, and `/admin/compiler` is unauthenticated. |
| **Security & Tenant Isolation** | **FAIL (Critical)** | `/api/demo-token` is unauthenticated without `agent_id`; v1 memory/settings/appointments endpoints allow cross-tenant IDOR & global `config.json` mutation. |
| **Database & Migrations** | **PARTIAL** | Supabase `nxztbipouwesdiewsnkk` is healthy with RLS enabled, but shared with 136k unrelated student rows; `010`/`011` drafts out of sync locally; `v_pin_pim_resolved` security definer error. |
| **Payments & Billing** | **FAIL (Critical)** | Razorpay Test Mode modal works, but `RAZORPAY_WEBHOOK_SECRET` is missing, `BillingStore` loses subscriptions/invoices/refunds on restart, and LiveKit shutdown skips `usage_worker`. |
| **Voice Calls & Recording** | **PARTIAL** | LiveKit SIP/WebRTC, Gemini/Cartesia/Sarvam TTS, and S3 recordings work; `FORCE_SARVAM_STT=1` override and missing `DEEPSEEK_API_KEY` limit flexibility. |
| **Reliability & Scaling** | **PARTIAL** | Circuit breakers exist in engine, but `ui_server` runs `--workers 1` with in-memory sessions/rate-limits/billing. |
| **Monitoring & Alerting** | **FAIL** | `SENTRY_DSN` and `METRICS_PORT` unset; no uptime/error alerting configured. |
| **Backups & Rollback** | **FAIL** | Manual git/zip backups only; no automated Postgres `pg_dump` or SQLite/volume backup schedule. |
| **Domain Config & SSL** | **PARTIAL** | Vercel + Caddy configs exist; `billing.voicelyai.in` rewrite is broken; live Cloudflare DNS/WAF `NOT VERIFIED`. |
| **Legal Pages & Privacy** | **FAIL** | Live Vercel `/privacy` and `/terms` serve Framer **"Review pending / Placeholder"** pages instead of `frontend/privacy.html` & `frontend/terms.html`! |
| **Deployment Automation** | **FAIL** | No GitHub Actions CI/CD; `scripts/canary_rollout.sh` references invalid compose service `agent`. |

**Overall Production Readiness Score:** **44% (NO-GO for unattended commercial launch)** â€” *Scoring methodology documented in `00_EXECUTIVE_SUMMARY.md`.*


---

# 15 â€” Business and SaaS Readiness

**Audit Date:** 2026-12-19  
**Disclaimer:** Matters involving Indian telecom regulation (TRAI/DND/DLT), DPDPA 2023, GST invoicing, and commercial Terms of Service require qualified legal and regulatory review and are **NOT** certified as compliant by this technical audit.

---

## 1. Customer Lifecycle & Commercial Readiness

| SaaS Pillar | Current State | Gaps & Commercial Risks |
|---|---|---|
| **Onboarding, Signup & Login** | Email/password signup, email verification link, OTP login, and 14-tab CRM workspace exist. | Google Sign-In crashes (`ui_server.py:847` `NameError`); `/contact` demo form on live Framer page is broken; `/demo` calls `contact.php`. |
| **Pricing & Trial Experience** | Clear â‚¹3.99/min base + â‚¹549/mo DID pricing in `pricing.py` and `frontend/pricing.html`. | Split rendering between Vercel (`subpages/pricing.html`) and FastAPI (`frontend/pricing.html`); `free` & `business` plans missing from SQL `004` seed. |
| **Subscription Lifecycle** | `BillingStore` models subscribe, upgrade, downgrade, cancel, pause, resume. | **Not persisted to Postgres across restarts**; Razorpay recurring `create_subscription()` is unwired; no automated monthly â‚¹549 DID renewal job. |
| **Wallet & Call Metering** | `â‚¹25.00` pre-call reservation + 6-second rounding + 18% GST calculation implemented. | **LiveKit `unified_shutdown_hook` skips `usage_worker`**; `RAZORPAY_WEBHOOK_SECRET` missing; `rzp_test_*` test keys currently active (must switch to `rzp_live_*` for real revenue). |
| **Customer Support & Partners** | Dedicated `support.voicelyai.in` and `partners.voicelyai.in` portals + admin queues exist. | `/api/v2/support/public` has no rate limit or spam protection (CAPTCHA). |
| **Team & Organization Management** | Multi-org workspace switching, member roles (`owner`, `admin`, `member`, `viewer`), and superadmin impersonation exist. | `switch-org` scope escalation bug; legacy v1 endpoints bypass org isolation. |
| **Vercel Commercial Terms** | Frontend currently deployed on Vercel (`dart-ais-projects`). | Vercel Hobby plan prohibits commercial SaaS monetization; must verify Vercel Pro or migrate static frontend to Cloudflare Pages / Caddy / OCI. |

---

## 2. Legal, Privacy & Indian Telecom Compliance Gaps *(Requires Legal Review)*

1. **Live Placeholder Legal Pages (`middleware.js:132-133`):**
   - `https://voicelyai.in/privacy` and `https://voicelyai.in/terms` currently serve Framer **placeholder** pages (`"Privacy policy | Voicely | Review pending"`, `"Terms of service | Voicely | Review pending"`) on Vercel instead of the real `frontend/privacy.html` and `frontend/terms.html`!
2. **Missing Refund & Cookie Policies:**
   - No standalone `/refund-policy` or `/cookie-policy` pages exist (required by Razorpay merchant onboarding and DPDPA/cookie transparency).
3. **Call Recording & AI Voice Disclosure:**
   - System records calls (`recording.py`) and generates AI speech. Explicit automated call-recording disclosure and AI-disclosure prompts per jurisdiction must be reviewed by counsel and enforced in agent default greetings.
4. **TRAI / DND / DLT Compliance (India Outbound Calling):**
   - Platform has a DNC list (`backend/campaigns/__init__.py`) and an informational blog post (`/blog/dnd-compliance-ai-calling-india`), **but no live TRAI NDNC/DND scrub integration or DLT entity/template enforcement** for promotional vs. transactional calls.
5. **Data Retention, Deletion & Export (DPDPA 2023):**
   - CSV exports exist for calls and leads, **but there is no automated self-serve account/tenant data deletion workflow or configurable recording/transcript retention TTL** across Supabase S3, Postgres, and local `MEMORY_DIR`.
6. **Security Incident Response & Auditability:**
   - Admin audit logs exist in memory/Postgres (`billing_audit_logs`, `org_impersonations`), but no centralized SIEM/Sentry alerting or documented incident response runbook exists.


---

# 16 â€” Complete Missing-Feature Analysis & Requirements

**Audit Date:** 2026-12-19

---

## A. Critical Production Blockers
1. **Unauthenticated `/api/demo-token` (`ui_server.py:3306-3399`)** â€” Allows anyone to mint LiveKit tokens & spawn live AI agents when `agent_id` is omitted. *Complexity:* Small. *Priority:* P0.
2. **Broken Google OAuth `NameError` (`ui_server.py:847`)** â€” `data.get("app_context")` crashes `POST /api/auth/google` (500). *Complexity:* Small. *Priority:* P0.
3. **Billing In-Memory Loss (`backend/billing/store.py:78-113`)** â€” Subscriptions, invoices, refunds, customers, number charges vanish on restart. *Complexity:* Large. *Priority:* P0.
4. **LiveKit Shutdown Skips Usage Metering (`engine/agent_runtime.py:3979-4695`)** â€” LiveKit calls do not invoke `usage_worker` / `finalize_call_charge`. *Complexity:* Medium. *Priority:* P0.
5. **Placeholder Legal & Marketing Pages Live on Vercel (`frontend/middleware.js:124-135`)** â€” Serves Framer placeholders on `/privacy`, `/terms`, `/security`, `/customers`, `/blog`, `/contact` (dead form). *Complexity:* Small. *Priority:* P0.
6. **Missing `RAZORPAY_WEBHOOK_SECRET`** â€” `POST /api/webhooks/razorpay` rejects all webhooks with 401. *Complexity:* Small. *Priority:* P0.

## B. Security Problems
1. **Cross-Tenant Caller Memory & Appointment IDOR (`dashboard_routes.py:213-295`, `db.py:713-716`)** â€” Missing `org_id` scoping on `/api/lead-memory`, `/api/memory/*`, `appointments.json`. *Complexity:* Medium. *Priority:* P0.
2. **Customer Mutation of Global `config.json` & Worker (`ui_server.py:1074, 1101`)** â€” `PUT/POST /api/assistants/{id}/settings*` only checks `require_auth`. *Complexity:* Small. *Priority:* P0.
3. **Scope Escalation via `switch-org` & `refresh` (`org_routes.py:342`, `backend/auth/__init__.py:243`)** â€” Unscoped JWTs / client-trusted `app_context`. *Complexity:* Medium. *Priority:* P0.
4. **Unauthenticated `/admin/compiler` (`platform_routes.py:492`) & `/api/health/active-calls` & `/live-test`** â€” *Complexity:* Small. *Priority:* P1.
5. **CSRF Gaps (`ui_server.py:260-277`) & Header Spoofing (`Caddyfile`)** â€” `voicely_admin_auth` unchecked; empty `Origin` allowed; `X-Voicely-App` unstripped. *Complexity:* Small. *Priority:* P1.
6. **RAM-Only Session Revocation & Rate Limiting (`backend/auth`, `backend/security.py`)** â€” Lost on restart. *Complexity:* Medium. *Priority:* P1.
7. **Supabase Shared Schema & `SECURITY DEFINER` View/RPCs** â€” Student/hub tables share DB; `v_pin_pim_resolved` bypasses RLS. *Complexity:* Medium. *Priority:* P1.

## C. Broken Functionality
1. **`/demo` calls dead `/api/contact.php` (`frontend/demo.html:109`)** â€” *Complexity:* Small. *Priority:* P1.
2. **`billing.voicelyai.in/` -> `/billing` 404 (`vercel.json:126`)** â€” *Complexity:* Small. *Priority:* P2.
3. **Registered-but-missing HTML routes (`/v2`, `/realestate`, `/insurance`, `/fintech`)** â€” *Complexity:* Small. *Priority:* P2.
4. **`scripts/canary_rollout.sh:23` invalid `docker compose restart agent`** â€” *Complexity:* Small. *Priority:* P2.
5. **CORS preflight missing `X-Voicely-App` (`ui_server.py:108`)** â€” *Complexity:* Small. *Priority:* P2.

## D. Missing Frontend Pages
1. **Refund Policy (`/refund-policy`) & Cookie Policy (`/cookie-policy`)** â€” *Complexity:* Small. *Priority:* P1.
2. **Self-Serve Voice Cloning Upload Page** â€” *Complexity:* Medium. *Priority:* P3.
3. **Dedicated `docs.voicelyai.in` routing & mobile CSS for `docs_html/index.html`** â€” *Complexity:* Small. *Priority:* P2.

## E. Missing Backend APIs
1. **Razorpay Subscription Checkout Wiring (`create_subscription`)** â€” *Complexity:* Medium. *Priority:* P1.
2. **Tenant Data Deletion / GDPR-DPDPA Erasure Endpoint** â€” *Complexity:* Medium. *Priority:* P2.
3. **Monthly Recurring DID Rental Billing Cron/Job** â€” *Complexity:* Medium. *Priority:* P1.

## F. Missing Database Functionality
1. **Sync `010`/`011` drafts out of `drafts/` into `database/migrations/` & add `users.email_verified` to Postgres** â€” *Complexity:* Small. *Priority:* P1.
2. **Fix 59 `auth_rls_initplan` & 55 `unindexed_foreign_keys` Supabase Advisor items** â€” *Complexity:* Medium. *Priority:* P2.
3. **Migrate `data/tenancy.db`, `data/auth_otps.db`, `data/campaigns/*.json` fully to Postgres/Redis** â€” *Complexity:* Large. *Priority:* P2.

## G. Missing AI Voice Functionality
1. **Wire `post_call_handler.py:105-109` email action to `email_service.py`** â€” *Complexity:* Small. *Priority:* P2.
2. **Remove `FORCE_SARVAM_STT="1"` default override (`stt_provider.py:154`)** â€” *Complexity:* Small. *Priority:* P1.
3. **Wire `FISH_AUDIO_API_KEY` or remove dead config; supply `DEEPSEEK_API_KEY`** â€” *Complexity:* Small. *Priority:* P2.

## Hâ€“M. Billing, Integrations, DevOps, Legal & UX
- **H (Billing):** Live Razorpay keys, auto-recharge worker, `billing_call_charges` PG insert, Stripe redirect URL allowlist.
- **I (Integrations):** Missing `whatsapp-service` Baileys container in repo; "Coming soon" Twilio/WhatsApp Cloud/Interakt cards in `whatsapp-connect.js`.
- **J (DevOps & Monitoring):** GitHub Actions CI/CD, `SENTRY_DSN`, automated `pg_dump` backups, port `8081` firewalling, Docker resource limits.
- **K (Legal/Business):** TRAI DND/DLT scrub integration, automated call-recording consent prompts, Vercel Pro / commercial hosting migration.
- **Lâ€“M (UI/UX & Future):** Remove "Cyberhost" legacy branding (`dashboard.html`, `app.js`), clean up `Voicely_landing/` & `_extracted/`, clean `sitemap.xml`.


---

# 17 â€” Architecture Diagrams (Evidence-Based)

All diagrams below reflect verified source code and live infrastructure as of 2026-12-19.

---

## 1. Overall Voicely Platform Architecture

```mermaid
flowchart TB
    Browser["User Browser"] -->|"HTTPS"| Vercel["Vercel Edge (voicely-frontend)"]
    Vercel -->|"Static / Framer / Bespoke HTML"| PublicPages["voicelyai.in Marketing & SEO"]
    Vercel -->|"Host: admin.voicelyai.in"| AdminSPA["frontend/admin/ SPA"]
    Vercel -->|"Host: app./crm.voicelyai.in"| ClientSPA["frontend/client-crm/ SPA"]
    Vercel -->|"/api/*, /static/*, /dashboard"| Caddy["AWS EC2 3.27.169.179 (Caddy :443)"]

    Caddy -->|"http://voicely:8000"| FastAPI["voicely_core: ui_server.py (1 worker)"]
    FastAPI -->|"LiveKit Dispatch"| Agent["supervisord: agent.py (4-16 idle procs)"]
    FastAPI <-->|"REST / Pooler SQL"| Supabase["Supabase nxztbipouwesdiewsnkk (Postgres 17 + S3)"]
    FastAPI <-->|"KV / Rate Limit"| Redis["Upstash Redis (rediss://)"]
    FastAPI <-->|"Local State (Needs Migration)"| LocalFiles["SQLite tenancy.db, auth_otps.db, config.json, campaigns/"]
    FastAPI <-->|"Orders & Verify"| Razorpay["Razorpay API v1 (Test Mode)"]

    Agent <-->|"WebRTC / SIP"| LiveKit["LiveKit Cloud + SIP Trunks"]
    LiveKit <-->|"PSTN"| Carriers["Twilio / Telnyx / Sarvam / Vobiz"]
    Agent <-->|"STT/LLM/TTS"| AI["Sarvam / Soniox / Gemini / Cartesia"]
    Agent -->|"Audio Egress"| Supabase
```

---

## 2. Authentication & Admin/Customer Separation Flow

```mermaid
flowchart LR
    subgraph AdminHost["admin.voicelyai.in"]
        ALogin["admin/login.html (No Google SSO)"] -->|"POST /api/auth/login (app_context=admin)"| AuthCheck{"is_superadmin?"}
        AuthCheck -->|"Yes"| AdminCookie["Set voicely_admin_auth (Host-Only, domain=None, sa=true)"]
        AuthCheck -->|"No"| Deny403["403 Forbidden"]
        AdminCookie --> AdminAPI["/api/admin/* -> require_superadmin"]
    end

    subgraph CustomerHost["app.voicelyai.in / crm.voicelyai.in"]
        CLogin["login.html (Password / OTP / Google SSO*)"] -->|"POST /api/auth/login"| CustCookie["Set voicely_auth (scope=customer)"]
        CustCookie --> CustAPI["/api/v2/* -> require_org_context"]
        CustCookie -.->|"Blocked by scope!=customer"| AdminAPI
    end
```
*\*Note: Google SSO currently fails with `NameError` at `ui_server.py:847`; `/api/auth/switch-org` and `/api/v2/auth/refresh` have scope-preservation gaps.*

---

## 3. AI Voice Call Lifecycle

```mermaid
sequenceDiagram
    participant U as Customer / Caller
    participant UI as CRM / SIP Trunk
    participant API as FastAPI ui_server.py
    participant LK as LiveKit Cloud
    participant AG as agent_runtime.py
    participant AI as STT / LLM / TTS
    participant DB as Supabase & S3

    U->>UI: Initiate Outbound Call or Inbound SIP
    UI->>API: POST /api/call/single (or SIP Dispatch)
    API->>DB: reserve_call_funds (â‚¹25.00 in billing_wallets)
    API->>LK: create_dispatch -> agent.py
    LK->>AG: entrypoint(ctx) + BVC() + Egress S3
    AG-->>U: Cached Greeting / Intro
    loop Conversation Turns
        U->>AG: Audio Stream
        AG->>AI: STT (Sarvam/Soniox) -> LLM (Gemini + 1500/3000ms Guard) -> TTS (Gemini/Cartesia/Sarvam)
        AI-->>U: Audio PCM Frames
    end
    U->>AG: Hangup / Disconnect
    AG->>DB: unified_shutdown_hook -> Save call_logs, call_transcripts, S3 recording
    Note over AG,DB: GAP: LiveKit shutdown does NOT call usage_worker / finalize_call_charge
```

---

## 4. Billing & Wallet Ledger Flow

```mermaid
flowchart LR
    TopUp["Wallet Top-Up / â‚¹549 DID Buy"] -->|"POST /api/v2/billing/checkout"| RZP["Razorpay /orders (Test Mode)"]
    RZP -->|"Frontend Callback"| Verify["POST /api/v2/billing/verify-payment"]
    Verify -->|"HMAC-SHA256 OK"| PGWallet["pg_atomic_credit (SELECT FOR UPDATE)"]
    PGWallet --> Ledger["billing_ledger (Immutable Trigger)"]
    RZP -.->|"Webhook (CURRENTLY 401: Missing Secret)"| WH["POST /api/webhooks/razorpay"]
```

---

## 5. Database Relationships (Core Multi-Tenant SaaS)

```mermaid
erDiagram
    organizations ||--o{ org_members : has
    users ||--o{ org_members : belongs_to
    organizations ||--o{ agents : owns
    organizations ||--o{ phone_numbers : rents
    organizations ||--o{ billing_wallets : has
    billing_wallets ||--o{ billing_ledger : records
    organizations ||--o{ subscriptions : subscribes
    plans ||--o{ subscriptions : defines
    organizations ||--o{ call_logs : logs
    agents ||--o{ call_logs : handles
    call_logs ||--o{ call_transcripts : contains
    organizations ||--o{ leads : manages
    organizations ||--o{ crm_contacts : stores
    organizations ||--o{ support_tickets : opens
```


---

# 18 â€” Migration Readiness Assessment (AWS EC2 Free-Trial End)

**Audit Date:** 2026-12-19  
**Context:** AWS EC2 free-trial period has ended; `3.27.169.179` (`voicely_core` + `voicely_caddy`) now incurs ongoing AWS compute/EIP/egress charges. **No migration was executed in this audit.**

---

## 1. Current Workload Profile & Architecture Compatibility

- **Workloads on EC2:**
  1. `voicely_core` (`python:3.11-slim` + `supervisord`): `ui_server` (FastAPI/Uvicorn, 1 worker) + `agent.py` (LiveKit worker, 4â€“16 idle processes, Silero VAD + ONNX Runtime + LiveKit BVC noise cancellation + FFmpeg/libopus).
  2. `voicely_caddy` (`caddy:2-alpine`): TLS termination & reverse proxy.
- **State Stored on EC2 Filesystem (Must Migrate or Snapshot):**
  - `~/voicely/.env`
  - Inside container/data volumes: `data/tenancy.db` (SQLite), `data/auth_otps.db` (SQLite), `data/campaigns/*.json`, `data/agent_config_versions.json`, `config.json`, `MEMORY_DIR` (`re_voice_memory/` Markdown/YAML + `.kv_store.db`).
  - `caddy_data` & `caddy_config` Docker volumes (TLS certs).
- **External Managed Services (Keep Separate):**
  - **Supabase** (`nxztbipouwesdiewsnkk`, Postgres 17 + S3) and **Upstash Redis** (`rediss://`) should remain external managed services during any compute migration.

---

## 2. x86_64 vs. ARM64 Compatibility Assessment

Before recommending Oracle Cloud (OCI) Always Free Ampere A1 (`arm64`) vs. x86_64 VMs:
- **Verified Native Binary Dependencies in `Ai-voice/requirements.txt` & `Dockerfile`:**
  - `livekit-plugins-noise-cancellation` (BVC DSP native binary), `livekit-plugins-silero`, `onnxruntime>=1.24.0`, `av>=16.0.0`, `numpy>=2.4.0`, `grpcio>=1.78.0`, `cryptography>=46.0.0`, `pydantic_core>=2.41.0`, `passlib[bcrypt]`, `sounddevice>=0.5.0`, plus `libopus0` and `ffmpeg`.
- **Risk:** `livekit-plugins-noise-cancellation` (BVC) and `onnxruntime` rely on prebuilt wheels. While `linux/arm64` wheels exist for many packages, **BVC wheel availability and audio/VAD performance on `arm64` have NOT been verified in this repo** (no multi-arch `Dockerfile` or CI build exists).
- **Recommendation:** Test `docker buildx build --platform linux/arm64` on a staging VM before committing to an ARM64 production host; otherwise target low-cost **x86_64** compute first for zero-risk parity.

---

## 3. Hosting Alternatives Comparison

| Option | Specs & Cost | Pros | Cons / Risks |
|---|---|---|---|
| **OCI Always Free Ampere A1 (`arm64`)** | Up to 4 OCPU / 24 GB RAM (`$0/mo` Always Free tier) | Huge RAM for 4â€“16 LiveKit idle processes | **ARM64 wheel verification required** for `livekit-plugins-noise-cancellation` & `onnxruntime`; Always Free capacity/reclamation rules |
| **Low-Cost x86_64 VPS (Hetzner / DigitalOcean / Lightsail)** | 4 vCPU / 8 GB RAM (~`$12â€“$24/mo`) | **100% x86_64 binary parity** with current EC2; predictable flat pricing | Paid monthly (not free), but far cheaper than on-demand EC2 + egress |
| **Frontend Commercial Hosting (Cloudflare Pages / Caddy)** | `$0/mo` (CF Pages commercial-friendly) vs Vercel Pro (`$20/mo/seat`) | Resolves Vercel Hobby commercial-use restriction | Requires migrating `frontend/middleware.js` + `vercel.json` rules to CF Pages Functions/Workers |

---

## 4. Pre-Migration Prerequisites
1. Migrate `tenancy.db`, `auth_otps.db`, `campaigns/*.json`, and `SessionManager` out of local container disk into Supabase Postgres & Upstash Redis so compute is stateless.
2. Take verified backups (`pg_dump` + tarball of `~/voicely/data` and `~/voicely/.env`).
3. Keep TTL low on DNS (`api.voicelyai.in`) before cutover and run parallel smoke tests on the target host.


---

# 19 â€” Master Action Plan

**Audit Date:** 2026-12-19  
**Note:** Implement only after explicit user approval. Tasks marked `[Independent]` can run in parallel; `[Sequential]` depends on prior tasks.

---

## Phase 1 â€” Critical (Preventing Safe Production Operation)

| ID | Task | Priority | Deps | Affected Files / Services | Implementation & Verification | Effort |
|---|---|---|---|---|---|---|
| **P1-01** | Lock down unauthenticated `/api/demo-token` | **P0** | None `[Independent]` | `ui_server.py:3306-3399` | Require auth or strict CAPTCHA + IP rate limit + 5m TTL when `agent_id` omitted. Verify 401/429 on unauth call. | Small |
| **P1-02** | Fix Google OAuth `NameError` | **P0** | None `[Independent]` | `ui_server.py:847` | Change `data.get("app_context")` -> `body.get("app_context")`. Test Google Sign-In in Chrome. | Small |
| **P1-03** | Stop serving Framer placeholder pages on Vercel | **P0** | None `[Independent]` | `frontend/middleware.js:124-135`, `ui_server.py:3776,3898` | Route `/privacy`, `/terms`, `/contact`, `/security`, `/customers`, `/blog`, `/pricing`, `/solutions` to bespoke HTML; fix `subpages/contact.html`. | Small |
| **P1-04** | Fix cross-tenant IDORs & global `config.json` mutation | **P0** | None `[Independent]` | `dashboard_routes.py:213-295,509-686`, `ui_server.py:1074,1101`, `db.py:713-716` | Enforce `require_superadmin` on global config/worker routes; scope memory & appointments by `org_id`. | Medium |
| **P1-05** | Wire `BillingStore` hydration & PG persistence | **P0** | None `[Independent]` | `backend/billing/store.py`, `pg_sync.py`, `routes.py` | Hydrate subscriptions, invoices, refunds, customers, number charges from Postgres on startup & persist all writes. | Large |
| **P1-06** | Wire LiveKit `unified_shutdown_hook` to `usage_worker` | **P0** | P1-05 `[Sequential]` | `engine/agent_runtime.py:3979-4695`, `workers/usage_worker/__init__.py` | Call `record_call_usage` / `finalize_call_charge` on call end; enforce balance checks. | Medium |
| **P1-07** | Configure `RAZORPAY_WEBHOOK_SECRET` & switch to live keys when ready | **P0** | None `[Independent]` | EC2 `~/voicely/.env`, Razorpay Dashboard | Add `RAZORPAY_WEBHOOK_SECRET`; verify `POST /api/webhooks/razorpay` HMAC returns 200. | Small |

## Phase 2 â€” Core Functionality
| ID | Task | Priority | Deps | Affected Files / Services | Effort |
|---|---|---|---|---|---|
| **P2-01** | Fix `/demo` `contact.php` -> `/api/public/contact` | **P1** | None `[Independent]` | `frontend/demo.html:109` | Small |
| **P2-02** | Wire Razorpay `create_subscription()` & monthly â‚¹549 DID renewal job | **P1** | P1-05 `[Sequential]` | `backend/billing/{providers,store,routes}.py`, `workers/` | Medium |
| **P2-03** | Fix `stt_provider.py:154` `FORCE_SARVAM_STT=1` override & set `DEEPSEEK_API_KEY` | **P1** | None `[Independent]` | `stt_provider.py:154`, `.env` | Small |
| **P2-04** | Wire `post_call_handler.py:105-109` email action to `email_service.py` | **P2** | None `[Independent]` | `post_call_handler.py` | Small |
| **P2-05** | Clean broken/missing routes (`billing.`, `/v2`, `/realestate`, `/docs` collision, `docs_status_routes.py`) | **P2** | None `[Independent]` | `frontend/vercel.json`, `ui_server.py`, `docs_routes.py` | Small |

## Phase 3 â€” Security Hardening
| ID | Task | Priority | Deps | Affected Files / Services | Effort |
|---|---|---|---|---|---|
| **P3-01** | Fix `switch-org` (`scope=None`) & `refresh` scope escalation | **P0** | None `[Independent]` | `org_routes.py:342`, `backend/auth/__init__.py:49,243` | Medium |
| **P3-02** | Gate `/admin/compiler`, `/live-test`, `/api/health/active-calls`; block `DISABLE_AUTH` in prod | **P1** | None `[Independent]` | `platform_routes.py:492`, `ui_server.py:3473,3483`, `auth.py:133` | Small |
| **P3-03** | Harden CSRF (`voicely_admin_auth`, strict Origin) & strip `X-Voicely-App` in Caddy | **P1** | None `[Independent]` | `ui_server.py:260-277`, `Caddyfile` | Small |
| **P3-04** | Move `SessionManager` & `AuthRateLimiter` to Upstash Redis | **P1** | None `[Independent]` | `backend/auth/__init__.py`, `backend/security.py` | Medium |
| **P3-05** | Enforce `require_org_context` on WhatsApp routes & API key scopes on `leads/ingest` | **P1** | None `[Independent]` | `whatsapp_routes.py`, `whatsapp_chat_routes.py`, `backend/leads/__init__.py:264` | Small |
| **P3-06** | Separate Voicely from student/hub tables in Supabase; fix `v_pin_pim_resolved` & 59 RLS `initplan` warnings | **P1** | None `[Independent]` | Supabase `nxztbipouwesdiewsnkk` / new project + `database/migrations/` | Medium |

## Phase 4 â€” Infrastructure & Migration
- **P4-01:** Add GitHub Actions CI (`pytest`, lint, deploy check) & fix `scripts/canary_rollout.sh:23`.
- **P4-02:** Enable `SENTRY_DSN`, automated `pg_dump` backups, Docker resource limits, and restrict port `8081`.
- **P4-03:** Migrate SQLite/JSON local state (`tenancy.db`, `auth_otps.db`, `campaigns/`) to Supabase/Redis, then execute compute migration off paid EC2 (x86_64 VPS or tested ARM64 OCI) & resolve Vercel Hobby commercial restriction (CF Pages or Vercel Pro).

## Phase 5 & 6 â€” Business Readiness & Growth
- **P5-01:** Publish `/refund-policy` & `/cookie-policy`, remove homepage `"Placeholder showcase"` quotes, add TRAI DND/DLT scrub & automated call-recording consent prompts, implement tenant deletion/retention workflows.
- **P6-01:** End-user voice cloning UI/API, WhatsApp Cloud / Baileys container integration, multi-worker Uvicorn scaling.


---

# 20 â€” Environment Variable Inventory

**Audit Date:** 2026-12-19  
**Security Rule:** Variable names, code usage, requirement level, and presence status ONLY. **Zero secret values are included.**  
**Local `.env` Hygiene Note:** Local `Ai-voice/.env` contains 2 stray malformed tokens (`nu` on line 36, `is` on line 46).

---

## 1. Core, Security, Auth & Edge
| Variable | Used In | Req / Opt | Local `.env` | EC2 `.env` |
|---|---|---|---|---|
| `ENVIRONMENT` | `ui_server.py:44`, `auth.py`, `providers.py` | Optional (`production` in prod) | SET (`development`) | SET (`production`) |
| `JWT_SECRET` | `auth.py:137-144` | **REQUIRED** | MISSING | SET |
| `DASHBOARD_USERNAME` | `org_store.py`, `env_manager.py:120` | Recommended | MISSING | SET |
| `DASHBOARD_PASSWORD` | `org_store.py`, `env_manager.py:121` | Recommended | MISSING | SET |
| `API_SETTINGS_PASSWORD` | `dashboard_routes.py`, `env_manager.py:123` | Optional | MISSING | NOT VERIFIED |
| `DISABLE_AUTH` | `auth.py:133-134` | Optional (must be unset/false in prod) | MISSING | NOT VERIFIED |
| `ALLOW_PUBLIC_REGISTRATION` | `org_routes.py:212` | Optional | MISSING | SET |
| `ALLOWED_ORIGINS` | `ui_server.py:102`, `backend/billing/routes.py:79` | **REQUIRED in prod** | MISSING | SET |
| `AUTH_COOKIE_DOMAIN` | `auth.py:60-72` | Optional | MISSING | SET |
| `GOOGLE_CLIENT_ID` | `ui_server.py:797`, `backend/auth/__init__.py` | Required for Google SSO | SET | SET |
| `INTEGRATION_ENCRYPTION_KEY` | `backend/integrations/__init__.py:54-60` | **REQUIRED in prod** | MISSING | NOT VERIFIED |
| `INTERNAL_METRICS_SECRET` | `ui_server.py:3445` | Optional | MISSING | NOT VERIFIED |
| `WHATSAPP_INTERNAL_SECRET` | `whatsapp_routes.py:122`, `whatsapp_chat_routes.py:211` | Required if WhatsApp enabled | MISSING | SET |
| `GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_GA_ID`, `KB_ALLOWED_DOMAINS`, `DASHBOARD_RATE_LIMIT_BACKEND`, `CLIENT_ID`, `LOG_LEVEL` | `.env.example`, `seo_build.mjs`, `secrets_manager.py` | Optional | Only `LOG_LEVEL` SET | Only `LOG_LEVEL` SET |

## 2. Database, Supabase, Storage & Redis
| Variable | Used In | Req / Opt | Local `.env` | EC2 `.env` |
|---|---|---|---|---|
| `DATABASE_URL` | `database/migrator.py`, `backend/billing/pg_sync.py:22` | **REQUIRED** | SET | SET (synced) |
| `SAAS_STORAGE_BACKEND` | `backend/supabase_store.py:44` | **REQUIRED (`supabase`)** | SET | SET (synced) |
| `SUPABASE_URL`, `SUPABASE_KEY`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_JWKS_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `db.py`, `agents_db.py`, `backend/supabase_store.py` | **REQUIRED** | ALL SET | ALL SET |
| `SUPABASE_S3_ACCESS_KEY`, `SUPABASE_S3_SECRET_KEY`, `SUPABASE_S3_ENDPOINT`, `SUPABASE_S3_REGION` | `recording.py:22-25` | Required for call recordings | ALL SET | ALL SET |
| `SUPABASE_DB_SCHEMA`, `SUPABASE_BUCKET`, `SUPABASE_RECORDINGS_BUCKET` | `recording.py:28-29`, `.env.example` | Optional | MISSING | NOT VERIFIED |
| `REDIS_URL`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | `re_voice_memory/kv_store.py`, `phone_utils.py` | Recommended | ALL SET | ALL SET |
| `PLATFORM_REDIS_URL` | `.env.example:72` | Optional | MISSING | NOT VERIFIED |

## 3. LiveKit, SIP & Telephony
| Variable | Used In | Req / Opt | Local `.env` | EC2 `.env` |
|---|---|---|---|---|
| `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, `LIVEKIT_AGENT_NAME`, `LIVEKIT_SIP_DOMAIN` | `agent.py`, `livekit_api_client.py`, `recording.py` | **REQUIRED** | ALL SET | ALL SET |
| `SIP_TRUNK_ID`, `OUTBOUND_TRUNK_ID`, `SIP_DISPATCH_RULE_ID` | `engine/agent_runtime.py:315`, `setup_bidirectional_trunk.py` | Required for SIP | ALL SET | ALL SET |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_CALLER_ID`, `TWILIO_OUTBOUND_NUMBER`, `TWILIO_API_KEY_SID`, `TWILIO_API_KEY_SECRET` | `backend/telephony/__init__.py`, `twilio_template.py` | Optional (Twilio) | ALL SET | ALL SET |
| `TELNYX_API_KEY` | `backend/telephony/__init__.py` | Optional (Telnyx) | SET | SET |
| `SARVAM_SAMVAAD_API_KEY`, `SARVAM_ORG_ID`, `SARVAM_WORKSPACE_ID`, `SARVAM_APP_ID`, `SARVAM_APP_VERSION`, `SARVAM_CONNECTION_ID`, `SARVAM_AGENT_PHONE`, `SARVAM_AGENT_PHONES` | `backend/telephony/__init__.py` | Optional (Sarvam telephony) | ALL SET | ALL SET (synced) |
| `SARVAM_WEBHOOK_SECRET` | `backend/webhooks/__init__.py` | **REQUIRED for Sarvam webhooks** | MISSING | MISSING |
| `VOBIZ_SIP_DOMAIN`, `VOBIZ_USERNAME`, `VOBIZ_PASSWORD`, `VOBIZ_AUTH_ID`, `VOBIZ_AUTH_TOKEN`, `VOBIZ_OUTBOUND_NUMBER`, `VOBIZ_TRUNK_ID`, `VOBIZ_INBOUND_TRUNK_ID` | `env_manager.py:81-84` | Optional (Vobiz) | ALL MISSING | NOT VERIFIED |

## 4. AI (LLM / STT / TTS / Profiling)
| Variable | Used In | Req / Opt | Local `.env` | EC2 `.env` |
|---|---|---|---|---|
| `GEMINI_API_KEY`, `GOOGLE_API_KEY` | `gemini_llm.py`, `gemini_tts.py` | **REQUIRED (Primary LLM/TTS)** | SET | SET |
| `SARVAM_API_KEY`, `STT_PROVIDER` | `stt_provider.py`, `tts_stream.py` | Required if Sarvam STT/TTS | SET | SET |
| `SONIOX_API_KEY` | `stt_provider.py:41`, `stt_soniox.py` | Optional (Soniox STT) | SET | SET |
| `CARTESIA_API_KEY` | `cartesia_tts.py`, `tts_provider.py` | Optional (Cartesia TTS) | SET | SET |
| `GROQ_API_KEY`, `INWORLD_API_KEY`, `SMALLEST_API_KEY`, `FISH_AUDIO_API_KEY` | `speaker_profiler.py`, `.env.example` | Optional (`FISH_AUDIO` unwired) | ALL SET | ALL SET |
| `DEEPSEEK_API_KEY` | `secondary_llm.py:22` | Recommended (post-call summary/memory) | **MISSING** | NOT VERIFIED |
| `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `DEEPGRAM_API_KEY`, `TTS_PROVIDER`, `LLM_PROVIDER`, `CARTESIA_TTS_MODEL` | `env_manager.py`, `.env.example` | Optional | MISSING | NOT VERIFIED |

## 5. Billing, Email, Calendar & Observability
| Variable | Used In | Req / Opt | Local `.env` | EC2 `.env` |
|---|---|---|---|---|
| `PAYMENT_PROVIDER`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_PLAN_STARTER`, `RAZORPAY_PLAN_PRO`, `RAZORPAY_PLAN_ENTERPRISE` | `backend/billing/providers.py`, `routes.py` | **REQUIRED for Razorpay** | ALL SET (`rzp_test_*`) | ALL SET (synced) |
| `RAZORPAY_WEBHOOK_SECRET` | `backend/billing/providers.py:483,660` | **REQUIRED for Razorpay webhooks** | **MISSING** | **MISSING** |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_*`, `STRIPE_CURRENCY` | `backend/billing/providers.py:217-231` | Optional (Stripe) | ALL MISSING | NOT VERIFIED |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM_EMAIL`, `SMTP_FROM_NAME` | `email_service.py` | Required for verification/OTP emails | ALL SET | ALL SET (synced) |
| `CAL_API_KEY` | `calendar_tools.py` | Optional | SET | SET |
| `SENTRY_DSN`, `METRICS_PORT`, `NOTIFY_EMAIL`, `AGENT_NOTIFICATION_URL` | `engine/agent_runtime.py`, `re_voice_memory/metrics.py` | Recommended for prod observability | ALL MISSING | NOT VERIFIED |
| `DEFAULT_AGENT_ID` | `ui_server.py`, `env_manager.py:126` | Optional | SET | SET |
