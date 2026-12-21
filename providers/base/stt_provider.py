"""Base interface for Voicely STT providers.

All STT providers implement this interface. Implementations must be optional:
they should not require API keys at import time and must fail gracefully when
credentials are missing.
"""
from __future__ import annotations

from typing import Any, AsyncIterator, Protocol


class STTProvider(Protocol):
    """Standard interface for speech-to-text providers."""

    name: str
    """Provider name (e.g. 'soniox', 'deepgram', 'sarvam')."""

    def transcribe(self, audio_bytes: bytes, language: str = "en") -> str:
        """Transcribe a complete audio buffer to text."""
        ...

    async def stream_transcribe(self, audio_stream: AsyncIterator[bytes], language: str = "en") -> AsyncIterator[str]:
        """Stream transcription results."""
        ...

    def supported_languages(self) -> list[str]:
        """Return list of supported language codes."""
        ...

    def health_check(self) -> bool:
        """Return True if provider is configured and reachable."""
        ...


class BaseSTTProvider:
    """Default implementation with safe defaults."""

    name: str = "base"

    def __init__(self, api_key: str | None = None, **kwargs: Any) -> None:
        self.api_key = api_key
        self._kwargs = kwargs

    def transcribe(self, audio_bytes: bytes, language: str = "en") -> str:
        raise NotImplementedError("transcribe not implemented")

    async def stream_transcribe(self, audio_stream: AsyncIterator[bytes], language: str = "en") -> AsyncIterator[str]:
        raise NotImplementedError("stream_transcribe not implemented")
        yield ""

    def supported_languages(self) -> list[str]:
        return []

    def health_check(self) -> bool:
        return bool(self.api_key)
