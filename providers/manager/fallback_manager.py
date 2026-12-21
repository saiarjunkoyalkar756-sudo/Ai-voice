"""Fallback manager: tries a primary provider, then falls back to others.
This is a minimal stub that does not change existing behaviour.
"""
from __future__ import annotations
from typing import Any, Optional


def fallback_stt(primary: Optional[str] = None, language: str = "en") -> Optional[Any]:
    """Return the first available STT provider after the primary."""
    from providers.manager.provider_registry import get_available_stt_providers, get_stt_provider
    available = get_available_stt_providers()
    for name in available:
        if name != primary:
            return get_stt_provider(name)
    return None


def fallback_tts(primary: Optional[str] = None, language: str = "en") -> Optional[Any]:
    """Return the first available TTS provider after the primary."""
    from providers.manager.provider_registry import get_available_tts_providers, get_tts_provider
    available = get_available_tts_providers()
    for name in available:
        if name != primary:
            return get_tts_provider(name)
    return None
