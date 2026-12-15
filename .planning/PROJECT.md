# Voicely Multi-Tenant SaaS Platform

## Vision
Transform Voicely (`Ai-voice`) into a production-ready, multi-tenant Voice AI & CRM SaaS platform with separated Platform Admin and Client CRM interfaces, PostgreSQL RLS tenant isolation, modular backend services, durable background workers, and comprehensive automated tests—while keeping the LiveKit voice-agent pipeline (`agent.py`, `engine/agent_runtime.py`, `agent_process.py`) 100% operational.

## Constraints
- Use reversible migrations (`*.up.sql` / `*.down.sql`) with rollback instructions.
- Enforce tenant isolation at both application (`org_id`) and PostgreSQL RLS layers.
- Keep secrets in environment variables (`.env.example` documented, zero hardcoded keys).
- Implement clean provider adapters (Telephony, Billing, Integrations) when external credentials are absent rather than faking live calls.
- Never claim phase completion without passing automated tests.
