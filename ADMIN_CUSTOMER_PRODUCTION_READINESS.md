# ADMIN_CUSTOMER_PRODUCTION_READINESS.md

**Branch Audited:** `fix/admin-customer-separation` (`c4f42c4`)  
**Baseline Backup Branch:** `backup/pre-admin-customer-separation` (`7989765`)  
**Production Domains:** `admin.voicelyai.in` (Super Admin), `app.voicelyai.in` / `crm.voicelyai.in` (Customer), `api.voicelyai.in` (API)  
**Recommendation:** **GO** (conditional on verifying `https://admin.voicelyai.in` is listed in Google Cloud OAuth Authorized JavaScript Origins before testing Google Sign-In on Admin).

---

## 1. Verified Findings

### Implementation & Security Controls (`git diff backup/pre-admin-customer-separation..fix/admin-customer-separation`)
1. **Host-Only Admin Cookie (`auth.py`):**
   - `AUTH_ADMIN_COOKIE_NAME = "voicely_admin_auth"` is set with `domain=None` (host-only), `HttpOnly=True`, `SameSite=Lax`, and `Secure=True` in production.
   - `auth_cookie_domain(request, is_admin_scope=...)` returns `None` whenever `is_admin_scope=True` or `is_admin_host(request)` is `True`, preventing admin cookies from ever being sent to `app.voicelyai.in` or `crm.voicelyai.in`.
   - `_token_from_request()` and `require_auth_media()` read **only** `voicely_admin_auth` on admin hosts and **only** `voicely_auth` on customer hosts. Customer cookies cannot authenticate admin requests.
2. **Server-Side JWT Scope & RBAC (`auth.py`, `tenancy.py`, `org_routes.py`, `backend/`):**
   - `create_access_token()` embeds `"scope": "admin"` or `"scope": "customer"` when issued in an app context.
   - `require_superadmin()` enforces `ctx.is_superadmin and ctx.scope != "customer"` (`403 Forbidden` otherwise).
   - Verified every `/api/admin/*` router (`backend/organizations/__init__.py`, `backend/billing/routes.py`, `backend/partners/__init__.py`, `backend/support/__init__.py`, `backend/telephony/__init__.py`) enforces `Depends(require_superadmin)` server-side.
   - `perform_login()`, `/api/auth/google`, `/api/auth/sync-cookie`, `/api/v2/auth/refresh`, `/api/auth/register`, and `/api/auth/otp-login/verify` enforce `app_context` server-side (`403` for non-superadmins, public registration, or OTP on admin hosts).
3. **Domain Routing & UI Separation (`frontend/middleware.js`, `frontend/admin/login.html`, `frontend/shared/api.js`):**
   - `admin.voicelyai.in` serves `/admin/index.html` at `/` and `/admin/login.html` at `/login`, redirects `/crm*` and `/client-crm*` to `/`, and renders a `403 — Superadmin Access Required` screen if `!me.is_superadmin`.
   - `app.voicelyai.in` and `crm.voicelyai.in` return `403` for `/admin*`, remove `#admin-link-btn`, and never redirect to `/admin`.
   - `frontend/shared/api.js` uses separate `localStorage` keys (`voicely-admin-auth-token` vs `voicely-auth-token`) and sends `X-Voicely-App: admin` or `customer`.

