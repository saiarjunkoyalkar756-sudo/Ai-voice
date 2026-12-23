"""Sarvam AI TTS provider (Bulbul v3 REST + language-divided voice catalog + health check)."""
from __future__ import annotations

import base64
import os
import time
from typing import Any, Dict, List, Optional

import httpx

from providers.base.tts_provider import BaseTTSProvider
from providers.manager.usage_tracker import record_usage

_SARVAM_V3_VOICES: List[Dict[str, Any]] = [
    # --- Telugu (te-IN) — Primary ---
    {"id": "kavya", "code": "V01", "name": "Kavya", "display_name": "Kavya · Natural Telugu", "language": "te-IN", "also_speaks": ["te-IN", "hi-IN", "en-IN"], "gender": "female", "mood": "Warm", "tier": "premium", "recommended": True, "badge": "Best for Telugu", "description": "Great Telugu · Warm & natural conversational"},
    {"id": "kavitha", "code": "V02", "name": "Kavitha", "display_name": "Kavitha · Clear Telugu", "language": "te-IN", "also_speaks": ["te-IN", "en-IN"], "gender": "female", "mood": "Professional", "tier": "premium", "recommended": True, "badge": "Voicely Special", "description": "Great Telugu · Professional receptionist"},
    {"id": "mani", "code": "V03", "name": "Mani", "display_name": "Mani · Confident Telugu", "language": "te-IN", "also_speaks": ["te-IN", "hi-IN", "en-IN"], "gender": "male", "mood": "Confident", "tier": "premium", "recommended": True, "badge": "Best for Telugu", "description": "Great Telugu · Confident sales & support"},
    {"id": "gokul", "code": "V04", "name": "Gokul", "display_name": "Gokul · Friendly Telugu", "language": "te-IN", "also_speaks": ["te-IN", "en-IN"], "gender": "male", "mood": "Friendly", "tier": "standard", "recommended": False, "badge": "", "description": "Great Telugu · Friendly everyday voice"},
    {"id": "vijay", "code": "V05", "name": "Vijay", "display_name": "Vijay · Steady Telugu", "language": "te-IN", "also_speaks": ["te-IN", "ta-IN", "en-IN"], "gender": "male", "mood": "Professional", "tier": "standard", "recommended": False, "badge": "", "description": "Great Telugu · Calm & clear"},

    # --- Hindi (hi-IN) — Primary ---
    {"id": "priya", "code": "V06", "name": "Priya", "display_name": "Priya · Natural Hindi", "language": "hi-IN", "also_speaks": ["hi-IN", "en-IN", "te-IN"], "gender": "female", "mood": "Warm", "tier": "premium", "recommended": True, "badge": "Best for Hindi", "description": "Great Hindi · Warm & lifelike"},
    {"id": "aditya", "code": "V07", "name": "Aditya", "display_name": "Aditya · Confident Hindi", "language": "hi-IN", "also_speaks": ["hi-IN", "en-IN"], "gender": "male", "mood": "Confident", "tier": "premium", "recommended": True, "badge": "Voicely Special", "description": "Great Hindi · Clear executive tone"},
    {"id": "shreya", "code": "V08", "name": "Shreya", "display_name": "Shreya · Friendly Hindi", "language": "hi-IN", "also_speaks": ["hi-IN", "en-IN", "mr-IN"], "gender": "female", "mood": "Friendly", "tier": "standard", "recommended": False, "badge": "", "description": "Great Hindi · Friendly & upbeat"},
    {"id": "shubh", "code": "V09", "name": "Shubh", "display_name": "Shubh · Calm Hindi", "language": "hi-IN", "also_speaks": ["hi-IN", "en-IN"], "gender": "male", "mood": "Professional", "tier": "standard", "recommended": False, "badge": "", "description": "Great Hindi · Steady support voice"},

    # --- English India (en-IN) — Primary ---
    {"id": "ritu", "code": "V10", "name": "Ritu", "display_name": "Ritu · Indian English", "language": "en-IN", "also_speaks": ["en-IN", "hi-IN", "te-IN"], "gender": "female", "mood": "Professional", "tier": "premium", "recommended": True, "badge": "Best for English", "description": "Great Indian English · Crisp & natural"},
    {"id": "rohan", "code": "V11", "name": "Rohan", "display_name": "Rohan · Indian English", "language": "en-IN", "also_speaks": ["en-IN", "hi-IN"], "gender": "male", "mood": "Confident", "tier": "premium", "recommended": True, "badge": "Voicely Special", "description": "Great Indian English · Confident advisor"},
    {"id": "ishita", "code": "V12", "name": "Ishita", "display_name": "Ishita · Warm English", "language": "en-IN", "also_speaks": ["en-IN", "hi-IN"], "gender": "female", "mood": "Warm", "tier": "standard", "recommended": False, "badge": "", "description": "Great Indian English · Warm reception"},
    {"id": "dev", "code": "V13", "name": "Dev", "display_name": "Dev · Clear English", "language": "en-IN", "also_speaks": ["en-IN", "hi-IN"], "gender": "male", "mood": "Friendly", "tier": "standard", "recommended": False, "badge": "", "description": "Great Indian English · Friendly & clear"},

    # --- Other Languages ---
    {"id": "shruti", "code": "V14", "name": "Shruti", "display_name": "Shruti · Natural Tamil", "language": "ta-IN", "also_speaks": ["ta-IN", "en-IN"], "gender": "female", "mood": "Warm", "tier": "premium", "recommended": True, "badge": "Best for Tamil", "description": "Great Tamil · Warm conversational"},
    {"id": "anand", "code": "V15", "name": "Anand", "display_name": "Anand · Clear Tamil", "language": "ta-IN", "also_speaks": ["ta-IN", "en-IN"], "gender": "male", "mood": "Professional", "tier": "standard", "recommended": False, "badge": "", "description": "Great Tamil · Professional tone"},
    {"id": "suhani", "code": "V16", "name": "Suhani", "display_name": "Suhani · Natural Kannada", "language": "kn-IN", "also_speaks": ["kn-IN", "en-IN"], "gender": "female", "mood": "Friendly", "tier": "premium", "recommended": True, "badge": "Best for Kannada", "description": "Great Kannada · Friendly & clear"},
    {"id": "varun", "code": "V17", "name": "Varun", "display_name": "Varun · Steady Kannada", "language": "kn-IN", "also_speaks": ["kn-IN", "en-IN"], "gender": "male", "mood": "Confident", "tier": "standard", "recommended": False, "badge": "", "description": "Great Kannada · Confident tone"},
    {"id": "pooja", "code": "V18", "name": "Pooja", "display_name": "Pooja · Natural Malayalam", "language": "ml-IN", "also_speaks": ["ml-IN", "en-IN"], "gender": "female", "mood": "Warm", "tier": "premium", "recommended": True, "badge": "Best for Malayalam", "description": "Great Malayalam · Warm & natural"},
    {"id": "rahul", "code": "V19", "name": "Rahul", "display_name": "Rahul · Clear Malayalam", "language": "ml-IN", "also_speaks": ["ml-IN", "en-IN"], "gender": "male", "mood": "Professional", "tier": "standard", "recommended": False, "badge": "", "description": "Great Malayalam · Professional"},
    {"id": "neha", "code": "V20", "name": "Neha", "display_name": "Neha · Natural Marathi", "language": "mr-IN", "also_speaks": ["mr-IN", "hi-IN", "en-IN"], "gender": "female", "mood": "Friendly", "tier": "premium", "recommended": True, "badge": "Best for Marathi", "description": "Great Marathi · Natural & clear"},
    {"id": "amit", "code": "V21", "name": "Amit", "display_name": "Amit · Steady Marathi", "language": "mr-IN", "also_speaks": ["mr-IN", "hi-IN"], "gender": "male", "mood": "Confident", "tier": "standard", "recommended": False, "badge": "", "description": "Great Marathi · Steady tone"},
    {"id": "rupali", "code": "V22", "name": "Rupali", "display_name": "Rupali · Natural Gujarati", "language": "gu-IN", "also_speaks": ["gu-IN", "hi-IN", "en-IN"], "gender": "female", "mood": "Warm", "tier": "standard", "recommended": True, "badge": "Best for Gujarati", "description": "Great Gujarati · Warm & clear"},
    {"id": "tanya", "code": "V23", "name": "Tanya", "display_name": "Tanya · Natural Bengali", "language": "bn-IN", "also_speaks": ["bn-IN", "hi-IN", "en-IN"], "gender": "female", "mood": "Warm", "tier": "standard", "recommended": True, "badge": "Best for Bengali", "description": "Great Bengali · Warm & expressive"},
    {"id": "simran", "code": "V24", "name": "Simran", "display_name": "Simran · Natural Punjabi", "language": "pa-IN", "also_speaks": ["pa-IN", "hi-IN", "en-IN"], "gender": "female", "mood": "Friendly", "tier": "standard", "recommended": True, "badge": "Best for Punjabi", "description": "Great Punjabi · Friendly & bright"},
]


