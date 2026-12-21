# Voicely / Antigravity Implementation Brief

This document combines the complete Voicely product prompt and the billing/payment prompt. Use it as the implementation source of truth.

## 1. Product goal

Transform the existing Voicely AI voice-agent SaaS into a production-ready, multi-tenant AI calling platform inspired by the workflow and information architecture of Outpero.com. Do not copy Outpero proprietary code, branding, assets, or exact UI. Use Voicely's own design system and the existing VK Realty-style dashboard shell.

First inspect the entire repository, routes, database models, Supabase migrations, authentication, tenancy, CRM, telephony, agent builder, billing, frontend pages, and tests. Preserve working features and existing data. Never reset or delete the database.

Current stack:

- FastAPI/Python backend
- Supabase/PostgreSQL
- JWT and cookie authentication
- Organization/workspace tenancy
- CRM and client/admin dashboards
- AI agent generator and voice picker
- VK Realty-style dashboard shell
- LiveKit browser/WebRTC demo calling
- Sarvam Samvaad/Vobiz telephony
- Imported Sarvam numbers: +918064273365 and +917965862764

Do not place real or paid calls automatically. A live call must require explicit confirmation.

## 2. Product areas

Build a unified workspace with:

1. Overview
2. AI Employees
3. Leads
4. Conversations
5. Campaigns
6. Phone Numbers
7. Knowledge
8. Analytics
9. Integrations
10. Team
11. Credits and Billing
12. Settings
13. Developers

Use the VK Realty shell everywhere: persistent sidebar, workspace switcher, top navigation, breadcrumbs, responsive mobile navigation, command/search menu, notifications, user menu, help links, loading states, error states, empty states, skeleton loaders, and fast lazy-loaded pages.

## 3. Authentication and onboarding

Support:

- Email/password login
- Google Identity Services sign-in
- Email OTP if already present
- Registration and workspace creation
- Workspace invitations
- Password reset
- Session expiration and logout
- Organization selection for multi-workspace users
- First-login onboarding

Onboarding:

1. Create workspace
2. Select industry
3. Describe the AI employee
4. Generate an initial agent
5. Select language and voice
6. Add or import a phone number
7. Test the agent
8. Import leads
9. Create the first campaign

Google security:

- Verify ID tokens server-side.
- Validate issuer, audience, expiration, email verification, and nonce where applicable.
- Never expose the Google client secret in frontend code.
- Allow public registration only when explicitly enabled.
- Prevent account takeover and unsafe account linking.

## 4. Tenancy and authorization

Every organization-owned table must contain `org_id`. Derive organization context from the authenticated session, never from an untrusted browser field.

Roles:

- superadmin
- owner
- admin
- member
- viewer

Verify every route with unauthenticated, viewer, member, admin, owner, superadmin, and another-organization users. Test random UUID IDOR attempts. Enforce database-level Supabase RLS wherever possible.

Tenant-isolate agents, calls, phone numbers, campaigns, leads, recordings, transcripts, documents, API keys, webhooks, billing, usage, and payment data. Service-role keys must stay backend-only. Storage must use private buckets and signed URLs.

## 5. AI Employees / agent builder

Create a natural-language builder similar in workflow to an AI employee hiring flow. Support templates for real estate, BFSI, coaching, healthcare, car dealerships, interiors, local services, jewellery/fashion, hotels/restaurants, travel, solar, recruitment, and wholesale.

Agent fields:

- Name, purpose, description, industry
- Language, voice provider, voice ID
- Greeting and personality
- System prompt and call objectives
- Qualification questions
- Allowed/disallowed actions
- Escalation and human handoff rules
- Working hours and timezone
- Retry rules and max duration
- Compliance message and recording settings

Agent workspace sections:

- Overview
- Call script
- Training
- Actions
- Outcomes
- Voice
- Settings
- Versions
- Test/rehearse

Support draft, published, archived, restore, compare, and audit history. Protect system prompts and secrets, prevent prompt injection, redact PII, enforce blocked topics, provide fallback responses, consent settings, stop-call commands, maximum duration, and spend limits.

## 6. Agent calls and phone numbers

Provide:

- Browser/WebRTC LiveKit test call
- Explicitly confirmed Sarvam phone test call
- Agent selection
- Caller-number selection
- Destination-number confirmation
- Estimated cost/credits
- Cooldown against accidental repeated calls

