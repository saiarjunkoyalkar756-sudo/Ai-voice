"""Phone-number provider abstraction and per-org DID routing."""
from __future__ import annotations

from abc import ABC, abstractmethod
from datetime import datetime, timezone
import os
import re
import threading
import uuid
from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from backend.tenancy import require_org_context, require_org_roles, require_superadmin
from backend.supabase_store import get_saas_supabase, rows
from tenancy import AuthContext


class TelephonyProvider(ABC):
    provider_name: str

    @abstractmethod
    def is_configured(self) -> bool:
        ...

    @abstractmethod
    def provision_number(self, country: str = "IN", area_code: str = "") -> dict[str, Any]:
        ...

    @abstractmethod
    def release_number(self, provider_sid: str) -> bool:
        ...


class LiveKitSipProvider(TelephonyProvider):
    provider_name = "livekit_sip"

    def is_configured(self) -> bool:
        return bool(os.environ.get("LIVEKIT_URL") and os.environ.get("LIVEKIT_API_KEY"))

    def provision_number(self, country: str = "IN", area_code: str = "") -> dict[str, Any]:
        return {
            "provider": self.provider_name,
            "configured": self.is_configured(),
            "e164_number": None,
            "limitation": "LiveKit SIP bridges BYO numbers/trunks; register an existing DID via POST /api/v2/telephony/numbers.",
        }

    def release_number(self, provider_sid: str) -> bool:
        return True


class TwilioProvider(TelephonyProvider):
    provider_name = "twilio"

    def is_configured(self) -> bool:
        return bool(os.environ.get("TWILIO_ACCOUNT_SID") and os.environ.get("TWILIO_AUTH_TOKEN"))

    def provision_number(self, country: str = "IN", area_code: str = "") -> dict[str, Any]:
        if not self.is_configured():
            return {
                "provider": self.provider_name,
                "configured": False,
                "e164_number": None,
                "limitation": "TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN not configured; cannot purchase live DID.",
            }
        return {
            "provider": self.provider_name,
            "configured": True,
            "e164_number": None,
            "limitation": "Twilio credentials present; use Twilio IncomingPhoneNumbers API or register DID.",
        }

    def release_number(self, provider_sid: str) -> bool:
        return self.is_configured()


class TelnyxProvider(TelephonyProvider):
    provider_name = "telnyx"

    def is_configured(self) -> bool:
        return bool(os.environ.get("TELNYX_API_KEY"))

    def provision_number(self, country: str = "IN", area_code: str = "") -> dict[str, Any]:
        return {
            "provider": self.provider_name,
            "configured": self.is_configured(),
            "e164_number": None,
            "limitation": "TELNYX_API_KEY required for automated DID ordering." if not self.is_configured() else "Telnyx API ready.",
        }

    def release_number(self, provider_sid: str) -> bool:
        return self.is_configured()


class SarvamSamvaadProvider(TelephonyProvider):
    provider_name = "sarvam_vobiz"
    supports_purchase = False
    import_only = True

    def is_configured(self) -> bool:
        return bool(os.environ.get("SARVAM_SAMVAAD_API_KEY"))

    def provision_number(self, country: str = "IN", area_code: str = "") -> dict[str, Any]:
        return {
            "provider": self.provider_name,
            "configured": self.is_configured(),
            "e164_number": None,
            "limitation": "Rent Sarvam Vobiz numbers in indus.sarvam.ai/samvaad and register them in Voicely.",
        }

    def release_number(self, provider_sid: str) -> bool:
        return False

    def trigger_outbound_call(
        self,
        to_number: str,
        from_number: str = "",
        app_id: str = "",
        variables: dict[str, Any] | None = None,
        app_version: int | None = None,
    ) -> dict[str, Any]:
        api_key = os.environ.get("SARVAM_SAMVAAD_API_KEY", "").strip()
        org_id = os.environ.get("SARVAM_ORG_ID", "").strip()
        workspace_id = os.environ.get("SARVAM_WORKSPACE_ID", "").strip()
        resolved_app = (app_id or os.environ.get("SARVAM_APP_ID", "")).strip()
        resolved_ver = int(app_version or os.environ.get("SARVAM_APP_VERSION", "1") or 1)
        connection_id = os.environ.get("SARVAM_CONNECTION_ID", "").strip()
        agent_phone = (from_number or os.environ.get("SARVAM_AGENT_PHONE", "")).strip()

        if not api_key or not org_id or not workspace_id or not resolved_app or not connection_id:
            return {
                "triggered": False,
                "provider": self.provider_name,
                "limitation": "SARVAM_SAMVAAD_API_KEY, SARVAM_ORG_ID, SARVAM_WORKSPACE_ID, SARVAM_APP_ID, and SARVAM_CONNECTION_ID must be configured in .env.",
            }
        import httpx

        url = f"https://apps.sarvam.ai/api/outbounds/v1/orgs/{org_id}/workspaces/{workspace_id}/outbounds"
        payload: dict[str, Any] = {
            "app_config": {
                "app_id": resolved_app,
                "app_version": resolved_ver,
                "connection_config": {
                    "connection_id": connection_id,
                    "agent_phone_number": agent_phone,
                },
            },
            "user_config": {
                "user_phone_number": to_number,
                **({"variables": variables} if variables else {}),
            },
        }
        with httpx.Client(timeout=15.0) as client:
            resp = client.post(
                url,
                json=payload,
                headers={"X-API-Key": api_key, "Content-Type": "application/json"},
            )
            return {
                "triggered": 200 <= resp.status_code < 300,
                "provider": self.provider_name,
                "http_status": resp.status_code,
                "response": resp.json() if resp.content else {},
            }


