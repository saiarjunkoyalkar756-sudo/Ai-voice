"""Google Cloud TTS provider (optional, requires GOOGLE_APPLICATION_CREDENTIALS or GOOGLE_API_KEY)."""
from __future__ import annotations
import os
from providers.base.tts_provider import BaseTTSProvider


class GoogleCloudTTSProvider(BaseTTSProvider):
    name = "google_cloud"

    def __init__(self) -> None:
        super().__init__(api_key=os.environ.get("GOOGLE_API_KEY", "").strip() or None)

    def generate(self, text: str, voice: str = "default", **kwargs) -> bytes:
        return b""

    async def stream_generate(self, text: str, voice: str = "default", **kwargs):
        return
        yield b""

    def list_voices(self) -> list[dict[str, str]]:
        return []

    def supported_languages(self) -> list[str]:
        return ["en", "es", "fr", "de", "hi", "ja", "ko", "pt", "ru", "zh", "nl", "it"]

    def health_check(self) -> bool:
        return bool(self.api_key)
