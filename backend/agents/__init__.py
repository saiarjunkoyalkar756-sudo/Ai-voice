"""Tenant-scoped Voice Agents v2 router: 13 industry templates, lifecycle, safety guardrails, version diff, and voice preview."""
from __future__ import annotations

import base64
from datetime import datetime, timezone
import difflib
import os
from typing import Any

import httpx
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field

import agent_version_store
from agent_models import AgentUpdate
from agents_db import get_agent_row, list_agents, update_agent
from backend.tenancy import require_org_context, require_org_roles
from tenancy import AuthContext

router = APIRouter(prefix="/api/v2/agents", tags=["agents-v2"])


INDUSTRY_TEMPLATES: list[dict[str, Any]] = [
    {
        "id": "real_estate",
        "name": "Real Estate",
        "language": "en-in",
        "tts_provider": "sarvam",
        "tts_voice_id": "kavya",
        "purpose": "Qualify inbound property inquiries, share brochure facts, and book site visits.",
        "description": "Create an AI real-estate advisor that greets property buyers, qualifies budget, preferred configuration, and locality, and schedules site visits without inventing prices.",
        "call_objectives": ["Confirm caller intent (buy/rent/invest)", "Capture budget range and 2BHK/3BHK preference", "Schedule a weekend site visit"],
        "qualification_questions": ["Which locality are you looking in?", "What is your approximate budget range?", "Are you planning to move within 3-6 months?"],
        "compliance_message": "This call may be recorded for quality and site-visit confirmation.",
    },
    {
        "id": "bfsi",
        "name": "BFSI & FinTech",
        "language": "en-in",
        "tts_provider": "sarvam",
        "tts_voice_id": "ashutosh",
        "purpose": "Pre-screen loan/insurance applicants and book advisor callbacks cleanly.",
        "description": "Create a BFSI financial intake assistant that explains verified eligibility steps, captures employment and loan requirements, and escalates KYC/rate guarantees to licensed advisors.",
        "call_objectives": ["Verify inquiry product (loan/insurance/wealth)", "Collect basic eligibility inputs", "Schedule licensed advisor callback"],
        "qualification_questions": ["Are you looking for a salaried or business loan?", "What approximate amount are you considering?"],
        "compliance_message": "All financial rates and approvals are subject to official underwriter verification.",
    },
    {
        "id": "coaching",
        "name": "Coaching & EdTech",
        "language": "en-in",
        "tts_provider": "sarvam",
        "tts_voice_id": "priya",
        "purpose": "Counsel prospective students/parents and schedule demo classes.",
        "description": "Create an admissions counselor that answers verified course schedule and fee-tier FAQs, captures target exam or skill track, and books a free demo session.",
        "call_objectives": ["Understand target exam/course track", "Capture preferred batch timing", "Book a trial/counseling slot"],
        "qualification_questions": ["Which course or exam batch are you preparing for?", "Do you prefer weekday evenings or weekend batches?"],
        "compliance_message": "This counseling call may be recorded to prepare your personalized batch options.",
    },
    {
        "id": "healthcare",
        "name": "Healthcare & Clinics",
        "language": "en-in",
        "tts_provider": "sarvam",
        "tts_voice_id": "kavya",
        "purpose": "Schedule clinic appointments and answer non-clinical reception queries.",
        "description": "Create a healthcare front-desk receptionist that books specialist consultations, confirms clinic timings, and strictly escalates urgent medical symptoms to emergency staff.",
        "call_objectives": ["Identify department or doctor preference", "Book available consultation window", "Confirm patient contact details"],
        "qualification_questions": ["Which specialty or doctor do you want to visit?", "Is this a first-time consultation or follow-up?"],
        "compliance_message": "I am an administrative scheduling assistant and cannot provide medical diagnoses.",
    },
    {
        "id": "car_dealership",
        "name": "Car Dealership & Auto",
        "language": "en-in",
        "tts_provider": "sarvam",
        "tts_voice_id": "ashutosh",
        "purpose": "Qualify vehicle buyers and book showroom test drives.",
        "description": "Create an automotive showroom assistant that helps callers compare verified variants from the catalog, checks trade-in interest, and books test-drive appointments.",
        "call_objectives": ["Confirm model and fuel type interest", "Check exchange/financing interest", "Book a test drive"],
        "qualification_questions": ["Which model or SUV segment are you exploring?", "Would you like a showroom or home test drive?"],
        "compliance_message": "On-road pricing and exchange quotes are finalized by the showroom executive.",
    },
    {
        "id": "interiors",
        "name": "Interiors & Architecture",
        "language": "en-in",
        "tts_provider": "sarvam",
        "tts_voice_id": "priya",
        "purpose": "Qualify home/office renovation leads and book designer site measurements.",
        "description": "Create a home-interiors consultant that captures BHK size, possession timeline, and design scope (modular kitchen/wardrobes/turnkey) and books a design consultation.",
        "call_objectives": ["Capture property type & possession date", "Capture estimated budget band", "Schedule design measurement visit"],
        "qualification_questions": ["Is your flat ready for handover or under construction?", "Are you looking for full-home interiors or modular kitchen only?"],
        "compliance_message": "Final BOQ estimates depend on on-site measurements and material selection.",
    },
    {
        "id": "local_services",
        "name": "Local Services & Home Repair",
        "language": "hi",
        "tts_provider": "sarvam",
        "tts_voice_id": "kavya",
        "purpose": "Dispatch technicians and book home service visits promptly.",
        "description": "Create a local home-services coordinator that logs issue details (AC/plumbing/solar/cleaning), verifies pincode coverage, and confirms a technician arrival slot.",
        "call_objectives": ["Identify appliance/service issue", "Verify service pincode", "Confirm visit slot"],
        "qualification_questions": ["Which locality or pincode do you need the technician at?", "What specific issue are you facing?"],
        "compliance_message": "Standard inspection charges apply if no repair is carried out.",
    },
    {
        "id": "jewellery_fashion",
        "name": "Jewellery & Fashion Boutiques",
        "language": "en-in",
        "tts_provider": "sarvam",
        "tts_voice_id": "priya",
        "purpose": "Book bridal/private boutique styling appointments and handle order inquiries.",
        "description": "Create a luxury boutique concierge that assists shoppers with bridal showroom previews, custom order timelines, and store directions.",
        "call_objectives": ["Identify occasion (bridal/festive/gifting)", "Confirm store branch preference", "Book private stylist appointment"],
        "qualification_questions": ["Which store branch is closest to you?", "Are you shopping for an upcoming wedding or custom design?"],
        "compliance_message": "Live gold rates and stone certifications are shared directly in-store.",
    },
    {
        "id": "hotels_restaurants",
        "name": "Hotels & Restaurants",
        "language": "en-in",
        "tts_provider": "sarvam",
        "tts_voice_id": "kavya",
        "purpose": "Confirm table reservations, banquet enquiries, and stay bookings.",
        "description": "Create a hospitality desk assistant that confirms table/banquet headcount, dietary notes, check-in dates, and forwards group events to the events manager.",
        "call_objectives": ["Capture party size and date/time", "Note indoor/outdoor or room preference", "Confirm reservation contact"],
        "qualification_questions": ["For how many guests and what date would you like to book?", "Is there any special occasion we should prepare for?"],
        "compliance_message": "Reservations are held up to 15 minutes past scheduled time.",
    },
    {
        "id": "travel",
        "name": "Travel & Holiday Packages",
        "language": "en-in",
        "tts_provider": "sarvam",
        "tts_voice_id": "ashutosh",
        "purpose": "Qualify holiday travelers and collect itinerary preferences.",
        "description": "Create a travel desk assistant that collects destination, travel dates, passenger count, and budget so travel specialists can send verified custom itineraries.",
        "call_objectives": ["Capture destination & departure city", "Capture traveler count & travel dates", "Schedule itinerary review call"],
        "qualification_questions": ["Which destination and dates are you planning for?", "How many adults and children will be traveling?"],
        "compliance_message": "Airline fares and visa timelines remain subject to live availability.",
    },
    {
        "id": "solar",
        "name": "Solar & Clean Energy",
        "language": "hi",
        "tts_provider": "sarvam",
        "tts_voice_id": "ashutosh",
        "purpose": "Qualify rooftop solar leads using monthly electricity bill and roof type.",
        "description": "Create a solar energy advisor that checks average monthly electricity bill, residential vs commercial roof ownership, and schedules a free site irradiation survey.",
        "call_objectives": ["Capture monthly electricity bill amount", "Confirm roof type and ownership", "Book rooftop solar survey"],
        "qualification_questions": ["What is your approximate monthly electricity bill?", "Is it a residential independent roof or commercial building?"],
        "compliance_message": "Subsidy eligibility depends on state DISCOM and MNRE rules.",
    },
    {
        "id": "recruitment",
        "name": "Recruitment & Staffing",
        "language": "en-in",
        "tts_provider": "sarvam",
        "tts_voice_id": "kavya",
        "purpose": "Conduct first-round candidate screening and interview scheduling.",
        "description": "Create a recruiting coordinator that verifies notice period, total experience, location preference, and expected CTC, then schedules hiring-manager interviews.",
        "call_objectives": ["Verify role fit & notice period", "Confirm location/remote readiness", "Book screening interview"],
        "qualification_questions": ["How many years of relevant experience do you have?", "What is your current notice period?"],
        "compliance_message": "This screening call records your role availability for the hiring team.",
    },
    {
        "id": "wholesale",
        "name": "Wholesale & B2B Distribution",
        "language": "hi",
        "tts_provider": "sarvam",
        "tts_voice_id": "ashutosh",
        "purpose": "Capture bulk B2B retailer orders, GST status, and dealer onboarding.",
        "description": "Create a B2B trade desk assistant that qualifies distributor/retailer inquiries, collects MOQ expectations and city/GST status, and routes verified accounts to area sales.",
        "call_objectives": ["Verify dealer city & GST registration", "Capture product category & MOQ quantity", "Route to regional distributor manager"],
        "qualification_questions": ["Which city is your business operating from?", "What approximate monthly order quantity are you looking for?"],
        "compliance_message": "Wholesale slabs and credit terms are confirmed after GST verification.",
    },
]

