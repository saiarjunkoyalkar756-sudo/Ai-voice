"""Tests for org-scoped live transcripts (/api/v2/calls/live) and downloadable recordings."""
from __future__ import annotations

from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

from fastapi.testclient import TestClient

import auth
import ui_server


def _customer_headers(org_id: str = "org_test_1") -> dict[str, str]:
    tok = auth.create_access_token(
        "user@test.voicely",
        user_id="usr_1",
        org_id=org_id,
        role="organization_owner",
        scope="customer",
    )
    return {"Authorization": f"Bearer {tok}"}


def test_live_calls_requires_auth():
    client = TestClient(ui_server.app)
    r = client.get("/api/v2/calls/live")
    assert r.status_code == 401


def test_list_calls_includes_transcript_and_download_urls(monkeypatch):
    monkeypatch.setenv("JWT_SECRET", "test-jwt-secret-key-32-chars-minimum")
    fake_rows = [
        {
            "id": "call_123",
            "org_id": "org_test_1",
            "phone_number": "+919876543210",
            "transcript": "User: Hello\nAssistant: Namaste!",
            "recording_url": "/api/recordings/signed/room_abc",
            "room_id": "room_abc",
            "duration_seconds": 45,
        }
    ]
    client = TestClient(ui_server.app)
    with patch("backend.calls.fetch_call_logs", new=AsyncMock(return_value=fake_rows)) as mock_fetch:
        r = client.get("/api/v2/calls", headers=_customer_headers("org_test_1"))
    assert r.status_code == 200
    assert mock_fetch.call_args.kwargs.get("include_transcript") is True
    calls = r.json()["calls"]
    assert len(calls) == 1
    assert calls[0]["transcript"] == "User: Hello\nAssistant: Namaste!"
    assert calls[0]["recording_stream_url"] == "/api/calls/call_123/recording"
    assert calls[0]["recording_download_url"] == "/api/calls/call_123/recording?download=1"


def test_live_calls_returns_active_calls_and_turns(monkeypatch):
    monkeypatch.setenv("JWT_SECRET", "test-jwt-secret-key-32-chars-minimum")

    class FakeQuery:
        def __init__(self, rows):
            self._rows = rows
        def select(self, *_a, **_k): return self
        def eq(self, *_a, **_k): return self
        def in_(self, *_a, **_k): return self
        def order(self, *_a, **_k): return self
        def limit(self, *_a, **_k): return self
        def execute(self): return SimpleNamespace(data=self._rows)

    class FakeSB:
        def table(self, name):
            if name == "active_calls":
                return FakeQuery([{"room_id": "room_live_1", "phone": "+919876543210", "status": "active", "org_id": "org_test_1"}])
            return FakeQuery([{"call_room_id": "room_live_1", "role": "user", "content": "Price entha?", "org_id": "org_test_1"}])

    client = TestClient(ui_server.app)
    with patch("backend.calls.get_supabase", new=AsyncMock(return_value=FakeSB())):
        r = client.get("/api/v2/calls/live", headers=_customer_headers("org_test_1"))
    assert r.status_code == 200
    body = r.json()
    assert len(body["active_calls"]) == 1
    assert body["transcripts"]["room_live_1"][0]["content"] == "Price entha?"


def test_recording_download_sets_attachment_header(monkeypatch):
    monkeypatch.setenv("JWT_SECRET", "test-jwt-secret-key-32-chars-minimum")
    client = TestClient(ui_server.app)
    fake_row = {"id": "call_99", "room_id": "room_99", "recording_url": "/api/recordings/signed/room_99"}
    with (
        patch("ui_server._load_call_row_for_recording", new=AsyncMock(return_value=fake_row)),
        patch("ui_server._download_recording_bytes", new=AsyncMock(return_value=b"OggS-audio-bytes")),
        patch("db.get_supabase", new=AsyncMock(return_value=MagicMock())),
    ):
        r = client.get("/api/calls/call_99/recording?download=1", headers=_customer_headers("org_test_1"))
    assert r.status_code == 200
    assert r.content == b"OggS-audio-bytes"
    assert "attachment" in (r.headers.get("content-disposition") or "").lower()
    assert "voicely-call-call_99.ogg" in (r.headers.get("content-disposition") or "")
