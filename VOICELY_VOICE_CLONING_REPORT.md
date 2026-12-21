# Voicely Voice Cloning Report

**Date:** 19 December 2026  
**Scope:** Consent-based voice cloning workflow.

## Not yet implemented in code
- No backend module for voice cloning workflow.
- No frontend UI for voice cloning.
- No consent records in database.
- No audit logs.

## Required workflow (per spec)
1. Customer opens Voice Studio → selects Clone My Voice.
2. Customer uploads/records audio sample.
3. Show recording-quality requirements (format, duration, SNR).
4. Customer confirms ownership and consent (checkbox + timestamp).
5. Provider-specific verification (ElevenLabs/Cartesia etc.).
6. Submit audio to provider → receive voice ID.
7. Store voice profile under correct org tenant.
8. Allow preview generation.
9. Allow assignment to AI agent.
10. Allow revocation and deletion.
11. Audit logging of every action.

## Required database tables (planned)
- `voice_profiles`: voice metadata, provider ID, status, verification status.
- `voice_consent_records`: consent text, version, given_at, revoked_at, ip, user_agent.
- `voice_clone_audit_logs`: action, actor, timestamp, details.

## Required security safeguards
- Explicit consent (checkbox, not assumed).
- Voice ownership confirmation.
- Provider verification where required.
- No unauthorized celebrity/politician impersonation.
- Audit logs for every create/preview/assign/revoke/delete.
- Tenant isolation (org_id scoping).
- Revocation and deletion workflow.
- Rate limits.
- Secure private storage with signed URLs.

## Provider-specific notes (when implemented)
- **ElevenLabs:** supports instant cloning + verification; requires own-voice check.
- **Cartesia:** supports professional cloning; respects provider restrictions.
- **Fish Audio:** supports instant cloning.
- **Local models:** XTTS v2, OpenVoice, F5-TTS; licence review required before enabling.

## Production blockers
- No backend cloning module exists.
- No consent/audit database tables.
- No frontend UI.
- No provider integrations wired.
