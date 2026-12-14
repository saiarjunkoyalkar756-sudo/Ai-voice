# Voicely SaaS — API Reference

## Platform Admin (`/api/admin/*`, requires `is_superadmin`)
- `GET /api/admin/organizations` — List all organizations
- `POST /api/admin/organizations` — Create organization and optional owner user
- `PATCH /api/admin/organizations/{org_id}/status` — Set status (`active` | `suspended` | `trial`)
- `GET /api/admin/organizations/{org_id}/members` — List organization members
- `GET /api/admin/users` — List platform users
- `GET /api/admin/telephony/numbers` — List global phone number pool
- `GET /api/admin/billing/plans` — List subscription plans

## Auth v2 (`/api/v2/auth/*`)
- `POST /api/v2/auth/refresh` — Rotate single-use refresh token for new access + refresh tokens
- `POST /api/v2/auth/revoke` — Revoke access token `jti`

## Client CRM & Telephony (`/api/v2/*`, tenant-scoped)
- `GET/POST /api/v2/leads`, `GET /api/v2/leads/{lead_id}`, `PATCH /api/v2/leads/{lead_id}/stage`, `DELETE /api/v2/leads/{lead_id}`
- `GET /api/v2/crm/pipelines`, `GET/POST /api/v2/crm/activities`
- `GET /api/v2/agents`, `GET /api/v2/agents/{agent_id}`
- `GET /api/v2/calls`
- `GET /api/v2/analytics/overview`
- `GET /api/v2/telephony/providers`, `GET/POST /api/v2/telephony/numbers`, `PATCH /api/v2/telephony/numbers/{id}/agent`
- `GET /api/v2/integrations`, `PUT/DELETE /api/v2/integrations/{provider}`
- `GET/POST /api/v2/webhooks`, `DELETE /api/v2/webhooks/{id}`, `GET /api/v2/webhooks/deliveries`
- `GET/POST /api/v2/campaigns`, `PATCH /api/v2/campaigns/{id}/status`
- `GET /api/v2/billing/plans`, `GET /api/v2/billing/summary`, `POST /api/v2/billing/upgrade`
