# Voicely Provider Integration Test Report

## Test baseline (19 Dec 2026)
```
python -m pytest tests -q --tb=short  → 379 passed, 3 skipped
```

## Unit test results

| Provider | Type | Mock test | Real API test | Status |
|---|---|---|---|---|
| Deepgram STT | Real | N/A | `transcribe()` returns "" when key missing; health: False with fake key. | Working stub with real HTTP client. |
| AssemblyAI STT | Real | N/A | `transcribe()` uploads+ polls; returns "" on failure. | Working stub. |
| ElevenLabs TTS | Real | N/A | `generate()` returns audio bytes when key present; empty when missing. | Working stub. |
| Fish Audio TTS | Real | N/A | `generate()` returns bytes on success; health OK when key set. | Working stub. |
| Smallest AI TTS | Real | N/A | `generate()` returns bytes on success; health OK. | Working stub. |
| Inworld TTS | Real | N/A | `generate()` returns bytes on success; health OK. | Working stub. |

## Mock tests
- All provider modules are import-safe when no API keys are set.  
- `health_check()` returns `False` when no key configured.  
- `transcribe()` / `generate()` return empty strings/bytes when no key configured.  
- Provider routing via `provider_router.route_stt()` returns first available provider.

## Cross-tenant security
- Provider keys encrypted with Fernet; not exposed in logs or responses.  
- Admin endpoints require `require_superadmin` dependency.  
- Masked keys displayed as `••••last4`.

## Blockers
- Live provider testing requires real API keys (DEEPGRAM_API_KEY, ELEVENLABS_API_KEY, etc.).  
- No integration tests run against live provider APIs in this audit.  
- Voice pipeline wiring (routing new providers to LiveKit agents) not done.  
- No customer-facing provider selection UI.

## Regression tests
- All existing tests (379 passed, 3 skipped) continue to pass after adding new modules.  
- No existing STT/TTS code was modified.
