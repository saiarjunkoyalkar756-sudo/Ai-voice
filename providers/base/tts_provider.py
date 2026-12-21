"""Base interface for Voicely TTS providers.

All TTS providers implement this interface. Implementations must be optional:
they should not require API keys at import time and must fail gracefully when
credentials are missing.
"""
from __future__ import annotations
from typing import Any, Protocol


class TTSProvider(Protocol):
    """Standard interface for text-to-speech providers."""

    name: str
    """Provider name (e.g. 'cartesia', 'elevenlabs', 'sarvam')."""

    def generate(self, text: str, voice: str = "default", **kwargs: Any) -> bytes:
        """Generate speech from text and return audio bytes."""
        ...

    async def stream_generate(self, text: str, voice: str = "default", **kwargs: Any) -> AsyncIterator[bytes]:
        """Stream audio generation."""
        ...

    def list_voices(self) -> list[dict[str, str]]:
        """Return list of available voices with metadata."""
        ...

    def supported_languages(self) -> list[str]:
        """Return list of supported language codes."""
        ...

    def health_check(self) -> bool:
        """Return True if provider is configured and reachable."""
        ...


class BaseTTSProvider:
    """Default implementation with safe defaults."""

    name: str = "base"

    def __init__(self, api_key: str | None = None, **kwargs: Any) -> None:
        self.api_key = api_key
        self._kwargs = kwargs

    def generate(self, text: str, voice: str = "default", **kwargs: Any) -> bytes:
        raise NotImplementedError("generate not implemented")

    async def stream_generate(self, text: str, voice: str = "default", **kwargs: Any) -> AsyncIterator[bytes]:
        raise NotImplementedError("stream_generate not implemented")
        yield b""

    def list_voices(self) -> list[dict[str, str]]:
        return []

    def supported_languages(self) -> list[str]:
        return []

    def health_check(self) -> bool:
        return bool(self.api_key)