### Production Configuration Inspected (Read-Only)
- **Vercel (`frontend/.vercel/project.json`):** Project `voicely-frontend` (`prj_6mVeR7XCBL4F2EmdFoAqSNpocBcL`, org `team_9uMhHofK0zlvVXPIAmlAcU21`), domain `voicelyai.in`.
- **EC2 (`3.27.169.179`):** Container `voicely_core` (`ui_server` + `agent` via `supervisorctl`) behind `voicely_caddy`. `~/voicely/.env` contains `AUTH_COOKIE_DOMAIN`, `ALLOW_PUBLIC_REGISTRATION`, `ENVIRONMENT`, `GOOGLE_CLIENT_ID`, `JWT_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, etc. (values not printed).
- **Caddy (`~/voicely/Caddyfile`):** Terminates Cloudflare-proxied TLS for `api.voicelyai.in`, `docs.voicelyai.in`, `voice.voicelyai.in`, `webhooks.voicelyai.in`, and blocks `engine.voicelyai.in` (`403`). `admin.voicelyai.in`, `app.voicelyai.in`, and `crm.voicelyai.in` route through Vercel and proxy `/api/*` to `https://api.voicelyai.in/api/*`.

### Complete Test Suite Results
- Command: `python -m pytest tests --tb=short -q`
- **Result:** **366 passed, 3 skipped in 47.72s** (0 failures).
- **Skipped Tests Explanation:** All 3 skips are in `tests/preflight/test_ship_e2e.py` (`@pytest.mark.skipif(not APPROVED, reason="no approved client cartridge on disk")` / `pytest.skip("no unapproved client to test")` / `pytest.skip("no clients dir")`) because optional client-cartridge packaging artifacts are not present on disk in this workspace.

---

## 2. Remaining Risks
1. **Google OAuth Authorized JavaScript Origins:** `https://admin.voicelyai.in` and `https://app.voicelyai.in` must both be listed under Authorized JavaScript Origins for `GOOGLE_CLIENT_ID` in Google Cloud Console for GIS sign-in to succeed on both subdomains.
2. **Cookie-Name & Legacy Session Compatibility:** Existing users holding `voicely_auth` on `.voicelyai.in` remain signed in on `app.voicelyai.in` / `crm.voicelyai.in`, while `admin.voicelyai.in` ignores `voicely_auth` and prompts for `voicely_admin_auth` via `/admin/login.html` (safe fail-closed behavior; no collision).
3. **Domain Naming:** Live DNS/Vercel uses `voicelyai.in` (`admin.voicelyai.in`, `app.voicelyai.in`, `crm.voicelyai.in`), not `voicely.in`.
4. **Dual Frontend Surface:** Both Vercel (`frontend/`) and EC2 (`voicely_core:/app/frontend`) must be updated together so direct API-host SSR and Vercel edge routing match.

---

## 3. Exact Deployment Files & Services
- **Backend (`voicely_core:/app/`):** `auth.py`, `tenancy.py`, `org_routes.py`, `ui_server.py`, `backend/auth/__init__.py`
- **Frontend (Vercel `frontend/` + `voicely_core:/app/frontend/`):** `frontend/middleware.js`, `frontend/shared/api.js`, `frontend/admin/login.html`, `frontend/admin/index.html`, `frontend/admin/admin.js`, `frontend/client-crm/index.html`, `frontend/login.html`
- **Database:** **No new database migrations required** for this separation release.

---

## 4. Deployment Sequence (Await Approval)
1. Back up EC2 `voicely_core:/app` files (`auth.py`, `tenancy.py`, `org_routes.py`, `ui_server.py`, `backend/auth/__init__.py`, `frontend/`) into `~/voicely/backups/pre-separation-<timestamp>/`.
2. Deploy `frontend/` to Vercel production (`vercel --prod --yes` from `frontend/`).
3. Copy updated backend & frontend files into `voicely_core:/app/`, run `python3 -m py_compile`, and run `docker exec voicely_core supervisorctl restart ui_server` (leaving `agent` running).
4. Merge `fix/admin-customer-separation` into `main` cleanly (`git merge --no-ff fix/admin-customer-separation`) without rewriting history.

---

## 5. Rollback Commands (Per Component, Non-Destructive)
- **Vercel Frontend:**
  ```powershell
  cd frontend; vercel rollback
  ```
- **EC2 Backend (`3.27.169.179`):**
  ```bash
  docker cp ~/voicely/backups/pre-separation-<timestamp>/. voicely_core:/app/
  docker exec voicely_core supervisorctl restart ui_server
  ```
- **Database (Supabase):** No schema/policy changes in this release; existing `011_crm_entities_and_admin_hardening.down.sql` remains available if ever needed separately.
- **Git (Non-destructive revert):**
  ```powershell
  git checkout main; git revert -m 1 HEAD
  ```

---

## 6. Post-Deployment Verification Commands
```powershell
curl.exe -s -w " | HTTP:%{http_code}`n" "https://api.voicelyai.in/health"
curl.exe -s -o NUL -w "ADMIN_LOGIN:%{http_code}`n" "https://admin.voicelyai.in/login"
curl.exe -s -o NUL -w "APP_ADMIN_BLOCK:%{http_code}`n" "https://app.voicelyai.in/admin"
curl.exe -s -o NUL -w "ADMIN_CRM_REDIR:%{http_code}`n" "https://admin.voicelyai.in/crm"
curl.exe -s -o NUL -w "ADMIN_API_UNAUTH:%{http_code}`n" "https://api.voicelyai.in/api/admin/overview"
```
Expected: `HTTP:200`, `ADMIN_LOGIN:200`, `APP_ADMIN_BLOCK:403`, `ADMIN_CRM_REDIR:307`, `ADMIN_API_UNAUTH:401`. Follow with live Chrome verification of separate Admin and Customer tabs.

---

## 7. Explicit Recommendation
**GO** — All 366 tests pass (0 failures, 3 expected preflight skips), host-only admin cookies and server-side JWT scope checks are verified, and non-destructive per-component rollback procedures are ready. Awaiting your explicit approval to deploy.
