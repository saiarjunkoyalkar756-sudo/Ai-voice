# Request & Response Examples

All examples use `https://api.voicelyai.in`. Replace `<TOKEN>` with your Bearer JWT (or pass cookies on browser origins).

---

## 1. Check Public System Status
```bash
curl -sS https://api.voicelyai.in/api/public/status
```
```json
{
  "service": "Voicely AI",
  "status": "operational",
  "updated_at": "2026-12-17T07:00:00+00:00",
  "response_time_ms": 0.42,
  "components": [
    { "id": "api", "name": "REST & Webhook API", "status": "operational" },
    { "id": "database", "name": "Database & Tenant Storage", "status": "operational" },
    { "id": "voice_engine", "name": "Voicely Core Voice Engine", "status": "operational" }
  ]
}
```

---

## 2. Password Sign-In
```bash
curl -sS -X POST https://api.voicelyai.in/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"founder@company.in","password":"StrongPassword123!"}'
```
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": { "id": "usr_01", "email": "founder@company.in", "role": "owner", "is_superadmin": false },
  "organization": { "id": "00000000-0000-4000-8000-000000000001", "name": "Acme Realty" }
}
```

---

## 3. Ingest a Lead via Scoped API Key
```bash
curl -sS -X POST https://api.voicelyai.in/api/v2/leads/ingest/00000000-0000-4000-8000-000000000001 \
  -H "Content-Type: application/json" \
  -H "X-Voicely-API-Key: vk_live_example_key" \
  -d '{
    "name": "Karthik Reddy",
    "phone": "+919876543210",
    "email": "karthik@example.com",
    "source": "website_form",
    "notes": "Interested in 3BHK site visit"
  }'
```
```json
{
  "ok": true,
  "lead": {
    "id": "lead_9f82c1",
    "org_id": "00000000-0000-4000-8000-000000000001",
    "name": "Karthik Reddy",
    "phone": "+919876543210",
    "stage": "new",
    "source": "website_form"
  }
}
```

---

## 4. Trigger a Single Outbound Voice Call
```bash
curl -sS -X POST https://voice.voicelyai.in/api/call/single \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "+919876543210",
    "agent_id": "1c9e8049-aacf-40b9-8625-6f80997acb69",
    "caller_name": "Karthik Reddy"
  }'
```
```json
{
  "status": "dispatched",
  "room_name": "call-919876543210-1734410000",
  "agent_id": "1c9e8049-aacf-40b9-8625-6f80997acb69"
}
```

---

## 5. Create an Outbound Webhook Subscription
```bash
curl -sS -X POST https://api.voicelyai.in/api/v2/webhooks \
  -H "Authorization: Bearer <TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://crm.yourcompany.com/voicely-hook",
    "events": ["call.completed", "lead.created"]
  }'
```
```json
{
  "webhook": {
    "id": "wh_01abc",
    "url": "https://crm.yourcompany.com/voicely-hook",
    "secret": "whsec_4a9f...",
    "events": ["call.completed", "lead.created"],
    "is_active": true
  }
}
```

---

## 6. Wallet & Billing Summary
```bash
curl -sS https://api.voicelyai.in/api/v2/billing/summary \
  -H "Authorization: Bearer <TOKEN>"
```
```json
{
  "plan": { "code": "starter", "name": "Starter", "included_minutes": 500 },
  "wallet": { "balance_inr": 1500.0, "reserved_inr": 0.0, "currency": "INR" },
  "usage": { "connected_minutes": 42.5, "remaining_included_minutes": 457.5 }
}
```
