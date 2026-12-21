# VOICELY PROVIDER VERIFICATION

**Date:** 2026-12-19  
**Scope:** `providers/` (`base`, `llm`, `stt`, `tts`, `cloning`, `manager`), `backend/providers/routes.py`, `frontend/admin/admin-ops.js`, `backend/voice_studio/routes.py`, `frontend/voice-studio.html`.

## Key Fixes Applied
- Fixed `providers/manager/provider_registry.py` class resolution bug (`_STT_MAP`, `_TTS_MAP`, `_LLM_MAP`, `_CLONE_MAP`) so multi-word providers (`AssemblyAISTTProvider`, `ElevenLabsTTSProvider`, `FishAudioTTSProvider`, `SmallestAITTSProvider`) resolve reliably.
- Added `providers/base/llm_provider.py` + `providers/llm/{gemini,groq,openai_provider,anthropic,deepseek}.py` with normalized `ProviderError`, retries, latency, and cost/usage tracking.
- Added `providers/stt/{soniox,sarvam}.py` and `providers/tts/{cartesia,sarvam}.py`.
- Upgraded `providers/manager/{usage_tracker,health_monitor,provider_router}.py`.
- Expanded `backend/providers/routes.py` (`/primary`, `/fallback`, `/usage`, `/errors`) and wired `frontend/admin/admin-ops.js` (`renderVoiceAITab`) to the AI Provider Control Center.
