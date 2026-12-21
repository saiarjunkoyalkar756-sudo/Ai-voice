"""Regression tests proving zero cross-agent identity leakage at runtime."""
from __future__ import annotations

import os
from unittest.mock import AsyncMock, patch
from uuid import uuid4

import pytest

from agent_config_loader import (
    apply_db_agent_to_live_config,
    resolve_dynamic_agent_config,
    validate_agent_identity,
)
from agent_models import Agent, FullAgentConfig
from greeting_cache import get_greeting_pcm
from identity_shield import load_backstory
from prompt_compiler import compile_system_prompt


def _make_full_agent(
    *,
    assistant_name: str,
    business_name: str,
    purpose: str,
    system_prompt: str,
    welcome_message: str,
    org_id: str = "org_1",
    is_active: bool = True,
    config_version: str = "v1",
) -> FullAgentConfig:
    rec = Agent(
        id=uuid4(),
        name=assistant_name,
        purpose=purpose,
        system_prompt=system_prompt,
        welcome_message=welcome_message,
        languages=["en-IN"],
        tts_provider="sarvam",
        tts_voice_id="kavya",
        stt_provider="soniox",
        is_active=is_active,
        metadata={
            "org_id": org_id,
            "business_name": business_name,
            "config_version": config_version,
        },
        created_at="2026-12-21T09:00:00Z",
        updated_at="2026-12-21T09:00:00Z",
    )
    return FullAgentConfig(agent=rec)


def _legacy_vk_base() -> dict:
    return {
        "agent_name": "Arjun",
        "business_name": "VK Realty",
        "first_line": "Hello! This is Arjun from VK Realty.",
        "agent_instructions": "You are Arjun Reddy from VK Realty selling flats in Gachibowli.",
        "tts_provider": "sarvam",
        "tts_language": "en-IN",
    }


def test_a_voicely_alex_no_vk_realty_leak():
    full = _make_full_agent(
        assistant_name="Alex",
        business_name="Voicely",
        purpose="Lead Qualification",
        system_prompt="You are Alex from Voicely AI. Qualify inbound SaaS leads.",
        welcome_message="Hello! I'm Alex, the AI assistant for Voicely.",
    )
    live = apply_db_agent_to_live_config(_legacy_vk_base(), full)
    bs = load_backstory(live)
    compiled = compile_system_prompt(live, lang_preset="english", backstory=bs)

    assert bs["name"] == "Alex"
    assert bs["company"] == "Voicely"
    assert live["first_line"] == "Hello! I'm Alex, the AI assistant for Voicely."
    assert "Alex" in compiled.text
    assert "Voicely" in compiled.text
    assert "VK Realty" not in compiled.text
    assert "Arjun" not in compiled.text

    check = validate_agent_identity(live, compiled.text)
    assert check["valid"] is True, check["errors"]


def test_b_vk_reality_arjun_works_cleanly():
    full = _make_full_agent(
        assistant_name="Arjun",
        business_name="VK Reality",
        purpose="Real Estate Lead Qualification",
        system_prompt="You are Arjun from VK Reality. Qualify property buyers.",
        welcome_message="Hello! I'm Arjun, the AI assistant for VK Reality.",
    )
    live = apply_db_agent_to_live_config({}, full)
    bs = load_backstory(live)
    compiled = compile_system_prompt(live, lang_preset="english", backstory=bs)

    assert live["first_line"] == "Hello! I'm Arjun, the AI assistant for VK Reality."
    assert "Arjun" in compiled.text
    assert "VK Reality" in compiled.text
    assert validate_agent_identity(live, compiled.text)["valid"] is True


