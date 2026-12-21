# Voicely Provider Architecture

## Overview
Voicely uses a modular provider architecture under `providers/`. Each provider implements a standard interface. Providers are discovered lazily based on environment variables and health checks.

## Directory structure
```
providers/
  base/          # STT, TTS, voice-clone interfaces
  stt/           # Soniox, Sarvam, Deepgram, AssemblyAI, Whisper local
  tts/           # Cartesia, Gemini, Sarvam, Deepgram, ElevenLabs, Fish Audio, Smallest AI, Inworld, Kokoro, Piper, Google, Azure
  cloning/       # ElevenLabs, Cartesia, Fish Audio, local clone
  manager/       # registry, router, fallback, health, usage
```

## Interfaces
- **STT:** `transcribe()`, `stream_transcribe()`, `supported_languages()`, `health_check()`
- **TTS:** `generate()`, `stream_generate()`, `list_voices()`, `supported_languages()`, `health_check()`
- **Voice clone:** `create_voice()`, `verify_voice()`, `preview_voice()`, `delete_voice()`, `get_voice_status()`

## Provider management
- `providers/manager/provider_registry.py` discovers available providers.  
- `providers/manager/provider_router.py` selects a provider for a request.  
- `providers/manager/fallback_manager.py` tries the next provider on failure.  
- `providers/manager/health_monitor.py` checks provider status.  
- `providers/manager/usage_tracker.py` records usage.

## Existing integration
The existing `stt_provider.py` and `tts_provider.py` remain unchanged. The new `providers/` package is additive and does not replace them.

## Default behaviour
- Default STT: Soniox.  
- Default TTS: Gemini.  
- New providers are disabled until their API key is set and a health check passes.

## Safety rules
- Never auto-switch to a paid provider.  
- Never expose API keys to the frontend.  
- Disable providers gracefully when credentials are missing.
