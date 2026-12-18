# CRM_AUTHENTICATION_FIXES.md

Detailed summary of authentication, cookie, OAuth, session, and RBAC fixes implemented on branch `feat/admin-crm-hardening`.

---

## 1. Cookie & Cross-Subdomain Session Fixes ([auth.py](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/auth.py))
- **`auth_cookie_domain(request)`**: Applies `AUTH_COOKIE_DOMAIN` (`.voicelyai.in`) only when the incoming `Host` matches that domain, preventing silent cookie rejection on `localhost`, `127.0.0.1`, or direct IP checks.
- **`_is_secure_cookie(request)`**: Sets `Secure` for HTTPS / production domains while allowing plain HTTP `localhost` / `127.0.0.1` testing without dropping cookies.
- **`require_auth_media(request)`**: Accepts `voicely_auth` cookie in addition to `Authorization: Bearer` and `?token=` query params.

## 2. Cookie / `localStorage` Synchronization ([org_routes.py](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/org_routes.py), [backend/auth/__init__.py](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/backend/auth/__init__.py))
- Added **`POST /api/auth/sync-cookie`**: Allows `login.html` (`verifyExistingSession`) to synchronize a valid `localStorage` Bearer token into the `voicely_auth` HttpOnly cookie before redirecting to `/crm`.
- Updated **`POST /api/v2/auth/refresh`**: Calls `set_auth_cookie(resp, access, request=request)` so token rotation updates both Bearer JSON and the browser cookie.
- Updated **`POST /api/auth/switch-org`** and **`POST /api/auth/google`**: Now issue fresh `refresh_token` values alongside `access_token` and pass `request=request` to `set_auth_cookie()`.

## 3. Registration Atomicity & Tenant Isolation ([org_store.py](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/org_store.py))
- `register_user_with_org()` now executes user, organization, and owner-membership creation in a **single atomic SQLite transaction** (preventing orphaned users).
- Public signups without `org_name` now receive an isolated `<display_name>'s Workspace` (`role="owner"`) instead of joining `DEFAULT_ORG_ID`.
- Slug allocation falls back to random hex suffixes after numeric retries so concurrent or repeated workspace names never fail after 20 signups.
- Suspended users (`is_active = 0`) are rejected at both `authenticate()` (`/api/auth/login`), `/api/auth/google`, and `/api/auth/otp-login/verify`.

## 4. Frontend Auth Flow Fixes ([frontend/login.html](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/frontend/login.html), [frontend/shared/api.js](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/frontend/shared/api.js))
- Persisted `voicely-refresh-token` across Password, Google, Email OTP, Forgot Password, and Register flows.
- Respected `?next=` redirects on all auth flows and preserved `?next=` on FastAPI SSR `/crm`, `/admin`, and `/dashboard` redirects.
- Cleared stale `voicely-refresh-token` when `/api/v2/auth/refresh` returns non-200 and passed `credentials: "include"` + `signal`.
