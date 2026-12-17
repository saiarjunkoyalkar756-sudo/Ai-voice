# Authentication & Authorization

Voicely AI supports three authentication mechanisms depending on whether requests come from the browser app, an organization API integration, or an internal service.

Base URL: `https://api.voicelyai.in`

---

## 1. User Sessions (JWT Bearer & Cross-Subdomain Cookie)

User authentication issues a signed **HS256 JWT** (24-hour TTL) containing `uid` (user ID), `oid` (active organization ID), `role` (`owner`, `admin`, `member`, or `viewer`), `jti` (session token ID), and `sa` (superadmin boolean).

- **Cookie SSO (`voicely_auth`)**: Set automatically with `HttpOnly`, `SameSite=Lax`, `Secure`, and `Domain=.voicelyai.in` so sign-in persists cleanly across `app.voicelyai.in`, `crm.voicelyai.in`, `admin.voicelyai.in`, `billing.voicelyai.in`, and `api.voicelyai.in`.
- **CSRF Protection**: Cookie-authenticated `POST`, `PUT`, `PATCH`, and `DELETE` requests must come from an allowed `Origin` in `ALLOWED_ORIGINS`. API clients should pass `Authorization: Bearer <token>` instead of relying on cookies.

### Auth Endpoints
- `POST /api/auth/login` — Email/username + password login
- `POST /api/auth/register` — Public workspace signup (returns `user`, `organization`, sets `voicely_auth`)
- `GET /api/auth/google/config` — Public Google OAuth client configuration
- `POST /api/auth/google` — Exchange Google Identity credential (`id_token`) for Voicely session
- `POST /api/auth/otp-login/request` & `POST /api/auth/otp-login/verify` — Passwordless email OTP login
- `POST /api/auth/forgot-password/request` & `POST /api/auth/forgot-password/reset` — OTP password recovery
- `POST /api/auth/switch-org` — Switch active tenant organization and refresh JWT claims
- `GET /api/auth/me` — Inspect current user, organization, and effective RBAC role
- `POST /api/auth/logout` — Revoke current `jti` session and clear cookie

### Refresh & Session Revocation
- `POST /api/v2/auth/refresh` — Rotate session token
- `POST /api/v2/auth/revoke` — Revoke all or specific `jti` sessions in `org_sessions`

---

## 2. Organization API Keys (`X-Voicely-API-Key`)

Server-to-server integrations (CRM sync, lead ingestion, programmatic campaigns) should use scoped organization API keys instead of user passwords.

- Keys use the `vk_live_...` prefix and are returned **once** at creation time.
- Voicely stores only the **SHA-256 hash**, key prefix, allowed scopes, optional IP CIDR allowlist, and expiration timestamp in `api_keys`.

### Managing API Keys (`owner` or `admin` role required)
- `GET /api/v2/auth/api-keys` — List active/revoked keys (prefix + metadata only)
- `POST /api/v2/auth/api-keys` — Create a new scoped key (`scopes`, optional `expires_in_days`, optional `ip_allowlist`)
- `DELETE /api/v2/auth/api-keys/{key_id}` — Revoke an existing key immediately

### Passing an API Key
```bash
curl -X POST "https://api.voicelyai.in/api/v2/leads/ingest/<org_id>" \
  -H "Content-Type: application/json" \
  -H "X-Voicely-API-Key: vk_live_your_key_here" \
  -d '{"name":"Ananya Rao","phone":"+919876543210","source":"meta_ads"}'
```

---

## 3. Role-Based Access Control (RBAC)

| Role | Scope | Permissions |
|---|---|---|
| `owner` | Organization | Full control: team, billing, API keys, webhooks, agents, calls |
| `admin` | Organization | Manage agents, leads, campaigns, numbers, API keys, webhooks |
| `member` | Organization | Operate agents, view leads/calls/analytics, trigger single calls |
| `viewer` | Organization | Read-only access to dashboards, transcripts, and analytics |
| `superadmin` | Platform (`is_superadmin`) | Access `admin.voicelyai.in`, `/api/admin/*`, `/api/platform/*`, kill switches, and audited impersonation |
