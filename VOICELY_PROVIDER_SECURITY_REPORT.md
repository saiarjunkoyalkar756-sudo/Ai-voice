# Voicely Provider Security Report

## Provider API keys
- Stored encrypted with Fernet.  
- Never returned in plaintext to frontend or logs.  
- Masked display: `••••last4`.  
- Keys are optional in `.env.example`; app starts without them.

## Admin access
- Provider management endpoints require `require_superadmin`.  
- Add/update/remove/test/toggle all require superadmin role.  
- No customer can modify provider credentials.

## Cross-tenant isolation
- Provider credentials are global (admin-managed), not per-tenant.  
- Voice profiles and consent records (future) will be tenant-scoped.  
- No cross-tenant voice access allowed.

## Data privacy
- Voice audio encrypted at rest and in transit.  
- Consent records required for cloning.  
- No voice data used for unrelated purposes.

## Known gaps
- No per-tenant provider key isolation yet.  
- No rate limiting on provider test endpoints.  
- No audit log for provider key changes (recommended).  
- No provider spend limits enforced yet.
