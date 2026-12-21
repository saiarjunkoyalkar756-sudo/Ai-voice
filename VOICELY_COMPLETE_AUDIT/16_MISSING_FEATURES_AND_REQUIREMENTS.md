# 16 — Complete Missing-Feature Analysis & Requirements

**Audit Date:** 2026-12-19

---

## A. Critical Production Blockers
1. **Unauthenticated `/api/demo-token` (`ui_server.py:3306-3399`)** — Allows anyone to mint LiveKit tokens & spawn live AI agents when `agent_id` is omitted. *Complexity:* Small. *Priority:* P0.
2. **Broken Google OAuth `NameError` (`ui_server.py:847`)** — `data.get("app_context")` crashes `POST /api/auth/google` (500). *Complexity:* Small. *Priority:* P0.
3. **Billing In-Memory Loss (`backend/billing/store.py:78-113`)** — Subscriptions, invoices, refunds, customers, number charges vanish on restart. *Complexity:* Large. *Priority:* P0.
4. **LiveKit Shutdown Skips Usage Metering (`engine/agent_runtime.py:3979-4695`)** — LiveKit calls do not invoke `usage_worker` / `finalize_call_charge`. *Complexity:* Medium. *Priority:* P0.
5. **Placeholder Legal & Marketing Pages Live on Vercel (`frontend/middleware.js:124-135`)** — Serves Framer placeholders on `/privacy`, `/terms`, `/security`, `/customers`, `/blog`, `/contact` (dead form). *Complexity:* Small. *Priority:* P0.
6. **Missing `RAZORPAY_WEBHOOK_SECRET`** — `POST /api/webhooks/razorpay` rejects all webhooks with 401. *Complexity:* Small. *Priority:* P0.

## B. Security Problems
1. **Cross-Tenant Caller Memory & Appointment IDOR (`dashboard_routes.py:213-295`, `db.py:713-716`)** — Missing `org_id` scoping on `/api/lead-memory`, `/api/memory/*`, `appointments.json`. *Complexity:* Medium. *Priority:* P0.
2. **Customer Mutation of Global `config.json` & Worker (`ui_server.py:1074, 1101`)** — `PUT/POST /api/assistants/{id}/settings*` only checks `require_auth`. *Complexity:* Small. *Priority:* P0.
3. **Scope Escalation via `switch-org` & `refresh` (`org_routes.py:342`, `backend/auth/__init__.py:243`)** — Unscoped JWTs / client-trusted `app_context`. *Complexity:* Medium. *Priority:* P0.
4. **Unauthenticated `/admin/compiler` (`platform_routes.py:492`) & `/api/health/active-calls` & `/live-test`** — *Complexity:* Small. *Priority:* P1.
5. **CSRF Gaps (`ui_server.py:260-277`) & Header Spoofing (`Caddyfile`)** — `voicely_admin_auth` unchecked; empty `Origin` allowed; `X-Voicely-App` unstripped. *Complexity:* Small. *Priority:* P1.
6. **RAM-Only Session Revocation & Rate Limiting (`backend/auth`, `backend/security.py`)** — Lost on restart. *Complexity:* Medium. *Priority:* P1.
7. **Supabase Shared Schema & `SECURITY DEFINER` View/RPCs** — Student/hub tables share DB; `v_pin_pim_resolved` bypasses RLS. *Complexity:* Medium. *Priority:* P1.

## C. Broken Functionality
1. **`/demo` calls dead `/api/contact.php` (`frontend/demo.html:109`)** — *Complexity:* Small. *Priority:* P1.
2. **`billing.voicelyai.in/` -> `/billing` 404 (`vercel.json:126`)** — *Complexity:* Small. *Priority:* P2.
3. **Registered-but-missing HTML routes (`/v2`, `/realestate`, `/insurance`, `/fintech`)** — *Complexity:* Small. *Priority:* P2.
4. **`scripts/canary_rollout.sh:23` invalid `docker compose restart agent`** — *Complexity:* Small. *Priority:* P2.
5. **CORS preflight missing `X-Voicely-App` (`ui_server.py:108`)** — *Complexity:* Small. *Priority:* P2.

## D. Missing Frontend Pages
1. **Refund Policy (`/refund-policy`) & Cookie Policy (`/cookie-policy`)** — *Complexity:* Small. *Priority:* P1.
2. **Self-Serve Voice Cloning Upload Page** — *Complexity:* Medium. *Priority:* P3.
3. **Dedicated `docs.voicelyai.in` routing & mobile CSS for `docs_html/index.html`** — *Complexity:* Small. *Priority:* P2.

## E. Missing Backend APIs
1. **Razorpay Subscription Checkout Wiring (`create_subscription`)** — *Complexity:* Medium. *Priority:* P1.
2. **Tenant Data Deletion / GDPR-DPDPA Erasure Endpoint** — *Complexity:* Medium. *Priority:* P2.
3. **Monthly Recurring DID Rental Billing Cron/Job** — *Complexity:* Medium. *Priority:* P1.

## F. Missing Database Functionality
1. **Sync `010`/`011` drafts out of `drafts/` into `database/migrations/` & add `users.email_verified` to Postgres** — *Complexity:* Small. *Priority:* P1.
2. **Fix 59 `auth_rls_initplan` & 55 `unindexed_foreign_keys` Supabase Advisor items** — *Complexity:* Medium. *Priority:* P2.
3. **Migrate `data/tenancy.db`, `data/auth_otps.db`, `data/campaigns/*.json` fully to Postgres/Redis** — *Complexity:* Large. *Priority:* P2.

## G. Missing AI Voice Functionality
1. **Wire `post_call_handler.py:105-109` email action to `email_service.py`** — *Complexity:* Small. *Priority:* P2.
2. **Remove `FORCE_SARVAM_STT="1"` default override (`stt_provider.py:154`)** — *Complexity:* Small. *Priority:* P1.
3. **Wire `FISH_AUDIO_API_KEY` or remove dead config; supply `DEEPSEEK_API_KEY`** — *Complexity:* Small. *Priority:* P2.

## H–M. Billing, Integrations, DevOps, Legal & UX
- **H (Billing):** Live Razorpay keys, auto-recharge worker, `billing_call_charges` PG insert, Stripe redirect URL allowlist.
- **I (Integrations):** Missing `whatsapp-service` Baileys container in repo; "Coming soon" Twilio/WhatsApp Cloud/Interakt cards in `whatsapp-connect.js`.
- **J (DevOps & Monitoring):** GitHub Actions CI/CD, `SENTRY_DSN`, automated `pg_dump` backups, port `8081` firewalling, Docker resource limits.
- **K (Legal/Business):** TRAI DND/DLT scrub integration, automated call-recording consent prompts, Vercel Pro / commercial hosting migration.
- **L–M (UI/UX & Future):** Remove "Cyberhost" legacy branding (`dashboard.html`, `app.js`), clean up `Voicely_landing/` & `_extracted/`, clean `sitemap.xml`.
