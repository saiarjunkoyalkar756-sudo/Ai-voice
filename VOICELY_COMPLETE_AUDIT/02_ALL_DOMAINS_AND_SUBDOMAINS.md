# 02 — Complete Domain and Subdomain Inventory

**Audit Date:** 2026-12-19  
**Note on Verification:** Domain routing, middleware, Vercel config, Caddy config, and backend cookie/CORS logic are **VERIFIED** from source code. Live Cloudflare DNS/WAF settings, GoDaddy DNS records, and Vercel Dashboard domain bindings could not be queried directly in this read-only audit and are marked **NOT VERIFIED** where applicable.

---

## 1. Domain & Subdomain Inventory

| Domain / Subdomain | Intended Purpose | Actual Current Purpose | Hosting Provider | DNS Record / Target | Proxy / CDN & SSL | App Connected | Backend / API Connection | Auth Method & Cookie Scope | CORS & Redirects | Status & Issues | Required / Optional |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **`voicelyai.in`** | Public marketing website & SEO hub | Serves Framer homepage (`frontend/index.html`) + Framer/bespoke subpages | **Vercel** (`voicely-frontend`) | NOT VERIFIED (Vercel apex A/ALIAS) | Cloudflare/Vercel Edge (`NOT VERIFIED` CF proxy) | `frontend/index.html` + `middleware.js` + `vercel.json` | Proxies `/api/*`, `/static/*`, `/health`, `/dashboard` to `https://api.voicelyai.in` (`vercel.json:198-216`) | Public; `/login` redirects post-login to `app.voicelyai.in` | `ALLOWED_ORIGINS` env | **Partial / Broken**: `middleware.js:124-135` forces placeholder Framer `subpages/*` over 9 bespoke pages (`contact`, `pricing`, `privacy`, `terms`, `security`, `customers`, `blog`, `about`, `solutions`) | **Required** |
| **`www.voicelyai.in`** | WWW alias for marketing site | Permanent 308 redirect to `https://voicelyai.in` (`vercel.json:5-13`) | **Vercel** | NOT VERIFIED (CNAME) | Vercel/CF TLS | Redirect only | None | None | 308 -> `https://voicelyai.in/$1` | **Verified in source**; live DNS/SSL `NOT VERIFIED` | **Required** |
| **`app.voicelyai.in`** | Primary Customer SaaS Workspace | Serves `frontend/client-crm/index.html` (`vercel.json:74-88`, `middleware.js:55-68`) | **Vercel** (UI) + **EC2 Caddyfile** (`Caddyfile:17-37`) | NOT VERIFIED | Vercel/CF TLS (`noindex, nofollow`, `no-store`) | Customer CRM 14-tab SPA | `/api/*` proxied to `https://api.voicelyai.in/api/*` | JWT `voicely_auth` cookie (`HttpOnly`, `SameSite=Lax`, `Secure`, optional `AUTH_COOKIE_DOMAIN`) + Bearer + Google SSO | `X-Voicely-App: customer`; blocks `/admin` | **Working** (verified in browser during session); **Issue**: `Caddyfile:17-37` also still defines `app.voicelyai.in` -> `localhost:8000` | **Required** |
| **`crm.voicelyai.in`** | Customer CRM subdomain | Rewrites `/` -> `/client-crm/index.html` (`vercel.json:89-103`) — same Customer Workspace as `app.` | **Vercel** | NOT VERIFIED | Vercel/CF TLS (`noindex, nofollow`) | Customer CRM SPA | Proxied to `api.voicelyai.in` | `voicely_auth` (`customer` scope) | `X-Voicely-App: customer` | **Working (in config)**; overlaps functionally with `app.voicelyai.in` | **Optional / Alias** |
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
