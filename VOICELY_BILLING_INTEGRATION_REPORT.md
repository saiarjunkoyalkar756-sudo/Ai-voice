# VOICELY BILLING INTEGRATION REPORT

**Date:** 2026-12-19  
**Scope:** `backend/billing/{providers,store,routes,pg_sync}.py`, `workers/billing_worker/__init__.py`.

## Summary
- `BillingStore` hydrates/persists subscriptions, customers, transactions, invoices, refunds, and number charges to Postgres when `SAAS_STORAGE_BACKEND=supabase` is active.
- Wired `RazorpayBillingProvider.create_checkout_session()` to invoke `create_subscription()` (`POST /v1/subscriptions`) when `checkout_type == "subscription"` and `RAZORPAY_PLAN_{PLAN}` is configured, storing `provider_subscription_id` on the transaction.
- `workers/billing_worker/__init__.py` + `POST /api/admin/billing/operations/number-renewals/run` handle ₹549/mo number renewals.
- **Manual Action Required**: Set `RAZORPAY_WEBHOOK_SECRET` on EC2 `~/voicely/.env` (and switch from `rzp_test_*` to `rzp_live_*` when ready for live charges).
