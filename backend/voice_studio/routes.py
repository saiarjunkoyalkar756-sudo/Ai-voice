"""Voice Studio API (/api/v2/voice-studio)."""
from __future__ import annotations

import base64
import logging
import threading
import time
from typing import Any, Optional

logger = logging.getLogger("voicely.voice_studio")

_VOICES_CACHE_TTL_SEC = 300.0
_voices_cache_lock = threading.Lock()
_voices_cache: dict[str, tuple[float, list[dict]]] = {}


def _cached_list_voices(prov: Any, prov_name: str) -> list[dict]:
    now = time.monotonic()
    with _voices_cache_lock:
        hit = _voices_cache.get(prov_name)
        if hit and now < hit[0]:
            return hit[1]
    items = list(prov.list_voices() or [])
    if items:
        with _voices_cache_lock:
            _voices_cache[prov_name] = (now + _VOICES_CACHE_TTL_SEC, items)
    return items

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile
from pydantic import BaseModel, Field

from backend.security import auth_rate_limiter
from backend.tenancy import require_org_context, require_org_roles
from backend.voice_cloning import (
    create_clone_audit_log,
    create_consent_record,
    has_active_consent,
    list_consent_records,
    list_voice_clone_audit_logs,
    revoke_consent,
)
from backend.voice_profiles import (
    assign_voice_to_agent,
    create_profile,
    get_profile,
    list_profiles,
    soft_delete_profile,
    update_profile,
)
from providers.manager.provider_registry import get_available_tts_providers, get_tts_provider
from tenancy import AuthContext

router = APIRouter(prefix="/api/v2/voice-studio", tags=["voice-studio"])


class PreviewBody(BaseModel):
    text: str = Field(..., min_length=1, max_length=500)
    voice: str = "default"
    provider: Optional[str] = None
    language: str = "en"


