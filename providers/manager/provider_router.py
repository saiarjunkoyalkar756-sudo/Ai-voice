"""Provider router: selects a provider based on preferences, availability, and language."""
from __future__ import annotations

from typing import Any, Optional

from providers.manager.provider_registry import (
    get_available_clone_providers,
    get_available_llm_providers,
    get_available_stt_providers,
    get_available_tts_providers,
    get_clone_provider,
    get_llm_provider,
    get_stt_provider,
    get_tts_provider,
)


def route_stt(preferred: Optional[str] = None, language: str = "en") -> Optional[Any]:
    if preferred:
        prov = get_stt_provider(preferred)
        if prov is not None:
            return prov
    for name in get_available_stt_providers():
        prov = get_stt_provider(name)
        if prov and (not language or any(language.split("-")[0] in l for l in prov.supported_languages())):
            return prov
    available = get_available_stt_providers()
    return get_stt_provider(available[0]) if available else None


def route_tts(preferred: Optional[str] = None, language: str = "en") -> Optional[Any]:
    if preferred:
        prov = get_tts_provider(preferred)
        if prov is not None:
            return prov
    for name in get_available_tts_providers():
        prov = get_tts_provider(name)
        if prov and (not language or any(language.split("-")[0] in l for l in prov.supported_languages())):
            return prov
    available = get_available_tts_providers()
    return get_tts_provider(available[0]) if available else None


def route_llm(preferred: Optional[str] = None) -> Optional[Any]:
    if preferred:
        prov = get_llm_provider(preferred)
        if prov is not None:
            return prov
    available = get_available_llm_providers()
    return get_llm_provider(available[0]) if available else None


def route_clone(preferred: Optional[str] = None) -> Optional[Any]:
    if preferred:
        prov = get_clone_provider(preferred)
        if prov is not None:
            return prov
    available = get_available_clone_providers()
    return get_clone_provider(available[0]) if available else None
