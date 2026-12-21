"""Usage and cost tracker for all Voicely AI providers."""
from __future__ import annotations

import threading
import time
from typing import Any, Dict, List

_LOCK = threading.Lock()
_EVENTS: List[Dict[str, Any]] = []


def record_usage(
    provider_name: str,
    provider_type: str,
    units: int,
    latency_ms: int = 0,
    cost_usd: float = 0.0,
    org_id: str | None = None,
) -> None:
    """Record a single provider usage event (in-memory thread-safe ledger)."""
    with _LOCK:
        _EVENTS.append(
            {
                "provider": provider_name,
                "type": provider_type,
                "units": int(units or 0),
                "latency_ms": int(latency_ms or 0),
                "cost_usd": round(float(cost_usd or 0.0), 6),
                "org_id": org_id,
                "ts": time.time(),
            }
        )
        if len(_EVENTS) > 5000:
            del _EVENTS[:-5000]


def get_usage_summary(provider_name: str = "") -> Dict[str, Any]:
    """Return aggregated usage & cost summary for a provider (or all providers)."""
    with _LOCK:
        items = [e for e in _EVENTS if not provider_name or e["provider"] == provider_name]
    summary: Dict[str, Dict[str, Any]] = {}
    for ev in items:
        key = f"{ev['type']}:{ev['provider']}"
        bucket = summary.setdefault(
            key,
            {
                "provider": ev["provider"],
                "type": ev["type"],
                "requests": 0,
                "units": 0,
                "cost_usd": 0.0,
                "avg_latency_ms": 0,
                "_lat_sum": 0,
            },
        )
        bucket["requests"] += 1
        bucket["units"] += ev["units"]
        bucket["cost_usd"] = round(bucket["cost_usd"] + ev["cost_usd"], 6)
        bucket["_lat_sum"] += ev["latency_ms"]
        bucket["avg_latency_ms"] = int(bucket["_lat_sum"] / bucket["requests"])
    for b in summary.values():
        b.pop("_lat_sum", None)
    return summary
