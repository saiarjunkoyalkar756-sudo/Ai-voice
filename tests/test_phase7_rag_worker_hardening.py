"""Phase 7 tests: RAG semantic chunking/reranking/hallucination guard, Roo governance, SSRF webhooks, & campaign worker."""
from __future__ import annotations

import json
import os
from pathlib import Path
import sys
import uuid

from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from auth import create_access_token  # noqa: E402
from backend.auth import api_key_store  # noqa: E402
from backend.billing import billing_store  # noqa: E402
from backend.campaigns import campaign_engine_store  # noqa: E402
from backend.knowledge import HALLUCINATION_GUARD, _chunk_text, knowledge_store  # noqa: E402
from workers.campaign_worker import run_campaign_dispatch  # noqa: E402
from workers.webhook_worker import _default_post  # noqa: E402
from ui_server import app  # noqa: E402

client = TestClient(app)


def _hdr(email: str, org_id: str, role: str = "owner") -> dict[str, str]:
    tok = create_access_token(email, user_id=str(uuid.uuid4()), org_id=org_id, role=role)
    return {"Authorization": f"Bearer {tok}"}


def test_roomodes_and_rules_valid():
    roomodes = json.loads((ROOT / ".roomodes").read_text(encoding="utf-8"))
    slugs = {m["slug"] for m in roomodes["customModes"]}
    assert {"gsd-orchestrator", "architect", "code", "debug", "reviewer"}.issubset(slugs)
    assert (ROOT / ".roo" / "rules" / "01-tenancy-and-security.md").is_file()
    assert (ROOT / ".roo" / "rules" / "02-rag-and-telephony.md").is_file()


def test_rag_semantic_chunking_reranking_and_hallucination_guard():
    para_a = " ".join(["villa pricing lakefront amenities clubhouse"] * 75)  # ~450 tokens
    para_b = " ".join(["booking deposit refund policy schedule visit"] * 75)  # ~450 tokens
    doc_text = f"# Pricing & Amenities\n{para_a}\n\n# Visit & Refund Policy\n{para_b}"
    chunks = _chunk_text(doc_text, "Brochure.txt", min_tokens=400, max_tokens=600, overlap_tokens=50)
    assert len(chunks) >= 2
    assert chunks[0]["heading"] == "Pricing & Amenities"
    assert chunks[1]["heading"] == "Visit & Refund Policy"
    assert all(50 <= c["token_count"] <= 680 for c in chunks)

    org_a = f"org-rag-a-{uuid.uuid4()}"
    org_b = f"org-rag-b-{uuid.uuid4()}"
    for idx in range(24):
        body = (
            "# Prime Villa Packages\n2BHK and 3BHK lakefront villas include clubhouse access and Saturday guided site visits."
            if idx == 17
            else f"# General Note {idx}\nStandard residential FAQ filler section number {idx} about parking."
        )
        knowledge_store.add_document(
            org_id=org_a,
            title=f"Doc_{idx}.txt",
            source_type="txt",
            raw_bytes=body.encode("utf-8"),
        )

    res = knowledge_store.search(org_a, "Saturday guided site visits lakefront villas", limit=5, candidate_k=20)
    assert res["grounding_available"] is True
    assert res["candidate_count"] <= 20
    assert len(res["hits"]) <= 5
    assert res["hits"][0]["title"] == "Doc_17.txt"
    assert res["hallucination_guard"] == HALLUCINATION_GUARD
    assert "Doc_17.txt" in res["context_block"]

    # Missing knowledge returns Hallucination Guard safely + tenant B sees nothing
    miss = knowledge_store.search(org_a, "quantum spacecraft propulsion specs", limit=5)
    assert miss["grounding_available"] is False
    assert miss["hallucination_guard"] == HALLUCINATION_GUARD
    cross = knowledge_store.search(org_b, "Saturday guided site visits", limit=5)
    assert cross["grounding_available"] is False


def test_webhook_ssrf_and_api_key_uuid_isolation():
    try:
        _default_post("http://169.254.169.254/latest/meta-data", b"{}", {})
        raised = False
    except ValueError as exc:
        raised = "SSRF blocked" in str(exc)
    assert raised is True

    org_id = str(uuid.uuid4())
    created = api_key_store.create_key(org_id, "Prod Key")
    uuid.UUID(created["id"])  # valid UUID matching Postgres schema
    assert api_key_store.verify_key(org_id, created["api_key"], required_scope="leads:write") is True
    assert api_key_store.verify_key(str(uuid.uuid4()), created["api_key"]) is False


def test_connected_campaign_worker_respects_dry_run_and_dnc(monkeypatch):
    org_id = f"org-wk-{uuid.uuid4()}"
    billing_store.admin_add_manual_credit(
        org_id=org_id,
        entry_type="manual_credit",
        amount="200.00",
        currency="INR",
        description="Phase 7 worker test credits",
        actor={"user_id": "test-superadmin", "email": "admin@voicely.test"},
    )
    campaign_engine_store.add_dnc(org_id, ["+919111111111"])
    camp = campaign_engine_store.create_campaign(
        org_id=org_id,
        name="Hardening Campaign",
        agent_id=str(uuid.uuid4()),
        contacts=[
            {"phone": "+919111111111", "name": "DNC Lead", "consent_status": "granted"},
            {"phone": "+919222222222", "name": "Valid Lead", "consent_status": "granted"},
        ],
    )
    campaign_engine_store.transition(org_id, camp["id"], "running")

    monkeypatch.setenv("CAMPAIGN_DRY_RUN", "true")
    out = run_campaign_dispatch(org_id, camp["id"], batch_size=5, respect_window=False)
    # Must never fake a dialed=1 when dry-run/unconfigured
    assert out["dialed"] == 0
    assert out["failed"] >= 1
    assert out["reserved_amount"] == "0.00"

    # API route also wired cleanly
    resp = client.post(
        f"/api/v2/campaigns/{camp['id']}/run-batch",
        json={"batch_size": 2, "respect_window": False},
        headers=_hdr("owner@voicely.test", org_id, "owner"),
    )
    assert resp.status_code == 200
    assert resp.json()["result"]["dialed"] == 0


def test_public_registration_and_google_config_flags(monkeypatch):
    monkeypatch.setenv("ENVIRONMENT", "production")
    monkeypatch.delenv("ALLOW_PUBLIC_REGISTRATION", raising=False)
    monkeypatch.setenv("GOOGLE_CLIENT_ID", "test-google-client.apps.googleusercontent.com")

    cfg = client.get("/api/auth/google/config")
    assert cfg.status_code == 200
    assert cfg.json()["configured"] is True
    assert cfg.json()["public_registration_enabled"] is True

    monkeypatch.setenv("ALLOW_PUBLIC_REGISTRATION", "false")
    cfg_blocked = client.get("/api/auth/google/config")
    assert cfg_blocked.status_code == 200
    assert cfg_blocked.json()["public_registration_enabled"] is False
    reg_blocked = client.post(
        "/api/auth/register",
        json={"email": f"blocked_{uuid.uuid4().hex[:6]}@voicely.test", "password": "Password123!", "org_name": "Blocked Org"},
    )
    assert reg_blocked.status_code == 403
