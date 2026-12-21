"""Tests for the AI-Powered Automatic Voice Agent Studio backend."""
from __future__ import annotations

from unittest.mock import AsyncMock, patch
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from backend.agents.ai_builder import (
    ALLOWED_TOOLS_SET,
    GeneratedAgentConfig,
    builder_router,
    draft_store,
    validate_agent_config,
)
from backend.tenancy import require_org_context, require_org_roles
from tenancy import AuthContext


def _make_ctx(org_id: str, email: str = "owner@test.voicely", role: str = "owner") -> AuthContext:
    return AuthContext(
        user_id=f"u_{org_id}",
        email=email,
        org_id=org_id,
        role=role,
        is_superadmin=False,
    )


def _make_app(org_id: str = "org_a") -> FastAPI:
    app = FastAPI()
    app.include_router(builder_router)
    ctx = _make_ctx(org_id)
    app.dependency_overrides[require_org_context] = lambda: ctx
    for route in builder_router.routes:
        dep = getattr(route, "dependant", None)
        if dep:
            for d in dep.dependencies:
                if d.call is not None and d.call != require_org_context and "role" in getattr(d.call, "__qualname__", ""):
                    app.dependency_overrides[d.call] = lambda: ctx
    return app


def test_understand_extracts_without_inventing_missing_fields():
    client = TestClient(_make_app("org_a"))
    res = client.post(
        "/api/v2/agents/builder/understand",
        json={"description": "I run a dental clinic and need an AI receptionist to book appointments.", "preferred_language": "en-IN"},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["draft_id"].startswith("draft_")
    profile = body["business_profile"]
    assert profile["industry"] == "Healthcare & Clinic"
    assert profile["appointment_booking_required"] is True
    assert "operating_hours" in profile["missing_fields"]
    assert profile["operating_hours"] == ""
    assert len(body["questions"]) >= 1


def test_questions_do_not_repeat_answered_fields():
    client = TestClient(_make_app("org_a"))
    res = client.post(
        "/api/v2/agents/builder/questions",
        json={
            "description": "I run SmileCare Dental Clinic in Hyderabad, open Mon-Sat 10 AM to 8 PM.",
            "answers": {
                "business_name": "SmileCare Dental Clinic",
                "operating_hours": "Mon-Sat 10 AM to 8 PM",
                "location": "Hyderabad",
                "products_services": "cleaning, root canal",
            },
        },
    )
    assert res.status_code == 200
    fields = {q["field"] for q in res.json()["questions"]}
    assert "business_name" not in fields
    assert "operating_hours" not in fields
    assert "location" not in fields
    assert "products_services" not in fields


def test_generate_and_regenerate_section_preserves_other_fields():
    client = TestClient(_make_app("org_a"))
    u = client.post(
        "/api/v2/agents/builder/understand",
        json={"description": "I run SmileCare Dental Clinic in Hyderabad for cleanings and root canals.", "preferred_language": "te-IN"},
    ).json()
    g = client.post(
        "/api/v2/agents/builder/generate",
        json={"draft_id": u["draft_id"], "answers": {"business_name": "SmileCare Dental Clinic"}},
    )
    assert g.status_code == 200
    cfg = g.json()["config"]
    assert cfg["language_voice"]["primary_language"] == "te-IN"
    assert set(cfg["allowed_tools"]).issubset(ALLOWED_TOOLS_SET)
    assert len(cfg["system_prompt"]) > 80
    assert g.json()["validation"]["valid"] is True

    orig_flow = cfg["conversation_flow"]
    r = client.post(
        "/api/v2/agents/builder/regenerate-section",
        json={"draft_id": u["draft_id"], "section": "greeting_closing", "instruction": "Welcome callers warmly to SmileCare!"},
    )
    assert r.status_code == 200
    updated_cfg = r.json()["config"]
    assert "SmileCare" in updated_cfg["greeting_message"]
    assert updated_cfg["conversation_flow"] == orig_flow
    saved = draft_store.get(u["draft_id"], "org_a")
    assert len(saved["history"]) == 1


def test_validation_blocks_disallowed_tools_and_short_prompt():
    bad = GeneratedAgentConfig(
        agent_name="X",
        greeting_message="Hi",
        closing_message="Bye",
        allowed_tools=["delete_database", "qualify_lead"],
        system_prompt="too short",
    )
    report = validate_agent_config(bad)
    assert report.valid is False
    assert any("Disallowed tools" in e for e in report.critical_errors)
    assert any("Agent name" in e for e in report.critical_errors)
    assert any("Greeting" in e for e in report.critical_errors)


def test_cross_tenant_draft_isolation():
    client_a = TestClient(_make_app("org_a"))
    client_b = TestClient(_make_app("org_b"))
    res = client_a.post(
        "/api/v2/agents/builder/understand",
        json={"description": "Private real estate agency selling villas in Jubilee Hills."},
    )
    did = res.json()["draft_id"]
    assert client_b.get(f"/api/v2/agents/builder/drafts/{did}").status_code == 404
    assert client_a.get(f"/api/v2/agents/builder/drafts/{did}").status_code == 200


def test_publish_blocks_invalid_config_and_succeeds_when_valid():
    client = TestClient(_make_app("org_a"))
    g = client.post(
        "/api/v2/agents/builder/generate",
        json={"description": "We run Apex Academy for JEE and NEET coaching and want demo booking calls."},
    ).json()
    did = g["draft_id"]

    # Force invalid greeting & prompt directly in draft store
    draft = draft_store.get(did, "org_a")
    draft["config"]["greeting_message"] = "Hi"
    draft_store.save(draft)
    blocked = client.post(f"/api/v2/agents/builder/drafts/{did}/publish", json={"mode": "published"})
    assert blocked.status_code == 422

    # Fix greeting and publish with mocked agents_db.create_agent
    draft["config"]["greeting_message"] = "Hello! Welcome to Apex Academy. How can I help you today?"
    draft_store.save(draft)

    class _FakeCreated:
        id = "agent_test_123"
        def model_dump(self, mode="json"):
            return {"id": self.id, "name": "Apex AI"}

    with patch("backend.supabase_store.ensure_org_in_supabase"), patch("agents_db.create_agent", new=AsyncMock(return_value=_FakeCreated())):
        ok = client.post(f"/api/v2/agents/builder/drafts/{did}/publish", json={"mode": "published"})
    assert ok.status_code == 200
    assert ok.json()["ok"] is True
    assert ok.json()["agent"]["id"] == "agent_test_123"
