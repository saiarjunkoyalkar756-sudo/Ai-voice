"""ElevenLabs TTS & Voice Cloning provider (real REST integration, requires ELEVENLABS_API_KEY)."""
from __future__ import annotations

import os
from typing import Any, Dict, List, Optional

import httpx

from providers.base.tts_provider import BaseTTSProvider


class ElevenLabsTTSProvider(BaseTTSProvider):
    name = "elevenlabs"
    BASE_URL = "https://api.elevenlabs.io/v1/text-to-speech"

    def __init__(self) -> None:
        super().__init__(api_key=os.environ.get("ELEVENLABS_API_KEY", "").strip() or None)

    def generate(self, text: str, voice: str = "default", **kwargs) -> bytes:
        if not self.api_key:
            return b""
        voice_id = voice if voice != "default" else "EXAVITQu4vr4xnSDxMaL"
        try:
            url = f"{self.BASE_URL}/{voice_id}"
            headers = {"xi-api-key": self.api_key, "Content-Type": "application/json"}
            payload = {"text": text, "model_id": "eleven_multilingual_v2"}
            with httpx.Client(timeout=60.0) as client:
                resp = client.post(url, headers=headers, json=payload)
                resp.raise_for_status()
                return resp.content
        except Exception:
            return b""

    async def stream_generate(self, text: str, voice: str = "default", **kwargs):
        return
        yield b""

    def list_voices(self) -> List[Dict[str, Any]]:
        if not self.api_key:
            return []
        try:
            with httpx.Client(timeout=10.0) as client:
                resp = client.get("https://api.elevenlabs.io/v1/voices", headers={"xi-api-key": self.api_key})
                resp.raise_for_status()
                data = resp.json()
                out: List[Dict[str, Any]] = []
                for idx, v in enumerate(data.get("voices", [])):
                    labels = v.get("labels") or {}
                    raw_name = str(v.get("name") or "Voice")
                    short_name = raw_name.split(" - ")[0].strip()
                    use_case = str(labels.get("use_case") or "")
                    desc_word = str(labels.get("descriptive") or "Natural").replace("_", " ").title()
                    gender = str(labels.get("gender") or "neutral").lower()
                    accent = str(labels.get("accent") or "global").title()
                    raw_lang = str(labels.get("language") or "en").strip().lower().split("-")[0]
                    lang_map = {"te": "te-IN", "hi": "hi-IN", "ta": "ta-IN", "kn": "kn-IN", "ml": "ml-IN", "mr": "mr-IN", "en": "en-IN"}
                    primary_lang = lang_map.get(raw_lang, "en-IN")
                    # Only advertise languages the voice is actually tagged for — do not
                    # falsely list English premade voices under Telugu/Hindi/Tamil.
                    also_speaks = [primary_lang] if primary_lang != "en-IN" else ["en-IN", "en-US"]
                    is_conv = use_case in ("conversational", "informative_educational", "entertainment_tv")
                    out.append({
                        "voice_id": v.get("voice_id"),
                        "id": v.get("voice_id"),
                        "code": f"P{idx + 1:02d}",
                        "name": short_name,
                        "display_name": f"{short_name} · {desc_word}",
                        "language": primary_lang,
                        "also_speaks": also_speaks,
                        "gender": gender,
                        "mood": desc_word,
                        "tier": "premium",
                        "recommended": is_conv and idx < 8,
                        "badge": "Best for " + {"te-IN": "Telugu", "hi-IN": "Hindi", "ta-IN": "Tamil", "kn-IN": "Kannada", "en-IN": "English"}.get(primary_lang, "English") if is_conv and idx < 6 else "",
                        "description": f"{accent} · {desc_word}",
                    })
                return out
        except Exception:
            return []

    def clone_voice(
        self,
        name: str,
        audio_bytes: bytes,
        filename: str = "sample.mp3",
        description: str = "",
        remove_background_noise: bool = True,
    ) -> Dict[str, Any]:
        """Create an Instant Voice Clone via ElevenLabs POST /v1/voices/add."""
        if not self.api_key:
            raise RuntimeError("Voice cloning credentials are not configured")
        if not audio_bytes:
            raise ValueError("Audio sample is empty")
        url = "https://api.elevenlabs.io/v1/voices/add"
        headers = {"xi-api-key": self.api_key}
        data = {
            "name": name[:100],
            "description": (description or f"Voicely cloned voice: {name}")[:500],
            "remove_background_noise": "true" if remove_background_noise else "false",
        }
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
        files = [("files", (fname, audio_bytes, mime))]
        with httpx.Client(timeout=60.0) as client:
            resp = client.post(url, headers=headers, data=data, files=files)
            if resp.status_code >= 400:
                detail = ""
                try:
                    detail = str((resp.json() or {}).get("detail") or resp.text[:200])
                except Exception:
                    detail = resp.text[:200]
                raise RuntimeError(f"Voice clone failed ({resp.status_code}): {detail}")
            payload = resp.json() or {}
            voice_id = payload.get("voice_id")
            if not voice_id:
                raise RuntimeError("Voice clone response did not include voice_id")
            return {"voice_id": str(voice_id), "requires_verification": bool(payload.get("requires_verification", False))}

    def delete_voice(self, voice_id: str) -> bool:
        """Delete a cloned voice from ElevenLabs."""
        if not self.api_key or not voice_id:
            return False
        try:
            with httpx.Client(timeout=15.0) as client:
                resp = client.delete(f"https://api.elevenlabs.io/v1/voices/{voice_id}", headers={"xi-api-key": self.api_key})
                return resp.status_code in (200, 204)
        except Exception:
            return False

    def supported_languages(self) -> List[str]:
        return ["en-IN", "en-US", "hi-IN", "te-IN", "ta-IN"]

    def health_check(self) -> bool:
        if not self.api_key:
            return False
        try:
            with httpx.Client(timeout=5.0) as client:
                resp = client.get("https://api.elevenlabs.io/v1/user", headers={"xi-api-key": self.api_key})
                return resp.status_code == 200
        except Exception:
            return False
