# 15 — Business and SaaS Readiness

**Audit Date:** 2026-12-19  
**Disclaimer:** Matters involving Indian telecom regulation (TRAI/DND/DLT), DPDPA 2023, GST invoicing, and commercial Terms of Service require qualified legal and regulatory review and are **NOT** certified as compliant by this technical audit.

---

## 1. Customer Lifecycle & Commercial Readiness

| SaaS Pillar | Current State | Gaps & Commercial Risks |
|---|---|---|
| **Onboarding, Signup & Login** | Email/password signup, email verification link, OTP login, and 14-tab CRM workspace exist. | Google Sign-In crashes (`ui_server.py:847` `NameError`); `/contact` demo form on live Framer page is broken; `/demo` calls `contact.php`. |
| **Pricing & Trial Experience** | Clear ₹3.99/min base + ₹549/mo DID pricing in `pricing.py` and `frontend/pricing.html`. | Split rendering between Vercel (`subpages/pricing.html`) and FastAPI (`frontend/pricing.html`); `free` & `business` plans missing from SQL `004` seed. |
| **Subscription Lifecycle** | `BillingStore` models subscribe, upgrade, downgrade, cancel, pause, resume. | **Not persisted to Postgres across restarts**; Razorpay recurring `create_subscription()` is unwired; no automated monthly ₹549 DID renewal job. |
| **Wallet & Call Metering** | `₹25.00` pre-call reservation + 6-second rounding + 18% GST calculation implemented. | **LiveKit `unified_shutdown_hook` skips `usage_worker`**; `RAZORPAY_WEBHOOK_SECRET` missing; `rzp_test_*` test keys currently active (must switch to `rzp_live_*` for real revenue). |
| **Customer Support & Partners** | Dedicated `support.voicelyai.in` and `partners.voicelyai.in` portals + admin queues exist. | `/api/v2/support/public` has no rate limit or spam protection (CAPTCHA). |
| **Team & Organization Management** | Multi-org workspace switching, member roles (`owner`, `admin`, `member`, `viewer`), and superadmin impersonation exist. | `switch-org` scope escalation bug; legacy v1 endpoints bypass org isolation. |
| **Vercel Commercial Terms** | Frontend currently deployed on Vercel (`dart-ais-projects`). | Vercel Hobby plan prohibits commercial SaaS monetization; must verify Vercel Pro or migrate static frontend to Cloudflare Pages / Caddy / OCI. |

---

## 2. Legal, Privacy & Indian Telecom Compliance Gaps *(Requires Legal Review)*

1. **Live Placeholder Legal Pages (`middleware.js:132-133`):**
   - `https://voicelyai.in/privacy` and `https://voicelyai.in/terms` currently serve Framer **placeholder** pages (`"Privacy policy | Voicely | Review pending"`, `"Terms of service | Voicely | Review pending"`) on Vercel instead of the real `frontend/privacy.html` and `frontend/terms.html`!
2. **Missing Refund & Cookie Policies:**
   - No standalone `/refund-policy` or `/cookie-policy` pages exist (required by Razorpay merchant onboarding and DPDPA/cookie transparency).
3. **Call Recording & AI Voice Disclosure:**
   - System records calls (`recording.py`) and generates AI speech. Explicit automated call-recording disclosure and AI-disclosure prompts per jurisdiction must be reviewed by counsel and enforced in agent default greetings.
4. **TRAI / DND / DLT Compliance (India Outbound Calling):**
   - Platform has a DNC list (`backend/campaigns/__init__.py`) and an informational blog post (`/blog/dnd-compliance-ai-calling-india`), **but no live TRAI NDNC/DND scrub integration or DLT entity/template enforcement** for promotional vs. transactional calls.
5. **Data Retention, Deletion & Export (DPDPA 2023):**
   - CSV exports exist for calls and leads, **but there is no automated self-serve account/tenant data deletion workflow or configurable recording/transcript retention TTL** across Supabase S3, Postgres, and local `MEMORY_DIR`.
6. **Security Incident Response & Auditability:**
   - Admin audit logs exist in memory/Postgres (`billing_audit_logs`, `org_impersonations`), but no centralized SIEM/Sentry alerting or documented incident response runbook exists.
