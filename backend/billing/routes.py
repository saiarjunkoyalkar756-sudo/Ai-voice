"""FastAPI routers for Voicely Billing (/api/v2/billing, /api/admin/billing, /api/webhooks/{stripe,razorpay})."""
from __future__ import annotations

from collections import deque
from html import escape as html_escape
import os
import threading
import time
from typing import Any
from urllib.parse import urlparse

from fastapi import APIRouter, Depends, Header, HTTPException, Query, Request
from fastapi.responses import HTMLResponse

from backend.billing.models import (
    AdminManualCreditBody,
    AdminPlanUpdateBody,
    AdminPricingUpdateBody,
    AutoRechargeBody,
    CancelSubscriptionBody,
    CheckoutBody,
    EstimateCallBody,
    FinalizeCallBody,
    NumberPurchaseBody,
    NumberReleaseBody,
    OrgBillingSettingsBody,
    PlanChangeBody,
    PoolNumberPurchaseBody,
    RefundBody,
    ReserveCallBody,
    VerifyPaymentBody,
)
from backend.billing.store import BillingError, billing_store
from backend.telephony import PROVIDERS, phone_number_store
from backend.tenancy import require_org_context, require_org_roles, require_superadmin
from tenancy import AuthContext

router = APIRouter(prefix="/api/v2/billing", tags=["billing-v2"])
admin_router = APIRouter(prefix="/api/admin/billing", tags=["platform-admin-billing"])
webhooks_router = APIRouter(prefix="/api/webhooks", tags=["payment-webhooks"])


# ─── Rate Limiter & CSRF Protection ───────────────────────────────────────────
class _SlidingWindowLimiter:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._hits: dict[str, deque[float]] = {}

    def check(self, key: str, limit: int, window_seconds: int = 60) -> None:
        now = time.monotonic()
        cutoff = now - window_seconds
        with self._lock:
            q = self._hits.setdefault(key, deque())
            while q and q[0] < cutoff:
                q.popleft()
            if len(q) >= limit:
                raise HTTPException(status_code=429, detail="Rate limit exceeded; please wait before retrying")
            q.append(now)


_limiter = _SlidingWindowLimiter()


def _enforce_csrf_for_cookie_auth(request: Request) -> None:
    """Require same-origin Origin/Referer when state-changing request relies on auth cookie."""
    auth_hdr = (request.headers.get("authorization") or "").strip()
    if auth_hdr.lower().startswith("bearer "):
        return
    cookie_tok = (
        (request.cookies.get("voicely_auth") or "").strip()
        or (request.cookies.get("voicely_admin_auth") or "").strip()
    )
    if not cookie_tok:
        return
    origin = (request.headers.get("origin") or request.headers.get("referer") or "").strip()
    if not origin:
        raise HTTPException(status_code=403, detail="CSRF Origin or Referer header required")
    req_host = (request.headers.get("host") or "").split(":")[0].lower()
    orig_host = (urlparse(origin).hostname or "").lower()
    allowed = {
        h.split("//")[-1].split(":")[0].lower()
        for h in os.environ.get("ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:8000").split(",")
        if h.strip()
    }
    if req_host:
        allowed.add(req_host)
    if not orig_host or orig_host not in allowed:
        raise HTTPException(status_code=403, detail="Cross-origin cookie mutation blocked (CSRF)")


def _validate_checkout_redirect_url(raw_url: str, field_name: str, request: Request) -> str:
    url = (raw_url or "").strip()
    if not url:
        return ""
    if url.startswith("/") and not url.startswith("//"):
        return url
    parsed = urlparse(url)
    host = (parsed.hostname or "").lower()
    req_host = (request.headers.get("host") or "").split(":")[0].lower()
    allowed_hosts = {
        "voicelyai.in",
        "app.voicelyai.in",
        "crm.voicelyai.in",
        "billing.voicelyai.in",
        "localhost",
        "127.0.0.1",
    }
    for item in os.environ.get("ALLOWED_ORIGINS", "").split(","):
        h = (urlparse(item.strip()).hostname or "").lower()
        if h:
            allowed_hosts.add(h)
    if req_host:
        allowed_hosts.add(req_host)
    if parsed.scheme not in {"http", "https"} or host not in allowed_hosts:
        raise HTTPException(status_code=400, detail=f"Invalid {field_name} redirect URL")
    return url


