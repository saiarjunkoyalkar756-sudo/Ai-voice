"""Load Voice AI agent configuration from Supabase for the LiveKit worker."""

from __future__ import annotations

import hashlib
import logging
import os
from typing import Any

from agent_models import FullAgentConfig

logger = logging.getLogger("agent_config_loader")

DEFAULT_AGENT_ID = "a0000000-0000-4000-8000-000000000001"

DEFAULT_PROMPT_VERSION = "stable"
DEFAULT_CANARY_PROMPT_VERSION = "canary-v1"


def get_engine_canary_percent() -> int:
    """Percent of traffic routed to canary prompt/engine (0–100)."""
    raw = os.environ.get("ENGINE_CANARY_PERCENT", "0").strip()
    try:
        return max(0, min(100, int(raw)))
    except (TypeError, ValueError):
        return 0


def get_prompt_version_env() -> str:
    """Stable prompt version tag for logs and observability."""
    return (os.environ.get("PROMPT_VERSION", DEFAULT_PROMPT_VERSION).strip() or DEFAULT_PROMPT_VERSION)


def get_canary_prompt_version_env() -> str:
    """Prompt version tag used when a call is in the canary bucket."""
    return (
        os.environ.get("PROMPT_VERSION_CANARY", DEFAULT_CANARY_PROMPT_VERSION).strip()
        or DEFAULT_CANARY_PROMPT_VERSION
    )


def is_canary_seed(seed: str, percent: int | None = None) -> bool:
    """Deterministic canary assignment from room id / phone hash."""
    pct = get_engine_canary_percent() if percent is None else max(0, min(100, int(percent)))
    if pct <= 0:
        return False
    if pct >= 100:
        return True
    digest = hashlib.sha256((seed or "default").encode("utf-8")).hexdigest()
    bucket = int(digest[:8], 16) % 100
    return bucket < pct


def apply_canary_to_live_config(live_config: dict, seed: str) -> dict:
    """Tag live_config with canary bucket + resolved prompt version."""
    merged = dict(live_config)
    pct = get_engine_canary_percent()
    canary = is_canary_seed(seed, pct)
    merged["is_canary"] = canary
    merged["engine_canary_percent"] = pct
    merged["prompt_version_stable"] = get_prompt_version_env()
    merged["prompt_version_canary"] = get_canary_prompt_version_env()
    merged["prompt_version"] = (
        merged["prompt_version_canary"] if canary else merged["prompt_version_stable"]
    )
    return merged


def get_canary_health_info() -> dict[str, Any]:
    """Snapshot for /health — canary deployment flags."""
    pct = get_engine_canary_percent()
    return {
        "canary_enabled": pct > 0,
        "engine_canary_percent": pct,
        "prompt_version": get_prompt_version_env(),
        "prompt_version_canary": get_canary_prompt_version_env(),
    }


INTERRUPTION_PRESETS: dict[str, tuple[float, int]] = {
    "low": (0.5, 3),
    "medium": (0.35, 2),
    "high": (0.2, 1),
}


def _normalize_stt_model(provider: str, model: str | None) -> str:
    """Map DB stt_model to runtime model id."""
    raw = (model or "").strip().lower()
    if provider == "soniox":
        if not raw or raw in ("soniox", "soniox-v2", "default"):
            return "stt-rt-v5"
        return model or "stt-rt-v5"
    if provider == "sarvam":
        if not raw or raw in ("saarika", "saaras", "default"):
            return "saaras:v3"
        return model or "saaras:v3"
    if provider == "deepgram":
        return model or "nova-2-general"
    return model or ""


def _as_dict(value: Any) -> dict:
    if value is None:
        return {}
    if hasattr(value, "model_dump"):
        return value.model_dump()
    if isinstance(value, dict):
        return value
    return {}


def _extract_business_name(agent: Any) -> str:
    meta = agent.metadata or {}
    biz = str(meta.get("business_name") or "").strip()
    if biz:
        return biz
    name = str(agent.name or "").strip()
    for sep in (" — ", " - ", " from "):
        if sep in name:
            parts = [p.strip() for p in name.split(sep, 1) if p.strip()]
            if len(parts) == 2:
                return parts[1]
    return ""