class ExotelProvider(TelephonyProvider):
    provider_name = "exotel"

    def _creds(self) -> tuple[str, str, str, str, str]:
        return (
            os.environ.get("EXOTEL_API_KEY", "").strip(),
            os.environ.get("EXOTEL_API_TOKEN", "").strip(),
            os.environ.get("EXOTEL_ACCOUNT_SID", "").strip(),
            (os.environ.get("EXOTEL_SUBDOMAIN", "api.in.exotel.com").strip() or "api.in.exotel.com"),
            os.environ.get("EXOTEL_CALLER_ID", "").strip(),
        )

    def missing_fields(self) -> list[str]:
        api_key, api_token, sid, _, caller_id = self._creds()
        missing = []
        if not api_key:
            missing.append("EXOTEL_API_KEY")
        if not api_token:
            missing.append("EXOTEL_API_TOKEN")
        if not sid:
            missing.append("EXOTEL_ACCOUNT_SID")
        if not caller_id:
            missing.append("EXOTEL_CALLER_ID")
        return missing

    def is_configured(self) -> bool:
        api_key, api_token, sid, _, _ = self._creds()
        return bool(api_key and api_token and sid)

    def health_check(self) -> dict[str, Any]:
        api_key, api_token, sid, sub, caller_id = self._creds()
        missing = self.missing_fields()
        if not (api_key and api_token and sid):
            return {
                "provider": self.provider_name,
                "configured": False,
                "healthy": False,
                "missing": missing,
                "detail": f"Missing required Exotel configuration: {', '.join(missing)}",
            }
        import httpx
        url = f"https://{sub}/v1/Accounts/{sid}.json"
        try:
            with httpx.Client(timeout=10.0) as client:
                resp = client.get(url, auth=(api_key, api_token))
            return {
                "provider": self.provider_name,
                "configured": True,
                "healthy": 200 <= resp.status_code < 300,
                "http_status": resp.status_code,
                "missing": missing,
                "caller_id_configured": bool(caller_id),
            }
        except Exception as exc:
            return {
                "provider": self.provider_name,
                "configured": True,
                "healthy": False,
                "missing": missing,
                "detail": str(exc)[:200],
            }

    def provision_number(self, country: str = "IN", area_code: str = "") -> dict[str, Any]:
        return {
            "provider": self.provider_name,
            "configured": self.is_configured(),
            "e164_number": None,
            "limitation": "Purchase ExoPhones in your Exotel Dashboard and register them in Voicely.",
        }

    def release_number(self, provider_sid: str) -> bool:
        return False

    def trigger_outbound_call(
        self,
        to_number: str,
        *,
        from_number: str = "",
        caller_id: str = "",
        status_callback: str = "",
        record: bool = True,
        custom_field: str = "",
    ) -> dict[str, Any]:
        api_key, api_token, sid, sub, default_caller_id = self._creds()
        resolved_caller_id = (caller_id or default_caller_id).strip()
        if not (api_key and api_token and sid and resolved_caller_id):
            return {
                "triggered": False,
                "provider": self.provider_name,
                "limitation": "EXOTEL_API_KEY, EXOTEL_API_TOKEN, EXOTEL_ACCOUNT_SID, and EXOTEL_CALLER_ID are required.",
            }
        import httpx
        url = f"https://{sub}/v1/Accounts/{sid}/Calls/connect.json"
        form: dict[str, Any] = {
            "From": (from_number or to_number).strip(),
            "To": to_number.strip(),
            "CallerId": resolved_caller_id,
            "Record": "true" if record else "false",
        }
        if status_callback:
            form["StatusCallback"] = status_callback
        if custom_field:
            form["CustomField"] = custom_field[:256]
        with httpx.Client(timeout=15.0) as client:
            resp = client.post(url, data=form, auth=(api_key, api_token))
        return {
            "triggered": 200 <= resp.status_code < 300,
            "provider": self.provider_name,
            "http_status": resp.status_code,
            "response": resp.json() if resp.content else {},
        }

    def hangup_call(self, call_sid: str) -> dict[str, Any]:
        api_key, api_token, sid, sub, _ = self._creds()
        if not (api_key and api_token and sid):
            return {"ok": False, "detail": "Exotel credentials not configured"}
        import httpx
        url = f"https://{sub}/v1/Accounts/{sid}/Calls/{call_sid}.json"
        with httpx.Client(timeout=10.0) as client:
            resp = client.post(url, data={"Status": "completed"}, auth=(api_key, api_token))
        return {"ok": 200 <= resp.status_code < 300, "http_status": resp.status_code}


