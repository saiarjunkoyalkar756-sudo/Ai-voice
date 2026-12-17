# Error Codes Reference

Voicely REST endpoints return standard HTTP status codes with JSON payloads formatted as `{"detail": "<message>"}` (or `{"detail": "...", "code": "..."}` on billing errors).

---

## HTTP Status Codes

| Status | Meaning | Common Causes |
|---|---|---|
| `200 OK` | Request succeeded | Standard read/update response |
| `201 Created` | Resource created | Organization, API key, or entity created |
| `400 Bad Request` | Invalid input or state | Malformed JSON, SSRF-blocked webhook URL, invalid phone format |
| `401 Unauthorized` | Authentication failed | Missing/expired JWT, revoked `jti` session, invalid `X-Voicely-API-Key`, invalid webhook HMAC signature |
| `403 Forbidden` | Insufficient permissions | Non-admin hitting `/api/admin/*`, `viewer` attempting write mutation, IP/origin blocked by WAF or CSRF check |
| `404 Not Found` | Resource missing | Non-existent `agent_id`, `lead_id`, `webhook_id`, or unknown doc slug |
| `409 Conflict` | Duplicate or state conflict | Duplicate email/slug registration or idempotency conflict |
| `422 Unprocessable Entity` | Validation or webhook error | Pydantic schema validation failure or malformed gateway webhook event |
| `429 Too Many Requests` | Rate limit exceeded | Auth/OTP brute-force limiter, Cloudflare/Vercel rate limit (`60 req / 60s` or `25 req / 10s`), or caller rate limit |
| `500 Internal Server Error` | Unexpected backend error | Unhandled upstream/database exception |
| `503 Service Unavailable` | Dependent service unavailable | Optional WhatsApp bridge not running or downstream provider timeout |

---

## Domain Error Codes (`billing` & `auth`)

| Code | HTTP | Resolution |
|---|---|---|
| `invalid_webhook_signature` | `401` | Verify webhook secret matches gateway dashboard (`RAZORPAY_WEBHOOK_SECRET`, `STRIPE_WEBHOOK_SECRET`, `SARVAM_WEBHOOK_SECRET`) and pass raw unparsed request body |
| `insufficient_balance` | `402` / `400` | Top up workspace wallet via `POST /api/v2/billing/checkout` before dispatching outbound calls or buying ₹549 numbers |
| `webhook_processing_error` | `422` | Event persisted to `billing_webhook_events` DLQ for superadmin retry |
| `public_registration_disabled` | `403` | `ALLOW_PUBLIC_REGISTRATION` is disabled; contact platform superadmin |
| `csrf_origin_mismatch` | `403` | Send browser mutations from an origin listed in `ALLOWED_ORIGINS` or authenticate via `Authorization: Bearer <token>` |
