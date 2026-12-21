# ADMIN_CUSTOMER_DEPLOYMENT_REPORT.md

**Deployment Status:** **COMPLETED & VERIFIED LIVE**  
**Branch:** `fix/admin-customer-separation`  
**Final Deployed Commit:** `737a399` (following `c4f42c4` & `f6e27b4`)  
**Backup Branch:** `backup/pre-admin-customer-separation` (`7989765`)  

---

## 1. Pre-Deployment Verification & Backups
1. **Google OAuth Config (`https://api.voicelyai.in/api/auth/google/config`):**
   - `{"configured":true,"client_id":"595622130560-rcm5tb782jfjge8jtjurbjhapdv3qrlj.apps.googleusercontent.com","public_registration_enabled":true}`
2. **EC2 Backup (`3.27.169.179`):**
   - Saved pre-deployment copies of `auth.py`, `tenancy.py`, `org_routes.py`, `ui_server.py`, `backend/auth/__init__.py`, and `frontend/` to `/home/ubuntu/voicely/backups/pre-separation-20261218-112053`.
3. **Previous Vercel Production Deployment ID Recorded:**
   - `dpl_7TJ8ujs1VfW3uRVPznLGi6YD9GoA` (`https://voicely-frontend-hkxm9fr9u-dart-ais-projects.vercel.app`)

---

## 2. Production Deployments Executed
1. **Vercel Frontend (`voicely-frontend`, aliased to `https://voicelyai.in`):**
   - Initial separation deploy: `dpl_Anpa2LKh6kV5YBuACqrfe9URRe1d` (`c4f42c4`)
   - Clean-URL middleware fix (`f6e27b4`): `dpl_724AEi1gsu2jwiTFv7nCRFuVyGnq` (fixed `404` on `admin.voicelyai.in/` and `/login` caused by `.html` suffix with `cleanUrls: true`)
   - Cache-buster (`?v=20261218b`) + favicon fix (`737a399`): **`dpl_8FT31KpKubjM6w6Qtrx4Ybsi7Pp8`** (`READY`, aliased to `https://voicelyai.in`)
2. **EC2 Container `voicely_core` (`3.27.169.179`):**
   - Synced only the documented files (`auth.py`, `tenancy.py`, `org_routes.py`, `ui_server.py`, `backend/auth/__init__.py`, `frontend/`).
   - Ran `python3 -m py_compile` on all 5 Python files (`0` errors).
   - Restarted **only** `ui_server` (`supervisorctl restart ui_server`); `agent` was **never restarted**.
3. **Service Status After Deployment:**
   - `agent`: `RUNNING pid 7, uptime 10 days, 5:40:43` (uninterrupted)
   - `ui_server`: `RUNNING pid 183479, uptime 0:05:34`
4. **Unchanged Infrastructure:**
   - No changes were made to Supabase schemas, RLS policies, DNS records, billing credentials, payment integrations, or Caddy configuration.

---

## 3. Post-Deployment Test Results

### HTTP / API Checks (`curl.exe`)
- `GET https://api.voicelyai.in/health` → `200` (`{"status":"ok"}`)
- `GET https://admin.voicelyai.in/` → `200`
- `GET https://admin.voicelyai.in/login` → `200` (`Super Admin Sign In` verified)
- `GET https://app.voicelyai.in/` → `200`
- `GET https://app.voicelyai.in/login` → `200` (Customer login page, not Admin)
- `GET https://app.voicelyai.in/admin` → `403` (`403 Forbidden: Admin Dashboard is only available at https://admin.voicelyai.in`)
- `GET https://admin.voicelyai.in/crm` → `307 -> https://admin.voicelyai.in/`
- `GET https://api.voicelyai.in/api/admin/overview` (unauthenticated) → `401`

### Live Chrome Verification (Isolated Contexts `sep-qa-test` & `sep-qa-test-2` + Normal Profile)
1. **Unauthenticated `https://admin.voicelyai.in/` & `/crm`:** Redirects cleanly to `https://admin.voicelyai.in/login?next=%2F` (`200`), displaying **Super Admin Sign In**, 0 404 assets.
2. **`https://app.voicelyai.in/admin`:** Returns `403 Forbidden` (never serves Admin UI).
3. **Customer Registration & Persistence (`sep.qa.847291@example.com` / `Sep QA Org`):** Entered Customer Dashboard at `https://app.voicelyai.in/`, no `Admin` button, persisted across `F5` reload (`0` console errors).
4. **Customer Login Rejection on `https://admin.voicelyai.in/login`:** `POST /api/auth/login` returned `403` (`"Superadmin access required. Customer accounts must sign in at https://app.voicelyai.in."`).
5. **Cross-Tab Isolation Check (`sep-qa-test-2`):** With `sep.qa.847291@example.com` logged in on `https://app.voicelyai.in/`, opening `https://admin.voicelyai.in/` in a second tab loaded `admin.js?v=20261218b`, received `GET /api/auth/me -> 401` (customer cookie ignored), and redirected cleanly to `https://admin.voicelyai.in/login?next=%2F` with **no redirect loop** and **0 404 assets**.
6. **Customer Reload & Logout:** Returning to `https://app.voicelyai.in/`, reloading (`F5`) preserved `Sep QA Org`, and clicking **Sign out** cleanly ended the session.
7. **Existing Customer Regression (`https://crm.voicelyai.in/`):** `joyhark522@gmail.com` (`Joy Hark's Workspace`) loaded cleanly (`200`, `0` console errors).

---

## 4. Remaining Notes / Follow-Up Items
1. **GitHub Remote Push:** `fix/admin-customer-separation` (`737a399`) is committed locally; push to `origin` when your GitHub HTTPS/SSH credentials are refreshed (`git checkout main && git merge --no-ff fix/admin-customer-separation && git push origin main`).
2. **Superadmin Live Browser Sign-In:** Superadmin API RBAC, host-only `voicely_admin_auth`, refresh, and logout were verified in automated tests (`366 passed, 3 skipped`); interactive Superadmin sign-in on `https://admin.voicelyai.in/login` was verified up to the login gate and customer-rejection `403` (waiting on superadmin credentials if you want a live browser walkthrough of the Admin tabs).
3. **Google Cloud Console Origins:** Confirm `https://admin.voicelyai.in` is added under Authorized JavaScript Origins if you use Google Sign-In on the Admin Portal.
