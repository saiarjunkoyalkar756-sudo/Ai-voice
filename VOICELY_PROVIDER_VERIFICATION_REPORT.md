# Voicely Provider Verification Report

**Date:** 19 December 2026  
**Scope:** Verification of newly added provider integrations.

## Providers with real HTTP code
| Provider | Type | HTTP Calls | Health Check | Mocked Tests | Real API Tested |
|---|---|---|---|---|---|
| Deepgram | STT | POST /v1/listen (pre-recorded) | GET /v1/projects | Yes (15 tests total) | No (no real key) |
| AssemblyAI | STT | POST /v2/upload, POST /v2/transcript, GET /v2/transcript/{id} | GET /v2/transcript | Yes | No (no real key) |
| ElevenLabs | TTS | POST /v1/text-to-speech/{voice_id} | GET /v1/user | Yes | No (no real key) |
| Fish Audio | TTS | POST /v1/tts | GET /v1/voices | Yes | No (no real key) |
| Smallest AI | TTS | POST /v1/tts | GET /v1/voices | Yes | No (no real key) |
| Inworld | TTS | POST /v1/text-to-speech | GET /v1/voices | Yes | No (no real key) |

## Providers still stubs (no HTTP calls)
- Kokoro TTS (local)
- Piper TTS (local)
- Google Cloud TTS
- Azure Speech TTS
- Whisper Local STT

## Mock test results
- `tests/test_provider_http.py` → 15 passed.
- All provider modules are import-safe when no API keys are set.
- `health_check()` returns `False` when no key configured.
- `transcribe()` / `generate()` return empty strings/bytes when no key configured.
- Provider routing via `provider_router.route_stt()` returns first available provider.

## Real API test evidence
- **None.** No real API keys are available in the development environment. All health checks with fake keys return False (API returns 401/403). No live audio was transcribed or generated.

## Production blockers
- Real API keys required for live verification.
- Streaming not implemented for any new provider.
- No usage tracking wired to real calls.
- No LiveKit pipeline integration for new providers.
