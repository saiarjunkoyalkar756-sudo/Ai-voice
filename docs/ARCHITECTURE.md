# Voicely Multi-Tenant SaaS — Architecture

## 1. High-Level Topology
- **Control Plane (`ui_server.py` + `backend/`):** FastAPI application serving separated `/admin` (Platform Admin) and `/crm` (Client CRM) interfaces plus `/api/admin/*` and `/api/v2/*` tenant-scoped APIs.
- **Media & Voice Plane (`agent.py`, `engine/agent_runtime.py`, `agent_process.py`):** LiveKit worker handling real-time STT, LLM, TTS, turn-taking, recording egress, and post-call actions. Kept intact and decoupled from control-plane SaaS modules.
- **Background Workers (`workers/`):**
  - `workers/campaign_worker/`: Processes pending outbound campaign contacts with DNC filtering and billing quota checks.
  - `workers/webhook_worker/`: Signs outbound webhook payloads (`X-Voicely-Signature: sha256=...`) with HMAC-SHA256, retries transient failures, and dead-letters exhausted deliveries.
  - `workers/usage_worker/`: Meters `call_seconds` and `llm_tokens` per organization and computes plan overages.
- **Data & Isolation (`database/`):** PostgreSQL with paired reversible migrations (`database/migrations/*.up.sql`, `*.down.sql`) and `FORCE ROW LEVEL SECURITY` (`database/policies/rls_policies.sql`) keyed on `app.current_org_id` and `app.is_superadmin`.

## 2. Frontend Separation
- `frontend/admin/`: Platform Admin console (Organizations, Users, Global DID Pool, Plans) — requires `is_superadmin = true`.
- `frontend/client-crm/`: Client CRM workspace (Overview, Leads & Pipeline, Campaigns, Agents, Call Logs, Integration Hub, Webhooks, Phone Numbers, Usage & Billing).
- `frontend/shared/`: Shared CSS design tokens and `apiFetch` client with automatic `/api/v2/auth/refresh` token rotation.
