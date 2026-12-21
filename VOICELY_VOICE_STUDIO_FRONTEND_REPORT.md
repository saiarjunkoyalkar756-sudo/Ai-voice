# Voicely Voice Studio Frontend Report

**Date:** 19 December 2026  
**Scope:** Customer-facing Voice Studio UI.

## Backend APIs (implemented)
- `GET /api/v2/voice-studio/providers` — list available TTS providers.
- `GET /api/v2/voice-studio/voices?provider=name` — list voices from a provider.
- `POST /api/v2/voice-studio/preview` — generate TTS preview, return audio base64.
- `GET /api/v2/voice-studio/library` — list saved voice profiles for org.
- `POST /api/v2/voice-studio/library` — save new voice profile.
- `DELETE /api/v2/voice-studio/library/{profile_id}` — soft-delete voice.
- `POST /api/v2/voice-studio/assign` — assign voice to agent.

## Frontend UI
- **Not yet implemented.** No `frontend/voice-studio.html` exists yet.
- Design system exists: `frontend/privacy.html`, `frontend/terms.html`, `frontend/refund-policy.html`, `frontend/cookie-policy.html` as reference.
- Layout should use existing Voicely CSS classes (`v-header`, `v-container`, `v-card`, `v-hero`, `v-section`, `v-footer`).
- Must connect all sections to the above backend APIs.

## Required pages
1. **Explore Voices** — browse voices with filters (language, accent, provider, voice type).
2. **My Voice Library** — list saved voices; actions: rename, preview, delete, assign to agent.
3. **Create Voice** — voice design interface (depends on provider capabilities).
4. **Clone My Voice** — consent-based upload + verification workflow.
5. **Voice Preview** — text input + playback + provider selection.

## Mobile responsiveness
- Not yet tested; should follow existing responsive patterns in `frontend/*.html`.

## Production blockers
- Frontend UI development needed.
- All API endpoints must be verified with real provider credentials.
- Consent and cloning workflow not wired.