def _resolve_config_version(agent: Any) -> str:
    meta = agent.metadata or {}
    explicit = str(meta.get("config_version") or "").strip()
    if explicit:
        return explicit
    updated = getattr(agent, "updated_at", None)
    if updated:
        return str(updated)[:19]
    seed = f"{agent.id}:{agent.name}:{agent.welcome_message or ''}:{agent.system_prompt or ''}"
    return f"v-{hashlib.sha256(seed.encode('utf-8')).hexdigest()[:10]}"


def validate_agent_identity(
    live_config: dict[str, Any],
    compiled_prompt: str = "",
) -> dict[str, Any]:
    """Validate resolved agent identity and guard against cross-business prompt leaks."""
    errors: list[str] = []
    assistant_name = str(live_config.get("agent_name") or "").strip()
    business_name = str(live_config.get("business_name") or "").strip()
    purpose = str(live_config.get("agent_purpose") or "").strip()

    if not assistant_name:
        errors.append("Assistant name is empty.")
    if not business_name:
        errors.append("Business name is empty.")
    if not purpose:
        errors.append("Primary purpose is empty.")

    if compiled_prompt:
        low_prompt = compiled_prompt.lower()
        if assistant_name and assistant_name.lower() not in low_prompt:
            errors.append("Final prompt is missing the resolved assistant name.")
        if business_name and business_name.lower() not in low_prompt:
            errors.append("Final prompt is missing the resolved business name.")

        # Detect accidental leak of the legacy default VK Realty / Arjun identity
        biz_low = business_name.lower()
        name_low = assistant_name.lower()
        is_vk = "vk realty" in biz_low or "vk reality" in biz_low
        is_arjun = name_low == "arjun"
        if not is_vk and ("vk realty" in low_prompt or "vk reality" in low_prompt):
            errors.append("Conflicting legacy business identity ('VK Realty') detected in prompt.")
        if not is_arjun and "arjun reddy" in low_prompt:
            errors.append("Conflicting legacy assistant identity ('Arjun Reddy') detected in prompt.")

    return {
        "valid": len(errors) == 0,
        "errors": errors,
        "assistant_name": assistant_name,
        "business_name": business_name,
        "primary_purpose": purpose,
    }


