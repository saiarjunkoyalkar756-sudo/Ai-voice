"""Admin Provider Management API (/api/admin/providers)."""
from __future__ import annotations

import base64
import hashlib
import json
import os
import threading
from datetime import datetime, timezone
from typing import Any

from cryptography.fernet import Fernet
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from backend.tenancy import require_superadmin
from providers.manager.health_monitor import check_provider_health, get_cached_health
from providers.manager.provider_registry import get_provider_instance_raw
from providers.manager.usage_tracker import get_usage_summary
from tenancy import AuthContext

router = APIRouter(prefix="/api/admin/providers", tags=["admin-providers"])

_PROVIDER_STORE: dict[str, dict[str, Any]] = {}
_PRIMARY_MAP: dict[str, str] = {"llm": "gemini", "stt": "sarvam_stt", "tts": "cartesia"}
_FALLBACK_MAP: dict[str, str] = {}
_PROVIDER_LOCK = threading.Lock()

# provider_id -> (label, category, registry_name, env_var)
PROVIDER_CATALOG: dict[str, tuple[str, str, str, str]] = {
    "gemini": ("Google Gemini LLM", "llm", "gemini", "GEMINI_API_KEY"),
    "groq": ("Groq LLM", "llm", "groq", "GROQ_API_KEY"),
    "openai": ("OpenAI LLM", "llm", "openai", "OPENAI_API_KEY"),
    "anthropic": ("Anthropic Claude LLM", "llm", "anthropic", "ANTHROPIC_API_KEY"),
    "deepseek": ("DeepSeek LLM", "llm", "deepseek", "DEEPSEEK_API_KEY"),
    "soniox": ("Soniox STT", "stt", "soniox", "SONIOX_API_KEY"),
    "sarvam_stt": ("Sarvam AI STT", "stt", "sarvam", "SARVAM_API_KEY"),
    "deepgram": ("Deepgram STT", "stt", "deepgram", "DEEPGRAM_API_KEY"),
    "assemblyai": ("AssemblyAI STT", "stt", "assemblyai", "ASSEMBLYAI_API_KEY"),
    "whisper_local": ("Faster Whisper (local)", "stt", "whisper_local", ""),
    "cartesia": ("Cartesia TTS", "tts", "cartesia", "CARTESIA_API_KEY"),
    "sarvam_tts": ("Sarvam AI TTS", "tts", "sarvam", "SARVAM_API_KEY"),
    "elevenlabs": ("ElevenLabs TTS", "tts", "elevenlabs", "ELEVENLABS_API_KEY"),
    "fish_audio": ("Fish Audio TTS", "tts", "fish_audio", "FISH_AUDIO_API_KEY"),
    "smallest_ai": ("Smallest AI TTS", "tts", "smallest_ai", "SMALLEST_API_KEY"),
    "inworld": ("Inworld TTS", "tts", "inworld", "INWORLD_API_KEY"),
    "kokoro_local": ("Kokoro TTS (local)", "tts", "kokoro_local", ""),
    "piper_local": ("Piper TTS (local)", "tts", "piper_local", ""),
    "google_cloud": ("Google Cloud TTS", "tts", "google_cloud", "GOOGLE_APPLICATION_CREDENTIALS"),
    "azure_speech": ("Azure Speech TTS", "tts", "azure_speech", "AZURE_SPEECH_KEY"),
}
KNOWN_PROVIDERS = {k: v[0] for k, v in PROVIDER_CATALOG.items()}


def _get_fernet() -> Fernet:
    raw_key = (
        os.environ.get("INTEGRATION_ENCRYPTION_KEY")
        or os.environ.get("JWT_SECRET")
        or os.environ.get("DASHBOARD_JWT_SECRET")
        or "voicely-dev-integration-key"
    )
    digest = hashlib.sha256(raw_key.encode("utf-8")).digest()
    return Fernet(base64.urlsafe_b64encode(digest))


def _mask(value: str) -> str:
    if not value:
        return ""
    return "••••" + value[-4:] if len(value) >= 6 else "••••"


class SetKeyBody(BaseModel):
    api_key: str = ""


class ToggleBody(BaseModel):
    enabled: bool = True


class FallbackBody(BaseModel):
    fallback_provider: str = ""


def _decrypt_stored_key(rec: dict[str, Any]) -> str | None:
    enc = rec.get("encrypted_key")
    if not enc:
        return None
    try:
        dec = _get_fernet().decrypt(enc.encode()).decode()
        return str((json.loads(dec) or {}).get("api_key") or "").strip() or None
    except Exception:
        return None


