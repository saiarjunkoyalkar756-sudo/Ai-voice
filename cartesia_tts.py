"""Cartesia Sonic TTS helpers — voice aliases, language mapping, plugin factory."""
from __future__ import annotations

import os
import re

DEFAULT_CARTESIA_TTS_MODEL = "sonic-3"
# Primary Cartesia voice for Telugu (native lang=te)
RAMYA_VOICE_ID = "cf061d8b-a752-4865-81a2-57570a6e0565"
RAMYA_VOICE_ALIAS = "ramya"
CHARAN_VOICE_ID = "82c2afc8-ebbc-4802-8ccf-036dc0fa1e3b"
CHARAN_VOICE_ALIAS = "charan"
SINDHU_VOICE_ID = "07bc462a-c644-49f1-baf7-82d5599131be"
SINDHU_VOICE_ALIAS = "sindhu"
VIDYA_TE_VOICE_ID = "3a8e6fea-81e5-4d4d-8755-86093146cdb8"
VIDYA_TE_VOICE_ALIAS = "vidya"
SHANTI_TE_VOICE_ID = "4418bb06-8329-49a1-bb11-53bb64ca0547"
SHANTI_TE_VOICE_ALIAS = "shanti"
VIKRAM_VOICE_ID = "38bded0a-3ab4-42d1-8e47-2e0b6b10ced9"
VIKRAM_VOICE_ALIAS = "vikram"

# Hindi native voices (lang=hi)
SIYA_HI_VOICE_ID = "4459a9a5-69d6-4680-b970-e13dc51845b6"
SIYA_HI_VOICE_ALIAS = "siya"
SANA_HI_VOICE_ID = "e6b71342-48f1-4c70-a13a-d197b176ff24"
SANA_HI_VOICE_ALIAS = "sana"
KABIR_HI_VOICE_ID = "cb9c954d-bcaa-43ed-82bf-aeb5e88a3cb5"
KABIR_HI_VOICE_ALIAS = "kabir"
ROHAN_HI_VOICE_ID = "4877b818-c7fe-4c89-b1cf-eadf8e23da72"
ROHAN_HI_VOICE_ALIAS = "rohan"
DEV_HI_VOICE_ID = "910fb75e-1d20-4840-ac63-ac6b26a71bdc"
DEV_HI_VOICE_ALIAS = "dev"

# Tamil native voices (lang=ta)
KARTHIK_TA_VOICE_ID = "19f28c21-ae34-499f-b64a-f7b09cd9b516"
KARTHIK_TA_VOICE_ALIAS = "karthik"
JANANI_TA_VOICE_ID = "fb7d8d97-9730-4165-bd79-36b5ce61b5f2"
JANANI_TA_VOICE_ALIAS = "janani"
ANITHA_TA_VOICE_ID = "d4470f50-295e-4e11-82a2-158d45bf6abc"
ANITHA_TA_VOICE_ALIAS = "anitha"
NITHYA_TA_VOICE_ID = "80e4e2b3-ec54-4930-97ac-667eba950352"
NITHYA_TA_VOICE_ALIAS = "nithya"
KAVITHA_TA_VOICE_ID = "01d7796d-ac10-4ea3-8df0-3cc04f2d25ff"
KAVITHA_TA_VOICE_ALIAS = "kavitha-ta"

# English voices (lang=en)
DANIEL_EN_VOICE_ID = "47c38ca4-5f35-497b-b1a3-415245fb35e1"
JACQUELINE_EN_VOICE_ID = "9626c31c-bec5-4cca-baa8-f8ba9e84c8bc"

# Account-owned Hindi/EN/MR clone (never use as default for Telugu!)
DEFAULT_CARTESIA_VOICE_ID = RAMYA_VOICE_ID
NIVAS_VOICE_ALIAS = "nivas"
NIVI_HINDI_VOICE_ID = "6cb25f72-380e-4d76-acc4-75d95df97ee9"
NIVI_HINDI_VOICE_ALIAS = "nivi-hindi"

