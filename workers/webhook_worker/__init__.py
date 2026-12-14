"""Webhook worker with HMAC-SHA256 signing and bounded retry / dead-letter handling."""
from __future__ import annotations

from datetime import datetime, timezone
import json
from typing import Callable

import httpx

from backend.webhooks import sign_webhook_payload, webhook_store


def _default_post(url: str, body: bytes, headers: dict[str, str]) -> int:
    with httpx.Client(timeout=5.0) as client:
        resp = client.post(url, content=body, headers=headers)
        return resp.status_code


def process_pending_webhooks(
    max_attempts: int = 3,
    post_fn: Callable[[str, bytes, dict[str, str]], int] = _default_post,
) -> dict[str, int]:
    """Deliver pending/retryable webhooks with HMAC-SHA256 signature headers."""
    delivered = failed = dead_lettered = 0
    with webhook_store._lock:
        pending = [d for d in webhook_store._deliveries if d["status"] in {"pending", "failed"}]

    for d in pending:
        body = json.dumps(
            {
                "id": d["id"],
                "event_type": d["event_type"],
                "org_id": d["org_id"],
                "payload": d["payload"],
            },
            separators=(",", ":"),
        ).encode("utf-8")
        sig = sign_webhook_payload(d["secret"], body)
        headers = {
            "Content-Type": "application/json",
            "X-Voicely-Event": d["event_type"],
            "X-Voicely-Signature": f"sha256={sig}",
        }
        d["attempt_count"] += 1
        try:
            code = post_fn(d["url"], body, headers)
            d["http_status"] = code
            if 200 <= code < 300:
                d["status"] = "delivered"
                d["delivered_at"] = datetime.now(timezone.utc).isoformat()
                delivered += 1
            else:
                raise RuntimeError(f"HTTP {code}")
        except Exception as exc:
            d["last_error"] = str(exc)
            if d["attempt_count"] >= max_attempts:
                d["status"] = "dead_letter"
                dead_lettered += 1
            else:
                d["status"] = "failed"
                failed += 1
    return {"delivered": delivered, "failed": failed, "dead_lettered": dead_lettered}
