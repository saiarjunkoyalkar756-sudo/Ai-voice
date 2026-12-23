"""Cartesia TTS provider (REST bytes + voice listing + health check)."""
from __future__ import annotations

import os
import time
from typing import Any, Dict, List, Optional

import httpx

from providers.base.tts_provider import BaseTTSProvider
from providers.manager.usage_tracker import record_usage


# Curated, API-verified native Cartesia Sonic-3 voices (5 per major language).
# Keeping this list curated prevents English voices from leaking into Telugu/Hindi/Tamil.
CURATED_CARTESIA_VOICES: List[Dict[str, Any]] = [
    # --- Telugu (te-IN) ---
    {"id": "cf061d8b-a752-4865-81a2-57570a6e0565", "name": "Ramya", "display_name": "Ramya · Natural Telugu", "language": "te-IN", "also_speaks": ["te-IN", "en-IN"], "gender": "female", "mood": "Warm", "tier": "premium", "recommended": True, "badge": "Best for Telugu", "description": "Native Telugu · Graceful & conversational host", "provider": "cartesia"},
    {"id": "82c2afc8-ebbc-4802-8ccf-036dc0fa1e3b", "name": "Charan", "display_name": "Charan · Clear Telugu", "language": "te-IN", "also_speaks": ["te-IN", "en-IN"], "gender": "male", "mood": "Professional", "tier": "premium", "recommended": True, "badge": "Best for Telugu", "description": "Native Telugu · Clear concierge voice", "provider": "cartesia"},
    {"id": "07bc462a-c644-49f1-baf7-82d5599131be", "name": "Sindhu", "display_name": "Sindhu · Conversational Telugu", "language": "te-IN", "also_speaks": ["te-IN", "en-IN"], "gender": "female", "mood": "Friendly", "tier": "premium", "recommended": True, "badge": "Voicely Special", "description": "Native Telugu · Natural everyday conversation", "provider": "cartesia"},
    {"id": "3a8e6fea-81e5-4d4d-8755-86093146cdb8", "name": "Vidya", "display_name": "Vidya · Empathetic Telugu", "language": "te-IN", "also_speaks": ["te-IN", "en-IN"], "gender": "female", "mood": "Warm", "tier": "standard", "recommended": True, "badge": "", "description": "Native Telugu · Warm & empathetic support", "provider": "cartesia"},
    {"id": "4418bb06-8329-49a1-bb11-53bb64ca0547", "name": "Shanti", "display_name": "Shanti · Calm Telugu", "language": "te-IN", "also_speaks": ["te-IN", "en-IN"], "gender": "female", "mood": "Professional", "tier": "standard", "recommended": False, "badge": "", "description": "Native Telugu · Calm & authoritative tone", "provider": "cartesia"},

    # --- Hindi (hi-IN) ---
    {"id": "4459a9a5-69d6-4680-b970-e13dc51845b6", "name": "Siya", "display_name": "Siya · Bright Hindi", "language": "hi-IN", "also_speaks": ["hi-IN", "en-IN"], "gender": "female", "mood": "Friendly", "tier": "premium", "recommended": True, "badge": "Best for Hindi", "description": "Native Hindi · Bright conversationalist", "provider": "cartesia"},
    {"id": "e6b71342-48f1-4c70-a13a-d197b176ff24", "name": "Sana", "display_name": "Sana · Friendly Hindi", "language": "hi-IN", "also_speaks": ["hi-IN", "en-IN"], "gender": "female", "mood": "Warm", "tier": "premium", "recommended": True, "badge": "Best for Hindi", "description": "Native Hindi · Friendly concierge", "provider": "cartesia"},
    {"id": "cb9c954d-bcaa-43ed-82bf-aeb5e88a3cb5", "name": "Kabir", "display_name": "Kabir · Confident Hindi", "language": "hi-IN", "also_speaks": ["hi-IN", "en-IN"], "gender": "male", "mood": "Confident", "tier": "premium", "recommended": True, "badge": "Voicely Special", "description": "Native Hindi · Confident sales & support", "provider": "cartesia"},
    {"id": "4877b818-c7fe-4c89-b1cf-eadf8e23da72", "name": "Rohan", "display_name": "Rohan · Steady Hindi", "language": "hi-IN", "also_speaks": ["hi-IN", "en-IN"], "gender": "male", "mood": "Professional", "tier": "standard", "recommended": True, "badge": "", "description": "Native Hindi · Steady communicator", "provider": "cartesia"},
    {"id": "910fb75e-1d20-4840-ac63-ac6b26a71bdc", "name": "Dev", "display_name": "Dev · Friendly Hindi", "language": "hi-IN", "also_speaks": ["hi-IN", "en-IN"], "gender": "male", "mood": "Friendly", "tier": "standard", "recommended": False, "badge": "", "description": "Native Hindi · Friendly host", "provider": "cartesia"},

    # --- Tamil (ta-IN) ---
    {"id": "19f28c21-ae34-499f-b64a-f7b09cd9b516", "name": "Karthik", "display_name": "Karthik · Clear Tamil", "language": "ta-IN", "also_speaks": ["ta-IN", "en-IN"], "gender": "male", "mood": "Professional", "tier": "premium", "recommended": True, "badge": "Best for Tamil", "description": "Native Tamil · Clear customer assistant", "provider": "cartesia"},
    {"id": "fb7d8d97-9730-4165-bd79-36b5ce61b5f2", "name": "Janani", "display_name": "Janani · Calm Tamil", "language": "ta-IN", "also_speaks": ["ta-IN", "en-IN"], "gender": "female", "mood": "Professional", "tier": "premium", "recommended": True, "badge": "Best for Tamil", "description": "Native Tamil · Calm professional voice", "provider": "cartesia"},
    {"id": "d4470f50-295e-4e11-82a2-158d45bf6abc", "name": "Anitha", "display_name": "Anitha · Warm Tamil", "language": "ta-IN", "also_speaks": ["ta-IN", "en-IN"], "gender": "female", "mood": "Warm", "tier": "premium", "recommended": True, "badge": "Voicely Special", "description": "Native Tamil · Warm guide", "provider": "cartesia"},
    {"id": "80e4e2b3-ec54-4930-97ac-667eba950352", "name": "Nithya", "display_name": "Nithya · Polished Tamil", "language": "ta-IN", "also_speaks": ["ta-IN", "en-IN"], "gender": "female", "mood": "Professional", "tier": "standard", "recommended": True, "badge": "", "description": "Native Tamil · Polished presence", "provider": "cartesia"},
    {"id": "01d7796d-ac10-4ea3-8df0-3cc04f2d25ff", "name": "Kavitha", "display_name": "Kavitha · Clear Tamil", "language": "ta-IN", "also_speaks": ["ta-IN", "en-IN"], "gender": "female", "mood": "Friendly", "tier": "standard", "recommended": False, "badge": "", "description": "Native Tamil · Clear communicator", "provider": "cartesia"},

    # --- English (en-IN / en) ---
    {"id": "47c38ca4-5f35-497b-b1a3-415245fb35e1", "name": "Daniel", "display_name": "Daniel · Modern Assistant", "language": "en-IN", "also_speaks": ["en-IN", "en-US"], "gender": "male", "mood": "Professional", "tier": "premium", "recommended": True, "badge": "Best for English", "description": "Clear English · Modern assistant", "provider": "cartesia"},
    {"id": "9626c31c-bec5-4cca-baa8-f8ba9e84c8bc", "name": "Jacqueline", "display_name": "Jacqueline · Reassuring Agent", "language": "en-IN", "also_speaks": ["en-IN", "en-US"], "gender": "female", "mood": "Warm", "tier": "premium", "recommended": True, "badge": "Best for English", "description": "Clear English · Reassuring support agent", "provider": "cartesia"},
    {"id": "f786b574-daa5-4673-aa0c-cbe3e8534c02", "name": "Katie", "display_name": "Katie · Friendly Support", "language": "en-IN", "also_speaks": ["en-IN", "en-US"], "gender": "female", "mood": "Friendly", "tier": "premium", "recommended": True, "badge": "Voicely Special", "description": "Clear English · Friendly problem solver", "provider": "cartesia"},
    {"id": "ef191366-f52f-447a-a398-ed8c0f2943a1", "name": "Archie", "display_name": "Archie · Approachable", "language": "en-IN", "also_speaks": ["en-IN", "en-US"], "gender": "male", "mood": "Friendly", "tier": "standard", "recommended": True, "badge": "", "description": "Clear English · Approachable conversationalist", "provider": "cartesia"},
    {"id": "a5136bf9-224c-4d76-b823-52bd5efcffcc", "name": "Jameson", "display_name": "Jameson · Easygoing Support", "language": "en-IN", "also_speaks": ["en-IN", "en-US"], "gender": "male", "mood": "Calm", "tier": "standard", "recommended": False, "badge": "", "description": "Clear English · Easygoing support voice", "provider": "cartesia"},
]


