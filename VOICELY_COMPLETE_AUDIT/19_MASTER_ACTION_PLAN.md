# 19 — Master Action Plan

**Audit Date:** 2026-12-19  
**Note:** Implement only after explicit user approval. Tasks marked `[Independent]` can run in parallel; `[Sequential]` depends on prior tasks.

---

## Phase 1 — Critical (Preventing Safe Production Operation)

| ID | Task | Priority | Deps | Affected Files / Services | Implementation & Verification | Effort |
|---|---|---|---|---|---|---|
| **P1-01** | Lock down unauthenticated `/api/demo-token` | **P0** | None `[Independent]` | `ui_server.py:3306-3399` | Require auth or strict CAPTCHA + IP rate limit + 5m TTL when `agent_id` omitted. Verify 401/429 on unauth call. | Small |
| **P1-02** | Fix Google OAuth `NameError` | **P0** | None `[Independent]` | `ui_server.py:847` | Change `data.get("app_context")` -> `body.get("app_context")`. Test Google Sign-In in Chrome. | Small |
| **P1-03** | Stop serving Framer placeholder pages on Vercel | **P0** | None `[Independent]` | `frontend/middleware.js:124-135`, `ui_server.py:3776,3898` | Route `/privacy`, `/terms`, `/contact`, `/security`, `/customers`, `/blog`, `/pricing`, `/solutions` to bespoke HTML; fix `subpages/contact.html`. | Small |
| **P1-04** | Fix cross-tenant IDORs & global `config.json` mutation | **P0** | None `[Independent]` | `dashboard_routes.py:213-295,509-686`, `ui_server.py:1074,1101`, `db.py:713-716` | Enforce `require_superadmin` on global config/worker routes; scope memory & appointments by `org_id`. | Medium |
| **P1-05** | Wire `BillingStore` hydration & PG persistence | **P0** | None `[Independent]` | `backend/billing/store.py`, `pg_sync.py`, `routes.py` | Hydrate subscriptions, invoices, refunds, customers, number charges from Postgres on startup & persist all writes. | Large |
| **P1-06** | Wire LiveKit `unified_shutdown_hook` to `usage_worker` | **P0** | P1-05 `[Sequential]` | `engine/agent_runtime.py:3979-4695`, `workers/usage_worker/__init__.py` | Call `record_call_usage` / `finalize_call_charge` on call end; enforce balance checks. | Medium |
| **P1-07** | Configure `RAZORPAY_WEBHOOK_SECRET` & switch to live keys when ready | **P0** | None `[Independent]` | EC2 `~/voicely/.env`, Razorpay Dashboard | Add `RAZORPAY_WEBHOOK_SECRET`; verify `POST /api/webhooks/razorpay` HMAC returns 200. | Small |

## Phase 2 — Core Functionality
| ID | Task | Priority | Deps | Affected Files / Services | Effort |
|---|---|---|---|---|---|
| **P2-01** | Fix `/demo` `contact.php` -> `/api/public/contact` | **P1** | None `[Independent]` | `frontend/demo.html:109` | Small |
| **P2-02** | Wire Razorpay `create_subscription()` & monthly ₹549 DID renewal job | **P1** | P1-05 `[Sequential]` | `backend/billing/{providers,store,routes}.py`, `workers/` | Medium |
| **P2-03** | Fix `stt_provider.py:154` `FORCE_SARVAM_STT=1` override & set `DEEPSEEK_API_KEY` | **P1** | None `[Independent]` | `stt_provider.py:154`, `.env` | Small |
| **P2-04** | Wire `post_call_handler.py:105-109` email action to `email_service.py` | **P2** | None `[Independent]` | `post_call_handler.py` | Small |
| **P2-05** | Clean broken/missing routes (`billing.`, `/v2`, `/realestate`, `/docs` collision, `docs_status_routes.py`) | **P2** | None `[Independent]` | `frontend/vercel.json`, `ui_server.py`, `docs_routes.py` | Small |

## Phase 3 — Security Hardening
| ID | Task | Priority | Deps | Affected Files / Services | Effort |
|---|---|---|---|---|---|
| **P3-01** | Fix `switch-org` (`scope=None`) & `refresh` scope escalation | **P0** | None `[Independent]` | `org_routes.py:342`, `backend/auth/__init__.py:49,243` | Medium |
| **P3-02** | Gate `/admin/compiler`, `/live-test`, `/api/health/active-calls`; block `DISABLE_AUTH` in prod | **P1** | None `[Independent]` | `platform_routes.py:492`, `ui_server.py:3473,3483`, `auth.py:133` | Small |
| **P3-03** | Harden CSRF (`voicely_admin_auth`, strict Origin) & strip `X-Voicely-App` in Caddy | **P1** | None `[Independent]` | `ui_server.py:260-277`, `Caddyfile` | Small |
| **P3-04** | Move `SessionManager` & `AuthRateLimiter` to Upstash Redis | **P1** | None `[Independent]` | `backend/auth/__init__.py`, `backend/security.py` | Medium |
| **P3-05** | Enforce `require_org_context` on WhatsApp routes & API key scopes on `leads/ingest` | **P1** | None `[Independent]` | `whatsapp_routes.py`, `whatsapp_chat_routes.py`, `backend/leads/__init__.py:264` | Small |
| **P3-06** | Separate Voicely from student/hub tables in Supabase; fix `v_pin_pim_resolved` & 59 RLS `initplan` warnings | **P1** | None `[Independent]` | Supabase `nxztbipouwesdiewsnkk` / new project + `database/migrations/` | Medium |

## Phase 4 — Infrastructure & Migration
- **P4-01:** Add GitHub Actions CI (`pytest`, lint, deploy check) & fix `scripts/canary_rollout.sh:23`.
- **P4-02:** Enable `SENTRY_DSN`, automated `pg_dump` backups, Docker resource limits, and restrict port `8081`.
- **P4-03:** Migrate SQLite/JSON local state (`tenancy.db`, `auth_otps.db`, `campaigns/`) to Supabase/Redis, then execute compute migration off paid EC2 (x86_64 VPS or tested ARM64 OCI) & resolve Vercel Hobby commercial restriction (CF Pages or Vercel Pro).

## Phase 5 & 6 — Business Readiness & Growth
- **P5-01:** Publish `/refund-policy` & `/cookie-policy`, remove homepage `"Placeholder showcase"` quotes, add TRAI DND/DLT scrub & automated call-recording consent prompts, implement tenant deletion/retention workflows.
- **P6-01:** End-user voice cloning UI/API, WhatsApp Cloud / Baileys container integration, multi-worker Uvicorn scaling.