PROVIDERS: dict[str, TelephonyProvider] = {
    "livekit_sip": LiveKitSipProvider(),
    "twilio": TwilioProvider(),
    "telnyx": TelnyxProvider(),
    "sarvam_vobiz": SarvamSamvaadProvider(),
    "exotel": ExotelProvider(),
}


class PhoneNumberStore:
    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._numbers: dict[str, dict[str, Any]] = {}
        self._last_refresh = 0.0
        if get_saas_supabase():
            self._refresh_from_supabase(force=True)
        else:
            # Keep local development and tests useful without requiring a database.
            default_org = "00000000-0000-4000-8000-000000000001"
            self._register_memory(default_org, "+917965862764", "sarvam_vobiz", "IN", "Conversatio-2e7f43d6-629f")
            self._register_memory(default_org, "+918064273365", "sarvam_vobiz", "IN", None)

    @staticmethod
    def _is_uuid(value: str | None) -> bool:
        try:
            uuid.UUID(str(value))
            return True
        except (ValueError, TypeError, AttributeError):
            return False

    def _refresh_from_supabase(self, *, force: bool = False) -> None:
        import time

        supabase = get_saas_supabase()
        if not supabase:
            return
        now = time.monotonic()
        if not force and self._numbers and (now - self._last_refresh) < 2.0:
            return
        result = supabase.table("phone_numbers").select("*").order("created_at").execute()
        records = {str(row["id"]): dict(row) for row in rows(result) if row.get("id")}
        with self._lock:
            self._numbers = records
            self._last_refresh = time.monotonic()

    @staticmethod
    def _decorate_record(raw: dict[str, Any]) -> dict[str, Any]:
        rec = dict(raw)
        meta = dict(rec.get("provider_metadata") or {})
        raw_price = rec.get("pool_price_inr") or meta.get("pool_price_inr") or rec.get("monthly_cost_inr")
        try:
            price_val = float(raw_price) if raw_price is not None else 549.0
        except (TypeError, ValueError):
            price_val = 549.0
        if price_val <= 0:
            price_val = 549.0
        pool_listed = bool(rec["pool_listed"]) if rec.get("pool_listed") is not None else bool(meta.get("pool_listed", False))
        status = str(rec.get("status") or "active")
        rec["provider_metadata"] = meta
        rec["pool_listed"] = pool_listed
        rec["pool_price_inr"] = f"{price_val:.2f}"
        rec["sarvam_app_id"] = str(rec.get("sarvam_app_id") or meta.get("sarvam_app_id") or "")
        rec["sarvam_connection_id"] = str(rec.get("sarvam_connection_id") or meta.get("sarvam_connection_id") or rec.get("provider_sid") or "")
        rec["from_pool"] = bool(meta.get("from_pool", False) or pool_listed)
        rec["available_for_purchase"] = bool(not rec.get("org_id") and pool_listed and status in {"available", "pending"})
        return rec

    def _register_memory(
        self,
        org_id: str | None,
        e164_number: str,
        provider: str,
        country: str,
        assigned_agent_id: str | None,
        *,
        status: str = "active",
        pool_listed: bool = False,
        pool_price_inr: str = "549.00",
        sarvam_app_id: str = "",
        sarvam_connection_id: str = "",
    ) -> dict[str, Any]:
        rec = {
            "id": str(uuid.uuid4()),
            "org_id": org_id,
            "e164_number": e164_number.strip(),
            "provider": provider,
            "country": country,
            "assigned_agent_id": assigned_agent_id,
            "status": status,
            "provider_sid": sarvam_connection_id,
            "monthly_cost_inr": pool_price_inr,
            "provider_metadata": {
                "pool_listed": pool_listed,
                "pool_price_inr": pool_price_inr,
                "sarvam_app_id": sarvam_app_id,
                "sarvam_connection_id": sarvam_connection_id,
                "from_pool": pool_listed,
            },
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        self._numbers[rec["id"]] = rec
        return self._decorate_record(rec)

    def register_number(
        self,
        org_id: str | None,
        e164_number: str,
        provider: str = "livekit_sip",
        country: str = "IN",
        assigned_agent_id: str | None = None,
    ) -> dict[str, Any]:
        if provider not in PROVIDERS:
            raise ValueError(f"Unsupported telephony provider '{provider}'")
        normalized = e164_number.strip()
        if not re.fullmatch(r"\+[1-9]\d{7,14}", normalized):
            raise ValueError("Phone number must be in E.164 format, for example +919876543210")
        supabase = get_saas_supabase()
        if supabase:
            try:
                payload: dict[str, Any] = {
                    "org_id": org_id if self._is_uuid(org_id) else None,
                    "e164_number": normalized,
                    "provider": provider,
                    "country": country,
                    "assigned_agent_id": assigned_agent_id if self._is_uuid(assigned_agent_id) else None,
                }
                result = supabase.table("phone_numbers").insert(payload).execute()
                inserted = rows(result)
                if not inserted:
                    raise ValueError("Phone number was not saved")
                rec = inserted[0]
                with self._lock:
                    self._numbers[str(rec["id"])] = dict(rec)
                return dict(rec)
            except ValueError:
                raise
            except Exception as exc:
                message = str(exc).lower()
                if "duplicate" in message or "unique" in message:
                    raise ValueError(f"Number {normalized} already registered") from exc
                raise ValueError("Unable to save phone number in Supabase") from exc
        with self._lock:
            for existing in self._numbers.values():
                if existing["e164_number"] == normalized:
                    raise ValueError(f"Number {normalized} already registered")
            return self._register_memory(org_id, normalized, provider, country, assigned_agent_id)

    def list_numbers(self, org_id: str | None = None) -> list[dict[str, Any]]:
        if get_saas_supabase():
            self._refresh_from_supabase()
        with self._lock:
            items = [self._decorate_record(r) for r in self._numbers.values()]
        if org_id is not None:
            items = [r for r in items if r.get("org_id") == org_id]
        return items

    def list_pool_numbers(self, *, include_all: bool = False) -> list[dict[str, Any]]:
        if get_saas_supabase():
            self._refresh_from_supabase()
        with self._lock:
            items = [self._decorate_record(r) for r in self._numbers.values()]
        if include_all:
            return items
        return [r for r in items if r.get("available_for_purchase")]

    def get_pool_number(self, number_id: str) -> dict[str, Any] | None:
        if get_saas_supabase():
            self._refresh_from_supabase()
        with self._lock:
            rec = self._numbers.get(str(number_id))
            return self._decorate_record(rec) if rec else None

    def admin_post_pool_number(
        self,
        *,
        e164_number: str,
        provider: str = "sarvam_vobiz",
        country: str = "IN",
        price_inr: str = "549.00",
        sarvam_app_id: str = "",
        sarvam_connection_id: str = "",
        available: bool = True,
    ) -> dict[str, Any]:
        if provider not in PROVIDERS:
            raise ValueError(f"Unsupported telephony provider '{provider}'")
        normalized = e164_number.strip()
        if not re.fullmatch(r"\+[1-9]\d{7,14}", normalized):
            raise ValueError("Phone number must be in E.164 format, for example +918064273365")
        try:
            price_val = float(price_inr)
        except (TypeError, ValueError) as exc:
            raise ValueError("Pool price must be a valid amount") from exc
        if price_val <= 0:
            raise ValueError("Pool price must be greater than zero")
        clean_price = f"{price_val:.2f}"
        meta = {
            "pool_listed": available,
            "pool_price_inr": clean_price,
            "sarvam_app_id": sarvam_app_id.strip(),
            "sarvam_connection_id": sarvam_connection_id.strip(),
            "from_pool": True,
        }
        supabase = get_saas_supabase()
        if supabase:
            try:
                payload = {
                    "org_id": None,
                    "e164_number": normalized,
                    "provider": provider,
                    "provider_sid": sarvam_connection_id.strip(),
                    "country": country,
                    "assigned_agent_id": None,
                    "status": "pending" if available else "released",
                    "monthly_cost_inr": clean_price,
                    "provider_metadata": meta,
                }
                result = supabase.table("phone_numbers").insert(payload).execute()
                inserted = rows(result)
                if not inserted:
                    raise ValueError("Pool number was not saved")
                self._refresh_from_supabase(force=True)
                return self._decorate_record(inserted[0])
            except ValueError:
                raise
            except Exception as exc:
                msg = str(exc).lower()
                if "duplicate" in msg or "unique" in msg:
                    raise ValueError(f"Number {normalized} already exists in pool/inventory") from exc
                raise ValueError("Unable to save pool number in Supabase") from exc

        with self._lock:
            for existing in self._numbers.values():
                if existing["e164_number"] == normalized:
                    raise ValueError(f"Number {normalized} already exists in pool/inventory")
            return self._register_memory(
                None,
                normalized,
                provider,
                country,
                None,
                status="available" if available else "released",
                pool_listed=available,
                pool_price_inr=clean_price,
                sarvam_app_id=sarvam_app_id.strip(),
                sarvam_connection_id=sarvam_connection_id.strip(),
            )

    def admin_update_pool_listing(
        self,
        number_id: str,
        *,
        available: bool,
        price_inr: str = "549.00",
        release_unassigned: bool = False,
    ) -> dict[str, Any] | None:
        try:
            price_val = float(price_inr)
        except (TypeError, ValueError) as exc:
            raise ValueError("Invalid price") from exc
        if price_val <= 0:
            raise ValueError("Pool price must be greater than zero")
        clean_price = f"{price_val:.2f}"
        if get_saas_supabase():
            self._refresh_from_supabase(force=True)
            with self._lock:
                cur = self._numbers.get(str(number_id))
            if not cur:
                return None
            if cur.get("org_id") is not None and not release_unassigned:
                raise ValueError("Unassign/release the number from its current organization before listing in the public pool")
            meta = dict(cur.get("provider_metadata") or {})
            meta["pool_listed"] = available
            meta["pool_price_inr"] = clean_price
            meta["from_pool"] = True
            update_payload: dict[str, Any] = {
                "monthly_cost_inr": clean_price,
                "provider_metadata": meta,
                "status": "pending" if available else "released",
            }
            if release_unassigned:
                update_payload["org_id"] = None
                update_payload["assigned_agent_id"] = None
            res = get_saas_supabase().table("phone_numbers").update(update_payload).eq("id", number_id).execute()
            updated = rows(res)
            if updated:
                self._refresh_from_supabase(force=True)
                return self._decorate_record(updated[0])
            return None

        with self._lock:
            cur = self._numbers.get(str(number_id))
            if not cur:
                return None
            if cur.get("org_id") is not None and not release_unassigned:
                raise ValueError("Unassign/release the number from its current organization before listing in the public pool")
            if release_unassigned:
                cur["org_id"] = None
                cur["assigned_agent_id"] = None
            meta = dict(cur.get("provider_metadata") or {})
            meta["pool_listed"] = available
            meta["pool_price_inr"] = clean_price
            meta["from_pool"] = True
            cur["provider_metadata"] = meta
            cur["monthly_cost_inr"] = clean_price
            cur["status"] = "available" if available else "released"
            return self._decorate_record(cur)

    def claim_pool_number(
        self,
        number_id: str,
        org_id: str,
        *,
        assigned_agent_id: str | None = None,
    ) -> dict[str, Any]:
        supabase = get_saas_supabase()
        if supabase:
            self._refresh_from_supabase(force=True)
            with self._lock:
                cur = self._numbers.get(str(number_id))
                dec = self._decorate_record(cur) if cur else None
            if not dec or not dec.get("available_for_purchase"):
                raise ValueError("Number is no longer available in the Voicely pool")
            if assigned_agent_id and not self._is_uuid(assigned_agent_id):
                raise ValueError("Agent ID must be a valid UUID")
            meta = dict(dec.get("provider_metadata") or {})
            meta["pool_listed"] = False
            meta["from_pool"] = True
            meta["purchased_at"] = datetime.now(timezone.utc).isoformat()
            update_payload: dict[str, Any] = {
                "org_id": org_id if self._is_uuid(org_id) else None,
                "assigned_agent_id": assigned_agent_id,
                "status": "active",
                "provider_metadata": meta,
            }
            res = supabase.table("phone_numbers").update(update_payload).eq("id", number_id).is_("org_id", "null").execute()
            claimed = rows(res)
            if not claimed:
                raise ValueError("Number was just purchased by another workspace")
            self._refresh_from_supabase(force=True)
            return self._decorate_record(claimed[0])

        with self._lock:
            cur = self._numbers.get(str(number_id))
            if not cur:
                raise ValueError("Pool number not found")
            dec = self._decorate_record(cur)
            if not dec.get("available_for_purchase"):
                raise ValueError("Number is no longer available in the Voicely pool")
            meta = dict(cur.get("provider_metadata") or {})
            meta["pool_listed"] = False
            meta["from_pool"] = True
            meta["purchased_at"] = datetime.now(timezone.utc).isoformat()
            cur["org_id"] = org_id
            cur["assigned_agent_id"] = assigned_agent_id
            cur["status"] = "active"
            cur["provider_metadata"] = meta
            return self._decorate_record(cur)

    def release_pool_number_to_pool(self, org_id: str, number_id: str) -> dict[str, Any] | None:
        if get_saas_supabase():
            self._refresh_from_supabase(force=True)
            with self._lock:
                cur = self._numbers.get(str(number_id))
            if not cur or str(cur.get("org_id") or "") != str(org_id):
                return None
            meta = dict(cur.get("provider_metadata") or {})
            meta["pool_listed"] = True
            meta["from_pool"] = True
            res = get_saas_supabase().table("phone_numbers").update(
                {
                    "org_id": None,
                    "assigned_agent_id": None,
                    "status": "pending",
                    "provider_metadata": meta,
                }
            ).eq("id", number_id).eq("org_id", org_id).execute()
            updated = rows(res)
            if updated:
                self._refresh_from_supabase(force=True)
                return self._decorate_record(updated[0])
            return None

        with self._lock:
            cur = self._numbers.get(str(number_id))
            if not cur or str(cur.get("org_id") or "") != str(org_id):
                return None
            meta = dict(cur.get("provider_metadata") or {})
            meta["pool_listed"] = True
            meta["from_pool"] = True
            cur["org_id"] = None
            cur["assigned_agent_id"] = None
            cur["status"] = "available"
            cur["provider_metadata"] = meta
            return self._decorate_record(cur)

    def assign_agent(self, org_id: str, number_id: str, agent_id: str | None) -> dict[str, Any] | None:
        if get_saas_supabase():
            if agent_id is not None and not self._is_uuid(agent_id):
                raise ValueError("Agent ID must be a UUID when Supabase persistence is enabled")
            result = get_saas_supabase().table("phone_numbers").update({"assigned_agent_id": agent_id}).eq("id", number_id).eq("org_id", org_id).execute()
            updated = rows(result)
            if updated:
                self._refresh_from_supabase(force=True)
                return updated[0]
            return None
        with self._lock:
            rec = self._numbers.get(number_id)
            if not rec or rec.get("org_id") != org_id:
                return None
            rec["assigned_agent_id"] = agent_id
            return dict(rec)

    def set_status(self, org_id: str, number_id: str, status: str) -> dict[str, Any] | None:
        if status not in {"active", "disabled", "suspended", "released"}:
            raise ValueError("Invalid phone number status")
        if get_saas_supabase():
            result = get_saas_supabase().table("phone_numbers").update({"status": status}).eq("id", number_id).eq("org_id", org_id).execute()
            updated = rows(result)
            if updated:
                self._refresh_from_supabase(force=True)
                return updated[0]
            return None
        with self._lock:
            rec = self._numbers.get(number_id)
            if not rec or rec.get("org_id") != org_id:
                return None
            rec["status"] = status
            return dict(rec)

    def remove_number(self, org_id: str, number_id: str) -> bool:
        if get_saas_supabase():
            result = get_saas_supabase().table("phone_numbers").delete().eq("id", number_id).eq("org_id", org_id).execute()
            deleted = bool(rows(result))
            if deleted:
                self._refresh_from_supabase(force=True)
            return deleted
        with self._lock:
            rec = self._numbers.get(number_id)
            if not rec or rec.get("org_id") != org_id:
                return False
            del self._numbers[number_id]
            return True

    def check_health(self, org_id: str, number_id: str) -> dict[str, Any] | None:
        items = self.list_numbers(org_id=org_id)
        rec = next((r for r in items if str(r.get("id")) == str(number_id)), None)
        if not rec:
            return None
        prov = PROVIDERS.get(rec.get("provider", ""))
        prov_ok = bool(prov and prov.is_configured())
        return {
            "number_id": rec["id"],
            "e164_number": rec["e164_number"],
            "provider": rec["provider"],
            "status": rec["status"],
            "provider_configured": prov_ok,
            "assigned_agent_id": rec.get("assigned_agent_id"),
            "healthy": bool(rec["status"] == "active" and prov_ok),
            "note": (
                "Keep this number active in Sarvam Console to preserve inbound/outbound routing."
                if rec.get("provider") == "sarvam_vobiz"
                else "Telephony provider health verified."
            ),
        }

    def resolve_inbound_route(self, e164_number: str) -> dict[str, Any] | None:
        if get_saas_supabase():
            self._refresh_from_supabase()
        with self._lock:
            for rec in self._numbers.values():
                if rec["e164_number"] == e164_number and rec["status"] == "active":
                    return dict(rec)
        return None


phone_number_store = PhoneNumberStore()
router = APIRouter(prefix="/api/v2/telephony", tags=["telephony-v2"])
admin_router = APIRouter(prefix="/api/admin/telephony", tags=["platform-admin-telephony"])


class RegisterNumberBody(BaseModel):
    e164_number: str
    provider: str = "livekit_sip"
    country: str = "IN"
    assigned_agent_id: str | None = None
    org_id: str | None = None


class AssignAgentBody(BaseModel):
    agent_id: str | None = None


class NumberStatusBody(BaseModel):
    status: str


class SarvamOutboundBody(BaseModel):
    to_number: str
    from_number: str = ""
    app_id: str = ""
    app_version: int | None = None
    variables: dict[str, Any] = {}
    confirmed: bool = True
    require_confirmation: bool = False
    cooldown_seconds: int = 0


@router.get("/providers")
async def list_telephony_providers(_ctx: AuthContext = Depends(require_org_context)):
    return {
        "providers": [
            {"name": name, "configured": p.is_configured()}
            for name, p in PROVIDERS.items()
        ]
    }


@router.get("/numbers")
def list_org_numbers(ctx: AuthContext = Depends(require_org_context)):
    org_id = None if ctx.is_superadmin else str(ctx.org_id or "")
    items = phone_number_store.list_numbers(org_id=org_id)
    if org_id is None:
        items = [r for r in items if r.get("org_id")]
    return {"numbers": items, "count": len(items)}


class AdminPostPoolNumberBody(BaseModel):
    e164_number: str
    provider: str = "sarvam_vobiz"
    country: str = "IN"
    price_inr: str = "549.00"
    sarvam_app_id: str = ""
    sarvam_connection_id: str = ""
    available: bool = True


class AdminUpdatePoolNumberBody(BaseModel):
    available: bool = True
    price_inr: str = "549.00"
    release_unassigned: bool = False


@router.get("/pool")
def list_available_pool_numbers(_ctx: AuthContext = Depends(require_org_context)):
    items = phone_number_store.list_pool_numbers(include_all=False)
    public_items = [
        {
            "id": r["id"],
            "e164_number": r["e164_number"],
            "provider": r["provider"],
            "country": r["country"],
            "status": "available",
            "pool_price_inr": r["pool_price_inr"],
            "currency": "INR",
            "tax_inclusive": True,
        }
        for r in items
    ]
    return {"numbers": public_items, "count": len(public_items)}


@router.post("/numbers", status_code=201)
async def register_org_number(
    body: RegisterNumberBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    target_org = body.org_id if (ctx.is_superadmin and body.org_id) else str(ctx.org_id or "")
    try:
        rec = phone_number_store.register_number(
            org_id=target_org,
            e164_number=body.e164_number,
            provider=body.provider,
            country=body.country,
            assigned_agent_id=body.assigned_agent_id,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"number": rec}


@router.patch("/numbers/{number_id}/agent")
async def assign_number_agent(
    number_id: str,
    body: AssignAgentBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    rec = phone_number_store.assign_agent(str(ctx.org_id or ""), number_id, body.agent_id)
    if not rec:
        raise HTTPException(status_code=404, detail="Phone number not found")
    return {"number": rec}


@router.patch("/numbers/{number_id}/status")
async def update_number_status(
    number_id: str,
    body: NumberStatusBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    try:
        rec = phone_number_store.set_status(str(ctx.org_id or ""), number_id, body.status)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    if not rec:
        raise HTTPException(status_code=404, detail="Phone number not found")
    return {"number": rec}


@router.delete("/numbers/{number_id}")
async def remove_org_number(
    number_id: str,
    confirmed: bool = False,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin"})),
):
    if not confirmed:
        raise HTTPException(status_code=400, detail="Explicit confirmation (?confirmed=true) is required to remove a phone number")
    if not phone_number_store.remove_number(str(ctx.org_id or ""), number_id):
        raise HTTPException(status_code=404, detail="Phone number not found")
    return {"removed": True, "number_id": number_id}


@router.post("/numbers/{number_id}/health")
async def check_number_health(
    number_id: str,
    ctx: AuthContext = Depends(require_org_context),
):
    health = phone_number_store.check_health(str(ctx.org_id or ""), number_id)
    if not health:
        raise HTTPException(status_code=404, detail="Phone number not found")
    return {"health": health}


_TEST_CALL_COOLDOWNS: dict[tuple[str, str], float] = {}


@router.post("/sarvam/outbound")
async def trigger_sarvam_outbound(
    body: SarvamOutboundBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    import time
    from backend.billing import BillingError, billing_store
    from backend.campaigns import campaign_engine_store
    from backend.governance import governance_store

    from phone_utils import is_valid_phone_number, normalize_phone_number

    org_id = str(ctx.org_id or "")
    to_number = normalize_phone_number(body.to_number)
    if not is_valid_phone_number(to_number):
        raise HTTPException(status_code=400, detail="Valid E.164 to_number is required")
    if body.require_confirmation and not body.confirmed:
        raise HTTPException(status_code=400, detail="Explicit confirmation required before placing a live Sarvam call")
    if body.cooldown_seconds and body.cooldown_seconds > 0:
        key = (org_id, to_number)
        now_m = time.monotonic()
        last = _TEST_CALL_COOLDOWNS.get(key, 0.0)
        if now_m - last < min(body.cooldown_seconds, 120):
            rem = max(1, int(min(body.cooldown_seconds, 120) - (now_m - last)))
            raise HTTPException(status_code=429, detail=f"Test call cooldown active. Wait {rem}s before re-dialing.")
        _TEST_CALL_COOLDOWNS[key] = now_m
    blocked, block_reason = governance_store.is_outbound_blocked(org_id)
    if blocked:
        raise HTTPException(status_code=403, detail=block_reason)
    provider: SarvamSamvaadProvider = PROVIDERS["sarvam_vobiz"]  # type: ignore[assignment]
    if campaign_engine_store.is_dnc(org_id, to_number):
        raise HTTPException(status_code=403, detail="Number is on the Do-Not-Call list")
    if not provider.is_configured():
        res = provider.trigger_outbound_call(
            to_number=to_number,
            from_number=body.from_number,
            app_id=body.app_id,
            variables=body.variables,
            app_version=body.app_version,
        )
        return {"org_id": org_id, **res}

    call_id = f"srv_{uuid.uuid4().hex[:12]}"
    try:
        billing_store.reserve_call_funds(
            org_id,
            call_id=call_id,
            phone_number_id=body.from_number or None,
            provider="sarvam_vobiz",
            created_by=ctx.email,
        )
    except BillingError as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc

    res = provider.trigger_outbound_call(
        to_number=to_number,
        from_number=body.from_number,
        app_id=body.app_id,
        variables=body.variables,
        app_version=body.app_version,
    )
    if not res.get("triggered"):
        billing_store.release_call_reservation(
            org_id,
            call_id,
            reason=str(res.get("limitation") or res.get("http_status") or "sarvam_failed"),
            created_by=ctx.email,
        )
    return {"org_id": org_id, "call_id": call_id, **res}


class ExotelOutboundBody(BaseModel):
    to_number: str
    from_number: str = ""
    caller_id: str = ""
    status_callback: str = ""
    record: bool = True
    confirmed: bool = True


@router.get("/exotel/health")
def exotel_health(_ctx: AuthContext = Depends(require_org_context)):
    prov = PROVIDERS["exotel"]
    assert isinstance(prov, ExotelProvider)
    return prov.health_check()


@router.post("/exotel/outbound")
def trigger_exotel_outbound(
    body: ExotelOutboundBody,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    from backend.billing import BillingError, billing_store
    from backend.campaigns import campaign_engine_store
    from backend.governance import governance_store
    from phone_utils import is_valid_phone_number, normalize_phone_number

    org_id = str(ctx.org_id or "")
    blocked, block_reason = governance_store.is_outbound_blocked(org_id)
    if blocked:
        raise HTTPException(status_code=403, detail=block_reason)
    to_number = normalize_phone_number(body.to_number)
    if not is_valid_phone_number(to_number):
        raise HTTPException(status_code=400, detail="Valid E.164 to_number is required")
    if campaign_engine_store.is_dnc(org_id, to_number):
        raise HTTPException(status_code=403, detail=f"Number {to_number} is on the Do-Not-Call list")
    if not body.confirmed:
        raise HTTPException(status_code=400, detail="Confirmed outbound consent required")

    prov = PROVIDERS["exotel"]
    assert isinstance(prov, ExotelProvider)
    if not prov.is_configured():
        raise HTTPException(
            status_code=503,
            detail=f"Exotel not fully configured; missing: {', '.join(prov.missing_fields())}",
        )

    call_id = f"exotel_{uuid.uuid4().hex[:12]}"
    try:
        reservation = billing_store.reserve_call_funds(
            org_id,
            call_id,
            idempotency_key=f"reserve_{call_id}",
            actor={"user_id": str(ctx.user_id), "email": ctx.email, "role": ctx.role},
        )
    except BillingError as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc

    res = prov.trigger_outbound_call(
        to_number,
        from_number=body.from_number,
        caller_id=body.caller_id,
        status_callback=body.status_callback,
        record=body.record,
        custom_field=org_id,
    )
    if not res.get("triggered"):
        if reservation:
            billing_store.release_call_reservation(org_id, call_id, reason="exotel_trigger_failed")
        raise HTTPException(status_code=502, detail=res.get("limitation") or "Exotel outbound trigger failed")
    ext_sid = str(res.get("call_sid") or res.get("sid") or call_id).strip()
    _EXOTEL_CALL_OWNERS[ext_sid] = {"org_id": org_id, "provider": "exotel", "call_id": call_id}
    return {
        "ok": True,
        "provider": "exotel",
        "to_number": to_number,
        "result": res,
        "reservation_id": reservation.get("ledger_id") if reservation else None,
    }


_EXOTEL_CALL_OWNERS: dict[str, dict[str, str]] = {}


def _verify_call_ownership(call_sid: str, org_id: str, provider: str = "exotel") -> bool:
    sid = str(call_sid or "").strip()
    if not sid or not org_id:
        return False
    rec = _EXOTEL_CALL_OWNERS.get(sid)
    if rec:
        return rec.get("org_id") == org_id and rec.get("provider") == provider
    try:
        from backend.supabase_store import get_saas_supabase, rows as sb_rows

        sb = get_saas_supabase()
        if sb:
            res = (
                sb.table("call_logs")
                .select("id,org_id")
                .eq("org_id", org_id)
                .eq("room_id", sid)
                .limit(1)
                .execute()
            )
            if sb_rows(res):
                return True
    except Exception:
        # Fail closed: never allow hangup on ownership lookup error
        return False
    return False


@router.post("/exotel/calls/{call_sid}/hangup")
def hangup_exotel_call(
    call_sid: str,
    ctx: AuthContext = Depends(require_org_roles({"owner", "admin", "member"})),
):
    org_id = str(ctx.org_id or "")
    if not ctx.is_superadmin and not _verify_call_ownership(call_sid, org_id, provider="exotel"):
        raise HTTPException(status_code=404, detail="Call not found")
    prov = PROVIDERS["exotel"]
    assert isinstance(prov, ExotelProvider)
    return prov.hangup_call(call_sid)


@admin_router.get("/numbers")
async def admin_all_numbers(_ctx: AuthContext = Depends(require_superadmin)):
    return {"numbers": phone_number_store.list_pool_numbers(include_all=True)}


@admin_router.post("/pool", status_code=201)
async def admin_post_pool_number(
    body: AdminPostPoolNumberBody,
    _ctx: AuthContext = Depends(require_superadmin),
):
    try:
        rec = phone_number_store.admin_post_pool_number(
            e164_number=body.e164_number,
            provider=body.provider,
            country=body.country,
            price_inr=body.price_inr,
            sarvam_app_id=body.sarvam_app_id,
            sarvam_connection_id=body.sarvam_connection_id,
            available=body.available,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"number": rec}


@admin_router.patch("/pool/{number_id}")
async def admin_update_pool_number(
    number_id: str,
    body: AdminUpdatePoolNumberBody,
    _ctx: AuthContext = Depends(require_superadmin),
):
    try:
        rec = phone_number_store.admin_update_pool_listing(
            number_id,
            available=body.available,
            price_inr=body.price_inr,
            release_unassigned=body.release_unassigned,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    if not rec:
        raise HTTPException(status_code=404, detail="Phone number not found")
    return {"number": rec}
