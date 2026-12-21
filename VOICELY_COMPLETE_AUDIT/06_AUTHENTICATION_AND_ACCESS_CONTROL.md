# 06 — Authentication and Access Control Audit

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
  - `SessionManager` stores `_revoked_jtis`, `_user_revoked_before`, and `_refresh_tokens` **only in Python process memory** — lost on container/Uvicorn restart and incompatible with multi-worker scaling.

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
