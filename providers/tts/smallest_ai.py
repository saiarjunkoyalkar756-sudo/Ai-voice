"""Smallest AI TTS provider (real REST integration, requires SMALLEST_API_KEY)."""
from __future__ import annotations
import os
import httpx
from providers.base.tts_provider import BaseTTSProvider


class SmallestAITTSProvider(BaseTTSProvider):
    name = "smallest_ai"
    BASE_URL = "https://api.smallest.ai/v1/tts"

    def __init__(self) -> None:
        super().__init__(api_key=os.environ.get("SMALLEST_API_KEY", "").strip() or None)

    def generate(self, text: str, voice: str = "default", **kwargs) -> bytes:
        if not self.api_key:
            return b""
        try:
            headers = {"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"}
            payload = {"text": text, "voice": voice}
            with httpx.Client(timeout=30.0) as client:
                resp = client.post(self.BASE_URL, headers=headers, json=payload)
                resp.raise_for_status()
                return resp.content
        except Exception:
            return b""

    async def stream_generate(self, text: str, voice: str = "default", **kwargs):
        return
        yield b""

    def list_voices(self) -> list[dict[str, str]]:
        return []

    def supported_languages(self) -> list[str]:
        return ["en"]

    def health_check(self) -> bool:
        if not self.api_key:
            return False
        try:
            with httpx.Client(timeout=5.0) as client:
                resp = client.get("https://api.smallest.ai/v1/voices", headers={"Authorization": f"Bearer {self.api_key}"})
                return resp.status_code == 200
        except Exception:
            return False