DEFAULT_SAFETY_GUARDRAILS = {
    "prompt_injection_shield": True,
    "never_reveal_system_prompt": True,
    "never_invent_pricing_or_legal": True,
    "pii_redaction": True,
    "recording_consent_required": True,
    "stop_call_phrases": ["stop calling", "do not call", "remove my number", "unsubscribe"],
    "blocked_topics": ["legal advice", "unverified pricing", "competitor defamation", "medical diagnosis"],
    "fallback_response": "I want to make sure I give you accurate details. Let me connect you with a specialist from our team to confirm this.",
    "human_escalation_enabled": True,
    "working_hours_start": "09:00",
    "working_hours_end": "20:00",
    "timezone": "Asia/Kolkata",
    "retry_max_attempts": 2,
    "retry_delay_minutes": 30,
    "allowed_actions": ["book_appointment", "send_whatsapp_summary", "qualify_lead"],
    "disallowed_actions": ["quote_unlisted_discount", "share_internal_keys", "make_binding_legal_promise"],
}


class VoicePreviewBody(BaseModel):
    provider: str = "sarvam"
    voice_id: str = "kavya"
    language: str = "en-IN"
    text: str = "Hello, this is your Voicely AI assistant speaking. How can I help you today?"


class LifecycleBody(BaseModel):
    lifecycle_state: str = Field(..., pattern="^(draft|published|archived)$")
    is_active: bool | None = None


