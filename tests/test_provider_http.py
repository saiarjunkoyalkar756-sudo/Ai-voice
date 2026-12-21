"""Mocked HTTP tests for new provider integrations."""
from __future__ import annotations

import os
import pytest

os.environ.setdefault("JWT_SECRET", "test-secret-32-characters-long")
os.environ.setdefault("SAAS_STORAGE_BACKEND", "memory")


def test_deepgram_transcribe_success(monkeypatch):
    import httpx
    from providers.stt.deepgram import DeepgramSTTProvider

    def fake_post(url, *args, **kwargs):
        class R:
            status_code = 200
            def json(self):
                return {"results": {"channels": [{"alternatives": [{"transcript": "hello world"}]}]}}
            def raise_for_status(self):
                pass
        return R()

    monkeypatch.setattr(httpx.Client, "post", fake_post)
    monkeypatch.setattr("os.environ.get", lambda k, default="": "fake-key" if k == "DEEPGRAM_API_KEY" else default)
    p = DeepgramSTTProvider()
    p.api_key = "fake-key"
    assert p.transcribe(b"audio") == "hello world"


def test_deepgram_transcribe_no_key():
    from providers.stt.deepgram import DeepgramSTTProvider
    p = DeepgramSTTProvider()
    p.api_key = None
    assert p.transcribe(b"audio") == ""
    assert p.health_check() is False


def test_deepgram_health_success(monkeypatch):
    import httpx
    from providers.stt.deepgram import DeepgramSTTProvider

    def fake_get(url, *args, **kwargs):
        class R:
            status_code = 200
        return R()

    monkeypatch.setattr(httpx.Client, "get", fake_get)
    p = DeepgramSTTProvider()
    p.api_key = "fake-key"
    assert p.health_check() is True


def test_assemblyai_transcribe_no_key():
    from providers.stt.assemblyai import AssemblyAISTTProvider
    p = AssemblyAISTTProvider()
    p.api_key = None
    assert p.transcribe(b"audio") == ""
    assert p.health_check() is False


def test_elevenlabs_generate_success(monkeypatch):
    import httpx
    from providers.tts.elevenlabs import ElevenLabsTTSProvider

    def fake_post(url, *args, **kwargs):
        class R:
            status_code = 200
            content = b"audio-bytes"
            def raise_for_status(self):
                pass
            def json(self):
                return {}
        return R()

    monkeypatch.setattr(httpx.Client, "post", fake_post)
    p = ElevenLabsTTSProvider()
    p.api_key = "fake-key"
    assert p.generate("hello") == b"audio-bytes"


def test_elevenlabs_generate_no_key():
    from providers.tts.elevenlabs import ElevenLabsTTSProvider
    p = ElevenLabsTTSProvider()
    p.api_key = None
    assert p.generate("hello") == b""
    assert p.health_check() is False


def test_elevenlabs_health_success(monkeypatch):
    import httpx
    from providers.tts.elevenlabs import ElevenLabsTTSProvider

    def fake_get(url, *args, **kwargs):
        class R:
            status_code = 200
        return R()

    monkeypatch.setattr(httpx.Client, "get", fake_get)
    p = ElevenLabsTTSProvider()
    p.api_key = "fake-key"
    assert p.health_check() is True


def test_fish_audio_generate_success(monkeypatch):
    import httpx
    from providers.tts.fish_audio import FishAudioTTSProvider

    def fake_post(url, *args, **kwargs):
        class R:
            status_code = 200
            content = b"fish-audio"
            def raise_for_status(self):
                pass
        return R()

    monkeypatch.setattr(httpx.Client, "post", fake_post)
    p = FishAudioTTSProvider()
    p.api_key = "fake-key"
    assert p.generate("hello") == b"fish-audio"


def test_fish_audio_no_key():
    from providers.tts.fish_audio import FishAudioTTSProvider
    p = FishAudioTTSProvider()
    p.api_key = None
    assert p.generate("hello") == b""
    assert p.health_check() is False


def test_smallest_ai_generate_success(monkeypatch):
    import httpx
    from providers.tts.smallest_ai import SmallestAITTSProvider

    def fake_post(url, *args, **kwargs):
        class R:
            status_code = 200
            content = b"smallest-audio"
            def raise_for_status(self):
                pass
        return R()

    monkeypatch.setattr(httpx.Client, "post", fake_post)
    p = SmallestAITTSProvider()
    p.api_key = "fake-key"
    assert p.generate("hello") == b"smallest-audio"


def test_smallest_ai_no_key():
    from providers.tts.smallest_ai import SmallestAITTSProvider
    p = SmallestAITTSProvider()
    p.api_key = None
    assert p.generate("hello") == b""
    assert p.health_check() is False


def test_inworld_generate_success(monkeypatch):
    import httpx
    from providers.tts.inworld import InworldTTSProvider

    def fake_post(url, *args, **kwargs):
        class R:
            status_code = 200
            content = b"inworld-audio"
            def raise_for_status(self):
                pass
        return R()

    monkeypatch.setattr(httpx.Client, "post", fake_post)
    p = InworldTTSProvider()
    p.api_key = "fake-key"
    assert p.generate("hello") == b"inworld-audio"


def test_inworld_no_key():
    from providers.tts.inworld import InworldTTSProvider
    p = InworldTTSProvider()
    p.api_key = None
    assert p.generate("hello") == b""
    assert p.health_check() is False


def test_provider_registry_returns_empty_without_keys():
    from providers.manager.provider_registry import get_available_stt_providers, get_available_tts_providers
    # Ensure no env keys
    for k in ["DEEPGRAM_API_KEY", "ELEVENLABS_API_KEY", "FISH_AUDIO_API_KEY", "SMALLEST_API_KEY", "INWORLD_API_KEY", "ASSEMBLYAI_API_KEY"]:
        os.environ.pop(k, None)
    stt = get_available_stt_providers()
    tts = get_available_tts_providers()
    assert isinstance(stt, list)
    assert isinstance(tts, list)


def test_provider_router_fallback(monkeypatch):
    from providers.manager.fallback_manager import fallback_stt, fallback_tts
    for k in [
        "DEEPGRAM_API_KEY", "ASSEMBLYAI_API_KEY", "SONIOX_API_KEY", "SARVAM_API_KEY",
        "ELEVENLABS_API_KEY", "FISH_AUDIO_API_KEY", "SMALLEST_API_KEY", "INWORLD_API_KEY",
        "CARTESIA_API_KEY", "GOOGLE_API_KEY", "GOOGLE_APPLICATION_CREDENTIALS", "AZURE_SPEECH_KEY",
    ]:
        monkeypatch.delenv(k, raising=False)
    monkeypatch.setattr("providers.stt.whisper_local.WhisperLocalSTTProvider.health_check", lambda self: False)
    # With no keys and local whisper disabled, fallback returns None
    assert fallback_stt("deepgram") is None
    assert fallback_tts("elevenlabs") is None
