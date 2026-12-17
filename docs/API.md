# Voicely SaaS — Complete API Reference

Base URLs:
- **REST API**: `https://api.voicelyai.in`
- **Scoped Voice Endpoints**: `https://voice.voicelyai.in`
- **Webhooks Ingestion**: `https://webhooks.voicelyai.in`

Interactive OpenAPI/Swagger (`/openapi.json`, `/redoc`) is intentionally disabled in production (`ENVIRONMENT=production`) for security hardening.

---

## 1. Public Health & Status
- `GET /health` — Minimal liveness check (`{"status":"ok"}`)
- `GET /ready` — Storage and frontend bundle readiness probe
- `GET /api/public/status` — Sanitized component status feed (`status.voicelyai.in`)
- `POST /api/public/contact` — Public demo/contact lead intake

---

## 2. Authentication, Sessions & API Keys (`/api/auth/*`, `/api/v2/auth/*`)
- `POST /api/auth/login` — Email/username & password login (sets `voicely_auth` cookie + returns JWT)
- `POST /api/auth/register` — Create organization + owner user
- `GET /api/auth/google/config` — Google OAuth public config
- `POST /api/auth/google` — Authenticate via Google ID token
- `POST /api/auth/otp-login/request` & `POST /api/auth/otp-login/verify` — Email OTP sign-in
- `POST /api/auth/forgot-password/request` & `POST /api/auth/forgot-password/reset` — Password reset via OTP
- `POST /api/auth/switch-org` — Switch active workspace organization
- `GET /api/auth/me` — Current authenticated user, active org, and role
- `POST /api/auth/logout` — Revoke current JWT `jti` and clear cookie
- `POST /api/v2/auth/refresh` — Rotate refresh/session token
- `POST /api/v2/auth/revoke` — Revoke session tokens in `org_sessions`
- `GET /api/v2/auth/api-keys` — List scoped org API keys (`owner`/`admin`)
- `POST /api/v2/auth/api-keys` — Issue `vk_live_...` key with scopes, IP allowlist & TTL (`owner`/`admin`)
- `DELETE /api/v2/auth/api-keys/{key_id}` — Revoke an API key (`owner`/`admin`)

---

## 3. Organizations & Workspaces (`/api/organizations/*`)
- `GET /api/organizations` & `POST /api/organizations` — List or create workspaces
- `GET /api/organizations/{org_id}` & `PATCH /api/organizations/{org_id}` — Organization details & settings
- `GET /api/organizations/{org_id}/workspaces` & `POST /api/organizations/{org_id}/workspaces` — Workspace management
- `GET /api/organizations/{org_id}/members`, `POST .../members`, `PATCH/DELETE .../members/{user_id}` — Team RBAC membership
- `GET /api/portal/features` — Feature flags active for current workspace

---

## 4. AI Voice Agents, Calls & Live Demo (`voice.voicelyai.in` / `api.voicelyai.in`)
- `GET /api/v2/agents/templates` — Built-in AI Employee templates
- `POST /api/v2/agents/voices/preview` — Synthesize voice preview clip
- `GET /api/v2/agents`, `GET /api/v2/agents/{agent_id}` — Tenant voice agents & runtime configuration
- `PATCH /api/v2/agents/{agent_id}/lifecycle` — Lifecycle transitions
- `POST /api/v2/agents/{agent_id}/safety` — Safety/guardrail configuration
- `GET /api/v2/agents/{agent_id}/versions/diff` — Version history diff
- `POST /api/call/single` — Dispatch single outbound call (reserves wallet balance + checks DNC)
- `POST /api/call/bulk` — Dispatch campaign batch outbound calls
- `GET /api/demo-token` — Issue short-lived LiveKit WebRTC browser demo room token
- `GET /api/v2/calls` & `GET /api/v2/calls/export.csv` — Call logs & CSV export
- `GET /api/calls/{call_id}`, `GET /api/calls/{call_id}/recording-url`, `POST /api/calls/{call_id}/summarise` — Transcripts, signed recording URLs, and AI summaries

---

