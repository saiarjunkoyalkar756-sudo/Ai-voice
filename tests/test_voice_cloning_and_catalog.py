"""Tests for language-divided voice catalog, Sarvam v3 speakers, and ElevenLabs voice cloning."""
from __future__ import annotations

from unittest.mock import MagicMock, patch

from fastapi.testclient import TestClient

import ui_server
from providers.tts.elevenlabs import ElevenLabsTTSProvider
from providers.tts.sarvam import SarvamTTSProvider


def test_sarvam_primary_languages_and_tiers():
    prov = SarvamTTSProvider(api_key="test-key")
    langs = prov.supported_languages()
    assert langs[:3] == ["te-IN", "hi-IN", "en-IN"]
    voices = prov.list_voices()
    assert any(v["id"] == "kavya" and v["language"] == "te-IN" and v["tier"] == "premium" for v in voices)
    assert any(v["id"] == "priya" and v["language"] == "hi-IN" and v["tier"] == "premium" for v in voices)
    assert any(v["id"] == "ritu" and v["language"] == "en-IN" and v["tier"] == "premium" for v in voices)


def test_elevenlabs_clone_voice_mocked(monkeypatch):
    monkeypatch.setenv("ELEVENLABS_API_KEY", "sk_test_123")
    prov = ElevenLabsTTSProvider()
    mock_resp = MagicMock(status_code=200)
    mock_resp.json.return_value = {"voice_id": "cloned_voice_abc", "requires_verification": False}
    with patch("providers.tts.elevenlabs.httpx.Client") as mock_client:
        mock_client.return_value.__enter__.return_value.post.return_value = mock_resp
        out = prov.clone_voice("My Voice", b"RIFF....", filename="sample.wav")
    assert out["voice_id"] == "cloned_voice_abc"


def test_voice_studio_clone_requires_consent(monkeypatch):
    monkeypatch.setenv("ELEVENLABS_API_KEY", "sk_test_123")
    client = TestClient(ui_server.app)
    # Without auth, returns 401
    r = client.post(
        "/api/v2/voice-studio/clone",
        data={"name": "Test", "consent_record_id": "missing", "language": "te-IN"},
        files={"file": ("sample.mp3", b"ID3...", "audio/mpeg")},
    )
    assert r.status_code == 401
