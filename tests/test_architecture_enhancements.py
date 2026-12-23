"""Tests for architectural hardening enhancements:
- Per-language voice map resolver (no cross-language voice leakage)
- Path-scoped refresh cookie helper (path='/api', HttpOnly, SameSite=Lax, admin host-only)
- Public agent config sanitizer (never exposes system_prompt, metadata, secrets, or org_id)
"""
from __future__ import annotations

from unittest.mock import MagicMock

import auth
from backend.security import sanitize_public_agent_config
from backend.voice_profiles.language_map import build_default_language_voices, resolve_voice_for_language


def test_resolve_voice_for_language_exact_base_and_fail_explicit():
    cfg = {
        "tts_provider": "cartesia",
        "tts_language": "te-IN",
        "tts_voice_id": "ramya",
        "metadata": {
            "language_voices": {
                "te-IN": {"provider": "fish_audio", "voice_id": "clone_te_123"},
                "hi-IN": {"provider": "cartesia", "voice_id": "priya"},
                "en-IN": "ritu",
            }
        },
    }
    assert resolve_voice_for_language(cfg, "te-IN") == ("fish_audio", "clone_te_123")
    assert resolve_voice_for_language(cfg, "te") == ("fish_audio", "clone_te_123")
    assert resolve_voice_for_language(cfg, "hi-IN") == ("cartesia", "priya")
    assert resolve_voice_for_language(cfg, "en") == ("cartesia", "ritu")
    # Unsupported language returns None instead of silently substituting English/male voice
    assert resolve_voice_for_language(cfg, "ja-JP") is None


def test_build_default_language_voices_anchors_primary():
    lv = build_default_language_voices("te-IN", "fish_audio", "clone_sahithi")
    assert lv["te-IN"] == {"provider": "fish_audio", "voice_id": "clone_sahithi"}
    assert lv["hi-IN"]["voice_id"] == "4459a9a5-69d6-4680-b970-e13dc51845b6"
    assert lv["ta-IN"]["voice_id"] == "19f28c21-ae34-499f-b64a-f7b09cd9b516"
    assert lv["en-IN"]["voice_id"] == "47c38ca4-5f35-497b-b1a3-415245fb35e1"


def test_refresh_cookie_is_path_scoped_httponly_and_admin_host_only():
    resp = MagicMock()
    auth.set_refresh_cookie(resp, "rt-customer", request=None, is_admin_scope=False)
    kw = resp.set_cookie.call_args.kwargs
    assert kw["key"] == auth.AUTH_REFRESH_COOKIE_NAME
    assert kw["path"] == "/api"
    assert kw["httponly"] is True
    assert kw["samesite"] == "lax"

    resp_admin = MagicMock()
    auth.set_refresh_cookie(resp_admin, "rt-admin", request=None, is_admin_scope=True)
    akw = resp_admin.set_cookie.call_args.kwargs
    assert akw["key"] == auth.AUTH_ADMIN_REFRESH_COOKIE_NAME
    assert akw["path"] == "/api"
    assert "domain" not in akw  # strictly host-only for admin

    resp_clr = MagicMock()
    auth.clear_refresh_cookie(resp_clr, request=None, is_admin_scope=True)
    resp_clr.delete_cookie.assert_called_once_with(key=auth.AUTH_ADMIN_REFRESH_COOKIE_NAME, path="/api")


def test_sanitize_public_agent_config_strips_prompt_and_internal_fields():
    raw = {
        "id": "agent-1",
        "org_id": "org-secret",
        "name": "Kavya",
        "purpose": "Lead qualification",
        "languages": ["te-IN", "en-IN"],
        "welcome_message": "Namaskaram!",
        "is_active": True,
        "system_prompt": "SECRET INTERNAL PROMPT",
        "metadata": {"webhook_url": "https://internal.example", "api_key": "sk_live_x"},
        "webhook_url": "https://internal.example/hook",
        "encrypted_credentials": "ciphertext",
    }
    pub = sanitize_public_agent_config(raw)
    assert set(pub.keys()) == {"id", "name", "purpose", "languages", "welcome_message", "is_active"}
    assert "system_prompt" not in pub
    assert "org_id" not in pub
    assert "metadata" not in pub
    assert "webhook_url" not in pub
    assert "encrypted_credentials" not in pub