Phone Numbers page:

- E.164 number
- Provider and country
- Status
- Assigned agent
- Inbound/outbound capability
- Import, assign, unassign, disable, remove
- Health check

Sarvam numbers are imported after purchase in Sarvam. Do not implement fake Sarvam purchase success. Validate E.164, prevent duplicates, show provider status, and clearly explain that purchase occurs in Sarvam. The current imported numbers are active but unassigned.

## 7. CRM, leads, campaigns, and conversations

Leads must support CSV import, mapping, validation, duplicate detection, E.164 normalization, tags, owners, pipeline stages, notes, custom fields, consent, do-not-call, follow-up, agent assignment, and campaign history.

Statuses:

- New, Contacted, Interested, Qualified, Booked
- Not interested, Callback requested, Wrong number
- Do not call, Converted, Failed

Never call leads marked do-not-call or without required consent.

Campaign lifecycle:

Draft -> Validating -> Scheduled -> Running -> Paused -> Completed/Cancelled/Failed

Campaign settings:

- Agent and caller number
- Lead audience
- Calling hours and timezone
- Concurrency
- Retries and retry delay
- Voicemail behavior
- Stop conditions
- Daily/monthly spend limits
- Emergency stop

Default concurrency is 1. Add rate limits, quiet hours, duplicate-call prevention, idempotency, provider backoff, spend limits, and an organization/platform kill switch.

Conversation center must show call metadata, provider call ID, lead, agent, duration, cost, recording through signed URL, transcript, summary, outcome, extracted data, follow-up, tags, and audit trail. All records must be tenant-isolated.

## 8. Knowledge and integrations

Support private PDF, DOCX, TXT, CSV, and URL knowledge sources with validation, processing status, chunking/indexing, agent-specific knowledge, search/test, delete/archive/reprocess, signed downloads, size/type limits, malware-scan hook, SSRF protection, and no cross-tenant access.

Integrations:

- Sarvam
- LiveKit
- Twilio
- Telnyx
- SIP
- Google Calendar
- Slack/email notifications
- REST API
- Webhooks

Secrets must be encrypted or securely stored, masked after save, never returned, and auditable. Webhooks require signatures, replay protection, idempotency, retries, and delivery logs.

## 9. Developer platform and admin

Implement scoped API keys, one-time display, hashing at rest, prefix display, expiration, revoke, last-used timestamp, optional IP restrictions, webhook events, signing-secret rotation, delivery logs, retries, test delivery, and OpenAPI documentation.

Admin pages must include organizations, users, agents, numbers, call volume, credit usage, provider health, failed jobs, webhook failures, audit logs, feature flags, support access with audit logging, organization disable, and outbound-call kill switch.

## 10. Billing and payment implementation

The existing project has plan definitions, usage records, minute calculation, and estimated overage. Complete the following production billing system.

Support:

- Starter, Pro, Enterprise plans
- Included minutes
- Overage price per minute
- Agent and number limits
- Maximum monthly spend
- Campaign concurrency limits
- Per-minute voice, STT, TTS, LLM, provider, platform, SMS, and number-rental charges
- Admin-controlled pricing with effective dates

Never hardcode prices in frontend code. Use backend pricing configuration. Use `Decimal` for money and never floating point. Make the billing rounding policy configurable: exact seconds, per-minute rounding, six-second increments, or provider-reported duration.

Create these concepts:

- Payment customers
- Subscriptions
- Subscription events
- Wallets
- Immutable credit ledger
- Usage records
- Call charges
- Number charges
- Payment transactions
- Invoices
- Refunds
- Webhook events
- Pricing configuration

Every billing row must include `org_id`, timestamps, status, provider metadata where needed, and an idempotency key where applicable.

## 11. Wallet and usage metering

Wallet fields:

- org_id
- currency
- available_balance
- reserved_balance
- credit_limit
- low_balance_threshold
- auto_recharge_enabled
- auto_recharge_amount
- status

Ledger types:

- subscription_payment
- manual_credit
- promotional_credit
- call_reservation
- call_charge
- call_refund
- number_purchase
- number_rental
- number_refund
- payment_fee
- tax
- adjustment
- expired_credit

Ledger entries are immutable. Correct mistakes with reversal entries, not updates.

