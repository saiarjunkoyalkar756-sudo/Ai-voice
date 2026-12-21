# Voicely Security Review

## Provider API keys
- **Never** return plaintext API keys to the frontend.  
- Mask credentials in UI: `sk-************1234`.  
- Store keys only in environment variables or secret manager.  
- Keys must be backend-only; never commit to git.

## Cross-tenant isolation
- All voice resources must enforce `org_id` scoping.  
- Admin abuse review available but does not override customer ownership.  
- Prevent unauthorized cross-tenant voice access.

## Data privacy
- Voice audio must be encrypted at rest and in transit.  
- Consent records required for every clone.  
- Voice data must not be used for unrelated purposes.

## Provider health
- Health monitor checks provider availability.  
- Provider errors must not silently switch to a paid fallback.  
- Never claim a fallback succeeded until it actually returns a valid result.

## Secrets management
- All provider API keys are optional in `.env.example`.  
- Application starts without them.  
- Do not print secrets in logs or reports.  
- Use masked display only.

## Known gaps
- No provider secret encryption in database yet.  
- No admin abuse review workflow implemented.  
- No cross-tenant isolation tests for voice resources.
