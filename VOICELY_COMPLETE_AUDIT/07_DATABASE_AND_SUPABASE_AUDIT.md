# 07 — Database and Supabase Audit

**Audit Date:** 2026-12-19  
**Supabase Project:** `nxztbipouwesdiewsnkk` (`ap-northeast-2`, PostgreSQL `17.12.0`, status `ACTIVE_HEALTHY` — verified via Supabase MCP)

---

## 1. Live Supabase State vs. Local Migrations

- **Applied Migrations in Supabase (`schema_migrations` via MCP `list_migrations`):**
  - `20261201042200` `create_student_lookup_tables` *(unrelated student portal tables!)*
  - `20261212123708`–`20261213163244` `add_hub_*` *(unrelated marketing hub tables!)*
  - `20261218084730` `010_partners_and_support_and_rls`
  - `20261218103121` `011_crm_entities_and_admin_hardening`
  - `20261218103140` `011_crm_and_core_rls_hardening`
- **Local `database/migrations/` (`database/migrator.py:1-121`):**
  - `001` through `009` are in `database/migrations/`; `010_*` and `011_*` are still in `database/migrations/drafts/` locally even though they were applied to Supabase on `2026-12-18`.
  - **Shared Multi-Project Contamination:** Supabase `nxztbipouwesdiewsnkk` currently hosts **unrelated student exam tables** (`results_marks`: 136,680 rows; `students`: 2,512 rows; `results_cgpa`: 2,052 rows; `user_details`: 493 rows; `web_logs`: 606 rows; `bot_users`: 5 rows) and `hub_*` marketing tables in the same `public` schema as Voicely SaaS!

---

## 2. Voicely Table Inventory (Verified Live via Supabase MCP `list_tables`)

All Voicely tables below have `rls_enabled: true` in live Supabase:

| Category | Tables (Live Row Count) | Purpose & Notes |
|---|---|---|
| **Tenancy & Auth** | `organizations` (443), `users` (811), `org_members` (862), `org_sessions` (0), `org_impersonations` (0), `api_keys` (0), `emergency_kill_switches` (0) | Core multi-tenant org/user/RBAC & governance. Note: `users.email_verified` in SQLite `org_store.py:109` is missing from `001` Postgres migration |
| **Voice Agents & KB** | `agents` (4), `conversational_flows` (4), `call_configurations` (4), `post_call_actions` (4), `knowledge_documents` (0), `agent_knowledge_files` (0), `agent_knowledge_assignments` (0), `kb_documents` (0) | Agent prompts, LLM/STT/TTS config, RAG/KB documents |
| **Calls & Transcripts** | `call_logs` (10), `call_transcripts` (7), `active_calls` (10), `post_call_deliveries` (0), `calendar_bookings` (0) | Call history, live transcripts, active room tracking |
| **Leads & CRM** | `leads` (1), `lead_property_signals` (0), `lead_objections` (0), `lead_actions` (3), `crm_pipelines` (0), `crm_activities` (0), `crm_sync_log` (0), `crm_companies` (0), `crm_contacts` (0), `crm_tasks` (0), `crm_notes` (0) | Lead profiles, real-estate signals, CRM entities |
| **Campaigns & Catalog** | `outbound_campaigns` (0), `campaign_numbers` (0), `campaign_contacts` (0), `campaign_listings` (0), `listings` (0), `pin_to_pim_mappings` (0), `call_listing_mentions` (0) | Outbound bulk dialing & PIM property catalog |
| **Telephony & WhatsApp** | `phone_numbers` (3), `whatsapp_sessions` (0), `whatsapp_conversations` (0), `whatsapp_messages` (0) | DID pool (`₹549/mo` marketplace) & Baileys WhatsApp state |
| **Billing & Ledger** | `plans` (3), `subscriptions` (2), `usage_records` (0), `invoices` (0), `billing_org_settings` (0), `billing_pricing` (1), `billing_customers` (0), `billing_payment_methods` (0), `billing_wallets` (0), `billing_ledger` (0), `billing_subscription_events` (0), `billing_transactions` (2), `billing_invoices` (0), `billing_refunds` (0), `billing_webhook_events` (0), `billing_call_charges` (0), `billing_number_charges` (0), `billing_audit_logs` (0) | Immutable `billing_ledger` (`BEFORE UPDATE OR DELETE` trigger). **Gap:** `BillingStore` in RAM does not hydrate or persist most of these tables |
| **Support, Partners, Integrations & System** | `support_tickets` (0), `partners` (0), `partner_referrals` (0), `partner_commissions` (0), `integrations` (0), `crm_integrations` (0), `webhook_endpoints` (0), `webhook_deliveries` (0), `app_settings` (0), `app_kv_store` (0), `schema_migrations` (8) | Support, partner program, encrypted integrations (`integrations` & duplicate `crm_integrations`) |

---

## 3. Supabase Security & Performance Advisor Findings (Live MCP)

- **Security Advisor (`get_advisors`):**
  1. **ERROR — `security_definer_view`:** `public.v_pin_pim_resolved` uses `SECURITY DEFINER`, bypassing querying user's RLS.
  2. **WARN (9x) — `anon_security_definer_function_executable` & `authenticated_security_definer_function_executable`:** Legacy student/hub RPCs (`consume_api_quota`, `get_admin_analytics_rpc`, `get_dashboard_data`, `get_student_results_rpc`, `init_user_rpc`, `replace_project_apis`, `search_students_rpc`) are callable by `anon` via `/rest/v1/rpc/*`.
  3. **WARN (9x) — `function_search_path_mutable`:** Functions including `set_updated_at`, `enforce_single_active_agent`, and `prevent_billing_ledger_mutation` lack `SET search_path`.
  4. **INFO (2x) — `rls_enabled_no_policy`:** `hub_private.server_keys`, `public.bot_users`.
- **Performance Advisor (`get_advisors`):**
  1. **WARN (59x) — `auth_rls_initplan`:** `tenant_isolation_policy` across 59 tables re-evaluates `current_setting('app.current_org_id', true)` / `auth.*()` per row instead of `(select current_setting(...))`.
  2. **INFO (55x) — `unindexed_foreign_keys`:** Missing covering indexes on FKs across `active_calls`, `billing_*`, `crm_*`, `leads`, `organizations`, `subscriptions`, `webhook_deliveries`.
- **Storage Buckets (`sql/supabase_schema.sql:799-828`):**
  - `call-recordings` (`public=false`) & `knowledge-files`, accessed via S3 (`SUPABASE_S3_*`) and signed proxy routes (`/api/calls/{id}/recording`).
- **Backend RLS Bypass Pattern & Local SQLite Split:**
  - Python stores (`db.py`, `whatsapp_db.py`, `backend/supabase_store.py`, `pg_sync.py`) use `SUPABASE_SERVICE_ROLE_KEY` or `postgres` pooler without setting `app.current_org_id`.
  - `org_store.py` writes to local SQLite `data/tenancy.db` and mirrors to Supabase; `otp_service.py` uses local SQLite `data/auth_otps.db`; `campaign_store.py` uses local JSON `data/campaigns/*.json` — creating state-loss risks if EC2 container/disk is replaced.