def _actor(ctx: AuthContext) -> dict[str, str]:
    return {"user_id": str(ctx.user_id), "email": ctx.email, "role": ctx.role}


def _handle_billing_error(exc: BillingError) -> HTTPException:
    return HTTPException(status_code=exc.status_code, detail=str(exc))


# ─── Public / Client Catalog & Pricing ────────────────────────────────────────
@router.get("/plans")
async def list_plans():
    pricing = billing_store.get_active_pricing()
    gw = billing_store.get_provider()
    return {
        "plans": billing_store.list_plans(),
        "pricing": pricing,
        "payment_provider": gw.public_config(),
    }


@router.get("/pricing")
async def get_active_pricing(ctx: AuthContext = Depends(require_org_context)):
    org_id = str(ctx.org_id or "")
    gw = billing_store.get_provider()
    return {
        "pricing": billing_store.get_active_pricing(org_id),
        "payment_provider": gw.public_config(),
    }


# ─── Client Workspace Billing Summary, Wallet, Usage & Invoices ───────────────
@router.get("/summary")
def get_billing_summary(ctx: AuthContext = Depends(require_org_context)):
    org_id = str(ctx.org_id or "")
    summary = billing_store.get_summary(org_id)
    gw = billing_store.get_provider()
    summary["payment_provider"] = gw.public_config()
    if (ctx.role or "").lower() == "viewer" and not ctx.is_superadmin:
        summary["recent_payments"] = []
    return summary


@router.get("/usage")
async def get_usage_analytics(
    start_date: str | None = Query(default=None),
    end_date: str | None = Query(default=None),
    agent_id: str | None = Query(default=None),
    campaign_id: str | None = Query(default=None),
    phone_number_id: str | None = Query(default=None),
    lead_id: str | None = Query(default=None),
    provider: str | None = Query(default=None),
    outcome: str | None = Query(default=None),
    ctx: AuthContext = Depends(require_org_context),
):
    return billing_store.get_usage_breakdown(
        str(ctx.org_id or ""),
        start_date=start_date,
        end_date=end_date,
        agent_id=agent_id,
        campaign_id=campaign_id,
        phone_number_id=phone_number_id,
        lead_id=lead_id,
        provider=provider,
        outcome=outcome,
    )


@router.get("/ledger")
async def list_wallet_ledger(
    limit: int = Query(default=100, ge=1, le=500),
    ctx: AuthContext = Depends(require_org_context),
):
    org_id = str(ctx.org_id or "")
    return {
        "wallet": billing_store.get_wallet(org_id),
        "ledger": billing_store.list_ledger(org_id, limit=limit),
    }


@router.get("/invoices")
async def list_invoices(ctx: AuthContext = Depends(require_org_context)):
    return {"invoices": billing_store.list_invoices(str(ctx.org_id or ""))}


@router.get("/invoices/{invoice_id}/download")
async def download_invoice(invoice_id: str, ctx: AuthContext = Depends(require_org_context)):
    try:
        inv = billing_store.get_invoice(str(ctx.org_id or ""), invoice_id)
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc

    rows_html = "".join(
        f"<tr><td>{html_escape(str(item.get('description', '')))}</td>"
        f"<td style='text-align:right'>{html_escape(str(inv['currency']))} {html_escape(str(item.get('amount', '0.00')))}</td></tr>"
        for item in (inv.get("line_items") or [])
    )
    doc = f"""<!doctype html>
<html><head><meta charset="utf-8"><title>Invoice {html_escape(inv['invoice_number'])}</title>
<style>body{{font-family:system-ui,sans-serif;max-width:720px;margin:40px auto;color:#111}}table{{width:100%;border-collapse:collapse;margin:24px 0}}td,th{{border-bottom:1px solid #e5e7eb;padding:10px;text-align:left}}</style></head>
<body>
<h1>Voicely Invoice {html_escape(inv['invoice_number'])}</h1>
<p><strong>Organization:</strong> {html_escape(str(inv['org_id']))}<br>
<strong>Status:</strong> {html_escape(str(inv['status']))}<br>
<strong>Issued:</strong> {html_escape(str(inv['created_at']))}</p>
<table><thead><tr><th>Description</th><th style="text-align:right">Amount</th></tr></thead><tbody>{rows_html}</tbody></table>
<p style="text-align:right">Subtotal: {html_escape(inv['currency'])} {html_escape(inv['subtotal'])}<br>
Tax: {html_escape(inv['currency'])} {html_escape(inv['tax_amount'])}<br>
<strong>Total: {html_escape(inv['currency'])} {html_escape(inv['total_amount'])}</strong></p>
</body></html>"""
    return HTMLResponse(
        content=doc,
        headers={"Content-Disposition": f'attachment; filename="{inv["invoice_number"]}.html"'},
    )


