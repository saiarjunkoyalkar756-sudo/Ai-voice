"""Kokoro TTS provider (local, no API key needed, requires kokoro_llm package)."""
from __future__ import annotations
import os
from providers.base.tts_provider import BaseTTSProvider


class KokoroTTSProvider(BaseTTSProvider):
    name = "kokoro_local"

    def __init__(self) -> None:
        super().__init__(api_key=None)

    def generate(self, text: str, voice: str = "default", **kwargs) -> bytes:
        return b""

    async def stream_generate(self, text: str, voice: str = "default", **kwargs):
        return
        yield b""

    def list_voices(self) -> list[dict[str, str]]:
        return []

    def supported_languages(self) -> list[str]:
        return ["en", "es", "fr", "de", "hi", "ja", "ko", "pt", "ru", "tr", "zh", "nl", "it", "pl"]

    def health_check(self) -> bool:
        try:
            import kokoro_llm  # noqa: F401
            return True
        except Exception:
            return False
