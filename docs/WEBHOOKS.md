# Webhook Documentation

Voicely uses strict **HMAC-SHA256** verification on all inbound and outbound webhooks. Failed verifications return `HTTP 401` and are rate-limited.

---

## 1. Outbound Organization Webhooks (`X-Voicely-Signature`)

When you register a webhook endpoint via `POST /api/v2/webhooks`, Voicely signs each raw JSON request body using your endpoint secret (`whsec_...`) and sends:

- **Header**: `X-Voicely-Signature: <hex_hmac_sha256>`
- **Header**: `Content-Type: application/json`
- **Supported Events**: `call.completed`, `lead.created`, `webhook.test`

### Verifying Outbound Webhooks in Python
```python
import hmac
import hashlib

def verify_voicely_webhook(secret: str, raw_body: bytes, signature_header: str) -> bool:
    expected = hmac.new(secret.encode("utf-8"), raw_body, hashlib.sha256).hexdigest()
    provided = (signature_header or "").strip().removeprefix("sha256=")
    return hmac.compare_digest(expected, provided)
```

### Verifying Outbound Webhooks in Node.js
```js
const crypto = require('crypto');

function verifyVoicelyWebhook(secret, rawBodyBuffer, signatureHeader) {
  const expected = crypto.createHmac('sha256', secret).update(rawBodyBuffer).digest('hex');
  const provided = String(signatureHeader || '').trim().replace(/^sha256=/, '');
  if (expected.length !== provided.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided));
}
```

### Delivery Logs, Testing & Secret Rotation
- `GET /api/v2/webhooks/deliveries` — View delivery statuses and HTTP response codes
- `POST /api/v2/webhooks/{endpoint_id}/test` — Send a signed test event
- `POST /api/v2/webhooks/{endpoint_id}/rotate-secret` — Generate a new signing secret immediately
- `POST /api/v2/webhooks/deliveries/{delivery_id}/retry` — Requeue a failed delivery

---

## 2. Inbound Telephony & Payment Webhooks

Production webhook callbacks route via `https://webhooks.voicelyai.in` (or `https://api.voicelyai.in`):

| Provider | Endpoint | Required Signature Headers |
|---|---|---|
| **Sarvam Samvaad** | `POST /api/v2/webhooks/sarvam` or `/api/v2/webhooks/sarvam/{org_id}` | `Sarvam-Signature` + `Sarvam-Timestamp` (HMAC-SHA256 of `<timestamp>.<body>` using `SARVAM_WEBHOOK_SECRET`) |
| **Razorpay** | `POST /api/webhooks/razorpay` | `X-Razorpay-Signature` (HMAC-SHA256 using `RAZORPAY_WEBHOOK_SECRET`) |
| **Stripe** | `POST /api/webhooks/stripe` | `Stripe-Signature` (HMAC-SHA256 timestamp scheme using `STRIPE_WEBHOOK_SECRET`) |

### Security Rules
- Missing or empty signing secrets **fail closed** (`HTTP 401`).
- Payment webhooks enforce **idempotency** by provider event ID and store failed payloads in the Dead-Letter Queue (`billing_webhook_events`), retryable by superadmins via `POST /api/admin/billing/webhooks/{event_id}/retry`.
- Sarvam webhooks deduplicate by `interaction_id` before billing call usage and logging call transcripts.
