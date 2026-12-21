"""Cartesia TTS provider (REST bytes + voice listing + health check)."""
from __future__ import annotations

import os
import time
from typing import Any, Dict, List, Optional

import httpx

from providers.base.tts_provider import BaseTTSProvider
from providers.manager.usage_tracker import record_usage


class CartesiaTTSProvider(BaseTTSProvider):
    name = "cartesia"
    default_voice = "faf0731e-dfb9-4cfc-8119-259a79b27e12"

    def __init__(self, api_key: Optional[str] = None) -> None:
        super().__init__(api_key or os.environ.get("CARTESIA_API_KEY"))

    def supported_languages(self) -> List[str]:
        return ["en", "hi", "es", "fr", "de"]

    def list_voices(self) -> List[Dict[str, Any]]:
        if not self.api_key:
            return []
        try:
            r = httpx.get(
                "https://api.cartesia.ai/voices",
                headers={"X-API-Key": self.api_key, "Cartesia-Version": "2024-06-10"},
                timeout=10.0,
            )
            if r.status_code == 200:
                data = r.json()
                return data if isinstance(data, list) else data.get("voices", [])
        except Exception:
            pass
        return []

    def generate(self, text: str, voice: Optional[str] = None, language: str = "en") -> bytes:
        if not self.api_key or not text:
            return b""
        t0 = time.monotonic()
        vid = voice or self.default_voice
        try:
            if not voice:
                voices = self.list_voices()
                if voices and isinstance(voices[0], dict) and voices[0].get("id"):
                    vid = str(voices[0]["id"])
            r = httpx.post(
                "https://api.cartesia.ai/tts/bytes",
                headers={
                    "X-API-Key": self.api_key,
                    "Cartesia-Version": "2024-06-10",
                    "Content-Type": "application/json",
                },
                json={
                    "model_id": os.environ.get("CARTESIA_TTS_MODEL", "sonic-latest"),
                    "transcript": text,
                    "voice": {"mode": "id", "id": vid},
                    "output_format": {"container": "mp3", "bit_rate": 128000, "sample_rate": 44100},
                },
                timeout=15.0,
            )
            if r.status_code == 200:
                record_usage(self.name, "tts", len(text), latency_ms=int((time.monotonic() - t0) * 1000))
                return r.content
        except Exception:
            pass
        return b""

    def health_check(self) -> bool:
        if not self.api_key:
            return False
        try:
            r = httpx.get(
                "https://api.cartesia.ai/voices",
                headers={"X-API-Key": self.api_key, "Cartesia-Version": "2024-06-10"},
                timeout=8.0,
            )
            return r.status_code == 200
        except Exception:
            return False
