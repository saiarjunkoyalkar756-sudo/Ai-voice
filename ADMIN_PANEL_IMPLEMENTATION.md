# ADMIN_PANEL_IMPLEMENTATION.md

**Target URL:** `https://admin.voicelyai.in`  
**Branch:** `feat/admin-crm-hardening` (ready for approval prior to production deploy)

---

## 1. Architecture & Authorization
- All Super Admin routes are protected server-side via `Depends(require_superadmin)` (`auth.py` / `backend/tenancy/__init__.py`), returning `401 Unauthorized` when unauthenticated and `403 Forbidden` for non-superadmin users.
- Client-side UI (`frontend/admin/index.html`, `frontend/admin/admin.js`, `frontend/admin/admin-ops.js`) checks `/api/auth/me` (`me.is_superadmin`) and hides `#app-shell` until verified.

---

## 2. Implemented Admin Modules & Endpoints

| Section | Frontend Tab | Backend Endpoints | Real Data / Controls |
|---|---|---|---|
| **1. Dashboard Overview** | `overview` (`renderOverviewTab`) | `GET /api/admin/overview` | Total/active users, 7d registrations, orgs, active/free/paid subscriptions, total revenue, MRR, failed payments, total/successful/failed calls, voice minutes, API keys, 7-day bar charts, recent registrations/txns/events |
| **2. User Management** | `users` (`renderUsersEnhancedTab`) | `GET /api/admin/users`, `GET /api/admin/users/{id}/profile`, `PATCH /api/admin/users/{id}/status`, `PATCH /api/admin/users/{id}/notes`, `GET /api/admin/users/export` | Search, suspend/reactivate (blocks login), internal admin notes, sanitized CSV export (no password hashes/tokens) |
| **3. Organization Management** | `orgs` (`renderOrgs`) | `GET/POST /api/admin/organizations`, `PATCH .../status`, `GET .../members`, `POST .../impersonate` | Org directory, creation, status toggle (`active`/`suspended`/`trial`), audited impersonation |
| **4. Plans & Pricing** | `plans` (`renderPlans`) | `GET/PUT /api/admin/billing/plans*`, `GET/PUT /api/admin/billing/pricing`, `POST /api/admin/billing/credits` | Supports **Free**, **Starter**, **Pro**, **Business**, and **Enterprise** plans with monthly/annual pricing, limits, trial days, and manual credits |
| **5. Billing & Revenue** | `billing_rev` (`renderBillingRevenueTab`) | `GET /api/admin/billing/revenue`, `GET /api/admin/billing/webhooks`, `POST .../retry` | Total revenue, MRR, successful/failed/refunded counts, Razorpay & Stripe status, transactions & invoices |
| **6. Voice AI Management** | `voice_ai` (`renderVoiceAITab`) | `GET /api/admin/voice/overview`, `POST /api/admin/voice/providers` | Call duration/failure metrics, recent calls, and audit-logged runtime toggles for `sarvam`, `soniox`, `cartesia`, `gemini`, `elevenlabs`, `twilio`, `telnyx` (no keys exposed) |
| **7. Support Management** | `support` (`renderSupportAdminTab`) | `GET /api/admin/support/tickets`, `PATCH /api/admin/support/tickets/{id}` | Ticket queue, category, priority, and live status updates |
| **8. Partner Management** | `partners` (`renderPartnersAdminTab`) | `GET /api/admin/partners`, `PATCH /api/admin/partners/{id}/status`, `GET/POST/PATCH /api/admin/partners/commissions*` | Approve/suspend partners, track commission rates, mark commission payouts `paid` |
| **9. System Settings** | `settings` (`renderSystemSettingsTab`) | `GET /api/admin/system/settings`, `POST /api/admin/system/maintenance` | Maintenance mode (`503` on tenant mutations while keeping admin/health live), sanitized OAuth/SMTP/Razorpay/Stripe/LiveKit/Supabase status |
| **10. Governance & Security** | `governance`, `webhooks`, `integrations`, `health` | `/api/admin/kill-switch`, `/api/admin/feature-flags`, `/api/admin/audit-logs`, `/api/admin/impersonations/{id}/revoke`, `/api/system/health-details` | Global/org kill switches, feature flags, impersonation revocation, sensitive-action confirmations, audit logs |
