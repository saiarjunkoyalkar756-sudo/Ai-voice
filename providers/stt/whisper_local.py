"""Faster-Whisper local STT provider (no API key needed, requires faster-whisper package)."""
from __future__ import annotations
import os
from providers.base.stt_provider import BaseSTTProvider


class WhisperLocalSTTProvider(BaseSTTProvider):
    name = "whisper_local"

    def __init__(self) -> None:
        super().__init__(api_key=None)

    def transcribe(self, audio_bytes: bytes, language: str = "en") -> str:
        return ""

    async def stream_transcribe(self, audio_stream, language: str = "en"):
        return
        yield ""

    def supported_languages(self) -> list[str]:
        return ["en", "es", "fr", "de", "hi", "ja", "ko", "pt", "ru", "tr", "zh", "nl", "it", "pl", "ar", "uk"]

    def health_check(self) -> bool:
        try:
            import faster_whisper  # noqa: F401
            return True
        except Exception:
            return False