class SafetyGuardrailsBody(BaseModel):
    prompt_injection_shield: bool = True
    never_reveal_system_prompt: bool = True
    never_invent_pricing_or_legal: bool = True
    pii_redaction: bool = True
    recording_consent_required: bool = True
    stop_call_phrases: list[str] = Field(default_factory=lambda: list(DEFAULT_SAFETY_GUARDRAILS["stop_call_phrases"]))
    blocked_topics: list[str] = Field(default_factory=lambda: list(DEFAULT_SAFETY_GUARDRAILS["blocked_topics"]))
    fallback_response: str = DEFAULT_SAFETY_GUARDRAILS["fallback_response"]
    human_escalation_enabled: bool = True
    working_hours_start: str = "09:00"
    working_hours_end: str = "20:00"
    timezone: str = "Asia/Kolkata"
    retry_max_attempts: int = Field(default=2, ge=0, le=5)
    retry_delay_minutes: int = Field(default=30, ge=5, le=1440)
    allowed_actions: list[str] = Field(default_factory=lambda: list(DEFAULT_SAFETY_GUARDRAILS["allowed_actions"]))
    disallowed_actions: list[str] = Field(default_factory=lambda: list(DEFAULT_SAFETY_GUARDRAILS["disallowed_actions"]))
    compliance_message: str = ""


