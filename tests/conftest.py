"""Shared pytest fixtures."""
from __future__ import annotations

import pytest


@pytest.fixture(autouse=True)
def _reset_auth_rate_limiter():
    """Keep in-memory auth rate limits isolated between tests (same TestClient IP)."""
    from backend.security import auth_rate_limiter

    auth_rate_limiter._attempts.clear()
    auth_rate_limiter._lockouts.clear()
    yield
    auth_rate_limiter._attempts.clear()
    auth_rate_limiter._lockouts.clear()
