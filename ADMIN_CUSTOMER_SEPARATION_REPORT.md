# ADMIN_CUSTOMER_SEPARATION_REPORT.md

**Branch:** `fix/admin-customer-separation`  
**Backup Branch:** `backup/pre-admin-customer-separation` (`7989765`)  
**Status:** Implemented & verified locally; **awaiting explicit approval before deploying to production**.

---

## 1. Root Cause & Incorrect Configuration Identified

1. **Shared Cross-Subdomain Cookie (`AUTH_COOKIE_DOMAIN=.voicelyai.in`)**:
   - `auth.py` (`auth_cookie_domain`) previously returned `.voicelyai.in` for **all** subdomains including `admin.voicelyai.in`, using a single cookie name `voicely_auth`.
   - Signing into `app.voicelyai.in` or `crm.voicelyai.in` automatically sent `voicely_auth` to `admin.voicelyai.in`, and signing into `admin.voicelyai.in` automatically logged the same account into `app.voicelyai.in`.
   - `ui_server.py` (`_has_valid_session`, `/api/auth/login`, `/api/auth/logout`) also did not pass `request=request` or switch cookie names by host.
2. **Admin UI Redirected to Customer CRM (`/crm`) on Non-Superadmin**:
   - `frontend/admin/admin.js` redirected `!me.is_superadmin` to `window.location.replace("/crm")`, causing `admin.voicelyai.in` to open the customer CRM workspace.
   - `frontend/admin/index.html` included a `Client CRM ->` link to `/crm`, and `frontend/client-crm/index.html` included an `#admin-link-btn` link to `/admin`.
3. **Shared Login Page & Routing Rewrites**:
   - `frontend/login.html` redirected superadmins to `/admin` even from customer domains, and `frontend/middleware.js` did not block `/crm` on `admin.*` or `/admin` on `app.*`/`crm.*`.

---

## 2. Files Modified / Created

| File | Summary of Changes |
|---|---|
| [auth.py](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/auth.py) | Added `AUTH_ADMIN_COOKIE_NAME` (`voicely_admin_auth`), `is_admin_host()`, `resolve_app_context()`, host-only admin cookie scoping (`domain=None`), strict cookie-by-host reading in `_token_from_request()` and `require_auth_media()`, JWT `scope` claim (`"admin"` / `"customer"`), and rejection of `scope == "customer"` in `require_superadmin()`. |
| [tenancy.py](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/tenancy.py) | Added `scope: str | None = None` to `AuthContext`. |
| [org_routes.py](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/org_routes.py) | Added `app_context` enforcement on `perform_login()`, `api_register()` (403 on admin host/context), `api_sync_cookie()`, and `api_otp_login_verify()` (403 on admin host). |
| [backend/auth/__init__.py](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/backend/auth/__init__.py) | Enforced `app_context` and `is_admin_scope` on `/api/v2/auth/refresh`. |
| [ui_server.py](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/ui_server.py) | Updated `_has_valid_session()`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/google` (rejects non-superadmin and auto-registration in admin context), `/login`, `/admin`, and `/crm` for strict host isolation. |
| [frontend/middleware.js](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/frontend/middleware.js) | `admin.*` rewrites `/` and `/admin` -> `/admin/index.html`, `/login` -> `/admin/login.html`, and redirects `/crm*`/`/client-crm*` -> `/`; customer hosts block `/admin*` with `403`. |
| [frontend/shared/api.js](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/frontend/shared/api.js) | Surface-isolated token storage (`voicely-admin-auth-token` vs `voicely-auth-token`), sends `X-Voicely-App` header and `app_context` on refresh. |
| [frontend/admin/login.html](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/frontend/admin/login.html) | Dedicated Super Admin Sign-In page (Password + Google Sign-In, no public signup, `app_context: "admin"`). |
| [frontend/admin/index.html](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/frontend/admin/index.html) & [frontend/admin/admin.js](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/frontend/admin/admin.js) | Removed `/crm` sidebar link; `!me.is_superadmin` now renders a `403 — Superadmin Access Required` screen instead of redirecting to `/crm`. |
| [frontend/client-crm/index.html](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/frontend/client-crm/index.html) & [frontend/login.html](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/frontend/login.html) | Removed `#admin-link-btn` from Customer CRM; customer login passes `app_context: "customer"` and never redirects to `/admin`. |
| [tests/test_admin_customer_separation.py](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/tests/test_admin_customer_separation.py) | Automated tests covering host/cookie isolation, RBAC, dual-tab sessions, refresh, logout, and scope rejection. |

---

## 3. Database & User Account Validation

- Verified existing Supabase `public.users` and `public.org_members`:
  - `admin@local.voicely`, `admin@local.speaksy`, `e2eadmin@local.voicely` have `is_superadmin = true`.
  - Customer accounts (`joyhark522@gmail.com` and tenant accounts) have `is_superadmin = false`.
- **No existing users, organizations, or database policies were deleted or modified.**

---

## 4. Test Results

- `python -m pytest tests/test_admin_customer_separation.py tests/test_phase1_subdomains_auth_status_docs.py tests/test_phase2_support_partners_billing.py --tb=short -v` -> **11 passed in 8.77s**
  - Covers: admin vs customer cookie isolation (`voicely_admin_auth` host-only vs `voicely_auth`), non-superadmin blocked (`403`) on `admin.voicelyai.in`, public registration blocked (`403`) on `admin.voicelyai.in`, unauthenticated `/admin` & `/crm` redirects to dedicated `/login` pages, customer-scoped superadmin token rejected (`403`) on `/api/admin/overview`, dual-tab isolation (both cookies present simultaneously keep each host on its own account), refresh scope preservation, and independent logout/revocation.
- Full regression suite (`python -m pytest tests --tb=short -q`): **366 passed, 3 skipped in 39.74s** (0 failures; the 3 skipped tests are environment-conditional tests requiring live external credentials).

---

## 5. Deployment Status & Rollback Plan

- **Production Status:** **Not yet deployed** (waiting for explicit approval per §9).
- **Rollback:** `git checkout main && git reset --hard backup/pre-admin-customer-separation`, `vercel rollback` in `frontend/`, and restore EC2 backup from `~/voicely/backups/` if needed.

---

## 6. Remaining Risks

1. **Pre-existing customer cookies in users' browsers:** Users who already have a `voicely_auth` cookie on `.voicelyai.in` will be ignored on `admin.voicelyai.in` (good — they will see the Admin Login page instead of their customer workspace).
2. **Vercel `vercel.json` vs `middleware.js`:** Ensure `frontend/` is redeployed to Vercel (`vercel --prod --yes`) alongside EC2 `voicely_core` sync so both edge routing and backend API/SSR enforcement match.