class SarvamTTSProvider(BaseTTSProvider):
    name = "sarvam"

    def __init__(self, api_key: Optional[str] = None) -> None:
        super().__init__(api_key or os.environ.get("SARVAM_API_KEY"))

    def supported_languages(self) -> List[str]:
        return ["te-IN", "hi-IN", "en-IN", "ta-IN", "kn-IN", "ml-IN", "mr-IN", "gu-IN", "bn-IN", "pa-IN"]

    def list_voices(self) -> List[Dict[str, Any]]:
        return [dict(v) for v in _SARVAM_V3_VOICES]

    def generate(self, text: str, voice: Optional[str] = None, language: str = "en-IN") -> bytes:
        if not self.api_key or not text:
            return b""
        t0 = time.monotonic()
        lang_code = language if "-" in language else f"{language}-IN"
        speaker = voice or "kavya"
        # Map legacy v2 speaker names to valid bulbul:v3 speakers so old agents keep working
        legacy_map = {
            "manisha": "kavya",
            "anushka": "priya",
            "abhilash": "aditya",
            "arya": "ritu",
            "karun": "rohan",
            "vidya": "shruti",
            "hitesh": "varun",
        }
        speaker = legacy_map.get(speaker.lower(), speaker)
        try:
            r = httpx.post(
                "https://api.sarvam.ai/text-to-speech",
                headers={"api-subscription-key": self.api_key, "Content-Type": "application/json"},
                json={
                    "text": text[:500],
                    "target_language_code": lang_code,
                    "speaker": speaker,
                    "model": "bulbul:v3",
                },
                timeout=15.0,
            )
            if r.status_code == 200:
                audios = (r.json() or {}).get("audios") or []
                if audios:
                    record_usage(self.name, "tts", len(text), latency_ms=int((time.monotonic() - t0) * 1000))
                    return base64.b64decode(audios[0])
            elif r.status_code in (401, 402, 403):
                raise RuntimeError(f"Sarvam TTS failed ({r.status_code}): insufficient credits or invalid credentials")
        except RuntimeError:
            raise
        except Exception:
            pass
        return b""

    def health_check(self) -> bool:
        if not self.api_key:
            return False
        try:
            r = httpx.post(
                "https://api.sarvam.ai/text-to-speech",
                headers={"api-subscription-key": self.api_key, "Content-Type": "application/json"},
                json={"text": "hi", "target_language_code": "en-IN", "speaker": "kavya", "model": "bulbul:v3"},
                timeout=8.0,
            )
            return r.status_code == 200
        except Exception:
            return False