@router.get("/templates")
async def list_industry_templates(_ctx: AuthContext = Depends(require_org_context)):
    return {
        "templates": INDUSTRY_TEMPLATES,
        "count": len(INDUSTRY_TEMPLATES),
        "default_safety": DEFAULT_SAFETY_GUARDRAILS,
    }


@router.post("/voices/preview")
async def preview_voice_sample(
    body: VoicePreviewBody,
    _ctx: AuthContext = Depends(require_org_context),
):
    """Synthesize a real short sample via Sarvam/Cartesia/Gemini when configured, or fall back to browser preview."""
    from secrets_manager import get_secret

    provider = body.provider.strip().lower()
    text = body.text.strip()[:220] or "Hello from Voicely."

    if provider == "sarvam":
        sarvam_key = (get_secret("SARVAM_API_KEY") or os.environ.get("SARVAM_API_KEY") or "").strip()
        if not sarvam_key:
            return {
                "supported": False,
                "provider": "sarvam",
                "voice_id": body.voice_id,
                "limitation": "SARVAM_API_KEY is not configured; using browser speech synthesis preview instead.",
                "fallback_text": text,
            }
        try:
            lang = "hi-IN" if body.language.lower().startswith("hi") else ("te-IN" if body.language.lower().startswith("te") else "en-IN")
            resp = httpx.post(
                "https://api.sarvam.ai/text-to-speech",
                headers={"api-subscription-key": sarvam_key, "Content-Type": "application/json"},
                json={
                    "inputs": [text],
                    "target_language_code": lang,
                    "speaker": body.voice_id.lower(),
                    "model": "bulbul:v3",
                    "enable_preprocessing": True,
                },
                timeout=10.0,
            )
            if resp.status_code == 200:
                audios = (resp.json() or {}).get("audios") or []
                if audios:
                    return {
                        "supported": True,
                        "provider": "sarvam",
                        "voice_id": body.voice_id,
                        "mime_type": "audio/wav",
                        "audio_base64": audios[0],
                    }
            return {
                "supported": False,
                "provider": "sarvam",
                "voice_id": body.voice_id,
                "limitation": f"Sarvam TTS preview returned HTTP {resp.status_code}; fallback to browser preview.",
                "fallback_text": text,
            }
        except Exception as exc:
            return {
                "supported": False,
                "provider": "sarvam",
                "voice_id": body.voice_id,
                "limitation": f"Sarvam preview unavailable ({exc}); fallback to browser preview.",
                "fallback_text": text,
            }

    if provider == "cartesia":
        cartesia_key = (get_secret("CARTESIA_API_KEY") or os.environ.get("CARTESIA_API_KEY") or "").strip()
        if not cartesia_key:
            return {
                "supported": False,
                "provider": "cartesia",
                "voice_id": body.voice_id,
                "limitation": "CARTESIA_API_KEY is not configured; using browser speech preview.",
                "fallback_text": text,
            }
        try:
            resp = httpx.post(
                "https://api.cartesia.ai/tts/bytes",
                headers={
                    "X-API-Key": cartesia_key,
                    "Cartesia-Version": "2024-06-10",
                    "Content-Type": "application/json",
                },
                json={
                    "model_id": "sonic-latest",
                    "transcript": text,
                    "voice": {"mode": "id", "id": body.voice_id},
                    "output_format": {"container": "wav", "encoding": "pcm_s16le", "sample_rate": 24000},
                },
                timeout=10.0,
            )
            if resp.status_code == 200 and resp.content:
                return {
                    "supported": True,
                    "provider": "cartesia",
                    "voice_id": body.voice_id,
                    "mime_type": "audio/wav",
                    "audio_base64": base64.b64encode(resp.content).decode("ascii"),
                }
        except Exception:
            pass

    if provider == "gemini":
        import io
        import wave
        from gemini_tts import DEFAULT_GEMINI_TTS_MODEL, iter_gemini_pcm_frames_with_keys, resolve_gemini_api_keys

        try:
            api_keys = resolve_gemini_api_keys()
            pcm_chunks: list[bytes] = []
            sample_rate = 24000
            async for frame in iter_gemini_pcm_frames_with_keys(
                text,
                api_keys=api_keys,
                model=DEFAULT_GEMINI_TTS_MODEL,
                voice=body.voice_id or "Kore",
            ):
                sample_rate = frame.sample_rate or 24000
                pcm_chunks.append(bytes(frame.data))
            if pcm_chunks:
                buf = io.BytesIO()
                with wave.open(buf, "wb") as wf:
                    wf.setnchannels(1)
                    wf.setsampwidth(2)
                    wf.setframerate(sample_rate)
                    wf.writeframes(b"".join(pcm_chunks))
                return {
                    "supported": True,
                    "provider": "gemini",
                    "voice_id": body.voice_id,
                    "mime_type": "audio/wav",
                    "audio_base64": base64.b64encode(buf.getvalue()).decode("ascii"),
                }
        except Exception:
            pass

    return {
        "supported": False,
        "provider": provider,
        "voice_id": body.voice_id,
        "limitation": "Using browser speech preview for this voice.",
        "fallback_text": text,
    }


