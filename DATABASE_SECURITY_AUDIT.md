# DATABASE_SECURITY_AUDIT.md

Database & RLS security audit across `database/migrations/`, `database/policies/`, `backend/supabase_store.py`, `backend/tenancy/__init__.py`, and `org_store.py`.

---

## 1. Key Findings Observed
1. **5 Pre-Existing Tables in Supabase (`nxztbipouwesdiewsnkk`) with RLS Disabled**:
   - `public.schema_migrations`
   - `public.organizations`
   - `public.users` (contains `email`, `password_hash`)
   - `public.plans`
   - `public.emergency_kill_switches`
2. **RLS Session Context Helper Incomplete**:
   - `rls_session_statements()` in `backend/tenancy/__init__.py` set `app.current_org_id` and `app.is_superadmin`, but lacked `app.current_user_id` needed by `partners` and `support_tickets` policies. **Fixed in `backend/tenancy/__init__.py`.**
   - Note: `get_saas_supabase()` uses `SUPABASE_SERVICE_ROLE_KEY` server-side (never exposed to frontend); every API handler enforces `org_id` and `require_superadmin` at the FastAPI layer.
3. **Non-Existent Column Query (`org_members.is_active`)**:
   - `backend/organizations/__init__.py` queried `org_members.is_active` which does not exist in Migration `001`. **Fixed** to query `users` / `org_store.list_all_users_admin()` cleanly.
4. **Cross-Org Filtering & Atomicity**:
   - Fixed `backend/calls/__init__.py` `_merged_calls()` so org filtering doesn't truncate tenant results behind global `limit`.
   - Fixed `org_store.py` `register_user_with_org()` to run atomically and never assign public signups to `DEFAULT_ORG_ID`.
   - Added `is_active`, `admin_notes`, `last_login_at` safely to local SQLite `users` table (`init_db()`).

---

## 2. Draft Migration 011 & RLS Hardening (Not Yet Applied to Production)
Prepared for review and explicit approval before running against Supabase:
- **Forward Migration**: [011_crm_entities_and_admin_hardening.up.sql](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/database/migrations/drafts/011_crm_entities_and_admin_hardening.up.sql)
  - Adds `is_active`, `admin_notes`, `last_login_at` to `public.users`
  - Creates `public.crm_companies`, `public.crm_contacts`, `public.crm_tasks`, `public.crm_notes` with foreign keys to `public.organizations(id)`
- **Rollback Script**: [011_crm_entities_and_admin_hardening.down.sql](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/database/migrations/drafts/011_crm_entities_and_admin_hardening.down.sql)
- **RLS Policies**: [011_crm_and_core_rls_hardening.sql](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/database/policies/011_crm_and_core_rls_hardening.sql)
  - Enables & forces RLS on `crm_companies`, `crm_contacts`, `crm_tasks`, `crm_notes`
  - Adds explicit policies **before** enabling RLS on `organizations`, `users`, `plans`, `emergency_kill_switches`, and `schema_migrations` so legitimate reads/writes are not broken.
