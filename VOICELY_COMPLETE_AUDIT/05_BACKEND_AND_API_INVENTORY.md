# 05 — Backend and API Inventory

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
- **v1 Agents & Global Config:** `GET/POST /api/config` (`ui_server.py:906,910`), `GET/PUT /api/main-agent` (`:951,961`), `GET /api/assistants/settings/catalog` (`:1053`), `GET/PUT/POST /api/assistants/{id}/settings*` (`:1060,1074,1101` — **CRITICAL: `require_auth` only, mutates global `config.json` and restarts worker!**), `GET/PUT/POST /api/lang-presets*` (`:1138-1192`), `GET/POST/PUT/DELETE /api/agents*` (`:1389-1888`), `POST /api/agents/create-from-description` (`:1412`), `POST /api/agents/{id}/{toggle,assign-knowledge}` (`dashboard_routes.py:702,727`).
- **v1 Global Settings (`dashboard_routes.py`):** `GET/POST /api/settings/{business-hours,notifications,tone}` (`:509-572`, leaks/mutates global `config.json`), `POST /api/settings/api-keys/unlock` & `GET/PUT /api/settings/api-keys` (`:619-645`, superadmin + `X-API-Settings-Token`), `GET /api/settings/phone-numbers` (`:686`).
- **v2 Agents (`backend/agents/__init__.py`):** `GET /api/v2/agents/templates` (`:234`), `POST /api/v2/agents/voices/preview` (`:243`), `GET /api/v2/agents` (`:384`), `GET /api/v2/agents/{id}` (`:396`), `PATCH .../lifecycle` (`:406`), `POST .../safety` (`:424`), `GET .../versions/diff` (`:441`).

### D. Calls, Logs, Telephony & Campaigns
- **Calls & Logs:** `GET /api/calls` (`ui_server.py:1982`), `GET /api/calls/export/csv` (`:2050`), `GET /api/calls/{id}` (`:2144`), `GET /api/calls/{id}/recording-url` (`:2178`), `GET /api/calls/{id}/recording` (`:2249`), `POST /api/calls/{id}/summarise` (`:2278`), `GET /api/logs` (`:2322`), `GET /api/logs/{id}/transcript` (`:2343`), `POST /api/call/single` (`:3005`), `GET /api/demo-token` (`:3306` — **CRITICAL: unauthenticated when `agent_id` omitted!**), `GET /api/v2/calls` & `/export.csv` (`backend/calls/__init__.py:60,69`).
- **Telephony (`backend/telephony/__init__.py`):** `GET /api/v2/telephony/{providers,numbers,pool}` (`:675,685,710`), `POST /api/v2/telephony/numbers` (`:729`), `PATCH .../agent` (`:748`), `PATCH .../status` (`:760`), `DELETE .../numbers/{id}` (`:775`), `POST .../health` (`:788`), `POST /api/v2/telephony/sarvam/outbound` (`:802`).
- **Campaigns:** `POST /api/call/bulk` (`ui_server.py:3105`), `GET /api/campaigns*` (`:3267-3286`), `GET/POST/DELETE /api/v2/campaigns/dnc` (`backend/campaigns/__init__.py:301-316`), `GET/POST /api/v2/campaigns` (`:326,332`), `POST .../{validate,emergency-stop,run-batch}` (`:356,365,403`), `PATCH .../status` (`:376`).

### E. Leads, Contacts, Memory & CRM
- **v1 (`ui_server.py`, `dashboard_routes.py`):** `GET /api/bookings` (`:2400`), `GET/POST/PATCH /api/site-visits*` (`:2411-2509`), `GET /api/bootstrap` (`:2783`), `GET /api/contacts` (`:2824`), `GET /api/leads`, `/hot`, `POST /api/leads/{id}/action`, `GET/POST /api/leads/export/excel` (`dashboard_routes.py:173,298,321,381,392`), `GET/POST /api/lead-memory`, `/api/memory/{remember,forget,container}` (`dashboard_routes.py:213-283` — **CRITICAL IDOR: no `org_id` check on `phone`!**).
- **v2 Leads & CRM (`backend/leads`, `backend/crm`):** `GET /api/v2/leads/export.csv` (`:228`), `POST /api/v2/leads/ingest` (`:245`), `POST /api/v2/leads/ingest/{org_id}` (`:264`, `X-Voicely-API-Key` — skips scope/IP check), `GET/POST /api/v2/leads` (`:285,296`), `POST .../import-csv` (`:322`), `GET/PATCH/DELETE /api/v2/leads/{id}*` (`:383-406`), `GET/POST /api/v2/crm/{pipelines,activities,summary,contacts*,companies*,tasks*,notes}` (`backend/crm/__init__.py:413-541`).