@router.get("/payments")
async def list_payments(ctx: AuthContext = Depends(require_org_roles({"owner", "admin"}))):
    return {"payments": billing_store.list_payments(str(ctx.org_id or ""))}


@router.get("/payment-methods")
async def list_payment_methods(ctx: AuthContext = Depends(require_org_roles({"owner", "admin"}))):
    return {"payment_methods": billing_store.list_payment_methods(str(ctx.org_id or ""))}


@router.get("/settings")
async def get_billing_settings(ctx: AuthContext = Depends(require_org_context)):
    return {"settings": billing_store.get_org_settings(str(ctx.org_id or ""))}


@router.put("/settings")
async def update_billing_settings(
    body: OrgBillingSettingsBody,
    request: Request,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    _enforce_csrf_for_cookie_auth(request)
    try:
        res = billing_store.update_org_settings(str(ctx.org_id or ""), body.model_dump(exclude_none=True), _actor(ctx))
        return {"settings": res}
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


# ─── Checkout, Subscription Lifecycle & Refunds ───────────────────────────────
@router.post("/checkout")
async def create_checkout(
    body: CheckoutBody,
    request: Request,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    _enforce_csrf_for_cookie_auth(request)
    org_id = str(ctx.org_id or "")
    _limiter.check(f"checkout:{org_id}", limit=20, window_seconds=60)
    success_url = _validate_checkout_redirect_url(body.success_url, "success_url", request)
    cancel_url = _validate_checkout_redirect_url(body.cancel_url, "cancel_url", request)
    try:
        return billing_store.create_checkout(
            org_id,
            checkout_type=body.checkout_type,
            plan_code=body.plan_code,
            topup_amount=body.topup_amount,
            currency=body.currency,
            provider_name=body.provider,
            success_url=success_url,
            cancel_url=cancel_url,
            idempotency_key=idempotency_key or body.idempotency_key,
            actor=_actor(ctx),
        )
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


@router.post("/verify-payment")
async def verify_payment(
    body: VerifyPaymentBody,
    request: Request,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    _enforce_csrf_for_cookie_auth(request)
    org_id = str(ctx.org_id or "")
    _limiter.check(f"verify:{org_id}", limit=30, window_seconds=60)
    try:
        return billing_store.verify_client_payment(org_id, body.model_dump(), _actor(ctx))
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


def _plan_change_flow(org_id: str, body: PlanChangeBody, ctx: AuthContext) -> dict[str, Any]:
    gw = billing_store.get_provider(body.provider)
    if gw.provider_name in {"stripe", "razorpay"} and gw.is_configured():
        checkout = billing_store.create_checkout(
            org_id,
            checkout_type="subscription",
            plan_code=body.plan_code,
            topup_amount=None,
            currency=None,
            provider_name=gw.provider_name,
            success_url="",
            cancel_url="",
            idempotency_key=body.idempotency_key,
            actor=_actor(ctx),
        )
        return {
            "subscription": billing_store.get_subscription(org_id),
            "requires_payment": True,
            **checkout,
        }

    # In dev manual mode, allow superadmin or explicit non-production plan selection cleanly labeled
    if os.environ.get("ENVIRONMENT", "development").strip().lower() == "production":
        raise BillingError(
            "Configure PAYMENT_PROVIDER=stripe or razorpay to process plan subscriptions in production.",
            status_code=400,
            code="provider_required",
        )
    sub = billing_store.set_plan(org_id, body.plan_code, provider="manual", actor=_actor(ctx))
    return {
        "subscription": sub,
        "requires_payment": False,
        "checkout": billing_store.get_provider("manual").create_checkout_session(
            org_id, checkout_type="subscription", plan_code=body.plan_code
        ),
    }


@router.post("/subscribe")
async def subscribe_plan(
    body: PlanChangeBody,
    request: Request,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    _enforce_csrf_for_cookie_auth(request)
    try:
        return _plan_change_flow(str(ctx.org_id or ""), body, ctx)
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


@router.post("/upgrade")
async def upgrade_plan(
    body: PlanChangeBody,
    request: Request,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    _enforce_csrf_for_cookie_auth(request)
    try:
        return _plan_change_flow(str(ctx.org_id or ""), body, ctx)
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


@router.post("/downgrade")
async def downgrade_plan(
    body: PlanChangeBody,
    request: Request,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    _enforce_csrf_for_cookie_auth(request)
    try:
        return _plan_change_flow(str(ctx.org_id or ""), body, ctx)
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


@router.post("/cancel")
async def cancel_subscription(
    body: CancelSubscriptionBody,
    request: Request,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    _enforce_csrf_for_cookie_auth(request)
    try:
        sub = billing_store.cancel_subscription(
            str(ctx.org_id or ""), immediate=body.immediate, reason=body.reason, actor=_actor(ctx)
        )
        return {"subscription": sub}
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


@router.post("/pause")
async def pause_subscription(
    request: Request,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    _enforce_csrf_for_cookie_auth(request)
    try:
        return {"subscription": billing_store.pause_or_resume_subscription(str(ctx.org_id or ""), action="pause", actor=_actor(ctx))}
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


@router.post("/resume")
async def resume_subscription(
    request: Request,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    _enforce_csrf_for_cookie_auth(request)
    try:
        return {"subscription": billing_store.pause_or_resume_subscription(str(ctx.org_id or ""), action="resume", actor=_actor(ctx))}
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


@router.post("/portal")
async def billing_portal_session(
    request: Request,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    _enforce_csrf_for_cookie_auth(request)
    org_id = str(ctx.org_id or "")
    sub = billing_store.get_subscription(org_id)
    gw = billing_store.get_provider(sub.get("provider") if sub.get("provider") in {"stripe", "razorpay"} else None)
    if not gw.is_configured() or gw.provider_name == "manual":
        return {"url": None, "limitation": "Billing portal requires an active Stripe customer & configuration."}
    cus = billing_store._customers.get((org_id, gw.provider_name))
    if not cus:
        return {"url": None, "limitation": "Complete a checkout first to open the Billing Portal."}
    try:
        return gw.create_billing_portal_session(cus["provider_customer_id"], return_url=str(request.base_url).rstrip("/") + "/crm")
    except Exception as exc:
        logger.warning("Billing portal session error: %s", exc)
        raise HTTPException(status_code=502, detail="Unable to open billing portal") from exc


@router.post("/refund")
async def refund_payment(
    body: RefundBody,
    request: Request,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    _enforce_csrf_for_cookie_auth(request)
    try:
        ref = billing_store.create_refund(
            str(ctx.org_id or ""),
            transaction_id=body.transaction_id,
            amount=body.amount,
            reason=body.reason,
            idempotency_key=idempotency_key or body.idempotency_key,
            actor=_actor(ctx),
        )
        return {"refund": ref}
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


@router.post("/wallet/auto-recharge")
async def update_auto_recharge(
    body: AutoRechargeBody,
    request: Request,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    _enforce_csrf_for_cookie_auth(request)
    try:
        wallet = billing_store.configure_auto_recharge(
            str(ctx.org_id or ""),
            enabled=body.enabled,
            amount=body.amount,
            low_balance_threshold=body.low_balance_threshold,
            actor=_actor(ctx),
        )
        return {"wallet": wallet}
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


# ─── Phone Number Pricing & Confirmed Purchase/Release ────────────────────────
@router.get("/number-pricing")
def get_number_pricing(ctx: AuthContext = Depends(require_org_context)):
    return billing_store.get_number_pricing(str(ctx.org_id or ""))


@router.post("/number-purchase")
async def purchase_number(
    body: NumberPurchaseBody,
    request: Request,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    _enforce_csrf_for_cookie_auth(request)
    org_id = str(ctx.org_id or "")
    provider = PROVIDERS.get(body.provider)
    if not provider:
        raise HTTPException(status_code=400, detail=f"Unsupported telephony provider '{body.provider}'")

    def _provision(country: str, area_code: str | None, e164_number: str | None) -> dict[str, Any]:
        res = provider.provision_number(country=country, area_code=area_code or "")
        bought_num = res.get("e164_number")
        if not bought_num:
            return {"purchased": False, "limitation": res.get("limitation") or "Provider did not provision a number."}
        rec = phone_number_store.register_number(
            org_id=org_id,
            e164_number=bought_num,
            provider=body.provider,
            country=country,
            assigned_agent_id=body.assigned_agent_id,
        )
        return {
            "purchased": True,
            "e164_number": bought_num,
            "number_id": rec["id"],
            "provider_sid": res.get("provider_sid", ""),
            "number": rec,
        }

    try:
        return billing_store.purchase_number_with_reservation(
            org_id,
            provider=body.provider,
            country=body.country,
            e164_number=body.e164_number,
            area_code=body.area_code,
            assigned_agent_id=body.assigned_agent_id,
            confirmed=body.confirmed,
            idempotency_key=idempotency_key or body.idempotency_key,
            actor=_actor(ctx),
            provision_fn=_provision,
        )
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


@router.post("/pool-numbers/purchase")
async def purchase_pool_number(
    body: PoolNumberPurchaseBody,
    request: Request,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    _enforce_csrf_for_cookie_auth(request)
    org_id = str(ctx.org_id or "")
    if body.assigned_agent_id:
        import agents_db

        row = await agents_db.get_agent_row(body.assigned_agent_id)
        if not row or (not ctx.is_superadmin and str(row.get("org_id") or "") != org_id):
            raise HTTPException(status_code=403, detail="Selected agent does not belong to this workspace")
    try:
        return billing_store.purchase_pool_number(
            org_id,
            number_id=body.number_id,
            assigned_agent_id=body.assigned_agent_id,
            payment_mode=body.payment_mode,
            confirmed=body.confirmed,
            idempotency_key=idempotency_key or body.idempotency_key,
            actor=_actor(ctx),
        )
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


@router.post("/number-release")
async def release_number(
    body: NumberReleaseBody,
    request: Request,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    _enforce_csrf_for_cookie_auth(request)
    if not body.confirmed:
        raise HTTPException(status_code=400, detail="Explicit confirmation required before releasing a phone number")
    org_id = str(ctx.org_id or "")
    matches = [n for n in phone_number_store.list_numbers(org_id=org_id) if n["id"] == body.number_id]
    if not matches:
        raise HTTPException(status_code=404, detail="Phone number not found")
    num = matches[0]
    if num.get("from_pool"):
        returned = phone_number_store.release_pool_number_to_pool(org_id, body.number_id)
        return {
            "released_locally": True,
            "returned_to_pool": True,
            "provider_released": False,
            "number": returned,
        }
    prov = PROVIDERS.get(num["provider"])
    if num["provider"] == "sarvam_vobiz" or not prov or not prov.release_number(num.get("provider_sid") or num["e164_number"]):
        updated = phone_number_store.set_status(org_id, body.number_id, "released")
        return {
            "released_locally": True,
            "provider_released": False,
            "number": updated,
            "limitation": "Sarvam numbers cannot be canceled via API; also release the DID inside Sarvam Console.",
        }
    updated = phone_number_store.set_status(org_id, body.number_id, "released")
    return {"released_locally": True, "provider_released": True, "number": updated}


# ─── Call Cost Estimate, Reserve & Finalize ───────────────────────────────────
@router.post("/estimate-call")
async def estimate_call(
    body: EstimateCallBody,
    ctx: AuthContext = Depends(require_org_context),
):
    return billing_store.estimate_call(
        str(ctx.org_id or ""),
        estimated_minutes=body.estimated_minutes,
        currency=body.currency,
    )


@router.post("/reserve-call")
async def reserve_call(
    body: ReserveCallBody,
    request: Request,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    _enforce_csrf_for_cookie_auth(request)
    try:
        return billing_store.reserve_call_funds(
            str(ctx.org_id or ""),
            call_id=body.call_id,
            agent_id=body.agent_id,
            campaign_id=body.campaign_id,
            phone_number_id=body.phone_number_id,
            lead_id=body.lead_id,
            provider=body.provider,
            amount=body.amount,
            idempotency_key=idempotency_key or body.idempotency_key,
            created_by=ctx.email,
        )
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


@router.post("/finalize-call")
async def finalize_call(
    body: FinalizeCallBody,
    request: Request,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    _enforce_csrf_for_cookie_auth(request)
    try:
        return billing_store.finalize_call_charge(
            str(ctx.org_id or ""),
            call_id=body.call_id,
            raw_seconds=body.raw_seconds,
            provider_duration_seconds=body.provider_duration_seconds,
            connected=body.connected,
            failed=body.failed,
            failure_reason=body.failure_reason,
            provider=body.provider,
            provider_call_id=body.provider_call_id,
            campaign_id=body.campaign_id,
            agent_id=body.agent_id,
            phone_number_id=body.phone_number_id,
            lead_id=body.lead_id,
            started_at=body.started_at,
            answered_at=body.answered_at,
            ended_at=body.ended_at,
            llm_tokens=body.llm_tokens,
            stt_seconds=body.stt_seconds,
            tts_chars=body.tts_chars,
            sms_count=body.sms_count,
            idempotency_key=idempotency_key or body.idempotency_key,
            created_by=ctx.email,
        )
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


# ─── Payment Gateway Webhooks (/api/webhooks/stripe, /api/webhooks/razorpay) ──
@webhooks_router.post("/stripe")
async def stripe_webhook(
    request: Request,
    stripe_signature: str | None = Header(default=None, alias="Stripe-Signature"),
):
    client_ip = request.client.host if request.client else "unknown"
    body_bytes = await request.body()
    try:
        return billing_store.ingest_payment_webhook("stripe", body_bytes, stripe_signature or "")
    except BillingError as exc:
        if exc.status_code == 401:
            _limiter.check(f"wh_fail:stripe:{client_ip}", limit=30, window_seconds=60)
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc


@webhooks_router.post("/razorpay")
async def razorpay_webhook(
    request: Request,
    x_razorpay_signature: str | None = Header(default=None, alias="X-Razorpay-Signature"),
):
    client_ip = request.client.host if request.client else "unknown"
    body_bytes = await request.body()
    try:
        return billing_store.ingest_payment_webhook("razorpay", body_bytes, x_razorpay_signature or "")
    except BillingError as exc:
        if exc.status_code == 401:
            _limiter.check(f"wh_fail:razorpay:{client_ip}", limit=30, window_seconds=60)
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc


# ─── Superadmin Billing Configuration, Credits, Webhooks DLQ & Audit Logs ─────
@admin_router.get("/plans")
async def admin_list_plans(_ctx: AuthContext = Depends(require_superadmin)):
    return {"plans": billing_store.list_plans(include_inactive=True)}


@admin_router.put("/plans/{plan_code}")
async def admin_update_plan(
    plan_code: str,
    body: AdminPlanUpdateBody,
    ctx: AuthContext = Depends(require_superadmin),
):
    try:
        plan = billing_store.admin_update_plan(plan_code, body.model_dump(exclude_none=True), _actor(ctx))
        return {"plan": plan}
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


@admin_router.get("/pricing")
async def admin_get_pricing(_ctx: AuthContext = Depends(require_superadmin)):
    return {
        "active": billing_store.get_active_pricing(),
        "history": billing_store.list_pricing_configs(),
    }


@admin_router.put("/pricing")
async def admin_update_pricing(
    body: AdminPricingUpdateBody,
    ctx: AuthContext = Depends(require_superadmin),
):
    try:
        cfg = billing_store.admin_upsert_pricing(body.model_dump(exclude_none=True), _actor(ctx))
        return {"pricing": cfg}
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


@admin_router.post("/credits")
async def admin_issue_credits(
    body: AdminManualCreditBody,
    ctx: AuthContext = Depends(require_superadmin),
):
    try:
        return billing_store.admin_add_manual_credit(
            org_id=body.org_id,
            entry_type=body.entry_type,
            amount=body.amount,
            currency=body.currency,
            description=body.description,
            actor=_actor(ctx),
            idempotency_key=body.idempotency_key,
        )
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


@admin_router.get("/webhooks")
async def admin_list_webhooks(_ctx: AuthContext = Depends(require_superadmin)):
    return {"events": billing_store.list_webhook_events()}


@admin_router.post("/webhooks/{event_id}/retry")
async def admin_retry_webhook(
    event_id: str,
    ctx: AuthContext = Depends(require_superadmin),
):
    _limiter.check(f"wh_retry:{ctx.user_id}", limit=20, window_seconds=60)
    try:
        return {"event": billing_store.admin_retry_webhook_event(event_id, _actor(ctx))}
    except BillingError as exc:
        raise _handle_billing_error(exc) from exc


@admin_router.get("/audit-logs")
async def admin_audit_logs(
    org_id: str | None = Query(default=None),
    _ctx: AuthContext = Depends(require_superadmin),
):
    return {"audit_logs": billing_store.list_audit_logs(org_id=org_id)}


@admin_router.get("/revenue")
async def admin_billing_revenue(_ctx: AuthContext = Depends(require_superadmin)):
    """Real platform-wide billing, subscription, transaction, and invoice summary."""
    import os

    txns = list(billing_store._transactions.values())
    invoices = list(billing_store._invoices.values())
    subs = list(billing_store._subscriptions.values())
    plans_by_code = {p["code"]: p for p in billing_store.list_plans(include_inactive=True)}

    succeeded = [t for t in txns if str(t.get("status") or "").lower() in {"succeeded", "captured", "paid"}]
    failed = [t for t in txns if str(t.get("status") or "").lower() in {"failed", "error"}]
    refunded = [t for t in txns if str(t.get("status") or "").lower() in {"refunded", "partially_refunded"}]
    total_revenue_inr = round(sum(float(t.get("amount", 0)) for t in succeeded if str(t.get("currency") or "INR").upper() == "INR"), 2)

    active_subs = [s for s in subs if str(s.get("status") or "").lower() in {"active", "trialing"}]
    mrr_inr = 0.0
    free_subs = 0
    paid_subs = 0
    for s in active_subs:
        plan = plans_by_code.get(s.get("plan_code") or "", {})
        price_inr = float(plan.get("monthly_price_inr") or 0)
        if price_inr > 0:
            paid_subs += 1
            mrr_inr += price_inr
        else:
            free_subs += 1

    return {
        "total_revenue_inr": total_revenue_inr,
        "mrr_inr": round(mrr_inr, 2),
        "active_subscriptions": len(active_subs),
        "free_subscriptions": free_subs,
        "paid_subscriptions": paid_subs,
        "successful_payments": len(succeeded),
        "failed_payments": len(failed),
        "refunds_count": len(refunded),
        "providers": {
            "razorpay_configured": bool(os.environ.get("RAZORPAY_KEY_ID", "").strip() and os.environ.get("RAZORPAY_KEY_SECRET", "").strip()),
            "stripe_configured": bool(os.environ.get("STRIPE_SECRET_KEY", "").strip()),
            "active_gateway": os.environ.get("PAYMENT_PROVIDER", "razorpay").strip().lower(),
        },
        "recent_transactions": sorted(txns, key=lambda x: str(x.get("created_at") or ""), reverse=True)[:25],
        "recent_invoices": sorted(invoices, key=lambda x: str(x.get("created_at") or ""), reverse=True)[:25],
    }


@admin_router.post("/operations/number-renewals/run")
async def run_number_renewals(_ctx: AuthContext = Depends(require_superadmin)) -> dict[str, Any]:
    """Run the monthly phone-number rental renewal job (superadmin only)."""
    from workers.billing_worker import run_monthly_number_renewals

    return {"summary": run_monthly_number_renewals()}