class SaveVoiceBody(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    provider: str
    voice_type: str = "standard"
    language: str = "en"
    accent: Optional[str] = None
    provider_voice_id: Optional[str] = None
    consent_record_id: Optional[str] = None


class UpdateVoiceBody(BaseModel):
    name: Optional[str] = None
    language: Optional[str] = None
    accent: Optional[str] = None
    status: Optional[str] = None


class AssignBody(BaseModel):
    agent_id: str
    voice_profile_id: str


class ConsentBody(BaseModel):
    consent_text: str = Field(..., min_length=10, max_length=2000)
    consent_version: str = "1.0"


@router.get("/providers")
async def list_tts_providers(_ctx: AuthContext = Depends(require_org_context)):
    return {"providers": get_available_tts_providers()}


@router.get("/voices")
async def list_voices(
    provider: Optional[str] = None,
    language: Optional[str] = None,
    tier: Optional[str] = None,
    gender: Optional[str] = None,
    _ctx: AuthContext = Depends(require_org_context),
):
    lang_order = {"te": 0, "hi": 1, "en": 2, "ta": 3, "kn": 4, "ml": 5, "mr": 6, "gu": 7, "bn": 8, "pa": 9}

    def _filter_items(items: list[dict], prov_name: str) -> list[dict]:
        lang_low = language.lower().split("-")[0] if language else ""
        tier_low = tier.lower().strip() if tier else ""
        gender_low = gender.lower().strip() if gender else ""
        out = []
        for raw in items:
            v = dict(raw)
            v.setdefault("provider", prov_name)
            v_lang = str(v.get("language") or "en-IN").lower()
            also = [str(x).lower() for x in (v.get("also_speaks") or [])]
            if lang_low:
                matches_primary = lang_low in v_lang
                matches_also = any(lang_low in a for a in also)
                if not matches_primary and not matches_also:
                    continue
            if tier_low and str(v.get("tier") or "standard").lower() != tier_low:
                continue
            if gender_low and str(v.get("gender") or "").lower() != gender_low:
                continue
            out.append(v)
        return out

    def _sort_key(v: dict) -> tuple:
        v_lang = str(v.get("language") or "en-IN").lower().split("-")[0]
        is_exact_lang = 0 if (language and language.lower().split("-")[0] == v_lang) else 1
        rec_rank = 0 if v.get("recommended") else 1
        tier_rank = 0 if str(v.get("tier") or "").lower() == "premium" else 1
        return (is_exact_lang, rec_rank, tier_rank, lang_order.get(v_lang, 50), str(v.get("name") or ""))

    if provider:
        prov = get_tts_provider(provider)
        if prov is None:
            raise HTTPException(status_code=404, detail="Provider not available")
        filtered = sorted(_filter_items(_cached_list_voices(prov, provider), provider), key=_sort_key)
        return {"provider": provider, "voices": filtered}

    result = {}
    unified = []
    for p in get_available_tts_providers():
        prov = get_tts_provider(p)
        if prov:
            filtered = sorted(_filter_items(_cached_list_voices(prov, p), p), key=_sort_key)
            result[p] = filtered
            unified.extend(filtered)
    unified.sort(key=_sort_key)
    return {"providers": result, "voices": unified}


@router.post("/preview")
async def preview_voice(body: PreviewBody, ctx: AuthContext = Depends(require_org_context)):
    auth_rate_limiter.check_or_raise(f"voice_preview:{ctx.org_id}", limit=30, window_seconds=60)
    prov = get_tts_provider(body.provider) if body.provider else None
    resolved_name = body.provider
    if prov is None and not body.provider:
        available = get_available_tts_providers()
        if available:
            resolved_name = available[0]
            prov = get_tts_provider(resolved_name)
    if prov is None:
        raise HTTPException(status_code=404, detail="No TTS provider available")
    try:
        audio = prov.generate(body.text, voice=body.voice, language=body.language)
    except Exception as exc:
        msg_low = str(exc).lower()
        logger.warning("Voice preview failed (provider=%s): %s", resolved_name, exc)
        if any(tok in msg_low for tok in ("402", "insufficient", "credit", "quota", "payment required")):
            raise HTTPException(
                status_code=503,
                detail="Voice preview provider credits are exhausted. Please try another voice or contact support.",
            ) from exc
        if any(tok in msg_low for tok in ("401", "403", "unauthorized", "invalid api key", "forbidden")):
            raise HTTPException(
                status_code=503,
                detail="Voice preview provider authentication failed. Please contact support.",
            ) from exc
        raise HTTPException(status_code=502, detail="Voice preview generation failed. Please try another voice.") from exc

    if not audio:
        logger.warning("Voice preview returned empty audio (provider=%s, voice=%s)", resolved_name, body.voice)
        raise HTTPException(
            status_code=502,
            detail="Voice preview returned no audio. Please try another voice.",
        )

    audio_mime = "audio/wav" if audio[:4] == b"RIFF" else "audio/mpeg"
    return {
        "provider": resolved_name,
        "audio_base64": base64.b64encode(audio).decode(),
        "audio_mime": audio_mime,
        "status": "ok",
    }


@router.get("/library")
async def get_library(ctx: AuthContext = Depends(require_org_context)):
    if not ctx.org_id:
        raise HTTPException(status_code=400, detail="Org context required")
    return {"profiles": list_profiles(ctx.org_id)}


@router.post("/library")
async def save_voice(body: SaveVoiceBody, ctx: AuthContext = Depends(require_org_roles({"owner", "admin"}))):
    if not ctx.org_id:
        raise HTTPException(status_code=400, detail="Org context required")
    if body.voice_type == "cloned":
        auth_rate_limiter.check_or_raise(f"voice_clone:{ctx.org_id}", limit=5, window_seconds=3600)
        if not body.consent_record_id or not has_active_consent(ctx.org_id, body.consent_record_id):
            raise HTTPException(status_code=403, detail="Active voice-owner consent record required for cloned voices")
    profile = create_profile(
        org_id=ctx.org_id,
        name=body.name,
        provider=body.provider,
        provider_voice_id=body.provider_voice_id,
        voice_type=body.voice_type,
        language=body.language,
        accent=body.accent,
        consent_record_id=body.consent_record_id,
        verification_status="self_attested" if body.voice_type == "cloned" else "standard",
    )
    if body.voice_type == "cloned":
        create_clone_audit_log(ctx.org_id, "create", ctx.email, voice_profile_id=profile["id"])
    return {"profile": profile}


@router.patch("/library/{profile_id}")
async def patch_voice(profile_id: str, body: UpdateVoiceBody, ctx: AuthContext = Depends(require_org_roles({"owner", "admin"}))):
    if not ctx.org_id:
        raise HTTPException(status_code=400, detail="Org context required")
    updates = {k: v for k, v in body.model_dump().items() if v is not None}
    prof = update_profile(ctx.org_id, profile_id, updates)
    if not prof:
        raise HTTPException(status_code=404, detail="Profile not found")
    return {"profile": prof}


@router.delete("/library/{profile_id}")
async def delete_voice(profile_id: str, ctx: AuthContext = Depends(require_org_roles({"owner", "admin"}))):
    if not ctx.org_id:
        raise HTTPException(status_code=400, detail="Org context required")
    existing = get_profile(ctx.org_id, profile_id)
    if not existing:
        raise HTTPException(status_code=404, detail="Profile not found")
    if existing.get("voice_type") == "cloned" and existing.get("provider_voice_id"):
        prov = get_tts_provider(existing.get("provider") or "elevenlabs")
        if prov and hasattr(prov, "delete_voice"):
            try:
                prov.delete_voice(str(existing["provider_voice_id"]))
            except Exception:
                pass
    ok = soft_delete_profile(ctx.org_id, profile_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Profile not found")
    create_clone_audit_log(ctx.org_id, "delete", ctx.email, voice_profile_id=profile_id)
    return {"status": "deleted"}


MAX_CLONE_UPLOAD_BYTES = 15 * 1024 * 1024
_UPLOAD_CHUNK_BYTES = 64 * 1024


@router.post("/clone", status_code=201)
async def clone_voice_upload(
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
    name: str = Form(..., min_length=1, max_length=100),
    consent_record_id: str = Form(..., min_length=1),
    language: str = Form("te-IN"),
    description: str = Form(""),
    remove_background_noise: bool = Form(True),
    provider: Optional[str] = Form(None),
    file: UploadFile = File(...),
):
    if not ctx.org_id:
        raise HTTPException(status_code=400, detail="Org context required")
    auth_rate_limiter.check_or_raise(f"voice_clone:{ctx.org_id}", limit=5, window_seconds=3600)
    if not has_active_consent(ctx.org_id, consent_record_id):
        raise HTTPException(status_code=403, detail="Active voice-owner consent record required for voice cloning")

    filename = (file.filename or "sample.mp3").strip()
    ext = ("." + filename.rsplit(".", 1)[-1].lower()) if "." in filename else ""
    if ext not in {".mp3", ".wav", ".m4a", ".ogg", ".webm"}:
        await file.close()
        raise HTTPException(status_code=400, detail="Unsupported audio format. Upload MP3, WAV, M4A, OGG, or WEBM.")

    # Bounded chunked read: abort immediately once max upload size is exceeded
    buf = bytearray()
    try:
        while True:
            chunk = await file.read(_UPLOAD_CHUNK_BYTES)
            if not chunk:
                break
            if len(buf) + len(chunk) > MAX_CLONE_UPLOAD_BYTES:
                raise HTTPException(status_code=413, detail="Audio sample exceeds 15 MB limit")
            buf.extend(chunk)
    finally:
        await file.close()

    audio_bytes = bytes(buf)
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Uploaded audio file is empty")

    candidate_names = [provider.strip().lower()] if provider else ["fish_audio", "cartesia", "elevenlabs"]
    cloned = None
    used_provider = ""
    last_exc: Exception | None = None
    for pname in candidate_names:
        prov = get_tts_provider(pname)
        if prov is None or not hasattr(prov, "clone_voice"):
            continue
        try:
            kwargs: dict[str, Any] = {
                "name": name.strip(),
                "audio_bytes": audio_bytes,
                "filename": filename,
                "description": description.strip(),
                "remove_background_noise": remove_background_noise,
            }
            if pname == "cartesia":
                kwargs["language"] = language
            cloned = prov.clone_voice(**kwargs)
            used_provider = pname
            break
        except Exception as exc:
            last_exc = exc
            logger.warning("Voice cloning failed (provider=%s, org_id=%s): %s", pname, ctx.org_id, exc)
            continue

    if cloned is None:
        if last_exc is None:
            raise HTTPException(status_code=503, detail="Voice cloning engine is not configured")
        msg_low = str(last_exc).lower()
        if any(tok in msg_low for tok in ("can_not_use_instant_voice_cloning", "402", "subscription", "paid_plan", "upgrade")):
            raise HTTPException(
                status_code=402,
                detail="Voice cloning is not enabled on the current voice provider plan (requires Instant Voice Cloning entitlement).",
            ) from last_exc
        if any(tok in msg_low for tok in ("401", "403", "unauthorized", "invalid api key")):
            raise HTTPException(status_code=503, detail="Voice cloning provider authentication failed.") from last_exc
        raise HTTPException(status_code=502, detail="Voice cloning provider error. Please check your audio sample and try again.") from last_exc

    profile = create_profile(
        org_id=ctx.org_id,
        name=name.strip(),
        provider=used_provider,
        provider_voice_id=cloned["voice_id"],
        voice_type="cloned",
        language=language,
        consent_record_id=consent_record_id,
        verification_status="self_attested",
    )
    create_clone_audit_log(
        ctx.org_id,
        "clone_created",
        ctx.email,
        voice_profile_id=profile["id"],
        details={"provider": used_provider, "provider_voice_id": cloned["voice_id"], "language": language},
    )
    return {"profile": profile}


@router.post("/assign")
async def assign_voice(body: AssignBody, ctx: AuthContext = Depends(require_org_roles({"owner", "admin"}))):
    import os

    if not ctx.org_id:
        raise HTTPException(status_code=400, detail="Org context required")
    strict = os.environ.get("ENVIRONMENT", "").strip().lower() in {"prod", "production"} or os.environ.get("STRICT_PERSISTENCE", "").strip().lower() in {"1", "true", "yes"}
    try:
        from agents_db import get_agent_row

        agent = await get_agent_row(body.agent_id)
    except Exception as exc:
        if strict:
            raise HTTPException(status_code=503, detail="Unable to verify agent ownership") from exc
        agent = None
    if agent is None:
        if strict:
            raise HTTPException(status_code=404, detail="Agent not found")
    elif not ctx.is_superadmin and str(agent.get("org_id") or "") != str(ctx.org_id or ""):
        raise HTTPException(status_code=404, detail="Agent not found")

    ok = assign_voice_to_agent(ctx.org_id, body.agent_id, body.voice_profile_id)
    if not ok:
        raise HTTPException(status_code=404, detail="Voice profile not found or revoked")

    # Sync the assigned voice profile's provider and voice ID onto the agent record
    # so the LiveKit runtime actually speaks using the selected/cloned voice.
    prof = get_profile(ctx.org_id, body.voice_profile_id)
    if agent is not None and prof and prof.get("provider_voice_id"):
        try:
            from agents_db import update_agent_row

            await update_agent_row(
                body.agent_id,
                {
                    "tts_provider": prof.get("provider") or "cartesia",
                    "tts_voice_id": str(prof["provider_voice_id"]),
                },
            )
        except Exception as exc:
            logger.warning("Failed to sync assigned voice onto agent %s: %s", body.agent_id, exc)

    return {"status": "assigned", "agent_id": body.agent_id, "voice_profile_id": body.voice_profile_id}


@router.get("/clone/consent")
async def get_consents(ctx: AuthContext = Depends(require_org_context)):
    return {"consents": list_consent_records(str(ctx.org_id))}


@router.post("/clone/consent", status_code=201)
async def create_consent(body: ConsentBody, request: Request, ctx: AuthContext = Depends(require_org_roles({"owner", "admin"}))):
    ip = (request.headers.get("X-Real-IP") or (request.client.host if request.client else "")).strip()
    ua = (request.headers.get("User-Agent") or "")[:200]
    rec = create_consent_record(
        str(ctx.org_id),
        str(ctx.user_id),
        body.consent_text,
        consent_version=body.consent_version,
        ip_address=ip,
        user_agent=ua,
    )
    create_clone_audit_log(str(ctx.org_id), "consent_granted", ctx.email, details={"consent_id": rec["id"]})
    return {"consent": rec}


@router.post("/clone/consent/{consent_id}/revoke")
async def revoke_voice_consent(consent_id: str, ctx: AuthContext = Depends(require_org_roles({"owner", "admin"}))):
    ok = revoke_consent(str(ctx.org_id), consent_id, ctx.email)
    if not ok:
        raise HTTPException(status_code=404, detail="Consent record not found")
    return {"status": "revoked", "consent_id": consent_id}


@router.get("/clone/audit")
async def get_clone_audit(ctx: AuthContext = Depends(require_org_context)):
    return {"audit_logs": list_voice_clone_audit_logs(str(ctx.org_id))}