def apply_db_agent_to_live_config(
    live_config: dict,
    full_config: FullAgentConfig,
) -> dict:
    """Merge database agent config into an isolated live_config dict used by agent.py."""
    agent = full_config.agent
    merged = dict(live_config)
    meta = dict(agent.metadata or {})

    business_name = _extract_business_name(agent)
    config_version = _resolve_config_version(agent)
    assistant_name = str(agent.name or "").strip()
    org_id = str(meta.get("org_id") or getattr(agent, "org_id", "") or "").strip()
    purpose = str(agent.purpose or "").strip()

    # Clear any stale cached prompt from base_live_config
    merged.pop("_compiled_system_prompt", None)

    merged["agent_instructions"] = full_config.merged_system_prompt()
    merged["first_line"] = (
        agent.welcome_message
        or f"Hello! I'm {assistant_name}, the AI assistant for {business_name or 'our team'}."
    )
    merged["llm_provider"] = "gemini"
    merged["llm_temperature"] = float(agent.temperature)
    gem_model = os.environ.get("GEMINI_MODEL") or merged.get("gemini_model") or "gemini-3.5-flash-lite"
    merged["gemini_model"] = gem_model
    merged["llm_model"] = gem_model
    raw_tts_provider = str(agent.tts_provider or merged.get("tts_provider") or "cartesia").strip().lower()
    if raw_tts_provider == "sarvam" and os.environ.get("ALLOW_SARVAM_TTS", "false").strip().lower() not in ("1", "true", "yes", "on"):
        logger.warning(
            "[AGENT-CONFIG] Agent %s requested sarvam TTS, overriding to cartesia (sonic-latest) to avoid 402 out-of-credits error.",
            agent.id,
        )
        raw_tts_provider = "cartesia"
        merged["cartesia_tts_model"] = "sonic-latest"
    merged["tts_voice"] = agent.tts_voice_id or merged.get("tts_voice", "nivas")
    merged["tts_provider"] = raw_tts_provider
    merged["_effective_tts_provider"] = raw_tts_provider
    stt_provider = str(os.environ.get("STT_PROVIDER") or agent.stt_provider or merged.get("stt_provider") or "deepgram").strip().lower()
    if stt_provider == "sarvam" and os.environ.get("ALLOW_SARVAM_STT", "false").strip().lower() not in ("1", "true", "yes", "on"):
        logger.warning(
            "[AGENT-CONFIG] Agent %s requested sarvam STT, overriding to deepgram (nova-2-general) to avoid out-of-credits crash.",
            agent.id,
        )
        stt_provider = "deepgram"
    merged["stt_provider"] = stt_provider
    merged["stt_model"] = _normalize_stt_model(stt_provider, agent.stt_model if stt_provider != "deepgram" else "nova-2-general")
    merged["agent_id"] = str(agent.id)
    merged["org_id"] = org_id
    merged["agent_name"] = assistant_name
    merged["business_name"] = business_name
    merged["agent_purpose"] = purpose
    merged["config_version"] = config_version
    merged["prompt_template_version"] = "v2-isolated"
    merged["prompt_source"] = "db_agent"
    merged["_is_dynamic_db_agent"] = True
    merged["max_call_duration_seconds"] = agent.max_call_duration_seconds

    # Provide an isolated per-agent backstory so identity_shield NEVER injects Arjun / VK Realty
    isolated_backstory: dict[str, Any] = {
        "name": assistant_name,
        "full_name": assistant_name,
        "role": purpose or "AI Assistant",
        "company": business_name or assistant_name,
        "work_schedule": str(meta.get("operating_hours") or ""),
        "office_location": str(meta.get("location") or ""),
        "manager": "",
        "experience_years": 0,
    }
    merged["backstory"] = isolated_backstory
    merged["employee_backstory"] = isolated_backstory

    logger.info(
        "[AGENT-CONFIG] Resolved dynamic agent: agent_id=%s tenant_id=%s config_version=%s "
        "prompt_template_version=%s assistant_name=%s business_name=%s prompt_source=%s",
        merged["agent_id"],
        org_id or "-",
        config_version,
        merged["prompt_template_version"],
        assistant_name,
        business_name or "-",
        merged["prompt_source"],
    )

    from language_router import (
        HME_PRESET,
        TINGLISH_PRESET,
        get_default_turn_language,
        resolve_lang_preset,
    )

    langs = [str(l).lower().replace("_", "-") for l in (agent.languages or ["te", "en"])]
    preset = resolve_lang_preset(None, {"languages": langs})
    merged["lang_preset"] = preset
    merged["language"] = get_default_turn_language(preset, {"languages": langs})
    if preset == "english":
        merged["tts_language"] = merged.get("tts_language", "en-IN")
    elif preset == HME_PRESET:
        merged["tts_language"] = merged.get("tts_language", "hi-IN")
    elif preset == TINGLISH_PRESET:
        merged["tts_language"] = merged.get("tts_language", "te-IN")
    else:
        merged["tts_language"] = merged.get("tts_language", "en-IN")

    cc = full_config.call_configuration
    if cc:
        end_rules = _as_dict(cc.end_call_rules)
        response = _as_dict(cc.response_behavior)
        silence = _as_dict(cc.silence_handling)
        transfer = _as_dict(cc.transfer_routing)
        advanced = _as_dict(cc.advanced_settings)

        max_dur = end_rules.get("max_duration_seconds") or agent.max_call_duration_seconds
        try:
            merged["max_call_duration_seconds"] = int(max_dur)
        except (TypeError, ValueError):
            pass

        sensitivity = str(response.get("interruption_sensitivity") or "medium").lower()
        min_dur, min_words = INTERRUPTION_PRESETS.get(sensitivity, INTERRUPTION_PRESETS["medium"])
        merged["min_interruption_duration"] = min_dur
        merged["min_interruption_words"] = min_words
        merged["allow_interruptions"] = True

        silence_timeout = silence.get("timeout_seconds", 10)
        merged["stt_min_endpointing_delay"] = min(
            float(merged.get("stt_min_endpointing_delay", 0.35)),
            max(0.05, float(silence_timeout) / 30),
        )
        merged["user_idle"] = {
            "threshold_sec": int(silence_timeout),
            "max_prompts": int(silence.get("max_prompts") or 2),
            "prompt_message": str(silence.get("prompt_message") or "Are you still there?"),
            "end_after_max": bool(silence.get("end_call_after_max_prompts", False)),
            "last_message": str(
                end_rules.get("voicemail_message")
                or "I'll leave you for now. Have a nice day!"
            ),
        }
        merged["call_ending"] = {
            "max_duration_sec": int(max_dur) if max_dur else merged.get("max_call_duration_seconds", 600),
            "enabled": True,
            "end_phrases": list(end_rules.get("end_phrases") or ["goodbye", "bye", "thank you"]),
            "message": str(
                end_rules.get("voicemail_message")
                or "Thank you for calling. Have a great day! Goodbye."
            ),
        }
        merged["noise_reduction"] = bool(advanced.get("noise_cancellation", True))

        if isinstance(response.get("max_response_sentences"), int):
            merged["tts_hard_word_cap"] = max(12, response["max_response_sentences"] * 8)

        merged["filler_phrases_enabled"] = bool(response.get("filler_phrases_enabled", True))
        merged["backchannel_enabled"] = bool(response.get("backchannel_enabled", False))

        merged["_call_config"] = {
            "silence_handling": silence,
            "end_call_rules": end_rules,
            "transfer_routing": transfer,
            "response_behavior": response,
            "ambient_sound": _as_dict(cc.ambient_sound),
            "advanced_settings": advanced,
        }

    meta = agent.metadata or {}
    integrations = meta.get("integrations") or {}
    merged["calendar_enabled"] = bool(integrations.get("calendar_enabled"))
    merged["crm_enabled"] = bool(integrations.get("crm_enabled"))
    merged["knowledge_search_enabled"] = bool(meta.get("search_enabled"))

    return merged


