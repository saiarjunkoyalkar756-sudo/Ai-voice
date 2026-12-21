# 11 — Security Audit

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
