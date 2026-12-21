"""Provider registry discovers and caches available providers based on
environment variables. Uses explicit class mappings so CamelCase / multi-word
providers (e.g. AssemblyAISTTProvider, ElevenLabsTTSProvider) resolve reliably.
"""
from __future__ import annotations

import importlib
import logging
from typing import Any, Dict, List, Optional, Tuple, Type

from providers.base.llm_provider import BaseLLMProvider, LLMProvider
from providers.base.stt_provider import BaseSTTProvider, STTProvider
from providers.base.tts_provider import BaseTTSProvider, TTSProvider
from providers.base.voice_clone_provider import BaseVoiceCloneProvider

logger = logging.getLogger("voicely.providers")

_STT_MAP: Dict[str, Tuple[str, str]] = {
    "deepgram": ("stt.deepgram", "DeepgramSTTProvider"),
    "assemblyai": ("stt.assemblyai", "AssemblyAISTTProvider"),
    "soniox": ("stt.soniox", "SonioxSTTProvider"),
    "sarvam": ("stt.sarvam", "SarvamSTTProvider"),
    "whisper_local": ("stt.whisper_local", "WhisperLocalSTTProvider"),
}

_TTS_MAP: Dict[str, Tuple[str, str]] = {
    "deepgram": ("tts.deepgram", "DeepgramTTSProvider"),
    "elevenlabs": ("tts.elevenlabs", "ElevenLabsTTSProvider"),
    "fish_audio": ("tts.fish_audio", "FishAudioTTSProvider"),
    "smallest_ai": ("tts.smallest_ai", "SmallestAITTSProvider"),
    "inworld": ("tts.inworld", "InworldTTSProvider"),
    "cartesia": ("tts.cartesia", "CartesiaTTSProvider"),
    "sarvam": ("tts.sarvam", "SarvamTTSProvider"),
    "kokoro_local": ("tts.kokoro_local", "KokoroTTSProvider"),
    "piper_local": ("tts.piper_local", "PiperTTSProvider"),
    "google_cloud": ("tts.google_cloud", "GoogleCloudTTSProvider"),
    "azure_speech": ("tts.azure_speech", "AzureSpeechTTSProvider"),
}

_LLM_MAP: Dict[str, Tuple[str, str]] = {
    "gemini": ("llm.gemini", "GeminiLLMProvider"),
    "groq": ("llm.groq", "GroqLLMProvider"),
    "openai": ("llm.openai_provider", "OpenAILLMProvider"),
    "anthropic": ("llm.anthropic", "AnthropicLLMProvider"),
    "deepseek": ("llm.deepseek", "DeepSeekLLMProvider"),
}

_CLONE_MAP: Dict[str, Tuple[str, str]] = {
    "elevenlabs": ("cloning.elevenlabs", "ElevenLabsVoiceCloneProvider"),
    "cartesia": ("cloning.cartesia", "CartesiaVoiceCloneProvider"),
    "fish_audio": ("cloning.fish_audio", "FishAudioVoiceCloneProvider"),
    "local_clone": ("cloning.local_clone", "LocalVoiceCloneProvider"),
}


def _import_provider(module_name: str) -> Optional[Any]:
    try:
        return importlib.import_module(f"providers.{module_name}")
    except Exception as exc:  # pragma: no cover
        logger.warning("Failed to import provider module %s: %s", module_name, exc)
        return None


def _is_configured(inst: Any, name: str) -> bool:
    if name.endswith("_local") or name == "local_clone":
        try:
            return bool(inst.health_check())
        except Exception:
            return False
    return bool(getattr(inst, "api_key", None))


def _build_registry(mapping: Dict[str, Tuple[str, str]], base_cls: type) -> Dict[str, type]:
    registry: Dict[str, type] = {}
    for name, (mod_path, cls_name) in mapping.items():
        mod = _import_provider(mod_path)
        if mod is None:
            continue
        cls = getattr(mod, cls_name, None)
        if cls is None or not issubclass(cls, base_cls):
            continue
        try:
            inst = cls()
            if _is_configured(inst, name):
                registry[name] = cls
        except Exception as e:
            logger.info("Provider %s disabled on init: %s", name, e)
    return registry


def _build_stt_registry() -> Dict[str, Type[STTProvider]]:
    return _build_registry(_STT_MAP, BaseSTTProvider)  # type: ignore[return-value]


def _build_tts_registry() -> Dict[str, Type[TTSProvider]]:
    return _build_registry(_TTS_MAP, BaseTTSProvider)  # type: ignore[return-value]


def _build_llm_registry() -> Dict[str, Type[LLMProvider]]:
    return _build_registry(_LLM_MAP, BaseLLMProvider)  # type: ignore[return-value]


def _build_clone_registry() -> Dict[str, Type[BaseVoiceCloneProvider]]:
    return _build_registry(_CLONE_MAP, BaseVoiceCloneProvider)  # type: ignore[return-value]


def get_available_stt_providers() -> List[str]:
    return list(_build_stt_registry().keys())


def get_available_tts_providers() -> List[str]:
    return list(_build_tts_registry().keys())


def get_available_llm_providers() -> List[str]:
    return list(_build_llm_registry().keys())


def get_available_clone_providers() -> List[str]:
    return list(_build_clone_registry().keys())


def get_stt_provider(name: str) -> Optional[STTProvider]:
    cls = _build_stt_registry().get(name)
    if cls is None:
        return None
    try:
        return cls()
    except Exception as e:
        logger.warning("Failed to instantiate STT provider %s: %s", name, e)
        return None


def get_tts_provider(name: str) -> Optional[TTSProvider]:
    cls = _build_tts_registry().get(name)
    if cls is None:
        return None
    try:
        return cls()
    except Exception as e:
        logger.warning("Failed to instantiate TTS provider %s: %s", name, e)
        return None


def get_llm_provider(name: str) -> Optional[LLMProvider]:
    cls = _build_llm_registry().get(name)
    if cls is None:
        return None
    try:
        return cls()
    except Exception as e:
        logger.warning("Failed to instantiate LLM provider %s: %s", name, e)
        return None


def get_clone_provider(name: str) -> Optional[BaseVoiceCloneProvider]:
    cls = _build_clone_registry().get(name)
    if cls is None:
        return None
    try:
        return cls()
    except Exception as e:
        logger.warning("Failed to instantiate clone provider %s: %s", name, e)
        return None


def get_provider_instance_raw(name: str, provider_type: str) -> Optional[Any]:
    """Instantiate any known provider (even if unconfigured) for admin/health checks."""
    maps = {"stt": _STT_MAP, "tts": _TTS_MAP, "llm": _LLM_MAP, "voice_clone": _CLONE_MAP}
    entry = maps.get(provider_type, {}).get(name)
    if not entry:
        return None
    mod = _import_provider(entry[0])
    if not mod:
        return None
    cls = getattr(mod, entry[1], None)
    return cls() if cls else None


def get_default_stt() -> Optional[STTProvider]:
    available = get_available_stt_providers()
    if available:
        return get_stt_provider(available[0])
    return None


def get_default_tts() -> Optional[TTSProvider]:
    available = get_available_tts_providers()
    if available:
        return get_tts_provider(available[0])
    return None


def get_default_llm() -> Optional[LLMProvider]:
    available = get_available_llm_providers()
    if available:
        return get_llm_provider(available[0])
    return None


def get_default_clone() -> Optional[BaseVoiceCloneProvider]:
    available = get_available_clone_providers()
    if available:
        return get_clone_provider(available[0])
    return None
