"""Base interface for Voicely voice-cloning providers.

All cloning providers implement this interface. Implementations must be optional:
they should not require API keys at import time and must fail gracefully when
credentials are missing.
"""
from __future__ import annotations
from typing import Any, Protocol


class VoiceCloneProvider(Protocol):
    """Standard interface for voice cloning providers."""

    name: str
    """Provider name (e.g. 'elevenlabs', 'cartesia', 'fish_audio')."""

    def create_voice(self, audio_bytes: bytes, name: str, **kwargs: Any) -> dict[str, Any]:
        """Create a voice clone from an audio sample."""
        ...

    def verify_voice(self, voice_id: str) -> bool:
        """Verify a cloned voice exists and is usable."""
        ...

    def preview_voice(self, voice_id: str, text: str) -> bytes:
        """Generate a preview of a cloned voice."""
        ...

    def delete_voice(self, voice_id: str) -> bool:
        """Delete a cloned voice."""
        ...

    def get_voice_status(self, voice_id: str) -> dict[str, Any]:
        """Return status of a cloned voice."""
        ...


class BaseVoiceCloneProvider:
    """Default implementation with safe defaults."""

    name: str = "base"

    def __init__(self, api_key: str | None = None, **kwargs: Any) -> None:
        self.api_key = api_key
        self._kwargs = kwargs

    def create_voice(self, audio_bytes: bytes, name: str, **kwargs: Any) -> dict[str, Any]:
        raise NotImplementedError("create_voice not implemented")

    def verify_voice(self, voice_id: str) -> bool:
        return False

    def preview_voice(self, voice_id: str, text: str) -> bytes:
        return b""

    def delete_voice(self, voice_id: str) -> bool:
        return False

    def get_voice_status(self, voice_id: str) -> dict[str, Any]:
        return {"status": "not_implemented"}
