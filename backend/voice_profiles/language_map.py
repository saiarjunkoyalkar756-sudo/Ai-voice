"""Per-language voice map resolver for multi-lingual Voicely agents.

Inspired by structured ``language_voices`` agent schemas: an agent can specify
exact voice/provider overrides per spoken language (e.g., ``te-IN``, ``hi-IN``,
``en-IN``) so switching language mid-call never falls back to an unrelated
accent or wrong gender voice.
"""
from __future__ import annotations

from typing import Any


def _norm_lang(lang: str | None) -> tuple[str, str]:
    raw = (lang or "").strip().lower().replace("_", "-")
    if not raw:
        return "", ""
    base = raw.split("-", 1)[0]
    return raw, base


def _entry_to_tuple(val: Any, default_provider: str) -> tuple[str, str] | None:
    if isinstance(val, str):
        vid = val.strip()
        return (default_provider, vid) if vid else None
    if isinstance(val, dict):
        vid = str(val.get("voice_id") or val.get("tts_voice_id") or val.get("voice") or "").strip()
        prov = str(val.get("provider") or val.get("tts_provider") or default_provider).strip().lower()
        return (prov, vid) if vid else None
    return None


def resolve_voice_for_language(
    agent_config: dict[str, Any] | None,
    language: str | None,
) -> tuple[str, str] | None:
    """Resolve ``(tts_provider, voice_id)`` for ``language`` from an agent config.

    Lookup priority:
    1. Exact BCP-47 key match in ``language_voices`` (top-level or ``metadata``).
    2. Base language code match (e.g., ``te`` matches ``te-IN``).
    3. Agent's primary ``tts_provider`` + ``tts_voice_id`` if the requested
       language matches the agent's primary language.
    Returns ``None`` if no compatible voice is configured (fail-explicitly;
    never silently substitute an unrelated language).
    """
    if not isinstance(agent_config, dict):
        return None
    full, base = _norm_lang(language)
    if not base:
        return None

    meta = agent_config.get("metadata") if isinstance(agent_config.get("metadata"), dict) else {}
    default_provider = str(
        agent_config.get("tts_provider") or meta.get("tts_provider") or "cartesia"
    ).strip().lower()

    lv_map: dict[str, Any] = {}
    if isinstance(meta.get("language_voices"), dict):
        lv_map.update(meta["language_voices"])
    if isinstance(agent_config.get("language_voices"), dict):
        lv_map.update(agent_config["language_voices"])

    # 1. Exact normalized BCP-47 match
    for k, v in lv_map.items():
        kf, _ = _norm_lang(str(k))
        if kf and kf == full:
            hit = _entry_to_tuple(v, default_provider)
            if hit:
                return hit

    # 2. Base language match (e.g. "te" <-> "te-IN")
    for k, v in lv_map.items():
        _, kb = _norm_lang(str(k))
        if kb and kb == base:
            hit = _entry_to_tuple(v, default_provider)
            if hit:
                return hit

    # 3. Primary agent voice if primary language matches requested language
    primary_lang = str(
        agent_config.get("tts_language")
        or agent_config.get("language")
        or meta.get("primary_language")
        or ""
    )
    _, primary_base = _norm_lang(primary_lang)
    primary_voice = str(
        agent_config.get("tts_voice_id") or agent_config.get("tts_voice") or ""
    ).strip()
    if primary_voice and primary_base and primary_base == base:
        return (default_provider, primary_voice)

    return None


def build_default_language_voices(
    primary_language: str = "te-IN",
    primary_provider: str = "cartesia",
    primary_voice: str = "ramya",
) -> dict[str, dict[str, str]]:
    """Build a starter ``language_voices`` map anchored to the agent's primary voice."""
    defaults: dict[str, dict[str, str]] = {
        "te-IN": {"provider": "cartesia", "voice_id": "cf061d8b-a752-4865-81a2-57570a6e0565"},  # Ramya (native te)
        "hi-IN": {"provider": "cartesia", "voice_id": "4459a9a5-69d6-4680-b970-e13dc51845b6"},  # Siya (native hi)
        "ta-IN": {"provider": "cartesia", "voice_id": "19f28c21-ae34-499f-b64a-f7b09cd9b516"},  # Karthik (native ta)
        "en-IN": {"provider": "cartesia", "voice_id": "47c38ca4-5f35-497b-b1a3-415245fb35e1"},  # Daniel (en)
    }
    full, base = _norm_lang(primary_language)
    key = "te-IN" if base == "te" else "hi-IN" if base == "hi" else "en-IN" if base == "en" else (primary_language.strip() or full)
    if key and primary_voice:
        defaults[key] = {
            "provider": (primary_provider or "cartesia").strip().lower(),
            "voice_id": primary_voice.strip(),
        }
    return defaults
