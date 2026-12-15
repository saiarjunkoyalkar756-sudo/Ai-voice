# Multi-Tenant Security & Integrity Rules

1. Derive `org_id` exclusively from verified server-side `AuthContext` (`require_org_context` / `require_org_roles`); never trust `org_id` supplied in request bodies or query strings alone.
2. Enforce `FORCE ROW LEVEL SECURITY` in PostgreSQL/Supabase (`database/policies/rls_policies.sql`) and add cross-tenant IDOR regression tests for every new resource.
3. Never return raw API keys, webhook signing secrets, encrypted credentials, service-role keys, or payment secrets after initial creation/configuration.
4. Reject unsafe internal/private IPs and unsafe redirects via `backend.security.validate_safe_external_url` on URL fetches and webhook deliveries.
5. Neutralize CSV formula injection with `sanitize_csv_row` / `sanitize_csv_cell` on every export endpoint.
6. Never log secrets, full authorization headers, JWTs, or card/payment payloads.
