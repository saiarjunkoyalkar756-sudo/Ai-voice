"""Capability-aware fallback manager for STT and TTS providers."""
from __future__ import annotations

import logging
from typing import Any, Optional

logger = logging.getLogger("voicely.providers.fallback")


def _supports_language(prov: Any, language: str) -> bool:
    if not language:
        return True
    lang_code = language.strip().lower().split("-")[0]
    fn = getattr(prov, "supported_languages", None)
    if not callable(fn):
        return True
    try:
        langs = fn() or []
    except Exception:
        return False
    norm = {str(x).strip().lower().split("-")[0] for x in langs}
    return ("*" in norm) or ("multi" in norm) or (lang_code in norm)


def _supports_streaming(prov: Any) -> bool:
    return bool(getattr(prov, "supports_streaming", False))


def fallback_stt(
    primary: Optional[str] = None,
    language: str = "en",
    *,
    require_streaming: bool = False,
) -> Optional[Any]:
    """Return the first compatible, initialized STT provider after the primary."""
    from providers.manager.provider_registry import get_available_stt_providers, get_stt_provider

    for name in get_available_stt_providers():
        if name == primary:
            continue
        try:
            prov = get_stt_provider(name)
        except Exception as exc:
            logger.warning("STT fallback provider %s failed to initialize: %s", name, exc)
            continue
        if prov is None:
            continue
        if require_streaming and not _supports_streaming(prov):
            continue
        if not _supports_language(prov, language):
            continue
        return prov
    return None


def fallback_tts(
    primary: Optional[str] = None,
    language: str = "en",
    *,
    require_streaming: bool = False,
) -> Optional[Any]:
    """Return the first compatible, initialized TTS provider after the primary."""
    from providers.manager.provider_registry import get_available_tts_providers, get_tts_provider

    for name in get_available_tts_providers():
        if name == primary:
            continue
        try:
            prov = get_tts_provider(name)
        except Exception as exc:
            logger.warning("TTS fallback provider %s failed to initialize: %s", name, exc)
            continue
        if prov is None:
            continue
        if require_streaming and not _supports_streaming(prov):
            continue
        if not _supports_language(prov, language):
            continue
        return prov
    return None
