import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

import ui_server

PUBLIC_MARKETING_ROUTES = [
    "/",
    "/platform",
    "/pricing",
    "/contact",
    "/privacy",
    "/terms",
    "/security",
    "/about",
    "/careers",
    "/blog",
    "/blog/dnd-compliance-ai-calling-india",
    "/blog/reduce-rto-cod-confirmation-calls",
    "/blog/hinglish-voice-ai-lead-qualification",
    "/customers",
    "/use-cases",
    "/use-cases/emi-reminders",
    "/use-cases/cod-confirmation",
    "/use-cases/lead-followup",
    "/use-cases/appointment-booking",
    "/solutions",
    "/solutions/ecommerce",
    "/solutions/bfsi-lending",
    "/solutions/healthcare",
    "/solutions/insurance",
    "/solutions/real-estate",
    "/languages",
    "/languages/hindi",
    "/languages/hinglish",
    "/languages/marathi",
    "/languages/telugu",
    "/languages/tamil",
    "/languages/gujarati",
    "/languages/kannada",
    "/languages/bengali",
    "/languages/malayalam",
    "/languages/punjabi",
]

NOINDEX_ROUTES = ["/login", "/demo", "/thank-you"]


@pytest.fixture(scope="module")
def anon_client():
    return TestClient(ui_server.app)


@pytest.mark.parametrize("route", PUBLIC_MARKETING_ROUTES)
def test_public_seo_routes_200_with_metadata_and_jsonld(anon_client, route):
    res = anon_client.get(route, follow_redirects=True)
    assert res.status_code == 200, f"{route} returned {res.status_code}"
    body = res.text
    assert "Voicely" in body
    assert "/_next/image" not in body
    assert "voicely-in.vercel.app" not in body
    assert "api-maruthi.pikachuhosting.online" not in body
    assert 'href="/lab"' not in body
    assert "LoanKart" not in body
    assert "₹5.2" not in body
    assert "og-voicely-1200x630.png" in body
    h1s = re.findall(r"<h1[^>]*>.*?</h1>", body, re.S)
    assert len(h1s) == 1, f"{route} expected 1 H1, got {len(h1s)}"
    lds = re.findall(r'<script\s+type="application/ld\+json">(.*?)</script>', body, re.S)
    assert len(lds) >= 1
    types = [json.loads(x).get("@type") for x in lds]
    if route == "/":
        assert "Organization" in types and "WebSite" in types
    else:
        assert "BreadcrumbList" in types
    if route.startswith("/solutions/") or route.startswith("/use-cases/"):
        assert "Service" in types
    if route.startswith("/blog/"):
        assert "Article" in types


@pytest.mark.parametrize("route", NOINDEX_ROUTES)
def test_noindex_routes(anon_client, route):
    res = anon_client.get(route, follow_redirects=True)
    assert res.status_code == 200
    assert "noindex" in res.text.lower()


def test_lab_is_noindex_and_excluded_from_sitemap(anon_client):
    lab = anon_client.get("/lab/", follow_redirects=True)
    assert lab.status_code == 200
    assert "noindex" in lab.text.lower()


def test_sitemap_and_robots_txt(anon_client):
    robots = anon_client.get("/robots.txt")
    assert robots.status_code == 200
    assert "Sitemap: https://voicelyai.in/sitemap.xml" in robots.text
    assert "Disallow: /api/" in robots.text

    sm = anon_client.get("/sitemap.xml")
    assert sm.status_code == 200
    root = ET.fromstring(sm.text)
    ns = {"sm": "http://www.sitemaps.org/schemas/sitemap/0.9"}
    locs = {el.text for el in root.findall("sm:url/sm:loc", ns)}
    assert "https://voicelyai.in/" in locs
    assert "https://voicelyai.in/use-cases/emi-reminders" in locs
    assert not any(bad in loc for loc in locs for bad in ("/lab", "/login", "/demo", "/thank-you"))


def test_real_404_page_for_unknown_html_route(anon_client):
    res = anon_client.get("/does-not-exist-seo-test", headers={"Accept": "text/html"})
    assert res.status_code == 404
    assert "doesn’t exist" in res.text or "404" in res.text


def test_privacy_and_terms_cover_contact_phone_and_calling_terms(anon_client):
    privacy = anon_client.get("/privacy").text.lower()
    assert "phone number" in privacy
    assert "/contact" in privacy
    assert "privacy@voicelyai.in" in privacy

    terms = anon_client.get("/terms").text.lower()
    assert "terms of service" in terms
    assert "do-not-call" in terms
    assert "₹3.99/min" in terms


def test_vercel_json_rewrites_and_www_redirect():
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
        "/use-cases",
        "/languages",
        "/thank-you",
    ):
        assert expected in sources, f"Missing Vercel rewrite for {expected}"
    redirects = cfg.get("redirects", [])
    assert any(
        r.get("destination", "").startswith("https://voicelyai.in/")
        and r.get("permanent") is True
        and any(h.get("value") == "www.voicelyai.in" for h in r.get("has", []))
        for r in redirects
    ), "Missing permanent www -> apex redirect"


def test_shared_banner_nav_script_served_and_wired(anon_client):
    js = anon_client.get("/shared/site-nav.js")
    assert js.status_code == 200
    assert "book_demo_click" in js.text
    assert "generate_lead" in js.text
    assert '"/lab"' not in js.text
    for route in ("/", "/platform", "/pricing", "/contact", "/privacy", "/terms"):
        page = anon_client.get(route)
        assert page.status_code == 200
        assert "/shared/site-nav.js" in page.text


def test_subdomain_host_rewrites_noindex_and_cookie_domain(monkeypatch):
    import auth
    cfg_path = Path(ui_server.FRONTEND_DIR) / "vercel.json"
    cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
    host_rewrites = {
        h.get("value"): r.get("destination")
        for r in cfg.get("rewrites", [])
        for h in r.get("has", [])
        if h.get("type") == "host"
    }
    assert host_rewrites.get("app.voicelyai.in") == "/client-crm/index.html"
    assert host_rewrites.get("crm.voicelyai.in") == "/client-crm/index.html"
    assert host_rewrites.get("admin.voicelyai.in") == "/admin/index.html"
    assert host_rewrites.get("clients.voicelyai.in") == "/client-crm/index.html"
    assert host_rewrites.get("status.voicelyai.in") == "/status/index.html"
    assert any(
        any(h.get("key") == "X-Robots-Tag" and "noindex" in h.get("value", "") for h in rule.get("headers", []))
        for rule in cfg.get("headers", [])
    )

    monkeypatch.delenv("AUTH_COOKIE_DOMAIN", raising=False)
    assert auth.auth_cookie_domain() is None
    monkeypatch.setenv("AUTH_COOKIE_DOMAIN", ".voicelyai.in")
    assert auth.auth_cookie_domain() == ".voicelyai.in"
