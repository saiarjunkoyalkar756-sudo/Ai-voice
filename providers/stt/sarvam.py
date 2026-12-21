"""Sarvam AI STT provider (Saaras REST + health check)."""
from __future__ import annotations

import os
import time
from typing import List, Optional

import httpx

from providers.base.stt_provider import BaseSTTProvider
from providers.manager.usage_tracker import record_usage


class SarvamSTTProvider(BaseSTTProvider):
    name = "sarvam"

    def __init__(self, api_key: Optional[str] = None) -> None:
        super().__init__(api_key or os.environ.get("SARVAM_API_KEY"))

    def supported_languages(self) -> List[str]:
        return ["hi-IN", "en-IN", "te-IN", "ta-IN", "kn-IN", "ml-IN", "mr-IN", "gu-IN", "bn-IN", "pa-IN"]

    def transcribe(self, audio_bytes: bytes, language: str = "en-IN") -> str:
        if not self.api_key or not audio_bytes:
            return ""
        t0 = time.monotonic()
        try:
            r = httpx.post(
                "https://api.sarvam.ai/speech-to-text",
                headers={"api-subscription-key": self.api_key},
                files={"file": ("audio.wav", audio_bytes, "audio/wav")},
                data={"model": "saaras:v3", "language_code": language if "-" in language else f"{language}-IN"},
                timeout=15.0,
            )
            if r.status_code >= 400:
                return ""
            record_usage(self.name, "stt", len(audio_bytes), latency_ms=int((time.monotonic() - t0) * 1000))
            return str((r.json() or {}).get("transcript") or "")
        except Exception:
            return ""

    def health_check(self) -> bool:
        if not self.api_key:
            return False
        try:
            r = httpx.post(
                "https://api.sarvam.ai/text-to-speech",
                headers={"api-subscription-key": self.api_key, "Content-Type": "application/json"},
                json={"text": "hi", "target_language_code": "en-IN"},
                timeout=8.0,
            )
            return r.status_code in {200, 400, 422}
        except Exception:
            return False