async def resolve_dynamic_agent_config(
    metadata: dict | None,
    base_live_config: dict,
) -> tuple[dict, str | None, FullAgentConfig | None]:
    """
    Resolve runtime config from job metadata + DB agent.

    An explicit agent_id in job metadata ALWAYS loads that agent's isolated DB
    config (even during pre-publish demo calls when is_active=False) and NEVER
    silently falls back to the legacy VK Realty / Arjun config.json.
    """
    meta = metadata or {}
    explicit_agent_id = str(meta.get("agent_id") or "").strip() or None
    is_demo = bool(meta.get("is_demo"))

    if not explicit_agent_id and os.environ.get("USE_FILE_CONFIG_ONLY", "false").strip().lower() in ("1", "true", "yes", "on"):
        logger.info("[AGENT-CONFIG] No explicit agent_id and USE_FILE_CONFIG_ONLY=true — using config.json")
        return base_live_config, None, None

    agent_id = (
        explicit_agent_id
        or os.environ.get("DEFAULT_AGENT_ID")
        or (DEFAULT_AGENT_ID if is_demo else None)
    )

    if not agent_id:
        logger.info("[AGENT-CONFIG] No agent_id in metadata — using file/default config")
        return base_live_config, None, None

    try:
        import agents_db

        full = await agents_db.get_agent_config(agent_id)
        if not full:
            logger.warning("[AGENT-CONFIG] agent_id=%s not found — using default config", agent_id)
            return base_live_config, None, None

        if not full.agent.is_active and not (is_demo and explicit_agent_id):
            logger.warning(
                "[AGENT-CONFIG] agent '%s' (%s) is inactive and not a targeted demo — using default config",
                full.agent.name,
                agent_id,
            )
            return base_live_config, None, None

        merged = apply_db_agent_to_live_config(base_live_config, full)
        # Apply explicit metadata overrides if provided by demo dispatcher
        if meta.get("business_name") and not merged.get("business_name"):
            merged["business_name"] = str(meta["business_name"]).strip()
            merged["backstory"]["company"] = merged["business_name"]
        if meta.get("org_id") and not merged.get("org_id"):
            merged["org_id"] = str(meta["org_id"]).strip()

        logger.info(
            "[AGENT-CONFIG] Loaded dynamic agent '%s' (business='%s', id=%s, version=%s, demo=%s)",
            merged.get("agent_name"),
            merged.get("business_name"),
            agent_id,
            merged.get("config_version"),
            is_demo,
        )
        return merged, str(agent_id), full
    except Exception as exc:
        logger.error("[AGENT-CONFIG] Failed to load agent %s: %s — using default", agent_id, exc)
        return base_live_config, None, None


def parse_job_metadata(raw: str | None) -> dict:
    """Parse LiveKit job metadata JSON safely."""
    if not raw:
        return {}
    try:
        import json

        data = json.loads(raw)
        return data if isinstance(data, dict) else {}
    except Exception:
        return {}