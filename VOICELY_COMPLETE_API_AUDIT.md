# VOICELY COMPLETE API AUDIT

**Date:** 2026-12-19  
**Branch:** `fix/audit-remediation`

## Provider & Integration Matrix

| Provider | Key Configured | Authentication | Functional Test | UI Connected | Status |
|---|---|---|---|---|---|
| **Gemini (LLM)** | Yes (`GEMINI_API_KEY`) | PASS | PARTIAL (transient `503` high demand on `gemini-flash-latest`) | Yes (Admin & Agents) | **PARTIAL** |
| **Groq (LLM)** | Yes (`GROQ_API_KEY`) | PASS (`200 /models`) | PARTIAL (re-pointed to `openai/gpt-oss-20b`) | Yes (Admin) | **PARTIAL** |
| **OpenAI (LLM)** | No (`OPENAI_API_KEY`) | NOT CONFIGURED | NOT TESTED (mocked in unit tests) | Yes (Admin) | **NOT CONFIGURED** |
| **Anthropic (LLM)** | No (`ANTHROPIC_API_KEY`) | NOT CONFIGURED | NOT TESTED | Yes (Admin) | **NOT CONFIGURED** |
| **DeepSeek (LLM)** | No (`DEEPSEEK_API_KEY`) | NOT CONFIGURED | NOT TESTED | Yes (Admin) | **NOT CONFIGURED** |
| **Deepgram (STT)** | Yes (`DEEPGRAM_API_KEY`) | PASS (`200 /projects`) | PASS (`'Hello. Welcome to Voicely AI.'`) | Yes (Admin) | **PASS** |
| **AssemblyAI (STT)** | Yes (`ASSEMBLYAI_API_KEY`) | PASS (`200 /transcript`) | PASS (`'Hello, welcome to Voice AI.'`) | Yes (Admin) | **PASS** |
| **Sarvam AI (STT)** | Yes (`SARVAM_API_KEY`) | PASS | PASS (`'Hello, welcome to Voicely AI.'`) | Yes (Admin & Agents) | **PASS** |
| **Soniox (STT)** | Yes (`SONIOX_API_KEY`) | PASS (`200 /files`) | PARTIAL (MP3 returned empty; real-time WS active) | Yes (Admin & Agents) | **PARTIAL** |
| **ElevenLabs (TTS)** | Yes (`ELEVENLABS_API_KEY`) | PASS (`200 /voices`, 21 voices) | PASS (`30,972` bytes audio) | Yes (Admin & Voice Studio) | **PASS** |
| **Cartesia (TTS)** | Yes (`CARTESIA_API_KEY`) | PASS (`200 /voices`) | PARTIAL (REST bytes voice ID updated; LiveKit plugin active) | Yes (Admin & Agents) | **PARTIAL** |
| **Fish Audio (TTS)** | Yes (`FISH_AUDIO_API_KEY`) | PARTIAL (`health_check` false) | PASS (`47,229` bytes generated) | Yes (Admin) | **PARTIAL** |
| **Sarvam AI (TTS)** | Yes (`SARVAM_API_KEY`) | PARTIAL | PARTIAL (updated to `bulbul:v3` + `kavya`) | Yes (Admin & Agents) | **PARTIAL** |
| **Smallest AI (TTS)** | Yes (`SMALLEST_API_KEY`) | FAIL (`health=False`) | FAIL (`0` bytes) | Yes (Admin) | **FAIL** |
| **Inworld (TTS)** | Yes (`INWORLD_API_KEY`) | FAIL (`health=False`) | FAIL (`0` bytes) | Yes (Admin) | **FAIL** |
| **Exotel (Telephony)** | Partial (`API_KEY`/`TOKEN` set; `ACCOUNT_SID` & `CALLER_ID` empty) | PARTIAL (`400 Account SID missing`) | Mocked E2E PASS | Yes (Telephony API) | **PARTIAL** |
| **Twilio / Telnyx / LiveKit** | Yes | PASS (`200`) | Mocked / LiveKit SIP | Yes (CRM & Admin) | **PASS** |
| **Resend (Email)** | Yes (`RESEND_API_KEY`) | PASS (`200 /domains`, 0 domains) | Mocked E2E PASS (`email_service.py`) | Backend Auth/Contact | **PARTIAL** |
| **Meta WhatsApp Cloud** | No (`META_WHATSAPP_*` unset) | NOT CONFIGURED | Mocked E2E PASS (`backend/whatsapp_cloud.py`) | API v2 Ready | **NOT CONFIGURED** |
| **Razorpay (Billing)** | Yes (`rzp_test_*`) | PASS (`200 /orders`) | Test Mode Modal + Sub Mock PASS | Yes (CRM & Admin) | **PARTIAL** (`RAZORPAY_WEBHOOK_SECRET` missing) |
| **Stripe (Billing)** | No (`STRIPE_*` unset) | NOT CONFIGURED | Mocked E2E PASS | Yes (CRM & Admin) | **NOT CONFIGURED** |
| **Google Calendar** | Partial (`CAL_API_KEY` Cal.com `410`; GCal OAuth per-org implemented) | NOT CONFIGURED | Mocked / Local PASS | Backend Tools | **PARTIAL** |
| **Twenty CRM** | No (`TWENTY_API_KEY` unset) | NOT CONFIGURED | Unit Tested | `integrations` CRUD | **NOT CONFIGURED** |
