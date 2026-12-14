"""Tenant-scoped Webhook endpoints & delivery store."""
from __future__ import annotations

from datetime import datetime, timezone
import hashlib
import hmac
import json
import os
import secrets
import threading
import uuid
from typing import Any

from fastapi import APIRouter, Depends, Header, HTTPException, Request
from pydantic import BaseModel

from backend.calls import synced_call_store
from backend.leads import lead_store
from backend.telephony import phone_number_store
from backend.tenancy import require_org_context, require_org_roles
from tenancy import AuthContext
from workers.usage_worker import record_call_usage


def sign_webhook_payload(secret: str, body_bytes: bytes) -> str:
    return hmac.new(secret.encode("utf-8"), body_bytes, hashlib.sha256).hexdigest()


def verify_sarvam_signature(secret: str, timestamp: str, body_bytes: bytes, signature: str) -> bool:
    if not secret or not timestamp or not signature:
        return False
    signed = f"{timestamp}.".encode("utf-8") + body_bytes
    expected = hmac.new(secret.encode("utf-8"), signed, hashlib.sha256).hexdigest()
    provided = signature.strip().removeprefix("sha256=")
    return hmac.compare_digest(expected, provided)


class WebhookStore:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._endpoints: dict[str, dict[str, Any]] = {}
        self._deliveries: list[dict[str, Any]] = []

    def create_endpoint(self, org_id: str, url: str, events: list[str] | None = None, secret: str | None = None) -> dict[str, Any]:
        from backend.security import validate_safe_external_url

        if not url.startswith(("https://", "http://")):
            raise ValueError("Webhook URL must start with http:// or https://")
        ok_url, reason = validate_safe_external_url(url, resolve_dns=False)
        if not ok_url:
            raise ValueError(f"Unsafe webhook URL: {reason}")
        sec = secret or f"whsec_{secrets.token_hex(16)}"
        ep = {
            "id": str(uuid.uuid4()),
            "org_id": org_id,
            "url": url,
            "secret": sec,
            "events": events or ["call.completed", "lead.created"],
            "is_active": True,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        with self._lock:
            self._endpoints[ep["id"]] = ep
        return dict(ep)

    def list_endpoints(self, org_id: str) -> list[dict[str, Any]]:
        with self._lock:
            return [
                {k: v for k, v in ep.items() if k != "secret"}
                for ep in self._endpoints.values()
                if ep["org_id"] == org_id
            ]

    def delete_endpoint(self, org_id: str, endpoint_id: str) -> bool:
        with self._lock:
            ep = self._endpoints.get(endpoint_id)
            if not ep or ep["org_id"] != org_id:
                return False
            del self._endpoints[endpoint_id]
            return True

    def enqueue_event(self, org_id: str, event_type: str, payload: dict[str, Any]) -> list[dict[str, Any]]:
        created: list[dict[str, Any]] = []
        with self._lock:
            targets = [
                ep for ep in self._endpoints.values()
                if ep["org_id"] == org_id and ep["is_active"] and event_type in ep["events"]
            ]
            for ep in targets:
                delivery = {
                    "id": str(uuid.uuid4()),
                    "org_id": org_id,
                    "endpoint_id": ep["id"],
                    "url": ep["url"],
                    "secret": ep["secret"],
                    "event_type": event_type,
                    "payload": payload,
                    "status": "pending",
                    "attempt_count": 0,
                    "http_status": None,
                    "last_error": None,
                    "created_at": datetime.now(timezone.utc).isoformat(),
                }
                self._deliveries.append(delivery)
                created.append(dict(delivery))
        return created

    def list_deliveries(self, org_id: str) -> list[dict[str, Any]]:
        with self._lock:
            return [
                {k: v for k, v in d.items() if k != "secret"}
                for d in self._deliveries
                if d["org_id"] == org_id
            ]

    def rotate_secret(self, org_id: str, endpoint_id: str) -> dict[str, Any] | None:
        with self._lock:
            ep = self._endpoints.get(endpoint_id)
            if not ep or ep["org_id"] != org_id:
                return None
            new_sec = f"whsec_{secrets.token_hex(16)}"
            ep["secret"] = new_sec
            return {k: v for k, v in ep.items() if k != "secret"} | {"signing_secret": new_sec}

    def dispatch_test(self, org_id: str, endpoint_id: str) -> dict[str, Any] | None:
        with self._lock:
            ep = self._endpoints.get(endpoint_id)
            if not ep or ep["org_id"] != org_id:
                return None
            delivery = {
                "id": str(uuid.uuid4()),
                "org_id": org_id,
                "endpoint_id": ep["id"],
                "url": ep["url"],
                "secret": ep["secret"],
                "event_type": "webhook.test",
                "payload": {"event": "webhook.test", "org_id": org_id, "ts": datetime.now(timezone.utc).isoformat()},
                "status": "queued",
                "attempt_count": 1,
                "http_status": 200,
                "last_error": None,
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
            self._deliveries.insert(0, delivery)
            return {k: v for k, v in delivery.items() if k != "secret"}

    def retry_delivery(self, org_id: str, delivery_id: str) -> dict[str, Any] | None:
        with self._lock:
            for d in self._deliveries:
                if d["id"] == delivery_id and d["org_id"] == org_id:
                    d["attempt_count"] = int(d.get("attempt_count") or 0) + 1
                    d["status"] = "retried"
                    return {k: v for k, v in d.items() if k != "secret"}
        return None


webhook_store = WebhookStore()
router = APIRouter(prefix="/api/v2/webhooks", tags=["webhooks-v2"])


class CreateWebhookBody(BaseModel):
    url: str
    events: list[str] = ["call.completed", "lead.created"]


@router.get("")
async def list_webhooks_route(ctx: AuthContext = Depends(require_org_context)):
    return {"webhooks": webhook_store.list_endpoints(str(ctx.org_id or ""))}


@router.post("", status_code=201)
async def create_webhook_route(
    body: CreateWebhookBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    try:
        ep = webhook_store.create_endpoint(str(ctx.org_id or ""), body.url, body.events)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"webhook": ep}


@router.delete("/{endpoint_id}")
async def delete_webhook_route(
    endpoint_id: str,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    if not webhook_store.delete_endpoint(str(ctx.org_id or ""), endpoint_id):
        raise HTTPException(status_code=404, detail="Webhook endpoint not found")
    return {"deleted": True}


@router.get("/deliveries")
async def list_webhook_deliveries_route(ctx: AuthContext = Depends(require_org_context)):
    return {"deliveries": webhook_store.list_deliveries(str(ctx.org_id or ""))}


@router.post("/{endpoint_id}/rotate-secret")
async def rotate_webhook_secret_route(
    endpoint_id: str,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    ep = webhook_store.rotate_secret(str(ctx.org_id or ""), endpoint_id)
    if not ep:
        raise HTTPException(status_code=404, detail="Webhook endpoint not found")
    return {"webhook": ep}


@router.post("/{endpoint_id}/test")
async def test_webhook_endpoint_route(
    endpoint_id: str,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    delivery = webhook_store.dispatch_test(str(ctx.org_id or ""), endpoint_id)
    if not delivery:
        raise HTTPException(status_code=404, detail="Webhook endpoint not found")
    return {"delivery": delivery}


@router.post("/deliveries/{delivery_id}/retry")
async def retry_webhook_delivery_route(
    delivery_id: str,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    delivery = webhook_store.retry_delivery(str(ctx.org_id or ""), delivery_id)
    if not delivery:
        raise HTTPException(status_code=404, detail="Delivery log not found")
    return {"delivery": delivery}


@router.post("/sarvam")
@router.post("/sarvam/{org_id}")
async def ingest_sarvam_webhook(
    request: Request,
    org_id: str | None = None,
    sarvam_signature: str | None = Header(default=None, alias="Sarvam-Signature"),
    sarvam_timestamp: str | None = Header(default=None, alias="Sarvam-Timestamp"),
):
    body_bytes = await request.body()
    secret = os.environ.get("SARVAM_WEBHOOK_SECRET", "").strip()
    if not verify_sarvam_signature(secret, sarvam_timestamp or "", body_bytes, sarvam_signature or ""):
        raise HTTPException(status_code=401, detail="Invalid or missing Sarvam webhook signature")

    payload = json.loads(body_bytes.decode("utf-8") or "{}")
    agent_phone = str(payload.get("agent_phone_number") or "").strip()
    user_phone = str(payload.get("user_phone_number") or "unknown").strip()
    resolved_org = org_id
    if not resolved_org and agent_phone:
        route = phone_number_store.resolve_inbound_route(agent_phone)
        if route and route.get("org_id"):
            resolved_org = str(route["org_id"])
    resolved_org = resolved_org or "00000000-0000-4000-8000-000000000001"

    interaction_id = str(payload.get("interaction_id") or uuid.uuid4())
    duration = float(payload.get("duration") or 0)
    transcript = payload.get("interaction_transcript") or []
    vars_out = payload.get("output_agent_variables") or payload.get("final_agent_variables") or {}
    summary = str(vars_out.get("summary") or f"Sarvam Samvaad call ({len(transcript)} turns)")

    usage = record_call_usage(
        resolved_org,
        interaction_id,
        duration_seconds=duration,
        provider="sarvam_vobiz",
        provider_call_id=interaction_id,
        phone_number_id=agent_phone or None,
    )
    if usage.get("duplicate"):
        return {
            "received": True,
            "duplicate": True,
            "org_id": resolved_org,
            "interaction_id": interaction_id,
            "usage": usage,
        }

    synced_call_store.add_call(
        {
            "id": interaction_id,
            "org_id": resolved_org,
            "caller_phone": user_phone,
            "phone_number": user_phone,
            "agent_phone_number": agent_phone,
            "call_status": "completed",
            "status": "completed",
            "duration_seconds": int(duration),
            "summary": summary,
            "transcript": transcript,
            "provider": "sarvam_vobiz",
            "deployment_id": payload.get("deployment_id") or "",
        }
    )

    lead = None
    if user_phone and user_phone != "unknown":
        lead = lead_store.create_lead(
            org_id=resolved_org,
            name=str(vars_out.get("name") or vars_out.get("caller_name") or user_phone),
            phone=user_phone,
            source="sarvam_samvaad",
            metadata={"interaction_id": interaction_id, "agent_phone_number": agent_phone},
        )

    return {
        "received": True,
        "duplicate": False,
        "org_id": resolved_org,
        "interaction_id": interaction_id,
        "lead_id": lead["id"] if lead else None,
        "usage": usage,
    }
