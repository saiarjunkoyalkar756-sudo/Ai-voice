# Voicely Voice Cloning Specification

## Mandatory safeguards
- No cloning another person's voice without explicit authorization.  
- No unauthorized celebrity, politician, or public-figure impersonation.  
- Explicit consent records must be stored for every clone.  
- Voice ownership confirmation required before submission.  
- Provider verification where required.  
- Audit logs must capture every clone creation, preview, and deletion.  
- Private audio storage (encrypted, signed URLs).  
- Encryption of audio at rest and in transit.  
- Rate limits on clone creation and preview generation.  
- Voice revocation: user can revoke a clone at any time.  
- Voice deletion: permanently remove the clone and audio data.  
- Customer ownership isolation: a user can only manage their own clones.  
- Admin abuse review: admin can inspect clone creation if abuse is reported.

## Cloning options
### A. Instant Voice Cloning
- User submits a clean voice sample.  
- Provider runs verification.  
- Provider returns voice ID.  
- User can assign to an AI agent.

### B. Professional Voice Cloning
- Supported only when the selected provider supports it.  
- Provider-specific verification required.  
- Must respect provider restrictions (own-voice verification, consent).

### C. Local voice cloning
- Models: XTTS v2, OpenVoice, F5-TTS.  
- Licence and commercial-use restrictions must be checked before enabling.  
- Language coverage and deployment requirements must be verified.

## Voice cloning workflow
1. User chooses a cloning method.  
2. Display provider requirements.  
3. User records or uploads audio.  
4. Validate format, duration, quality, and audio integrity.  
5. Obtain explicit voice ownership and consent confirmation.  
6. Run provider-specific verification.  
7. Submit audio securely to the selected provider.  
8. Receive provider voice ID.  
9. Generate a preview.  
10. Allow the user to save the voice.  
11. Allow assignment to an AI agent.

## Provider-specific notes
- **ElevenLabs:** requires own-voice verification; supports instant cloning.  
- **Cartesia:** supports professional cloning with verification.  
- **Fish Audio:** supports instant cloning.  
- **Local models:** XTTS v2, OpenVoice, F5-TTS; licence review required.

## Database entities (planned)
- `voice_profiles`: id, organization_id, name, provider, provider_voice_id, voice_type, clone_type, language, accent, status, verification_status, consent_record_id, created_at, updated_at.  
- `voice_consent_records`: id, organization_id, user_id, consent_text, consent_given_at, consent_revoked_at.  
- `voice_clone_audit_logs`: id, profile_id, action, actor, timestamp, details.

## Tenant-level RLS
- Row-level security must restrict access to `voice_profiles` and `voice_consent_records` by `org_id`.  
- Admin can view all; customers can view only their own.

## Known limitations (as of this pass)
- No cloning module exists in code.  
- No UI for voice cloning.  
- No consent flow implemented.  
- No audit logging for clones.  
- Provider-specific verification not wired.