class CartesiaTTSProvider(BaseTTSProvider):
    name = "cartesia"
    default_voice = "cf061d8b-a752-4865-81a2-57570a6e0565"  # Ramya · Native Telugu

    def __init__(self, api_key: Optional[str] = None) -> None:
        super().__init__(api_key or os.environ.get("CARTESIA_API_KEY"))

    def supported_languages(self) -> List[str]:
        return ["te", "hi", "en", "ta", "kn", "ml", "mr", "gu", "bn", "pa", "es", "fr", "de"]

    def list_voices(self) -> List[Dict[str, Any]]:
        """Return the curated native-per-language Cartesia voice list (5 per language)."""
        return [dict(v) for v in CURATED_CARTESIA_VOICES]

    def generate(self, text: str, voice: Optional[str] = None, language: str = "te") -> bytes:
        if not self.api_key or not text:
            return b""
        t0 = time.monotonic()
        vid = voice or self.default_voice
        try:
            r = httpx.post(
                "https://api.cartesia.ai/tts/bytes",
                headers={
                    "X-API-Key": self.api_key,
                    "Cartesia-Version": "2024-11-13",
                    "Content-Type": "application/json",
                },
                json={
                    "model_id": os.environ.get("CARTESIA_TTS_MODEL", "sonic-3"),
                    "transcript": text,
                    "voice": {"mode": "id", "id": vid},
                    "language": (language or "te").strip().lower().split("-")[0],
                    "output_format": {"container": "mp3", "bit_rate": 128000, "sample_rate": 44100},
                },
                timeout=15.0,
            )
            if r.status_code == 200:
                record_usage(self.name, "tts", len(text), latency_ms=int((time.monotonic() - t0) * 1000))
                return r.content
        except Exception:
            pass
        return b""

    def clone_voice(
        self,
        name: str,
        audio_bytes: bytes,
        filename: str = "sample.mp3",
        description: str = "",
        remove_background_noise: bool = True,
        language: str = "en",
    ) -> Dict[str, Any]:
        """Create an Instant Voice Clone via Cartesia POST /voices/clone."""
        if not self.api_key:
            raise RuntimeError("Cartesia credentials are not configured")
        if not audio_bytes:
            raise ValueError("Audio sample is empty")
        fname = filename or "sample.mp3"
        ext = ("." + fname.rsplit(".", 1)[-1].lower()) if "." in fname else ".mp3"
        mime_map = {
            ".mp3": "audio/mpeg",
            ".wav": "audio/wav",
            ".m4a": "audio/mp4",
            ".ogg": "audio/ogg",
            ".webm": "audio/webm",
        }
        mime = mime_map.get(ext, "audio/mpeg")
        lang_code = (language or "en").strip().lower().split("-")[0]
        r = httpx.post(
            "https://api.cartesia.ai/voices/clone",
            headers={"X-API-Key": self.api_key, "Cartesia-Version": "2024-06-10"},
            data={
                "name": name[:100],
                "description": (description or f"Voicely cloned voice: {name}")[:500],
                "language": lang_code,
            },
            files={"clip": (fname, audio_bytes, mime)},
            timeout=60.0,
        )
        if r.status_code not in (200, 201):
            raise RuntimeError(f"Cartesia voice clone failed ({r.status_code}): {r.text[:300]}")
        data = r.json()
        vid = data.get("id")
        if not vid:
            raise RuntimeError("Cartesia clone response missing voice id")
        return {"voice_id": str(vid), "name": data.get("name") or name, "provider": self.name}

    def delete_voice(self, voice_id: str) -> bool:
        if not self.api_key or not voice_id:
            return False
        try:
            r = httpx.delete(
                f"https://api.cartesia.ai/voices/{voice_id}",
                headers={"X-API-Key": self.api_key, "Cartesia-Version": "2024-06-10"},
                timeout=15.0,
            )
            return r.status_code in (200, 204)
        except Exception:
            return False

    def health_check(self) -> bool:
        if not self.api_key:
            return False
        try:
            r = httpx.get(
                "https://api.cartesia.ai/voices",
                headers={"X-API-Key": self.api_key, "Cartesia-Version": "2024-06-10"},
                timeout=8.0,
            )
            return r.status_code == 200
        except Exception:
            return False
