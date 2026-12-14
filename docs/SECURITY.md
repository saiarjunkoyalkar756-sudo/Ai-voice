# Voicely SaaS — Security Posture, Hardening & Incident Response

## 1. Implemented Security Controls
- **PostgreSQL Row Level Security (`database/policies/rls_policies.sql`):** `FORCE ROW LEVEL SECURITY` enabled across all tenant-scoped CRM, telephony, billing, API key, knowledge document, and governance tables (`app.current_org_id` + `app.is_superadmin`).
- **Tenant & Role Boundaries:** Every `/api/v2/*` endpoint derives `org_id` from verified JWT `AuthContext`; never trusts frontend `org_id`. Roles enforced: `superadmin`, `owner`, `admin`, `member`, `viewer`.
- **Auth & Session Hardening:**
  - Password length (<= 72 bytes UTF-8) + letter/digit complexity checks.
  - Sliding-window brute-force rate limiter (`auth_rate_limiter`) on login, OTP reset/verify, Google login, and unlock endpoints.
  - Salted SHA-256 OTP storage (`otp_service.py`), hourly OTP cap, and non-enumerating 200 responses.
  - Immediate JWT `jti` revocation on `/api/auth/logout` and session revocation (`revoke_user`) on password resets.
  - CSRF Origin check for cookie-authenticated state-changing requests plus `CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and production `Strict-Transport-Security`.
- **Input, SSRF, Path Traversal & Export Protection:**
  - `backend/security.py`: DNS-resolving SSRF validator (`validate_safe_external_url` / `safe_http_get`) rejecting private/loopback/link-local IPs and unsafe redirects.
  - `safe_subpath` preventing directory traversal on `/_next/image`, `/docs/view`, KB uploads, and `/api/agents/*/assign-knowledge`.
  - `sanitize_csv_row` / `sanitize_csv_cell` preventing CSV formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`) across Leads, Calls, Analytics, and Campaigns exports.
- **Governance & Emergency Controls:**
  - Audited 15-minute Superadmin Support Impersonation (`POST /api/admin/organizations/{org_id}/impersonate`) requiring an audit reason.
  - Platform & Per-Org Outbound Emergency Kill Switches (`POST /api/admin/kill-switch`) blocking single calls, bulk calls, and Sarvam dials cleanly.

## 2. Security Incident Response Runbook
1. **Suspected Outbound Abuse / Account Compromise:**
   - Immediately trigger the emergency outbound kill switch for the affected organization (`POST /api/admin/kill-switch`, scope `org:<org_id>:outbound`) or globally (`global:outbound`) in `/admin` → Governance.
   - Suspend the organization (`PATCH /api/admin/organizations/{org_id}/status` = `suspended`) and revoke compromised API keys (`DELETE /api/v2/auth/api-keys/{key_id}`).
2. **Credential / Token Leak:**
   - Rotate `JWT_SECRET` (invalidates all active JWT sessions globally), rotate `INTEGRATION_ENCRYPTION_KEY`, and rotate affected webhook signing secrets (`POST /api/v2/webhooks/{id}/rotate-secret`).
   - Review `/api/admin/audit-logs`, `/api/admin/impersonations`, and `/api/admin/billing/audit-logs` for forensic timeline.
3. **Payment Webhook Anomalies:**
   - Inspect `/admin` → Webhooks & Audit DLQ; verify Stripe/Razorpay webhook signatures (`STRIPE_WEBHOOK_SECRET` / `RAZORPAY_WEBHOOK_SECRET`) before retrying failed deliveries.

## 3. Automated Security & Workflow Verification
- `tests/test_security_and_isolation.py`: Unauthenticated fail-closed checks, Viewer/Member/Owner/Superadmin RBAC, cross-tenant IDOR, SSRF + redirect checks, path traversal, PostgREST sanitization, CSV formula neutralization, salted OTP hashing & logout JTI revocation, WhatsApp fail-closed HMAC, audited impersonation, and emergency kill switch blocking.
- `tests/test_billing_and_payments.py`: Decimal precision, rounding policies, concurrent wallet double-spend lock, idempotent call settlement & webhook dedup, invalid Stripe/Razorpay signature rejection, refunds, and Sarvam import-only enforcement.
- `tests/test_database_migrations_and_rls.py`: Paired migrations `001`–`008` and live Postgres RLS policy checks.
