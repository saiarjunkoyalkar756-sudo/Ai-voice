"""Fish Audio TTS provider (real REST integration, requires FISH_AUDIO_API_KEY)."""
from __future__ import annotations
import os
import httpx
from providers.base.tts_provider import BaseTTSProvider


class FishAudioTTSProvider(BaseTTSProvider):
    name = "fish_audio"
    BASE_URL = "https://api.fish.audio/v1/tts"

    def __init__(self) -> None:
        super().__init__(api_key=os.environ.get("FISH_AUDIO_API_KEY", "").strip() or None)

    def generate(self, text: str, voice: str = "default", **kwargs) -> bytes:
        if not self.api_key:
            return b""
        try:
            headers = {"Authorization": f"Bearer {self.api_key}", "Content-Type": "application/json"}
            payload: dict[str, object] = {"text": text, "format": "mp3"}
            if voice and voice != "default":
                payload["reference_id"] = voice
            with httpx.Client(timeout=30.0) as client:
                resp = client.post(self.BASE_URL, headers=headers, json=payload)
                resp.raise_for_status()
                return resp.content
        except Exception:
            return b""

    def clone_voice(
        self,
        name: str,
        audio_bytes: bytes,
        filename: str = "sample.mp3",
        description: str = "",
        remove_background_noise: bool = True,
    ) -> dict[str, str]:
        """Create a private voice clone via Fish Audio POST /model."""
        if not self.api_key:
            raise RuntimeError("Fish Audio credentials are not configured")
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
        with httpx.Client(timeout=60.0) as client:
            resp = client.post(
                "https://api.fish.audio/model",
                headers={"Authorization": f"Bearer {self.api_key}"},
                data={
                    "type": "tts",
                    "train_mode": "fast",
                    "visibility": "private",
                    "title": name[:100],
                    "description": (description or f"Voicely private cloned voice: {name}")[:500],
                },
                files=[("voices", (fname, audio_bytes, mime))],
            )
            if resp.status_code not in (200, 201):
                raise RuntimeError(f"Fish Audio voice clone failed ({resp.status_code}): {resp.text[:300]}")
            data = resp.json()
            vid = data.get("_id") or data.get("id")
            if not vid:
                raise RuntimeError("Fish Audio clone response missing model id")
            return {"voice_id": str(vid), "name": data.get("title") or name, "provider": self.name}

    def delete_voice(self, voice_id: str) -> bool:
        if not self.api_key or not voice_id:
            return False
        try:
            with httpx.Client(timeout=15.0) as client:
                resp = client.delete(
                    f"https://api.fish.audio/model/{voice_id}",
                    headers={"Authorization": f"Bearer {self.api_key}"},
                )
                return resp.status_code in (200, 204)
        except Exception:
            return False

    async def stream_generate(self, text: str, voice: str = "default", **kwargs):
        return
        yield b""

    def list_voices(self) -> list[dict[str, str]]:
        return []

    def supported_languages(self) -> list[str]:
        return ["en", "zh"]

    def health_check(self) -> bool:
        if not self.api_key:
            return False
        try:
            with httpx.Client(timeout=5.0) as client:
                resp = client.get("https://api.fish.audio/v1/voices", headers={"Authorization": f"Bearer {self.api_key}"})
                return resp.status_code == 200
        except Exception:
            return False
