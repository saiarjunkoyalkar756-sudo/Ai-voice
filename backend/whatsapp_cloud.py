"""Meta WhatsApp Cloud API integration & webhook handler.

Preserves existing Baileys routes in whatsapp_routes.py / whatsapp_chat_routes.py.
"""
from __future__ import annotations

import hashlib
import hmac
import json
import logging
import os
import threading
from datetime import datetime, timezone
from typing import Any

import httpx
from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response
from pydantic import BaseModel, Field

from backend.tenancy import require_org_context, require_org_roles
from tenancy import AuthContext

logger = logging.getLogger("voicely.whatsapp_cloud")

router = APIRouter(prefix="/api/v2/whatsapp/cloud", tags=["whatsapp-cloud"])

_LOCK = threading.Lock()
_LOGS: list[dict[str, Any]] = []
_CUSTOMER_MAP: dict[str, dict[str, Any]] = {}


def _meta_creds() -> tuple[str, str, str, str, str]:
    return (
        os.environ.get("META_WHATSAPP_ACCESS_TOKEN", "").strip(),
        os.environ.get("META_WHATSAPP_PHONE_NUMBER_ID", "").strip(),
        os.environ.get("META_WHATSAPP_BUSINESS_ACCOUNT_ID", "").strip(),
        os.environ.get("META_WHATSAPP_APP_SECRET", "").strip(),
        os.environ.get("META_WHATSAPP_VERIFY_TOKEN", "").strip(),
    )


def is_meta_whatsapp_configured() -> bool:
    token, phone_id, _, _, _ = _meta_creds()
    return bool(token and phone_id)


def verify_meta_signature(app_secret: str, payload: bytes, signature_header: str) -> bool:
    if not app_secret or not signature_header.startswith("sha256="):
        return False
    expected = "sha256=" + hmac.new(app_secret.encode("utf-8"), payload, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature_header.strip())


def _log_message(org_id: str, direction: str, to_or_from: str, msg_type: str, content: str, status: str, wamid: str = "") -> None:
    with _LOCK:
        _LOGS.append(
            {
                "org_id": org_id,
                "direction": direction,
                "phone": to_or_from,
                "type": msg_type,
                "content": content[:500],
                "status": status,
                "wamid": wamid,
                "ts": datetime.now(timezone.utc).isoformat(),
            }
        )
        if len(_LOGS) > 2000:
            del _LOGS[:-2000]


def send_cloud_message(org_id: str, payload: dict[str, Any], *, to_phone: str, msg_type: str, preview: str) -> dict[str, Any]:
    token, phone_id, _, _, _ = _meta_creds()
    if not (token and phone_id):
        raise HTTPException(
            status_code=503,
            detail="Meta WhatsApp Cloud API not configured (set META_WHATSAPP_ACCESS_TOKEN and META_WHATSAPP_PHONE_NUMBER_ID)",
        )
    url = f"https://graph.facebook.com/v20.0/{phone_id}/messages"
    with httpx.Client(timeout=15.0) as client:
        resp = client.post(
            url,
            headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
            json={"messaging_product": "whatsapp", "to": to_phone.lstrip("+"), **payload},
        )
    data = resp.json() if resp.content else {}
    if resp.status_code >= 400:
        err = ((data.get("error") or {}).get("message")) or resp.text[:200]
        _log_message(org_id, "outbound", to_phone, msg_type, preview, "failed")
        raise HTTPException(status_code=502, detail=f"WhatsApp Cloud API error: {err}")
    wamid = str(((data.get("messages") or [{}])[0]).get("id") or "")
    _log_message(org_id, "outbound", to_phone, msg_type, preview, "sent", wamid=wamid)
    with _LOCK:
        _CUSTOMER_MAP[f"{org_id}:{to_phone.lstrip('+')}"] = {"org_id": org_id, "phone": to_phone, "last_wamid": wamid}
    return {"ok": True, "wamid": wamid, "response": data}


class CloudTextBody(BaseModel):
    to: str = Field(..., min_length=8, max_length=24)
    text: str = Field(..., min_length=1, max_length=4096)


class CloudTemplateBody(BaseModel):
    to: str = Field(..., min_length=8, max_length=24)
    template_name: str = Field(..., min_length=1, max_length=120)
    language_code: str = "en"
    components: list[dict[str, Any]] = []


class CloudMediaBody(BaseModel):
    to: str = Field(..., min_length=8, max_length=24)
    media_type: str = Field(default="document", pattern="^(image|document|audio|video)$")
    media_url: str
    caption: str = ""