For every call calculate billable seconds, billable minutes, provider cost, platform charge, total charge, currency, call ID, campaign ID, agent ID, phone number ID, and org ID.

Call charging flow:

1. Authenticate and authorize.
2. Validate agent, number, provider, consent, calling window, and limits.
3. Estimate maximum cost.
4. Reserve wallet funds.
5. Create an idempotency key.
6. Dispatch the call.
7. Store provider call ID and pending reservation.
8. Process provider webhook.
9. Calculate actual duration and cost.
10. Capture actual charge.
11. Release unused reservation.
12. Write immutable ledger entry.
13. Update usage and campaign outcome.

Failed calls release reservations. Duplicate webhooks and duplicate finalization must never double-charge.

Billing dashboard:

- Plan and subscription status
- Included, used, and remaining minutes
- Overage minutes and estimated bill
- Wallet and reserved balance
- Calls, average duration, connected minutes, failed calls
- Provider cost, platform fees, number rentals
- Recent invoices, payments, and ledger entries
- Low-balance warnings
- Upgrade/downgrade/cancel
- Billing portal and invoice download

Do not call something average cost per minute unless calculated from actual usage and charges.

## 12. Payment providers

Create a payment-provider abstraction supporting Stripe, Razorpay, and manual/admin development mode.

Provider methods:

- Create customer
- Create checkout/order
- Verify payment
- Create/cancel/pause/resume subscription
- Refund
- Fetch payment status
- Create invoice if supported
- Verify webhook signature

Select provider using `PAYMENT_PROVIDER=stripe` or `PAYMENT_PROVIDER=razorpay`.

Stripe variables:

- STRIPE_SECRET_KEY
- STRIPE_WEBHOOK_SECRET
- STRIPE_PRICE_STARTER
- STRIPE_PRICE_PRO
- STRIPE_PRICE_ENTERPRISE
- STRIPE_CURRENCY

Razorpay variables:

- RAZORPAY_KEY_ID
- RAZORPAY_KEY_SECRET
- RAZORPAY_WEBHOOK_SECRET

Use hosted checkout where possible. Never store raw card data, CVV, or secrets in the frontend. Never trust price, amount, currency, plan, or org_id sent by the browser. Resolve all pricing server-side.

Implement:

- Stripe customer and Checkout/Billing Portal
- Razorpay customer/order/subscription
- Payment verification
- Subscription synchronization
- Invoice/payment history
- Failed payment handling
- Refund handling
- Webhook signature verification
- Idempotent webhook processing

Webhook endpoints:

- POST /api/webhooks/stripe
- POST /api/webhooks/razorpay

Store provider event IDs with unique constraints. Reject invalid signatures. Add retries, dead-letter visibility, and audit logs. Never log API keys, webhook secrets, card details, JWTs, or raw authorization headers.

## 13. Subscription behavior

Support trialing, active, past_due, unpaid, paused, canceled, incomplete, and expired states. Configure grace access. Past-due/unpaid accounts cannot start new paid calls when policy disallows it. Retain call and billing history after cancellation.

## 14. Number billing

Do not fake number purchasing.

For Sarvam:

- Purchase happens in Sarvam.
- Voicely supports import and assignment.
- Only show rental cost if verified by Sarvam.
- Do not charge for purchase unless provider confirms it.

For providers with a real purchase API:

- Show available numbers, one-time cost, rental cost, taxes, and fees.
- Reserve balance before purchase.
- Confirm purchase from provider response.
- Create a ledger entry only after success.
- Release reservation after failure.
- Support release only when provider supports it.

Number states: imported, pending_verification, active, suspended, released, purchase_failed, rental_past_due.

## 15. Billing APIs and pages

Implement or complete:

- GET /api/v2/billing/plans
- GET /api/v2/billing/summary
- GET /api/v2/billing/usage
- GET /api/v2/billing/ledger
- GET /api/v2/billing/invoices
- GET /api/v2/billing/payments
- POST /api/v2/billing/checkout
- POST /api/v2/billing/subscribe
- POST /api/v2/billing/upgrade
- POST /api/v2/billing/downgrade
- POST /api/v2/billing/cancel
- POST /api/v2/billing/refund
- POST /api/v2/billing/wallet/auto-recharge
- GET /api/v2/billing/number-pricing
- POST /api/v2/billing/number-purchase
- POST /api/v2/billing/number-release
- POST /api/v2/billing/estimate-call
- POST /api/v2/billing/reserve-call
- POST /api/v2/billing/finalize-call

