# Voicely Admin Dashboard Report

**Date:** 19 December 2026  
**Scope:** Admin provider management integration.

## Backend endpoints (implemented)
- `GET /api/admin/providers` — list all providers with status (enabled, key configured, health, last tested).
- `POST /api/admin/providers/{provider}/key` — add/update API key (encrypted with Fernet, masked response).
- `DELETE /api/admin/providers/{provider}/key` — remove key.
- `POST /api/admin/providers/{provider}/test` — health check.
- `POST /api/admin/providers/{provider}/toggle` — enable/disable provider.

## Frontend UI
- **Not yet implemented.** The admin dashboard (`frontend/admin/index.html`) has tabs for orgs, users, plans, billing, numbers, voice AI, partners, support, webhooks, governance, health, integrations, settings.
- Provider management UI needs to be added as a new tab or section in the admin dashboard.
- All backend endpoints are ready and tested (return 200).

## Known providers (11)
- Deepgram, AssemblyAI, ElevenLabs, Fish Audio, Smallest AI, Inworld, Kokoro Local, Piper Local, Google Cloud, Azure Speech, Whisper Local.

## Security
- All endpoints require `require_superadmin`.
- Keys encrypted at rest; masked in responses (`••••last4`).
- No secrets in logs or frontend.

## Production blockers
- Frontend UI not built; admin can use endpoints via API but no dashboard interface.
- No usage/error statistics displayed yet (backend tracking exists as stub).
- No routing priority or fallback configuration UI.