def test_c_third_unrelated_business_isolated():
    full = _make_full_agent(
        assistant_name="Priya",
        business_name="SmileCare Dental",
        purpose="Appointment Booking",
        system_prompt="You are Priya from SmileCare Dental. Help patients book cleanings and consultations.",
        welcome_message="Hello! I'm Priya, the AI assistant for SmileCare Dental.",
        org_id="org_dental",
    )
    live = apply_db_agent_to_live_config(_legacy_vk_base(), full)
    bs = load_backstory(live)
    compiled = compile_system_prompt(live, lang_preset="english", backstory=bs)

    assert "Priya" in compiled.text
    assert "SmileCare Dental" in compiled.text
    assert "Voicely" not in compiled.text
    assert "Alex" not in compiled.text
    assert "VK Realty" not in compiled.text
    assert "Arjun" not in compiled.text
    assert get_greeting_pcm("en-IN", live["first_line"], lang_preset="english", live_config=live) is None
    assert validate_agent_identity(live, compiled.text)["valid"] is True


def test_d_edit_identity_clears_stale_prompt_and_updates_version():
    v1 = _make_full_agent(
        assistant_name="Alex",
        business_name="Voicely",
        purpose="Lead Qualification",
        system_prompt="You are Alex from Voicely.",
        welcome_message="Hello! I'm Alex from Voicely.",
        config_version="v1",
    )
    live_v1 = apply_db_agent_to_live_config({}, v1)
    c1 = compile_system_prompt(live_v1, lang_preset="english", backstory=load_backstory(live_v1))
    assert "Alex" in c1.text and "Voicely" in c1.text
    live_v1["_compiled_system_prompt"] = c1

    v2 = _make_full_agent(
        assistant_name="Maya",
        business_name="Orbit SaaS",
        purpose="Demo Booking",
        system_prompt="You are Maya from Orbit SaaS.",
        welcome_message="Hello! I'm Maya from Orbit SaaS.",
        config_version="v2",
    )
    live_v2 = apply_db_agent_to_live_config(live_v1, v2)
    assert "_compiled_system_prompt" not in live_v2
    assert live_v2["config_version"] == "v2"
    c2 = compile_system_prompt(live_v2, lang_preset="english", backstory=load_backstory(live_v2))
    assert "Maya" in c2.text and "Orbit SaaS" in c2.text
    assert "Alex" not in c2.text and "Voicely" not in c2.text


@pytest.mark.asyncio
async def test_e_resolve_dynamic_ignores_file_only_and_loads_draft_demo():
    draft_alex = _make_full_agent(
        assistant_name="Alex",
        business_name="Voicely",
        purpose="Lead Qualification",
        system_prompt="You are Alex from Voicely AI.",
        welcome_message="Hello! I'm Alex, the AI assistant for Voicely.",
        is_active=False,  # Draft / pre-publish agent
    )
    vk_agent = _make_full_agent(
        assistant_name="Arjun",
        business_name="VK Reality",
        purpose="Real Estate Lead Qualification",
        system_prompt="You are Arjun from VK Reality.",
        welcome_message="Hello! I'm Arjun, the AI assistant for VK Reality.",
        is_active=True,
    )

    async def _fake_get(aid):
        if str(aid) == str(draft_alex.agent.id):
            return draft_alex
        if str(aid) == str(vk_agent.agent.id):
            return vk_agent
        return None

    with patch.dict(os.environ, {"USE_FILE_CONFIG_ONLY": "true"}), patch("agents_db.get_agent_config", new=AsyncMock(side_effect=_fake_get)):
        live_a, aid_a, _ = await resolve_dynamic_agent_config(
            {"agent_id": str(draft_alex.agent.id), "is_demo": True, "org_id": "org_1"},
            _legacy_vk_base(),
        )
        live_b, aid_b, _ = await resolve_dynamic_agent_config(
            {"agent_id": str(vk_agent.agent.id), "is_demo": True, "org_id": "org_2"},
            _legacy_vk_base(),
        )

    assert aid_a == str(draft_alex.agent.id)
    assert live_a["agent_name"] == "Alex"
    assert live_a["business_name"] == "Voicely"
    assert aid_b == str(vk_agent.agent.id)
    assert live_b["agent_name"] == "Arjun"
    assert live_b["business_name"] == "VK Reality"