_CARTESIA_VOICES: list[dict[str, str]] = [
    # --- Telugu (te-IN) — 5 curated native voices ---
    {"alias": RAMYA_VOICE_ALIAS, "id": RAMYA_VOICE_ID, "name": "Ramya · Natural Telugu", "gender": "female", "language": "te-IN"},
    {"alias": CHARAN_VOICE_ALIAS, "id": CHARAN_VOICE_ID, "name": "Charan · Clear Telugu", "gender": "male", "language": "te-IN"},
    {"alias": SINDHU_VOICE_ALIAS, "id": SINDHU_VOICE_ID, "name": "Sindhu · Conversational Telugu", "gender": "female", "language": "te-IN"},
    {"alias": VIDYA_TE_VOICE_ALIAS, "id": VIDYA_TE_VOICE_ID, "name": "Vidya · Warm Telugu", "gender": "female", "language": "te-IN"},
    {"alias": SHANTI_TE_VOICE_ALIAS, "id": SHANTI_TE_VOICE_ID, "name": "Shanti · Calm Telugu", "gender": "female", "language": "te-IN"},
    # --- Hindi (hi-IN) — 5 curated native voices ---
    {"alias": SIYA_HI_VOICE_ALIAS, "id": SIYA_HI_VOICE_ID, "name": "Siya · Bright Hindi", "gender": "female", "language": "hi-IN"},
    {"alias": SANA_HI_VOICE_ALIAS, "id": SANA_HI_VOICE_ID, "name": "Sana · Friendly Hindi", "gender": "female", "language": "hi-IN"},
    {"alias": KABIR_HI_VOICE_ALIAS, "id": KABIR_HI_VOICE_ID, "name": "Kabir · Confident Hindi", "gender": "male", "language": "hi-IN"},
    {"alias": ROHAN_HI_VOICE_ALIAS, "id": ROHAN_HI_VOICE_ID, "name": "Rohan · Steady Hindi", "gender": "male", "language": "hi-IN"},
    {"alias": DEV_HI_VOICE_ALIAS, "id": DEV_HI_VOICE_ID, "name": "Dev · Friendly Hindi", "gender": "male", "language": "hi-IN"},
    # --- Tamil (ta-IN) — 5 curated native voices ---
    {"alias": KARTHIK_TA_VOICE_ALIAS, "id": KARTHIK_TA_VOICE_ID, "name": "Karthik · Clear Tamil", "gender": "male", "language": "ta-IN"},
    {"alias": JANANI_TA_VOICE_ALIAS, "id": JANANI_TA_VOICE_ID, "name": "Janani · Calm Tamil", "gender": "female", "language": "ta-IN"},
    {"alias": ANITHA_TA_VOICE_ALIAS, "id": ANITHA_TA_VOICE_ID, "name": "Anitha · Warm Tamil", "gender": "female", "language": "ta-IN"},
    {"alias": NITHYA_TA_VOICE_ALIAS, "id": NITHYA_TA_VOICE_ID, "name": "Nithya · Polished Tamil", "gender": "female", "language": "ta-IN"},
    {"alias": KAVITHA_TA_VOICE_ALIAS, "id": KAVITHA_TA_VOICE_ID, "name": "Kavitha · Clear Tamil", "gender": "female", "language": "ta-IN"},
    # --- Legacy account aliases (Hindi/MR/Telugu) ---
    {"alias": NIVAS_VOICE_ALIAS, "id": NIVI_HINDI_VOICE_ID, "name": "Nivas Hindi/EN/MR", "gender": "male", "language": "hi-IN"},
    {"alias": NIVI_HINDI_VOICE_ALIAS, "id": NIVI_HINDI_VOICE_ID, "name": "Nivas Hindi/EN/MR", "gender": "male", "language": "hi-IN"},
    {"alias": VIKRAM_VOICE_ALIAS, "id": VIKRAM_VOICE_ID, "name": "Vikram · Telugu Narrator", "gender": "male", "language": "te-IN"},
]

_CARTESIA_LANG_MAP = {
    "te-IN": "te",
    "hi-IN": "hi",
    "en-IN": "en",
    "ta-IN": "ta",
    "kn-IN": "kn",
    "ml-IN": "ml",
    "mr-IN": "mr",
    "gu-IN": "gu",
    "bn-IN": "bn",
    "en-US": "en",
    "en-us": "en",
    "en-in": "en",
}

_VOICE_ALIASES = {
    voice["alias"]: voice["id"] for voice in _CARTESIA_VOICES
}
_VOICE_ALIASES["cartesia-default"] = RAMYA_VOICE_ID
# Map common Indian female/male names onto genuine native Cartesia voices
_VOICE_ALIASES["kavya"] = RAMYA_VOICE_ID
_VOICE_ALIASES["kavitha"] = SINDHU_VOICE_ID
_VOICE_ALIASES["priya"] = SIYA_HI_VOICE_ID
_VOICE_ALIASES["ritu"] = JACQUELINE_EN_VOICE_ID
_VOICE_ALIASES["mani"] = CHARAN_VOICE_ID
_VOICE_ALIASES["gokul"] = CHARAN_VOICE_ID
_VOICE_ALIASES["vijay"] = CHARAN_VOICE_ID

_UUID_RE = re.compile(
    r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$",
    re.IGNORECASE,
)


def to_cartesia_lang(tts_language: str) -> str:
    raw = (tts_language or "te-IN").strip()
    mapped = _CARTESIA_LANG_MAP.get(raw)
    if mapped:
        return mapped
    if "-" in raw:
        return raw.split("-", 1)[0].lower()
    return raw.lower() or "en"


def resolve_cartesia_voice(voice: str) -> str:
    raw = (voice or "").strip()
    if not raw:
        return DEFAULT_CARTESIA_VOICE_ID
    alias = _VOICE_ALIASES.get(raw.lower())
    if alias:
        return alias
    if _UUID_RE.match(raw):
        return raw
    return raw


