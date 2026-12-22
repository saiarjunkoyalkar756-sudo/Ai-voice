"""Unit tests for Clerk RS256 JWKS verification, Svix webhooks, and AUTH_PROVIDER cutover."""
from __future__ import annotations

import base64
import hashlib
import hmac
import json
import time
from unittest.mock import patch

import pytest
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from jose import jwk, jwt

import auth
from backend.auth import clerk


def _make_rsa_keypair(kid: str = "test-kid-1"):
    priv = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    priv_pem = priv.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.NoEncryption(),
    )
    pub_pem = priv.public_key().public_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PublicFormat.SubjectPublicKeyInfo,
    )
    pub_jwk = jwk.construct(pub_pem, algorithm="RS256").to_dict()
    pub_jwk["kid"] = kid
    pub_jwk["use"] = "sig"
    return priv_pem, pub_jwk


def _sign_clerk_jwt(priv_pem: bytes, *, kid: str = "test-kid-1", **overrides) -> str:
    now = int(time.time())
    claims = {
        "sub": "user_2abc123",
        "email": "owner@voicely.test",
        "iss": "https://voicely-test.clerk.accounts.dev",
        "azp": "https://app.voicelyai.in",
        "iat": now - 5,
        "nbf": now - 5,
        "exp": now + 300,
        "o": {"id": "org_2xyz789", "rol": "org:admin"},
    }
    claims.update(overrides)
    return jwt.encode(claims, priv_pem, algorithm="RS256", headers={"kid": kid})


def _svix_headers(raw_body: bytes, secret: str, *, msg_id: str = "msg_1", ts: int | None = None) -> dict[str, str]:
    stamp = str(int(time.time()) if ts is None else ts)
    raw_key = base64.b64decode(secret.split("whsec_", 1)[1])
    sig = base64.b64encode(
        hmac.new(raw_key, f"{msg_id}.{stamp}.".encode("utf-8") + raw_body, hashlib.sha256).digest()
    ).decode("ascii")
    return {"svix-id": msg_id, "svix-timestamp": stamp, "svix-signature": f"v1,{sig}"}


def test_clerk_jwt_verification_and_auth_context_mapping(monkeypatch):
    priv_pem, pub_jwk = _make_rsa_keypair()
    monkeypatch.setenv("CLERK_ISSUER", "https://voicely-test.clerk.accounts.dev")
    monkeypatch.setenv("CLERK_AUTHORIZED_PARTIES", "https://app.voicelyai.in")
    clerk.clear_jwks_cache()

    token = _sign_clerk_jwt(priv_pem)
    with patch("backend.auth.clerk.fetch_jwks", return_value={"keys": [pub_jwk]}):
        claims = clerk.verify_clerk_token(token)
        ctx = clerk.claims_to_auth_context(claims)

    assert ctx.user_id == "user_2abc123"
    assert ctx.email == "owner@voicely.test"
    assert ctx.org_id == "org_2xyz789"
    assert ctx.role == "admin"
    assert ctx.is_superadmin is False
    assert ctx.scope == "customer"


def test_clerk_jwt_rejects_expired_wrong_issuer_wrong_azp_and_tampered_key(monkeypatch):
    priv_pem, pub_jwk = _make_rsa_keypair()
    other_priv, _ = _make_rsa_keypair(kid="test-kid-1")
    monkeypatch.setenv("CLERK_ISSUER", "https://voicely-test.clerk.accounts.dev")
    monkeypatch.setenv("CLERK_AUTHORIZED_PARTIES", "https://app.voicelyai.in")
    clerk.clear_jwks_cache()

    bad_tokens = [
        _sign_clerk_jwt(priv_pem, exp=int(time.time()) - 60),  # expired
        _sign_clerk_jwt(priv_pem, iss="https://evil.clerk.accounts.dev"),  # wrong iss
        _sign_clerk_jwt(priv_pem, azp="https://evil.example.com"),  # wrong azp
        _sign_clerk_jwt(other_priv),  # wrong signature key
    ]
    with patch("backend.auth.clerk.fetch_jwks", return_value={"keys": [pub_jwk]}):
        for bad in bad_tokens:
            with pytest.raises(HTTPException) as exc:
                clerk.verify_clerk_token(bad)
            assert exc.value.status_code == 401


