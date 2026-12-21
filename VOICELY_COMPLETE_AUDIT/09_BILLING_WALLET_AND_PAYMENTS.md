# 09 — Billing, Wallet, and Payments Audit

**Audit Date:** 2026-12-19  
**Modules Audited:** `backend/billing/{models,pricing,providers,pg_sync,store,routes}.py`, `workers/usage_worker/__init__.py`, `database/migrations/007_billing_payments_ledger.up.sql`, `009_sarvam_number_pool_marketplace.up.sql`

---

## 1. Implemented Monetisation Architecture

- **Pricing & Plans (`backend/billing/pricing.py:17-308`):**
  - Tiers in code: `free`, `starter`, `pro`, `business`, `enterprise` (`free` & `business` are missing from SQL seed `004_client_crm_persistence.up.sql`).
  - Default rates (`DEFAULT_PRICING`, `:152-180`): Voice `₹3.99/min`, STT `₹0.65`, TTS `₹0.75`, LLM `₹0.60`, Telephony `₹0.99`, SMS `₹0.25`, Markup `15%`, Number rental `₹549.00/mo`, Min wallet `₹50.00`, Call reservation `₹25.00`, GST `18%` (`exclusive` or `inclusive`).
  - Rounding policies (`:217-223`): `6_second` (default), `per_minute`, `exact_seconds`, `provider_duration`.
- **Payment Gateways (`backend/billing/providers.py`):**
  - **Razorpay (`:467-669`):** `RazorpayBillingProvider` implements `/customers`, `/orders`, HMAC-SHA256 payment verification, `/subscriptions`, `/refund`, `/invoices`, and `X-Razorpay-Signature` webhook verification. (`rzp_test_*` keys configured on EC2 & local `.env`; verified Test Mode checkout modal opens for ₹549 number purchase in Chrome).
  - **Stripe (`:207-465`):** `StripeBillingProvider` implements Checkout Sessions, subscriptions, refunds, invoices, billing portal, and `Stripe-Signature` HMAC verification (`STRIPE_*` env vars currently unset).
  - **Manual (`:160-205`):** Blocked when `ENVIRONMENT=production`.
- **Two-Phase Wallet Deduction (`store.py:1880-1975`, `pg_sync.py:58-288`):**
  - `reserve_call_funds()` moves `₹25.00` from `available_balance` to `reserved_balance` using `SELECT ... FOR UPDATE` on `billing_wallets` (`pg_sync.py:58-64`).
  - `finalize_call_charge()` settles actual call charge and releases excess reservation (or refunds on failure).
  - Immutable `billing_ledger` enforced by Postgres trigger `trg_billing_ledger_immutable` (`007_billing_payments_ledger.up.sql:215-218`) with `UNIQUE (org_id, idempotency_key)`.

---

## 2. Critical Gaps, Bugs & Financial Risks

1. **[CRITICAL] In-Memory State Lost on Restart (`store.py:78-113`):**
   - `BillingStore.__init__` initializes `_subscriptions`, `_transactions`, `_invoices`, `_refunds`, `_webhook_events`, `_call_charges`, `_number_charges`, `_org_settings`, `_customers`, `_payment_methods`, `_plans`, `_pricing_configs`, and `_audit_logs` as **empty in-memory dicts** and never hydrates them from Postgres on startup.
   - Only wallet balances (`pg_load_wallet`, `pg_atomic_credit/reserve/settle`) and partial `_mirror_pg_insert` calls (`billing_audit_logs`, `billing_pricing`, `billing_ledger`, `billing_transactions`, `usage_records`) hit Postgres. Subscription updates, transaction status updates, invoices, refunds, and number charges are NOT persisted/updated in Postgres.
   - `admin_billing_revenue` (`routes.py:763-807`) aggregates only in-memory dicts!
2. **[CRITICAL] `RAZORPAY_WEBHOOK_SECRET` Missing in `.env` (Local & EC2):**
   - `POST /api/webhooks/razorpay` fails signature verification (`providers.py:660-663` -> 401), so asynchronous Razorpay events (`payment.captured`, `subscription.charged`, `refund.processed`) cannot be processed.
3. **[CRITICAL] LiveKit Call Shutdown Skips Billing Settlement (`engine/agent_runtime.py:3979-4695`):**
   - Sarvam webhooks call `workers/usage_worker/__init__.py:record_call_usage`, but LiveKit `unified_shutdown_hook` does NOT call `record_call_usage` or `finalize_call_charge` — meaning LiveKit calls do not reliably deduct per-minute wallet credits at shutdown.
4. **[HIGH] Dead Idempotency Check (`pg_sync.py:183`):**
   - `pg_atomic_reserve()` checks `SELECT 1 FROM billing_call_charges WHERE org_id = %s AND idempotency_key = %s`, but nothing ever inserts rows into `billing_call_charges`.
5. **[HIGH] Razorpay Subscription Flow Unwired (`providers.py:520-605`):**
   - `create_checkout_session()` always creates a one-time `/orders` order even when `checkout_type="subscription"`; `create_subscription()` is never called by `store.py` or `routes.py`.
6. **[HIGH] Post-Call Overdraw Risk (`store.py:1945-1949`):**
   - Inbound LiveKit calls without pre-call reservation can subtract `extra_needed` in memory without balance validation, causing `billing_wallets` PG `CHECK (available_balance >= 0)` to fail silently in `pg_atomic_settle`.
7. **[MEDIUM] Missing Recurring Workers & Open Redirect:**
   - `auto_recharge_enabled` and monthly ₹549/mo number renewals have no scheduled background worker.
   - `CheckoutBody` (`models.py:110-111`) accepts unvalidated `success_url` / `cancel_url` for Stripe.
   - `_payment_methods` (`store.py:94`) is never populated.