@router.get("")
async def list_org_agents(ctx: AuthContext = Depends(require_org_context)):
    try:
        agents = await list_agents()
    except Exception:
        agents = []
    org_id = str(ctx.org_id or "")
    if not ctx.is_superadmin:
        agents = [a for a in agents if str(a.get("org_id") or "") == org_id]
    return {"agents": agents, "count": len(agents)}


@router.get("/{agent_id}")
async def get_org_agent(agent_id: str, ctx: AuthContext = Depends(require_org_context)):
    agent = await get_agent_row(agent_id)
    if not agent:
        raise HTTPException(status_code=404, detail="Agent not found")
    if not ctx.is_superadmin and str(agent.get("org_id") or "") != str(ctx.org_id or ""):
        raise HTTPException(status_code=404, detail="Agent not found")
    return {"agent": agent}


@router.patch("/{agent_id}/lifecycle")
async def update_agent_lifecycle(
    agent_id: str,
    body: LifecycleBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    agent = await get_agent_row(agent_id)
    if not agent or (not ctx.is_superadmin and str(agent.get("org_id") or "") != str(ctx.org_id or "")):
        raise HTTPException(status_code=404, detail="Agent not found")
    meta = dict(agent.get("metadata") or {})
    meta["lifecycle_state"] = body.lifecycle_state
    meta["lifecycle_updated_by"] = ctx.email
    meta["lifecycle_updated_at"] = datetime.now(timezone.utc).isoformat()
    active = body.is_active if body.is_active is not None else (body.lifecycle_state == "published")
    updated = await update_agent(agent_id, AgentUpdate(is_active=active, metadata=meta))
    return {"agent": updated.model_dump(mode="json"), "lifecycle_state": body.lifecycle_state}


@router.post("/{agent_id}/safety")
async def update_agent_safety(
    agent_id: str,
    body: SafetyGuardrailsBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    agent = await get_agent_row(agent_id)
    if not agent or (not ctx.is_superadmin and str(agent.get("org_id") or "") != str(ctx.org_id or "")):
        raise HTTPException(status_code=404, detail="Agent not found")
    meta = dict(agent.get("metadata") or {})
    meta["safety_guardrails"] = body.model_dump()
    meta["safety_updated_by"] = ctx.email
    meta["safety_updated_at"] = datetime.now(timezone.utc).isoformat()
    updated = await update_agent(agent_id, AgentUpdate(metadata=meta))
    return {"agent": updated.model_dump(mode="json"), "safety_guardrails": meta["safety_guardrails"]}


@router.get("/{agent_id}/versions/diff")
async def diff_agent_versions(
    agent_id: str,
    from_id: str = Query(...),
    to_id: str = Query(...),
    ctx: AuthContext = Depends(require_org_context),
):
    agent = await get_agent_row(agent_id)
    if not agent or (not ctx.is_superadmin and str(agent.get("org_id") or "") != str(ctx.org_id or "")):
        raise HTTPException(status_code=404, detail="Agent not found")
    v_from = agent_version_store.get_version(agent_id, from_id)
    v_to = agent_version_store.get_version(agent_id, to_id)
    if not v_from or not v_to:
        raise HTTPException(status_code=404, detail="Requested agent versions not found")
    snap_a = (v_from.get("snapshot") or {}).get("agent", {}).get("system_prompt") or ""
    snap_b = (v_to.get("snapshot") or {}).get("agent", {}).get("system_prompt") or ""
    diff_lines = list(
        difflib.unified_diff(
            snap_a.splitlines(),
            snap_b.splitlines(),
            fromfile=f"v:{from_id[:8]}",
            tofile=f"v:{to_id[:8]}",
            lineterm="",
        )
    )
    return {"from_id": from_id, "to_id": to_id, "diff": diff_lines}
