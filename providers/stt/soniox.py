"""Soniox STT provider (REST file transcription + health check)."""
from __future__ import annotations

import os
import time
from typing import Any, Dict, List, Optional

import httpx

from providers.base.stt_provider import BaseSTTProvider
from providers.manager.usage_tracker import record_usage


class SonioxSTTProvider(BaseSTTProvider):
    name = "soniox"

    def __init__(self, api_key: Optional[str] = None) -> None:
        super().__init__(api_key or os.environ.get("SONIOX_API_KEY"))

    def supported_languages(self) -> List[str]:
        return ["en", "hi", "te", "ta", "mr", "kn", "bn", "gu", "ml", "pa"]

    def transcribe(self, audio_bytes: bytes, language: str = "en") -> str:
        if not self.api_key or not audio_bytes:
            return ""
        t0 = time.monotonic()
        headers = {"Authorization": f"Bearer {self.api_key}"}
        try:
            up = httpx.post(
                "https://api.soniox.com/v1/files",
                headers=headers,
                files={"file": ("audio.wav", audio_bytes, "audio/wav")},
                timeout=15.0,
            )
            if up.status_code >= 400:
                return ""
            file_id = (up.json() or {}).get("id")
            if not file_id:
                return ""
            tr = httpx.post(
                "https://api.soniox.com/v1/transcriptions",
                headers=headers,
                json={"file_id": file_id, "model": "stt-async-v3", "language_hints": [language]},
                timeout=15.0,
            )
            if tr.status_code >= 400:
                return ""
            tid = (tr.json() or {}).get("id")
            if not tid:
                return ""
            for _ in range(15):
                poll = httpx.get(f"https://api.soniox.com/v1/transcriptions/{tid}", headers=headers, timeout=10.0)
                if poll.status_code == 200:
                    pdata = poll.json() or {}
                    if pdata.get("status") == "completed":
                        txt_r = httpx.get(f"https://api.soniox.com/v1/transcriptions/{tid}/transcript", headers=headers, timeout=10.0)
                        text = (txt_r.json() or {}).get("text", "") if txt_r.status_code == 200 else ""
                        record_usage(self.name, "stt", len(audio_bytes), latency_ms=int((time.monotonic() - t0) * 1000))
                        return str(text)
                    if pdata.get("status") == "error":
                        return ""
                time.sleep(0.5)
        except Exception:
            return ""
        return ""

    def health_check(self) -> bool:
        if not self.api_key:
            return False
        try:
            r = httpx.get("https://api.soniox.com/v1/files?limit=1", headers={"Authorization": f"Bearer {self.api_key}"}, timeout=8.0)
            return r.status_code == 200
        except Exception:
            return False