def _get_provider_status(name: str, *, run_live: bool = False) -> dict[str, Any]:
    label, category, reg_name, env_var = PROVIDER_CATALOG[name]
    with _PROVIDER_LOCK:
        rec = dict(_PROVIDER_STORE.get(name, {}))
        is_primary = _PRIMARY_MAP.get(category) == name
        fallback_for = _FALLBACK_MAP.get(category, "")
    env_val = os.environ.get(env_var, "").strip() if env_var else ""
    stored_key = _decrypt_stored_key(rec)
    has_key = bool(stored_key or env_val or name.endswith("_local"))
    masked_key = rec.get("key_masked") or (_mask(env_val) if env_val else "")
    enabled = rec.get("enabled", bool(has_key))

    cached = get_cached_health(reg_name, category)
    if run_live:
        inst = get_provider_instance_raw(reg_name, category)
        if inst is not None and stored_key:
            inst.api_key = stored_key
        if inst is not None and stored_key:
            try:
                ok = bool(inst.health_check())
                cached = {"healthy": ok, "status": "healthy" if ok else "unhealthy", "checked_at": datetime.now(timezone.utc).isoformat(), "error": None}
            except Exception as exc:
                cached = {"healthy": False, "status": "unhealthy", "checked_at": datetime.now(timezone.utc).isoformat(), "error": str(exc)[:180]}
        else:
            cached = check_provider_health(reg_name, category, run_live=True)
        with _PROVIDER_LOCK:
            _PROVIDER_STORE.setdefault(name, {})
            _PROVIDER_STORE[name]["last_tested_at"] = cached["checked_at"]
            _PROVIDER_STORE[name]["last_error"] = cached.get("error")
            _PROVIDER_STORE[name]["last_health"] = cached["healthy"]

    usage_all = get_usage_summary(reg_name)
    usage_item = usage_all.get(f"{category}:{reg_name}", {})
    return {
        "name": name,
        "label": label,
        "category": category,
        "enabled": enabled,
        "key_configured": has_key,
        "key_masked": masked_key,
        "is_primary": is_primary,
        "fallback_provider": fallback_for if is_primary else "",
        "health": bool(rec.get("last_health")) if not cached else bool(cached.get("healthy")),
        "status": (cached or {}).get("status") or ("configured" if has_key else "unconfigured"),
        "last_tested_at": rec.get("last_tested_at") or (cached or {}).get("checked_at"),
        "last_error": rec.get("last_error") or (cached or {}).get("error"),
        "usage_units": usage_item.get("units", 0),
        "requests": usage_item.get("requests", 0),
        "estimated_cost_usd": usage_item.get("cost_usd", 0.0),
    }


@router.get("")
async def list_providers(_ctx: AuthContext = Depends(require_superadmin)):
    return {"providers": [_get_provider_status(n, run_live=False) for n in PROVIDER_CATALOG]}


@router.get("/usage")
async def get_provider_usage(_ctx: AuthContext = Depends(require_superadmin)):
    return {"usage": get_usage_summary()}


@router.get("/errors")
async def get_provider_errors(_ctx: AuthContext = Depends(require_superadmin)):
    with _PROVIDER_LOCK:
        errs = [
            {"provider": n, "error": r["last_error"], "tested_at": r.get("last_tested_at")}
            for n, r in _PROVIDER_STORE.items()
            if r.get("last_error")
        ]
    return {"errors": errs}


@router.post("/{provider}/key")
async def set_provider_key(provider: str, body: SetKeyBody, _ctx: AuthContext = Depends(require_superadmin)):
    if provider not in PROVIDER_CATALOG:
        raise HTTPException(status_code=404, detail="Unknown provider")
    key = body.api_key.strip()
    if not key:
        raise HTTPException(status_code=400, detail="API key must not be empty")
    encrypted = _get_fernet().encrypt(json.dumps({"api_key": key}).encode()).decode()
    with _PROVIDER_LOCK:
        _PROVIDER_STORE.setdefault(provider, {})
        _PROVIDER_STORE[provider]["encrypted_key"] = encrypted
        _PROVIDER_STORE[provider]["key_masked"] = _mask(key)
        _PROVIDER_STORE[provider]["enabled"] = True
        _PROVIDER_STORE[provider]["updated_at"] = datetime.now(timezone.utc).isoformat()
    return {"status": "updated", "masked_key": _mask(key)}


@router.delete("/{provider}/key")
async def remove_provider_key(provider: str, _ctx: AuthContext = Depends(require_superadmin)):
    if provider not in PROVIDER_CATALOG:
        raise HTTPException(status_code=404, detail="Unknown provider")
    with _PROVIDER_LOCK:
        if provider in _PROVIDER_STORE:
            _PROVIDER_STORE[provider].pop("encrypted_key", None)
            _PROVIDER_STORE[provider].pop("key_masked", None)
    return {"status": "removed"}


@router.post("/{provider}/test")
async def test_provider(provider: str, _ctx: AuthContext = Depends(require_superadmin)):
    if provider not in PROVIDER_CATALOG:
        raise HTTPException(status_code=404, detail="Unknown provider")
    st = _get_provider_status(provider, run_live=True)
    return {"provider": provider, "health": st["health"], "tested_at": st["last_tested_at"], "error": st.get("last_error")}


@router.post("/{provider}/toggle")
async def toggle_provider(provider: str, body: ToggleBody, _ctx: AuthContext = Depends(require_superadmin)):
    if provider not in PROVIDER_CATALOG:
        raise HTTPException(status_code=404, detail="Unknown provider")
    with _PROVIDER_LOCK:
        _PROVIDER_STORE.setdefault(provider, {})
        _PROVIDER_STORE[provider]["enabled"] = body.enabled
    return {"provider": provider, "enabled": body.enabled}


@router.post("/{provider}/primary")
async def set_primary_provider(provider: str, _ctx: AuthContext = Depends(require_superadmin)):
    if provider not in PROVIDER_CATALOG:
        raise HTTPException(status_code=404, detail="Unknown provider")
    category = PROVIDER_CATALOG[provider][1]
    with _PROVIDER_LOCK:
        _PRIMARY_MAP[category] = provider
    return {"category": category, "primary": provider}


@router.post("/{provider}/fallback")
async def set_fallback_provider(provider: str, body: FallbackBody, _ctx: AuthContext = Depends(require_superadmin)):
    if provider not in PROVIDER_CATALOG:
        raise HTTPException(status_code=404, detail="Unknown provider")
    category = PROVIDER_CATALOG[provider][1]
    fb = body.fallback_provider.strip()
    if fb and fb not in PROVIDER_CATALOG:
        raise HTTPException(status_code=400, detail="Unknown fallback provider")
    with _PROVIDER_LOCK:
        _FALLBACK_MAP[category] = fb
    return {"category": category, "primary": _PRIMARY_MAP.get(category), "fallback": fb}
