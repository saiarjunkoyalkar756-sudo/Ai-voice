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
        return ["te", "hi", "en", "ta", "kn", "ml", "mr", "gu", "bn", "pa", "es", "fr", "de"]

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
                    "language": (language or "en").strip().lower().split("-")[0],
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

    def clone_voice(
        self,
        name: str,
        audio_bytes: bytes,
        filename: str = "sample.mp3",
        description: str = "",
        remove_background_noise: bool = True,
        language: str = "en",
    ) -> Dict[str, Any]:
        """Create an Instant Voice Clone via Cartesia POST /voices/clone."""
        if not self.api_key:
            raise RuntimeError("Cartesia credentials are not configured")
        if not audio_bytes:
            raise ValueError("Audio sample is empty")
        fname = filename or "sample.mp3"
        ext = ("." + fname.rsplit(".", 1)[-1].lower()) if "." in fname else ".mp3"
        mime_map = {
            ".mp3": "audio/mpeg",
            ".wav": "audio/wav",
            ".m4a": "audio/mp4",
            ".ogg": "audio/ogg",
            ".webm": "audio/webm",
        }
        mime = mime_map.get(ext, "audio/mpeg")
        lang_code = (language or "en").strip().lower().split("-")[0]
        r = httpx.post(
            "https://api.cartesia.ai/voices/clone",
            headers={"X-API-Key": self.api_key, "Cartesia-Version": "2024-06-10"},
            data={
                "name": name[:100],
                "description": (description or f"Voicely cloned voice: {name}")[:500],
                "language": lang_code,
            },
            files={"clip": (fname, audio_bytes, mime)},
            timeout=60.0,
        )
        if r.status_code not in (200, 201):
            raise RuntimeError(f"Cartesia voice clone failed ({r.status_code}): {r.text[:300]}")
        data = r.json()
        vid = data.get("id")
        if not vid:
            raise RuntimeError("Cartesia clone response missing voice id")
        return {"voice_id": str(vid), "name": data.get("name") or name, "provider": self.name}

    def delete_voice(self, voice_id: str) -> bool:
        if not self.api_key or not voice_id:
            return False
        try:
            r = httpx.delete(
                f"https://api.cartesia.ai/voices/{voice_id}",
                headers={"X-API-Key": self.api_key, "Cartesia-Version": "2024-06-10"},
                timeout=15.0,
            )
            return r.status_code in (200, 204)
        except Exception:
            return False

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
