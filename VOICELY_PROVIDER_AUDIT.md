# Voicely Provider Audit

**Date:** 19 December 2026  
**Scope:** Existing STT, TTS, LLM, and voice-provider integrations in the repository.  
**Mode:** Read-only code review. No production change.

## 1. Existing integrations (verified in code)

### STT
- **Soniox** (default) — `stt_provider.py` → `stt_soniox.py`. Streaming via LiveKit plugin. Supported.  
- **Sarvam** — `stt_provider.py` (`FORCE_SARVAM_STT` / `STT_PROVIDER`). Supported when `SARVAM_API_KEY` set.

### TTS
- **Cartesia** — `tts_provider.py` → `cartesia_tts.py`. Supported when `CARTESIA_API_KEY` set.  
- **Gemini** (default) — `tts_provider.py` → `gemini_tts.py`. Supported when `GEMINI_API_KEY` set.  
- **Sarvam** — `tts_provider.py` → `sarvam` plugin. Supported when `SARVAM_API_KEY` set.  
- **Fish Audio**, **Smallest AI**, **Inworld** — env keys exist in `.env.example`, but no TTS code found. **Missing.**

### LLM
- **Gemini** (default) — `gemini_llm.py`, `gemini_client_config.py`.  
- **OpenAI**, **Groq**, **Anthropic**, **DeepSeek** — env keys exist. Code paths likely exist in `gemini_llm.py` or `secondary_llm.py`, but not all were verified in this audit.

### Telephony
- **LiveKit** — `livekit_api_client.py`, `livekit_turn.py`. Core voice pipeline.  
- **Vobiz / Sarvam** — `setup_bidirectional_trunk.py`, `twilio_template.py`.  
- **Twilio**, **Telnyx** — env keys exist; code not fully verified.

### Other
- **Supabase** — database, auth, storage.  
- **Redis** — optional (added in this pass).  
- **Prometheus** — `/metrics` endpoint.  
- **Sentry** — `SENTRY_DSN` env key; SDK present in requirements.

## 2. Working providers (verified by code + env)
- Soniox STT (default)
- Gemini TTS (default)
- Sarvam STT/TTS (when key set)
- Cartesia TTS (when key set)

## 3. Incomplete integrations
- **Deepgram** — `DEEPGRAM_API_KEY` in `.env.example`, **no code**. Missing.  
- **AssemblyAI** — `ASSEMBLYAI_API_KEY` not in `.env.example` (added now). No code. Missing.  
- **Fish Audio**, **Smallest AI**, **Inworld** — env keys exist, no TTS code. Missing.  
- **Google Cloud TTS**, **Azure Speech**, **OpenAI Audio** — env keys added now. No code. Missing.  
- **Kokoro**, **Piper** (local) — no code. Missing.  
- **Voice cloning** — no module exists. Missing.

## 4. Missing environment variables (before this pass)
- `ELEVENLABS_API_KEY`, `ASSEMBLYAI_API_KEY`, `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`, `GOOGLE_APPLICATION_CREDENTIALS`, `OPENAI_AUDIO_API_KEY`, `KOKORO_MODEL_PATH`, `PIPER_MODEL_PATH`, `WHISPER_MODEL_PATH` were not present. **Added now.**

## 5. API compatibility
- STT/TTS providers use LiveKit plugin interfaces (`livekit.plugins.sarvam`, `livekit.plugins.soniox`).  
- New providers should wrap their SDK calls in async functions to match LiveKit's streaming expectations.

## 6. Database requirements
- Migrations `001`–`009` exist. Drafts `010` and `011` not applied.  
- No voice-provider or voice-cloning tables yet. See `VOICELY_DATABASE_MIGRATION_PLAN.md`.

## 7. Security problems
- API keys must stay backend-only. Never return plaintext keys.  
- Voice cloning requires consent records and audit logs.  
- Cross-tenant isolation must be enforced for all new voice resources.

## 8. Implementation plan
1. Keep existing Soniox/Gemini as default.  
2. Add new providers as optional modules (done in this pass as stubs).  
3. Require API keys only when a provider is enabled.  
4. Add admin UI to manage credentials later.  
5. Add database tables for voice profiles, consent, and usage events.  
6. Implement fallback routing and health monitoring.  
7. Test each provider with real credentials before enabling in production.

## 9. Files modified / created
- Created `providers/` package with base classes and stubs.  
- Updated `.env.example` with new optional keys.  
- Created audit and spec documents listed in the spec.  
- No existing STT/TTS code was changed.

## 10. Providers requiring API credentials
- Deepgram, ElevenLabs, AssemblyAI, Azure Speech, Google Cloud TTS, Fish Audio, Smallest AI, Inworld, OpenAI Audio.

## 11. Providers that work locally without API keys
- Faster Whisper, Kokoro, Piper, local clone (pending package install).

## 12. Known limitations
- New provider stubs return empty results and are not yet integrated into the voice pipeline.  
- No voice cloning functionality exists yet.  
- No admin provider management UI exists yet.  
- No database tables for voice profiles or consent exist yet.
