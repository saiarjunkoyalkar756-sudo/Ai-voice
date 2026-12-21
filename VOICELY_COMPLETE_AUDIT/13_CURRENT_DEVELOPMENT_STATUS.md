# 13 — Current Development Status

**Audit Date:** 2026-12-19  
**Active Git Branch:** `fix/solutions-refresh-consistency` (HEAD `7062875`)  
**Backup Branches Present:** `backup/pre-admin-crm-hardening`, `backup/pre-admin-customer-separation`, `backup/pre-solutions-fix`  
**Feature Branches Present:** `feat/admin-crm-hardening`, `feat/phase1-subdomains-docs-status`, `fix/admin-customer-separation`, `main`

---

## 1. Uncommitted Workspace State (`Ai-voice/`)
- **Modified tracked files:** `data/outreach_sent_log.csv`, `scripts/send_verified_batch.py` (outreach scripts unrelated to SaaS runtime).
- **Untracked files/folders:** `ADMIN_CUSTOMER_DEPLOYMENT_REPORT.md`, `ADMIN_CUSTOMER_PRODUCTION_READINESS.md`, `CLAUDE.md`, `Voicely_landing/`, `data/prospects_verified_unsent.csv`, `implement.md`, `scripts/check_inbox.py`, `tools/`, `.claude/`.

---

## 2. Workstream Verification Status (Code & Deployment vs. Reports)

| Task / Workstream | Claimed / Recent Work | Verified Status | Evidence & Remaining Work | Priority |
|---|---|---|---|---|
| **Admin / Customer Separation** | Commits `c4f42c4`, `f6e27b4`, `2c6e439`, `93d1d30` | **Partial (Needs Hardening)** | Host-only `voicely_admin_auth`, `middleware.js` isolation, and disabled Admin Google SSO are deployed & verified in Chrome. **Remaining:** Fix `switch-org` (`scope=None`) & `refresh` scope escalation, CSRF on `voicely_admin_auth`, and unauthenticated `/admin/compiler`. | **P0 (Critical)** |
| **₹549/mo Number Pool Marketplace** | Commit `7062875`, `009` migration, Razorpay Test Mode | **Partial (Working UI/Checkout)** | Admin posting (`livekit_sip` etc.), Client `All/Mobile/Landline` filter, and Razorpay Test Mode ₹549 checkout verified in Chrome. **Remaining:** Add `RAZORPAY_WEBHOOK_SECRET`, switch to live Razorpay keys for prod, build monthly recurring billing cron. | **P1 (High)** |
| **Billing & Wallet Ledger** | `007` migration, `backend/billing/*` | **Partial (Major Persistence Gap)** | `billing_ledger` trigger & `pg_atomic_*` wallet ops exist, **but `BillingStore` keeps subscriptions, invoices, refunds, customers, and revenue stats only in RAM**; LiveKit call shutdown skips `usage_worker`. | **P0 (Critical)** |
| **Customer Workspace (`app.voicelyai.in`)** | 14-tab SPA (`client-crm/`) | **Partial** | Core tabs load & call APIs cleanly; outbound LiveKit SIP UI added (`2f7a31b`); **Remaining:** Fix Google OAuth `NameError` (`ui_server.py:847`), fix v1 memory/config IDORs, implement "Coming soon" WhatsApp/Twilio cards. | **P0 (Critical)** |
| **Super Admin Panel (`admin.voicelyai.in`)** | `frontend/admin/`, `backend/organizations/` | **Partial** | Orgs, users, pool, governance, support, partners UI & APIs work; **Remaining:** Remove dead `renderUsers()`, secure `/admin/compiler`, persist billing revenue queries to Postgres. | **P1 (High)** |
| **Marketing Site & `/solutions` Refresh** | Commits `b3d151b`, `90ceaa4` | **Partial / Broken Pages Live** | `/solutions` refresh consistency fixed via `middleware.js`, **but `middleware.js:124-135` still serves 8 Framer placeholder pages** (including placeholder Privacy, Terms, Security, Customers, Blog, and broken Contact form) over bespoke HTML! | **P0 (Critical)** |
| **CRM Signup & Email Verification** | Commits `7989765`, `3b3030b`, `62bb2ef`, `c5adb33` | **Partial** | Email verification link flow & Supabase org sync deployed. **Remaining:** Sync `users.email_verified` column to Postgres (`001` migration lacked it); fix Google OAuth `NameError`. | **P1 (High)** |
| **Database & RLS Hardening** | `010` & `011` applied via Supabase MCP (`20261218*`) | **Partial** | Tables & RLS exist in live Supabase, **but `010`/`011` are still in `database/migrations/drafts/` locally**; Supabase project `nxztbipouwesdiewsnkk` still shares schema with 136k student rows; 59 `auth_rls_initplan` & `v_pin_pim_resolved` security definer warnings open. | **P1 (High)** |
| **Voice Engine (No-Sarvam / Multi-Provider)** | Commit `2f7a31b` | **Partial** | LiveKit SIP & Gemini TTS preview work; **Remaining:** `stt_provider.py:154` still defaults `FORCE_SARVAM_STT="1"`; `DEEPSEEK_API_KEY` unset; `post_call_handler.py` email action stubbed. | **P2 (Medium)** |
| **Hosting Migration & Backups** | EC2 free-trial ended | **Not Started** | Audit & migration assessment only; zero CI/CD workflows or automated off-box backups exist. | **P1 (High)** |
