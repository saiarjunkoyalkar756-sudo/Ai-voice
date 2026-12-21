# Voicely Environment Setup Guide

## Getting started
1. Copy `.env.example` to `.env`.  
2. Set required keys (JWT_SECRET, LIVEKIT_URL, LIVEKIT_API_KEY, LIVEKIT_API_SECRET, etc.).  
3. The application will start without optional provider keys.

## Optional speech provider keys (add to `.env`)
```
# STT providers
DEEPGRAM_API_KEY=
ASSEMBLYAI_API_KEY=

# TTS providers
ELEVENLABS_API_KEY=
AZURE_SPEECH_KEY=
AZURE_SPEECH_REGION=
GOOGLE_APPLICATION_CREDENTIALS=
OPENAI_AUDIO_API_KEY=

# Local providers (no key needed; just paths if using packages)
KOKORO_MODEL_PATH=
PIPER_MODEL_PATH=
WHISPER_MODEL_PATH=

# Voice cloning
ELEVENLABS_API_KEY=
CARTESIA_API_KEY=
FISH_AUDIO_API_KEY=
```

## Adding keys later
1. Obtain the key from the provider.  
2. Add the variable to `.env`.  
3. Restart the application.  
4. The provider becomes available in the Voice Studio and admin dashboard.  
5. Use the admin dashboard to enable/disable and test the connection.

## Important
- Do not overwrite existing credentials.  
- Do not commit `.env` to version control.  
- The app must start even when all optional keys are missing.  
- If a key is invalid, the provider is disabled and logged; no crash.
