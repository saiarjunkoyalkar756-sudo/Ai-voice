# PRODUCTION_DEPLOYMENT_REPORT.md

**Status:** Ready for Operator Approval (Branch `feat/admin-crm-hardening` tested locally; **not yet deployed to production**).

---

## 1. Backups & Safety Controls Already Created
- **Backup Git Branch:** `backup/pre-admin-crm-hardening` at production commit `7fbcb9a6af361dffe983bec1d79e1733740e6935` (`7fbcb9a`)
- **Working Branch:** `feat/admin-crm-hardening`
- **Existing Production State:** Untouched during this hardening pass (`voicelyai.in` subdomains, EC2 `voicely_core`, and Supabase remain on verified `7fbcb9a`).

---

## 2. Pre-Deployment Checklist (Requires Explicit Approval)
1. **Database Backup (Mandatory before Migration 011 & RLS):**
   - Snapshot Supabase schema/data or verify point-in-time recovery before running [011_crm_entities_and_admin_hardening.up.sql](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/database/migrations/drafts/011_crm_entities_and_admin_hardening.up.sql) and [011_crm_and_core_rls_hardening.sql](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/database/policies/011_crm_and_core_rls_hardening.sql).
2. **EC2 Backup (Mandatory before container sync):**
   ```bash
   cp ~/voicely/.env ~/voicely/.env.bak-$(date +%Y%m%d-%H%M%S)
   cp ~/voicely/Caddyfile ~/voicely/Caddyfile.bak-$(date +%Y%m%d-%H%M%S)
   ```
3. **Merge & Push:**
   - Merge `feat/admin-crm-hardening` into `main` and push to `origin/main`.
4. **Deploy Frontend & Backend:**
   - Deploy `frontend/` to Vercel (`vercel --prod --yes`).
   - Sync updated `auth.py`, `org_store.py`, `org_routes.py`, `ui_server.py`, `backend/` into `voicely_core:/app/`, `py_compile`, and `supervisorctl restart ui_server` (without stopping `agent`).
5. **Post-Deploy Live Verification:**
   - Verify `https://crm.voicelyai.in/`, `https://app.voicelyai.in/`, `https://admin.voicelyai.in/`, and `https://api.voicelyai.in/health` in Chrome.

---

## 3. Rollback Instructions
- **Git Rollback:** `git checkout main && git reset --hard backup/pre-admin-crm-hardening`
- **Frontend Rollback:** `vercel rollback` in `frontend/`
- **EC2 Rollback:** Restore backed-up files into `voicely_core:/app/` and `supervisorctl restart ui_server`
- **Database Rollback (if Migration 011 was applied):** Run [011_crm_entities_and_admin_hardening.down.sql](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/database/migrations/drafts/011_crm_entities_and_admin_hardening.down.sql).
