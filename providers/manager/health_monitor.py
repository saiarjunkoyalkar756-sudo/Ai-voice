"""Health monitor: checks live provider availability and records latency."""
from __future__ import annotations

import time
from datetime import datetime, timezone
from typing import Any, Dict

from providers.manager.provider_registry import get_provider_instance_raw

_HEALTH_CACHE: Dict[str, Dict[str, Any]] = {}


def check_provider_health(provider_name: str, provider_type: str, *, run_live: bool = True) -> Dict[str, Any]:
    """Run health check on a provider and record status, latency_ms, and timestamp."""
    inst = get_provider_instance_raw(provider_name, provider_type)
    if inst is None:
        res = {
            "provider": provider_name,
            "type": provider_type,
            "status": "unknown",
            "healthy": False,
            "latency_ms": 0,
            "checked_at": datetime.now(timezone.utc).isoformat(),
            "error": "Unknown provider",
        }
        _HEALTH_CACHE[f"{provider_type}:{provider_name}"] = res
        return res

    t0 = time.monotonic()
    ok = False
    err = ""
    try:
        ok = bool(inst.health_check()) if run_live else bool(getattr(inst, "api_key", None))
    except Exception as exc:
        err = str(exc)[:200]
    latency_ms = int((time.monotonic() - t0) * 1000)
    res = {
        "provider": provider_name,
        "type": provider_type,
        "status": "healthy" if ok else "unhealthy",
        "healthy": ok,
        "latency_ms": latency_ms,
        "checked_at": datetime.now(timezone.utc).isoformat(),
        "error": err or None,
    }
    _HEALTH_CACHE[f"{provider_type}:{provider_name}"] = res
    return res


def get_cached_health(provider_name: str, provider_type: str) -> Dict[str, Any] | None:
    return _HEALTH_CACHE.get(f"{provider_type}:{provider_name}")
