"""Shared security helpers: SSRF validation, path containment, CSV injection defense, and auth rate limiting."""
from __future__ import annotations

from collections import deque
import ipaddress
import os
from pathlib import Path
import re
import socket
import threading
import time
from typing import Any
from urllib.parse import urljoin, urlparse

import httpx
from fastapi import HTTPException


def sanitize_csv_cell(value: Any) -> Any:
    """Neutralize spreadsheet formula injection (=, +, -, @, tab, CR) on CSV export."""
    if value is None or isinstance(value, (int, float, bool)):
        return value
    text = str(value)
    if text and text[0] in ("=", "+", "-", "@", "\t", "\r"):
        return "'" + text
    return text


def sanitize_csv_row(row: dict[str, Any]) -> dict[str, Any]:
    return {k: sanitize_csv_cell(v) for k, v in row.items()}


def safe_subpath(base_dir: str | Path, untrusted_path: str) -> Path | None:
    """Resolve untrusted relative path inside base_dir; return None on traversal or absolute path."""
    raw = str(untrusted_path or "").strip()
    if not raw or raw.startswith(("/", "\\")) or Path(raw).is_absolute():
        return None
    base_resolved = Path(base_dir).resolve()
    try:
        candidate = (base_resolved / raw.lstrip("/\\")).resolve()
        if candidate == base_resolved or candidate.is_relative_to(base_resolved):
            return candidate
    except Exception:
        return None
    return None


def _is_forbidden_ip(ip_obj: ipaddress.IPv4Address | ipaddress.IPv6Address) -> bool:
    if isinstance(ip_obj, ipaddress.IPv6Address) and ip_obj.ipv4_mapped:
        ip_obj = ip_obj.ipv4_mapped
    return (
        ip_obj.is_private
        or ip_obj.is_loopback
        or ip_obj.is_link_local
        or ip_obj.is_multicast
        or ip_obj.is_reserved
        or ip_obj.is_unspecified
    )


def validate_safe_external_url(
    url: str,
    *,
    allowed_domains: set[str] | None = None,
    resolve_dns: bool = True,
) -> tuple[bool, str]:
    """Fail-closed SSRF guard validating scheme, hostname, optional allowlist, and resolved IPs."""
    raw = str(url or "").strip()
    if not raw:
        return False, "Empty URL"
    try:
        parsed = urlparse(raw)
    except Exception:
        return False, "Malformed URL"

    if parsed.scheme not in {"http", "https"}:
        return False, "Only http:// and https:// URLs are permitted"
    hostname = (parsed.hostname or "").strip().lower()
    if not hostname:
        return False, "Missing hostname"
    if hostname in {"localhost", "localhost.localdomain", "metadata.google.internal"} or hostname.endswith(".local"):
        return False, f"Blocked internal host: {hostname}"

    if allowed_domains:
        if not any(hostname == d or hostname.endswith("." + d) for d in allowed_domains):
            return False, f"Domain '{hostname}' not in allowed list"

    # Direct IP literal check
    try:
        ip_lit = ipaddress.ip_address(hostname.strip("[]"))
        if _is_forbidden_ip(ip_lit):
            return False, f"Blocked private/reserved IP: {hostname}"
        return True, "ok"
    except ValueError:
        pass

    if not resolve_dns:
        return True, "ok"

    try:
        infos = socket.getaddrinfo(hostname, parsed.port or (443 if parsed.scheme == "https" else 80), type=socket.SOCK_STREAM)
    except Exception:
        return False, f"DNS resolution failed for host: {hostname}"

    if not infos:
        return False, f"No DNS records for host: {hostname}"

    for info in infos:
        sockaddr = info[4]
        ip_str = sockaddr[0].split("%", 1)[0]
        try:
            ip_obj = ipaddress.ip_address(ip_str)
            if _is_forbidden_ip(ip_obj):
                return False, f"Hostname {hostname} resolves to forbidden IP {ip_str}"
        except ValueError:
            return False, f"Unparseable resolved IP: {ip_str}"

    return True, "ok"


def safe_http_get(
    url: str,
    *,
    timeout: float = 15.0,
    max_redirects: int = 3,
    allowed_domains: set[str] | None = None,
) -> httpx.Response:
    """Perform SSRF-hardened HTTP GET validating every redirect hop."""
    current_url = url
    for _ in range(max_redirects + 1):
        ok, reason = validate_safe_external_url(current_url, allowed_domains=allowed_domains, resolve_dns=True)
        if not ok:
            raise ValueError(reason)
        resp = httpx.get(current_url, timeout=timeout, follow_redirects=False)
        if resp.is_redirect:
            loc = resp.headers.get("location") or ""
            if not loc:
                raise ValueError("Redirect without Location header")
            current_url = urljoin(current_url, loc)
            continue
        return resp
    raise ValueError("Too many redirects")


