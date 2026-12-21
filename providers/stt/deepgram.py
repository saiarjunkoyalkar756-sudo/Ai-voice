"""Deepgram STT provider (real REST integration, requires DEEPGRAM_API_KEY)."""
from __future__ import annotations
import os
import httpx
from providers.base.stt_provider import BaseSTTProvider


class DeepgramSTTProvider(BaseSTTProvider):
    name = "deepgram"
    supports_streaming = False
    BASE_URL = "https://api.deepgram.com/v1/listen"

    def __init__(self) -> None:
        super().__init__(api_key=os.environ.get("DEEPGRAM_API_KEY", "").strip() or None)

    def transcribe(self, audio_bytes: bytes, language: str = "en") -> str:
        if not self.api_key:
            return ""
        try:
            params = {"model": "nova-2", "language": language, "smart_format": "true"}
            headers = {"Authorization": f"Token {self.api_key}", "Content-Type": "audio/wav"}
            with httpx.Client(timeout=30.0) as client:
                resp = client.post(self.BASE_URL, params=params, headers=headers, content=audio_bytes)
                resp.raise_for_status()
                data = resp.json()
                # Deepgram response shape: results.channels[0].alternatives[0].transcript
                try:
                    return data["results"]["channels"][0]["alternatives"][0]["transcript"]
                except (KeyError, IndexError, TypeError):
                    return ""
        except Exception:
            return ""

    async def stream_transcribe(self, audio_stream, language: str = "en"):
        # Streaming requires WebSocket; not implemented in this pass.
        return
        yield ""

    def supported_languages(self) -> list[str]:
        return ["en", "es", "fr", "de", "hi", "ja", "ko", "pt", "ru", "tr", "zh", "nl", "it"]

    def health_check(self) -> bool:
        if not self.api_key:
            return False
        try:
            with httpx.Client(timeout=5.0) as client:
                resp = client.get("https://api.deepgram.com/v1/projects", headers={"Authorization": f"Token {self.api_key}"})
                return resp.status_code == 200
        except Exception:
            return False