Build Billing Overview, Plans, Checkout, Payment Result, Subscription Management, Wallet, Usage, Invoices, Payment History, Number Pricing, Number Import/Purchase, Billing Settings, Admin Pricing, and Admin Payment/Webhook pages.

Payment buttons need loading, success, failure, retry, idempotency, confirmation, price breakdown, currency, tax/fee display, and backend-confirmed success. Never show success merely because the frontend request returned.

## 16. Security requirements

Authentication:

- Strong password hashing
- Login rate limits and backoff
- Secure HttpOnly SameSite cookies
- Secure cookies in production
- Short-lived tokens and refresh rotation where applicable
- Logout invalidation
- Expiring reset/OTP tokens
- Google token verification

Input and browser security:

- Strict CSP
- HSTS in production
- X-Content-Type-Options
- Referrer-Policy
- Permissions-Policy
- Frame-ancestors protection
- CSRF protection for cookie-authenticated mutations
- No service-role keys or provider secrets in frontend bundles
- Payload/file limits
- SQL/command/path traversal protection
- CSV formula-injection protection
- SSRF protection for URL imports
- External request timeouts and safe redirects

Telephony security:

- Explicit confirmation before real calls
- E.164 validation
- Consent and do-not-call enforcement
- Quiet hours
- Rate limits
- Spend limits
- Kill switch
- Provider webhook signature verification
- Idempotent call initiation
- Redacted logs

## 17. Reliability and performance

Add pagination, indexes, caching, parallel dashboard requests, request cancellation, background jobs, retries with exponential backoff, circuit breakers, job status, and health endpoints `/health`, `/ready`, and `/metrics`.

Structured logs should include request_id, org_id, user_id, route, duration_ms, status_code, provider, call_id, and campaign_id, but never secrets.

## 18. Migrations

Create safe Supabase migrations for:

- billing_customers
- billing_payment_methods
- billing_transactions
- billing_invoices
- billing_webhook_events
- billing_wallets
- billing_ledger
- billing_pricing
- billing_number_charges
- billing_call_charges
- billing_subscription_events

Add org_id indexes, unique idempotency constraints, provider-event constraints, foreign keys, status checks, positive-money constraints, and RLS policies. Never use destructive production migrations.

## 19. Testing

Run unit, API, Supabase integration, authentication, authorization, tenant-isolation, Google auth, phone-import, agent, voice, campaign, consent, do-not-call, rate-limit, webhook, idempotency, CSV, storage, accessibility, responsive, and browser tests.

Browser acceptance flow:

1. Login.
2. Create workspace.
3. Create AI employee from a description.
4. Select language and voice.
5. Save draft and publish.
6. Import a number.
7. Assign number to agent.
8. Create a confirmed test call without sending it before confirmation.
9. Run a browser/WebRTC test call.
10. Import leads.
11. Create and validate a campaign.
12. Confirm do-not-call exclusion.
13. Pause the campaign.
14. View call transcript, summary, outcome, usage, and charge.
15. Complete test-mode payment and verify webhook/subscription/wallet updates.
16. Repeat webhooks and verify no duplicate charge.
17. Test insufficient balance and concurrent reservations.
18. Test cross-organization access and role restrictions.
19. Verify zero console errors.

Never place a real paid call during automated tests. Use mocks or provider sandbox mode.

## 20. Production readiness

Before declaring complete:

- No fake payment success.
- No fake number-purchase success.
- Stripe/Razorpay test-mode checkout works end-to-end.
- Webhook signatures and idempotency work.
- Wallet reservations are transaction-safe.
- Call charges are idempotent.
- All billing data is tenant-isolated.
- No secrets are exposed in frontend code, logs, or responses.
- Supabase RLS is tested.
- HTTPS, restricted CORS, secure cookies, backups, monitoring, and rollback are documented.
- Sarvam import remains separate from number purchase.
- All tests pass.
- Browser tests pass with zero console errors.

At completion report changed files, migrations, environment variables, providers implemented, test-mode results, production credentials still required, Sarvam limitations, tests executed, and remaining risks.