## 5. Leads, CRM, Knowledge Base & Campaigns (`/api/v2/*`)
- `POST /api/v2/leads/ingest/{org_id}` — Programmatic lead ingest using `X-Voicely-API-Key`
- `GET/POST /api/v2/leads`, `POST /api/v2/leads/import-csv`, `GET /api/v2/leads/export.csv`, `PATCH /api/v2/leads/{lead_id}/stage`, `DELETE /api/v2/leads/{lead_id}`
- `GET /api/v2/crm/pipelines` & `GET/POST /api/v2/crm/activities`
- `GET /api/v2/analytics/overview`, `GET /api/v2/analytics/detailed`, `GET /api/v2/analytics/export.csv`
- `GET /api/v2/knowledge`, `POST /api/v2/knowledge/upload`, `POST /api/v2/knowledge/url`, `POST /api/v2/knowledge/search`, `DELETE /api/v2/knowledge/{doc_id}`
- `GET/POST/DELETE /api/v2/campaigns/dnc`, `GET/POST /api/v2/campaigns`, `POST /api/v2/campaigns/{campaign_id}/validate`, `POST .../run-batch`, `POST .../emergency-stop`

---

## 6. Telephony & Webhooks (`/api/v2/telephony/*`, `/api/v2/webhooks/*`, `/api/webhooks/*`)
- `GET /api/v2/telephony/providers` — Supported telephony adapters (`sarvam_vobiz`, `twilio`, `telnyx`, `livekit_sip`)
- `GET/POST /api/v2/telephony/numbers`, `GET /api/v2/telephony/pool`, `PATCH /api/v2/telephony/numbers/{id}/agent`, `POST .../health`, `DELETE /api/v2/telephony/numbers/{id}`
- `POST /api/v2/telephony/sarvam/outbound` — Initiate Sarvam Samvaad outbound call
- `GET/POST /api/v2/webhooks`, `DELETE /api/v2/webhooks/{endpoint_id}`, `GET /api/v2/webhooks/deliveries`, `POST .../test`, `POST .../rotate-secret`, `POST /api/v2/webhooks/deliveries/{delivery_id}/retry`
- `POST /api/v2/webhooks/sarvam`, `POST /api/v2/webhooks/sarvam/{org_id}` — HMAC-verified Sarvam call callbacks
- `POST /api/webhooks/razorpay` & `POST /api/webhooks/stripe` — HMAC-verified billing webhooks

---

## 7. Billing & Subscriptions (`/api/v2/billing/*`)
- `GET /api/v2/billing/plans`, `GET /api/v2/billing/pricing`, `GET /api/v2/billing/summary`, `GET /api/v2/billing/usage`, `GET /api/v2/billing/ledger`, `GET /api/v2/billing/invoices`, `GET /api/v2/billing/invoices/{id}/download`, `GET /api/v2/billing/payments`
- `GET/PUT /api/v2/billing/settings` — Auto-recharge, spend caps & billing notification settings
- `POST /api/v2/billing/checkout`, `POST /api/v2/billing/verify-payment`, `POST /api/v2/billing/subscribe`, `POST /api/v2/billing/upgrade`, `POST /api/v2/billing/downgrade`, `POST /api/v2/billing/cancel`
- `POST /api/v2/billing/pool-numbers/purchase` — Buy ₹549/mo Sarvam pool DID from wallet or Razorpay checkout

---

## 8. Platform Superadmin (`/api/admin/*`, requires `is_superadmin`)
- `GET/POST /api/admin/organizations`, `PATCH /api/admin/organizations/{org_id}/status`, `POST .../impersonate`, `GET /api/admin/users`, `GET /api/admin/impersonations`
- `GET/POST /api/admin/kill-switch`, `GET/POST /api/admin/feature-flags`, `GET /api/admin/audit-logs`, `GET /api/admin/integrations`
- `GET /api/admin/telephony/numbers`, `POST/PATCH /api/admin/telephony/pool`
- `GET/PUT /api/admin/billing/plans`, `GET/PUT /api/admin/billing/pricing`, `POST /api/admin/billing/credits`, `GET /api/admin/billing/webhooks`, `POST /api/admin/billing/webhooks/{event_id}/retry`, `GET /api/admin/billing/audit-logs`
- `GET /api/system/health-details` & `GET /metrics`
