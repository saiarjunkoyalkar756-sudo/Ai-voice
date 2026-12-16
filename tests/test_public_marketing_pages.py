import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import ui_server

PUBLIC_MARKETING_ROUTES = [
    "/privacy",
    "/terms",
    "/security",
    "/about",
    "/careers",
    "/blog",
    "/customers",
    "/solutions",
    "/solutions/ecommerce",
    "/solutions/bfsi-lending",
    "/solutions/healthcare",
    "/solutions/insurance",
    "/languages",
    "/languages/hindi",
    "/languages/hinglish",
    "/languages/telugu",
    "/lab",
]


@pytest.fixture(scope="module")
def anon_client():
    return TestClient(ui_server.app)


@pytest.mark.parametrize("route", PUBLIC_MARKETING_ROUTES)
def test_public_marketing_routes_accessible_without_auth(anon_client, route):
    res = anon_client.get(route, follow_redirects=True)
    assert res.status_code == 200, f"{route} returned {res.status_code}"
    assert "Voicely" in res.text
    assert "/_next/image" not in res.text
    assert "voicely-in.vercel.app" not in res.text
    assert "api-maruthi.pikachuhosting.online" not in res.text


def test_privacy_and_terms_cover_contact_phone_and_calling_terms(anon_client):
    privacy = anon_client.get("/privacy").text.lower()
    assert "phone number" in privacy
    assert "/contact" in privacy
    assert "privacy@voicelyai.in" in privacy

    terms = anon_client.get("/terms").text.lower()
    assert "terms of service" in terms
    assert "do-not-call" in terms
    assert "billing" in terms


def test_vercel_json_rewrites_cover_public_pages():
    cfg_path = Path(ui_server.FRONTEND_DIR) / "vercel.json"
    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    sources = {r["source"] for r in cfg.get("rewrites", [])}
    for expected in (
        "/privacy",
        "/terms",
        "/security",
        "/about",
        "/careers",
        "/blog",
        "/customers",
        "/solutions",
        "/languages",
        "/lab",
    ):
        assert expected in sources, f"Missing Vercel rewrite for {expected}"


def test_shared_banner_nav_script_served_and_wired(anon_client):
    js = anon_client.get("/shared/site-nav.js")
    assert js.status_code == 200
    assert "Industry Intelligence" in js.text
    for route in ("/", "/platform", "/pricing", "/contact", "/privacy", "/terms"):
        page = anon_client.get(route)
        assert page.status_code == 200
        assert "/shared/site-nav.js" in page.text