def test_auth_provider_clerk_rejects_legacy_and_dual_supports_both(monkeypatch):
    priv_pem, pub_jwk = _make_rsa_keypair()
    monkeypatch.setenv("CLERK_ISSUER", "https://voicely-test.clerk.accounts.dev")
    monkeypatch.setenv("DISABLE_AUTH", "false")
    monkeypatch.setattr(auth, "_jwt_secret", lambda: "test-legacy-hs256-secret-0123456789abcdef")
    clerk_tok = _sign_clerk_jwt(priv_pem)
    legacy_tok = auth.create_access_token("legacy@voicely.test", user_id="u-legacy", org_id="org-legacy", role="owner")

    app = FastAPI()

    @app.get("/whoami")
    def whoami(ctx=auth.Depends(auth.require_auth_context)):
        return {"user_id": ctx.user_id, "email": ctx.email, "org_id": ctx.org_id, "role": ctx.role}

    client = TestClient(app)

    with patch("backend.auth.clerk.fetch_jwks", return_value={"keys": [pub_jwk]}):
        # clerk mode: accepts Clerk token, rejects legacy token
        monkeypatch.setenv("AUTH_PROVIDER", "clerk")
        r_ok = client.get("/whoami", headers={"Authorization": f"Bearer {clerk_tok}"})
        assert r_ok.status_code == 200
        assert r_ok.json()["user_id"] == "user_2abc123"
        r_rej = client.get("/whoami", headers={"Authorization": f"Bearer {legacy_tok}"})
        assert r_rej.status_code == 401

        # dual mode: accepts both Clerk and legacy tokens
        monkeypatch.setenv("AUTH_PROVIDER", "dual")
        assert client.get("/whoami", headers={"Authorization": f"Bearer {clerk_tok}"}).status_code == 200
        r_leg = client.get("/whoami", headers={"Authorization": f"Bearer {legacy_tok}"})
        assert r_leg.status_code == 200
        assert r_leg.json()["email"] == "legacy@voicely.test"


def test_clerk_svix_webhook_and_public_config(monkeypatch):
    secret = "whsec_" + base64.b64encode(b"0123456789abcdef0123456789abcdef").decode("ascii")
    payload = json.dumps({"type": "user.created", "data": {"id": "user_new"}}).encode("utf-8")

    app = FastAPI()
    app.include_router(clerk.clerk_router)
    client = TestClient(app)

    # Missing secret fails closed with 503
    monkeypatch.delenv("CLERK_WEBHOOK_SIGNING_SECRET", raising=False)
    assert client.post("/api/webhooks/clerk", content=payload).status_code == 503

    # Invalid signature rejected with 401
    monkeypatch.setenv("CLERK_WEBHOOK_SIGNING_SECRET", secret)
    bad_hdr = _svix_headers(payload, "whsec_" + base64.b64encode(b"wrong-secret-key-0123456789abcde").decode("ascii"))
    assert client.post("/api/webhooks/clerk", content=payload, headers=bad_hdr).status_code == 401

    # Stale timestamp rejected with 401
    old_hdr = _svix_headers(payload, secret, ts=int(time.time()) - 600)
    assert client.post("/api/webhooks/clerk", content=payload, headers=old_hdr).status_code == 401

    # Valid signature accepted
    good_hdr = _svix_headers(payload, secret)
    ok = client.post("/api/webhooks/clerk", content=payload, headers=good_hdr)
    assert ok.status_code == 200
    assert ok.json()["event_type"] == "user.created"

    # Public config never leaks secret key or webhook secret
    monkeypatch.setenv("AUTH_PROVIDER", "dual")
    monkeypatch.setenv("CLERK_PUBLISHABLE_KEY", "pk_test_example_only")
    monkeypatch.setenv("CLERK_SECRET_KEY", "sk_test_NEVER_EXPOSE")
    cfg = client.get("/api/auth/clerk/config").json()
    assert cfg["clerk_enabled"] is True
    assert cfg["publishable_key"] == "pk_test_example_only"
    assert "sk_test_NEVER_EXPOSE" not in json.dumps(cfg)
    assert secret not in json.dumps(cfg)