def resolve_premium_voice_clone(
    voice: str,
    *,
    live_config: dict | None = None,
    campaign_id: str | None = None,
) -> str:
    """
    Premium voice-clone hook for Cartesia (or ElevenLabs) deployments.

    Set ``cartesia_premium_voice_id`` or ``premium_voice_clone_id`` in agent/campaign
    config to override the default Sonic voice with a customer-specific clone UUID.
    Campaign-level ``voice_clone_id`` takes precedence when ``campaign_id`` is set.

    ElevenLabs premium path: set ``premium_tts_provider`` to ``elevenlabs`` and
    ``premium_voice_clone_id`` — wire through ``tts_provider.py`` when enabled.
    """
    cfg = live_config or {}
    clone_id = ""

    if campaign_id:
        campaign_clones = cfg.get("campaign_voice_clones") or {}
        if isinstance(campaign_clones, dict):
            clone_id = str(campaign_clones.get(campaign_id) or "").strip()

    if not clone_id:
        clone_id = str(
            cfg.get("cartesia_premium_voice_id")
            or cfg.get("premium_voice_clone_id")
            or ""
        ).strip()

    if clone_id and _UUID_RE.match(clone_id):
        return clone_id
    return resolve_cartesia_voice(voice)


def cartesia_voice_for_turn_language(lang: str, *, live_config: dict | None = None) -> str:
    """Pick Cartesia voice id for a turn language (hme preset uses Nivi for hi/mr)."""
    from language_router import HME_PRESET, resolve_lang_preset

    live_config = live_config or {}
    preset = resolve_lang_preset(live_config.get("lang_preset"), live_config)
    voice_map = cartesia_prebake_voice_map(preset)
    return voice_map.get(lang) or resolve_cartesia_voice(live_config.get("tts_voice") or NIVAS_VOICE_ALIAS)


def cartesia_prebake_voice_map(lang_preset: str | None = None) -> dict[str, str]:
    """Language → Cartesia voice id for prewarm (preset-aware)."""
    from language_router import HME_PRESET, TINGLISH_PRESET, resolve_lang_preset

    preset = resolve_lang_preset(lang_preset)
    try:
        from lang_presets_store import get_voice_per_lang

        stored = get_voice_per_lang(preset)
        if stored:
            return stored
    except Exception:
        pass
    if preset == HME_PRESET:
        return {
            "hi": SIYA_HI_VOICE_ID,
            "mr": NIVI_HINDI_VOICE_ID,
            "en-in": DANIEL_EN_VOICE_ID,
        }
    if preset == TINGLISH_PRESET:
        return {
            "te": RAMYA_VOICE_ID,
            "en-in": DANIEL_EN_VOICE_ID,
        }
    return {"en-in": DANIEL_EN_VOICE_ID}


async def synthesize_cartesia_pcm(
    text: str,
    *,
    api_key: str,
    voice_id: str,
    language: str,
    model: str = DEFAULT_CARTESIA_TTS_MODEL,
) -> bytes:
    """Synthesize raw PCM (s16le 24kHz) via Cartesia bytes API."""
    import httpx

    async with httpx.AsyncClient(timeout=45.0) as client:
        resp = await client.post(
            "https://api.cartesia.ai/tts/bytes",
            headers={
                "X-API-Key": api_key,
                "Cartesia-Version": "2024-11-13",
                "Content-Type": "application/json",
            },
            json={
                "model_id": model,
                "transcript": text,
                "voice": {"mode": "id", "id": resolve_cartesia_voice(voice_id)},
                "language": to_cartesia_lang(language),
                "output_format": {
                    "container": "raw",
                    "encoding": "pcm_s16le",
                    "sample_rate": 24000,
                },
            },
        )
        resp.raise_for_status()
        return resp.content


def cartesia_voice_catalog_entries() -> list[dict[str, str]]:
    return [
        {
            "id": voice["id"],
            "name": voice["name"],
            "gender": voice["gender"],
            "quality": "cloned · sonic-3.5",
            "provider": "cartesia",
        }
        for voice in _CARTESIA_VOICES
    ]


def build_cartesia_tts(
    *,
    live_config: dict,
    tts_voice: str,
    tts_language: str,
    get_secret,
):
    from livekit.plugins import cartesia

    api_key = (
        live_config.get("cartesia_api_key")
        or get_secret("CARTESIA_API_KEY")
        or os.environ.get("CARTESIA_API_KEY")
    )
    if not api_key:
        raise ValueError("CARTESIA_API_KEY is required for Cartesia TTS")

    model = (
        live_config.get("cartesia_tts_model")
        or os.environ.get("CARTESIA_TTS_MODEL")
        or DEFAULT_CARTESIA_TTS_MODEL
    )
    voice = resolve_premium_voice_clone(
        tts_voice,
        live_config=live_config,
        campaign_id=live_config.get("campaign_id"),
    )
    language = to_cartesia_lang(
        tts_language or live_config.get("tts_language", "te-IN")
    )
    return cartesia.TTS(
        api_key=api_key,
        model=model,
        voice=voice,
        language=language,
        sample_rate=24000,
        word_timestamps=False,
    )