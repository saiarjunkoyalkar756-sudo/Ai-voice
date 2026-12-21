"""AssemblyAI STT provider (real REST integration, requires ASSEMBLYAI_API_KEY)."""
from __future__ import annotations
import os
import time
import httpx
from providers.base.stt_provider import BaseSTTProvider


class AssemblyAISTTProvider(BaseSTTProvider):
    name = "assemblyai"
    BASE_URL = "https://api.assemblyai.com/v2"

    def __init__(self) -> None:
        super().__init__(api_key=os.environ.get("ASSEMBLYAI_API_KEY", "").strip() or None)

    def transcribe(self, audio_bytes: bytes, language: str = "en") -> str:
        if not self.api_key:
            return ""
        try:
            headers = {"authorization": self.api_key}
            # Upload
            with httpx.Client(timeout=30.0) as client:
                upload_resp = client.post(f"{self.BASE_URL}/upload", headers=headers, content=audio_bytes)
                upload_resp.raise_for_status()
                upload_url = upload_resp.json().get("upload_url")
                if not upload_url:
                    return ""
                # Submit transcription
                transcript_resp = client.post(
                    f"{self.BASE_URL}/transcript",
                    headers=headers,
                    json={"audio_url": upload_url, "language_code": language},
                )
                transcript_resp.raise_for_status()
                transcript_id = transcript_resp.json().get("id")
                if not transcript_id:
                    return ""
                # Poll
                for _ in range(30):
                    poll = client.get(f"{self.BASE_URL}/transcript/{transcript_id}", headers=headers)
                    poll.raise_for_status()
                    data = poll.json()
                    status = data.get("status")
                    if status == "completed":
                        return data.get("text", "")
                    if status == "error":
                        return ""
                    time.sleep(1)
                return ""
        except Exception:
            return ""

    async def stream_transcribe(self, audio_stream, language: str = "en"):
        return
        yield ""

    def supported_languages(self) -> list[str]:
        return ["en", "es", "fr", "de", "hi", "ja", "ko", "pt", "ru", "tr", "zh", "nl", "it"]

    def health_check(self) -> bool:
        if not self.api_key:
            return False
        try:
            with httpx.Client(timeout=5.0) as client:
                resp = client.get(f"{self.BASE_URL}/transcript", headers={"authorization": self.api_key})
                return resp.status_code in (200, 400)  # 400 without body is okay for auth check
        except Exception:
            return False