def sanitize_postgrest_query(term: str) -> str:
    """Strip PostgREST filter syntax characters from free-text search terms."""
    cleaned = re.sub(r"[(),.*%\\'\"]+", " ", str(term or ""))
    return re.sub(r"\s+", " ", cleaned).strip()[:120]


_REDIS_CLIENT: Any = None
_REDIS_URL_CACHED: str = ""
_REDIS_COOLDOWN_UNTIL: float = 0.0


def _shared_redis():
    """Optional Redis client for shared rate-limit state. Returns None when unconfigured or under tests."""
    global _REDIS_CLIENT, _REDIS_URL_CACHED, _REDIS_COOLDOWN_UNTIL
    if os.environ.get("PYTEST_CURRENT_TEST") or os.environ.get("ENVIRONMENT", "").strip().lower() == "test":
        return None
    if time.monotonic() < _REDIS_COOLDOWN_UNTIL:
        return None
    url = os.environ.get("REDIS_URL", "").strip()
    if not url:
        return None
    if _REDIS_CLIENT is not None and _REDIS_URL_CACHED == url:
        return _REDIS_CLIENT
    try:
        import redis  # type: ignore

        client = redis.Redis.from_url(
            url,
            socket_connect_timeout=1,
            socket_timeout=1,
            retry_on_timeout=False,
            decode_responses=True,
        )
        client.ping()
        _REDIS_CLIENT = client
        _REDIS_URL_CACHED = url
        return _REDIS_CLIENT
    except Exception:
        _REDIS_COOLDOWN_UNTIL = time.monotonic() + 60.0
        _REDIS_CLIENT = None
        return None


class AuthRateLimiter:
    """Thread-safe sliding window rate limiter + temporary lockout (Redis-backed when REDIS_URL is set)."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._attempts: dict[str, deque[float]] = {}
        self._lockouts: dict[str, float] = {}

    def check_or_raise(self, bucket: str, *, limit: int = 10, window_seconds: int = 60) -> None:
        r = _shared_redis()
        if r is not None:
            try:
                lock_key = f"voicely:rl:lock:{bucket}"
                wait_s = r.ttl(lock_key)
                if wait_s and int(wait_s) > 0:
                    raise HTTPException(
                        status_code=429,
                        detail=f"Too many attempts. Try again in {int(wait_s)} seconds.",
                    )
                cnt_key = f"voicely:rl:cnt:{bucket}"
                count = int(r.incr(cnt_key))
                if count == 1:
                    r.expire(cnt_key, window_seconds)
                if count > limit:
                    r.setex(lock_key, min(300, window_seconds), "1")
                    raise HTTPException(
                        status_code=429,
                        detail="Too many authentication attempts. Account/IP temporarily rate-limited.",
                    )
                return
            except HTTPException:
                raise
            except Exception:
                pass  # Fall back to the in-process limiter if Redis is unreachable.
        now = time.monotonic()
        with self._lock:
            locked_until = self._lockouts.get(bucket, 0.0)
            if now < locked_until:
                wait_s = max(1, int(locked_until - now))
                raise HTTPException(
                    status_code=429,
                    detail=f"Too many attempts. Try again in {wait_s} seconds.",
                )
            q = self._attempts.setdefault(bucket, deque())
            cutoff = now - window_seconds
            while q and q[0] < cutoff:
                q.popleft()
            if len(q) >= limit:
                self._lockouts[bucket] = now + min(300, window_seconds)
                raise HTTPException(
                    status_code=429,
                    detail="Too many authentication attempts. Account/IP temporarily rate-limited.",
                )
            q.append(now)

    def clear(self, bucket: str) -> None:
        with self._lock:
            self._attempts.pop(bucket, None)
            self._lockouts.pop(bucket, None)
        r = _shared_redis()
        if r is not None:
            try:
                r.delete(f"voicely:rl:lock:{bucket}", f"voicely:rl:cnt:{bucket}")
            except Exception:
                pass


auth_rate_limiter = AuthRateLimiter()


_PUBLIC_AGENT_ALLOWED_FIELDS = ("id", "name", "purpose", "languages", "welcome_message", "is_active")


def sanitize_public_agent_config(agent: dict[str, Any] | None) -> dict[str, Any]:
    """Return a strictly allowlisted public view of an agent for embed/widget surfaces.

    Never exposes ``system_prompt``, ``metadata``, ``org_id``, credentials,
    webhook URLs, or internal scoring/data-collection rules.
    """
    if not isinstance(agent, dict):
        return {}
    return {k: agent[k] for k in _PUBLIC_AGENT_ALLOWED_FIELDS if k in agent}