@router.get("/health")
def whatsapp_cloud_health(_ctx: AuthContext = Depends(require_org_context)):
    token, phone_id, waba_id, app_secret, verify_tok = _meta_creds()
    missing = [
        k for k, v in [
            ("META_WHATSAPP_ACCESS_TOKEN", token),
            ("META_WHATSAPP_PHONE_NUMBER_ID", phone_id),
            ("META_WHATSAPP_BUSINESS_ACCOUNT_ID", waba_id),
            ("META_WHATSAPP_APP_SECRET", app_secret),
            ("META_WHATSAPP_VERIFY_TOKEN", verify_tok),
        ] if not v
    ]
    if not (token and phone_id):
        return {"configured": False, "healthy": False, "missing": missing}
    try:
        r = httpx.get(f"https://graph.facebook.com/v20.0/{phone_id}", headers={"Authorization": f"Bearer {token}"}, timeout=8.0)
        return {"configured": True, "healthy": r.status_code == 200, "http_status": r.status_code, "missing": missing}
    except Exception as exc:
        return {"configured": True, "healthy": False, "missing": missing, "detail": str(exc)[:160]}


@router.post("/send-text")
def send_cloud_text(body: CloudTextBody, ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"}))):
    return send_cloud_message(
        str(ctx.org_id),
        {"type": "text", "text": {"body": body.text}},
        to_phone=body.to,
        msg_type="text",
        preview=body.text,
    )


@router.post("/send-template")
def send_cloud_template(body: CloudTemplateBody, ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"}))):
    tpl: dict[str, Any] = {"name": body.template_name, "language": {"code": body.language_code}}
    if body.components:
        tpl["components"] = body.components
    return send_cloud_message(
        str(ctx.org_id),
        {"type": "template", "template": tpl},
        to_phone=body.to,
        msg_type="template",
        preview=body.template_name,
    )


@router.post("/send-media")
def send_cloud_media(body: CloudMediaBody, ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"}))):
    media_obj: dict[str, Any] = {"link": body.media_url}
    if body.caption:
        media_obj["caption"] = body.caption
    return send_cloud_message(
        str(ctx.org_id),
        {"type": body.media_type, body.media_type: media_obj},
        to_phone=body.to,
        msg_type=body.media_type,
        preview=body.media_url,
    )


@router.get("/logs")
def list_cloud_logs(ctx: AuthContext = Depends(require_org_context)):
    org_id = str(ctx.org_id or "")
    with _LOCK:
        items = [m for m in _LOGS if m["org_id"] == org_id]
    return {"items": list(reversed(items[-100:]))}


@router.get("/webhook")
def verify_cloud_webhook(
    hub_mode: str = Query(default="", alias="hub.mode"),
    hub_verify_token: str = Query(default="", alias="hub.verify_token"),
    hub_challenge: str = Query(default="", alias="hub.challenge"),
):
    _, _, _, _, verify_tok = _meta_creds()
    if hub_mode == "subscribe" and verify_tok and hmac.compare_digest(hub_verify_token, verify_tok):
        return Response(content=hub_challenge, media_type="text/plain")
    raise HTTPException(status_code=403, detail="Invalid WhatsApp webhook verification token")


@router.post("/webhook")
async def ingest_cloud_webhook(request: Request):
    raw = await request.body()
    _, _, _, app_secret, _ = _meta_creds()
    sig = request.headers.get("X-Hub-Signature-256") or ""
    if app_secret and not verify_meta_signature(app_secret, raw, sig):
        raise HTTPException(status_code=401, detail="Invalid Meta WhatsApp webhook signature")
    payload = json.loads(raw.decode("utf-8") or "{}")
    processed = 0
    for entry in payload.get("entry") or []:
        for change in entry.get("changes") or []:
            val = change.get("value") or {}
            for st in val.get("statuses") or []:
                _log_message("meta_webhook", "status", str(st.get("recipient_id") or ""), "status", str(st.get("status") or ""), str(st.get("status") or ""), wamid=str(st.get("id") or ""))
                processed += 1
            for msg in val.get("messages") or []:
                sender = str(msg.get("from") or "")
                body_txt = str(((msg.get("text") or {}).get("body")) or msg.get("type") or "")
                _log_message("meta_webhook", "inbound", sender, str(msg.get("type") or "text"), body_txt, "received", wamid=str(msg.get("id") or ""))
                processed += 1
    return {"received": True, "processed": processed}