### F. Billing, Wallet & Payments (`backend/billing/routes.py`)
- `GET /api/v2/billing/{plans,pricing,summary,usage,ledger,invoices,invoices/{id}/download,payments,payment-methods,settings,number-pricing}` (`:97-213,455`).
- `PUT /api/v2/billing/settings` (`:218`), `POST /api/v2/billing/{checkout,verify-payment,subscribe,upgrade,downgrade,cancel,pause,resume,portal,refund,wallet/auto-recharge,number-purchase,pool-numbers/purchase,number-release,estimate-call,reserve-call,finalize-call}` (`:233-612`).

### G. Analytics, Integrations, Knowledge, WhatsApp, Support & Partners
- **Analytics:** `GET /api/stats` (`ui_server.py:2529`), `GET /api/analytics` (`:2838`), `GET /api/analytics/{summary,performance,campaigns}` (`dashboard_routes.py:117-156`), `GET/POST /api/reports/*` (`:399-443`), `GET /api/v2/analytics/{overview,detailed,export.csv}` (`backend/analytics/__init__.py:40,57,130`).
- **Integrations & Knowledge:** `GET/PUT/POST/DELETE /api/v2/integrations*` (`backend/integrations/__init__.py:222-283`), `GET/POST/DELETE /api/v2/knowledge*` (`backend/knowledge/__init__.py:614-720`).
- **WhatsApp (`whatsapp_routes.py`, `whatsapp_chat_routes.py`):** `POST/GET /api/whatsapp/session/*` (`:79-98`), `GET/POST/PATCH /api/whatsapp/{numbers,{number_id}/conversations*,{number_id}/events}` (`:81-176` — **Issue**: uses `require_auth_context`, falls back to `DEFAULT_ORG_ID` when `ctx.org_id` is None).
- **Support & Partners:** `GET/POST /api/v2/support/tickets*` (`backend/support/__init__.py:167-189`), `POST /api/v2/support/public` (`:200`, unauthenticated, no rate limit), `POST/GET/PATCH /api/v2/partners/*` (`backend/partners/__init__.py:309-369`).

### H. Superadmin, Webhooks & Health
- **Admin (`backend/organizations`, `backend/billing/routes.py`, `backend/telephony`, `backend/support`, `backend/partners`, `ui_server.py`, `platform_routes.py`):**
  - `/api/admin/{organizations*,impersonations*,kill-switch,feature-flags,audit-logs,users*,overview,voice/*,system/*,integrations}`
  - `/api/admin/billing/{plans*,pricing,credits,webhooks*,audit-logs,revenue}`
  - `/api/admin/telephony/{numbers,pool*}`, `/api/admin/support/tickets*`, `/api/admin/partners*`
  - `/api/system/{restart-agent,agent-status,kill-agent,run-dev,agent-logs,health-details}`, `/api/local/{live-calls,live-events,agent-log-tail}`, `/api/platform/clients*`
  - **CRITICAL:** `GET /admin/compiler` (`platform_routes.py:492`) is unauthenticated!
- **Webhooks & Internal:** `POST /api/webhooks/{stripe,razorpay}`, `POST /api/v2/webhooks/sarvam*`, `GET/POST/DELETE /api/v2/webhooks*`, `POST /internal/record-call` (`ui_server.py:3445`), `POST /api/whatsapp/internal/{incoming,message-ingested}`.
- **Docs & Health:** `GET /health` (`:3495`), `GET /ready` (`:3510`), `GET /api/public/status` (`:3548`), `POST /api/public/contact` (`:3860`), `GET /api/health/active-calls` (`:3483` — unauthenticated), `GET /docs*` (`docs_routes.py:54-197`, collides with FastAPI `/docs`).
