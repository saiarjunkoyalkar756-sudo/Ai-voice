"""Platform governance store: emergency kill switches, audited superadmin impersonation, feature flags, and audit log."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
import threading
import uuid
from typing import Any

from auth import create_access_token
from backend.supabase_store import get_saas_supabase, rows as sb_rows
from org_store import get_organization


def _utc_now() -> datetime:
    return datetime.now(timezone.utc)


class GovernanceStore:
    """Thread-safe + optional Supabase-backed governance controls."""

    def __init__(self) -> None:
        self._lock = threading.Lock()
        self._kill_switches: dict[str, dict[str, Any]] = {}
        self._impersonations: list[dict[str, Any]] = []
        self._audit_logs: list[dict[str, Any]] = []
        self._feature_flags: dict[str, dict[str, Any]] = {
            "webrtc_test_calls": {"enabled": True, "description": "Allow LiveKit WebRTC browser test calling"},
            "sarvam_outbound": {"enabled": True, "description": "Allow Sarvam Samvaad outbound calling"},
            "bulk_campaigns": {"enabled": True, "description": "Allow outbound bulk calling campaigns"},
            "google_oauth": {"enabled": True, "description": "Enable Google Identity Services login"},
            "url_kb_ingest": {"enabled": True, "description": "Allow SSRF-protected URL ingestion in Knowledge Base"},
            "maintenance_mode": {"enabled": False, "description": "Block tenant mutations while keeping admin & health routes live"},
        }
        self._voice_providers: dict[str, dict[str, Any]] = {
            "sarvam": {"enabled": True, "kind": "stt_tts_telephony", "label": "Sarvam AI (STT / TTS / Samvaad)"},
            "soniox": {"enabled": True, "kind": "stt", "label": "Soniox Realtime STT"},
            "cartesia": {"enabled": True, "kind": "tts", "label": "Cartesia Sonic TTS"},
            "gemini": {"enabled": True, "kind": "llm_tts", "label": "Google Gemini LLM & TTS"},
            "elevenlabs": {"enabled": True, "kind": "tts", "label": "ElevenLabs TTS"},
            "twilio": {"enabled": True, "kind": "telephony", "label": "Twilio Programmable Voice"},
            "telnyx": {"enabled": True, "kind": "telephony", "label": "Telnyx Voice SIP"},
        }

    def record_audit(
        self,
        *,
        action: str,
        actor_email: str,
        actor_user_id: str = "",
        org_id: str | None = None,
        target_type: str = "",
        target_id: str = "",
        details: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        entry = {
            "id": str(uuid.uuid4()),
            "action": action,
            "actor_email": actor_email,
            "actor_user_id": actor_user_id,
            "org_id": org_id,
            "target_type": target_type,
            "target_id": target_id,
            "details": details or {},
            "created_at": _utc_now().isoformat(),
        }
        with self._lock:
            self._audit_logs.insert(0, entry)
            del self._audit_logs[1000:]
        return dict(entry)

    def list_audit_logs(self, *, org_id: str | None = None, limit: int = 100) -> list[dict[str, Any]]:
        with self._lock:
            items = list(self._audit_logs)
        if org_id:
            items = [item for item in items if item.get("org_id") == org_id]
        return items[:limit]

    def is_maintenance_mode(self) -> bool:
        with self._lock:
            return bool(self._feature_flags.get("maintenance_mode", {}).get("enabled", False))

    def list_voice_providers(self) -> dict[str, dict[str, Any]]:
        with self._lock:
            return {k: dict(v) for k, v in self._voice_providers.items()}

    def set_voice_provider(self, name: str, enabled: bool, updated_by: str) -> dict[str, Any]:
        key = name.strip().lower()
        with self._lock:
            entry = self._voice_providers.get(key)
            if not entry:
                raise ValueError(f"Unknown voice provider: {name}")
            entry["enabled"] = bool(enabled)
            entry["updated_by"] = updated_by
            entry["updated_at"] = _utc_now().isoformat()
            snap = dict(entry)
        self.record_audit(
            action="voice_provider.updated",
            actor_email=updated_by or "system",
            target_type="voice_provider",
            target_id=key,
            details={"enabled": bool(enabled)},
        )
        return snap

    def revoke_impersonation(self, impersonation_id: str, actor_email: str) -> dict[str, Any] | None:
        now = _utc_now().isoformat()
        with self._lock:
            for item in self._impersonations:
                if item.get("id") == impersonation_id:
                    item["revoked_at"] = now
                    found = dict(item)
                    break
            else:
                found = None
        if found:
            sb = get_saas_supabase()
            if sb:
                try:
                    sb.table("org_impersonations").update({"revoked_at": now}).eq("id", impersonation_id).execute()
                except Exception:
                    pass
            self.record_audit(
                action="impersonation.revoked",
                actor_email=actor_email,
                org_id=found.get("org_id"),
                target_type="impersonation",
                target_id=impersonation_id,
            )
        return found

    def set_kill_switch(
        self,
        *,
        scope: str,
        outbound_disabled: bool,
        reason: str = "",
        updated_by: str = "",
    ) -> dict[str, Any]:
        clean_scope = scope.strip() or "global:outbound"
        record = {
            "scope": clean_scope,
            "outbound_disabled": bool(outbound_disabled),
            "reason": reason.strip(),
            "updated_by": updated_by,
            "updated_at": _utc_now().isoformat(),
        }
        with self._lock:
            self._kill_switches[clean_scope] = record
        sb = get_saas_supabase()
        if sb:
            try:
                sb.table("emergency_kill_switches").upsert(record, on_conflict="scope").execute()
            except Exception:
                pass
        self.record_audit(
            action="kill_switch.updated",
            actor_email=updated_by or "system",
            org_id=clean_scope.split(":", 2)[1] if clean_scope.startswith("org:") else None,
            target_type="kill_switch",
            target_id=clean_scope,
            details={"outbound_disabled": bool(outbound_disabled), "reason": reason.strip()},
        )
        return dict(record)

    def list_kill_switches(self) -> list[dict[str, Any]]:
        with self._lock:
            items = {k: dict(v) for k, v in self._kill_switches.items()}
        sb = get_saas_supabase()
        if sb:
            try:
                res = sb.table("emergency_kill_switches").select("*").execute()
                for row in sb_rows(res):
                    items[row["scope"]] = row
            except Exception:
                pass
        return list(items.values())

    def is_outbound_blocked(self, org_id: str | None = None) -> tuple[bool, str]:
        with self._lock:
            global_sw = self._kill_switches.get("global:outbound") or self._kill_switches.get("global")
            if global_sw and global_sw.get("outbound_disabled"):
                reason = global_sw.get("reason") or "Platform emergency outbound kill switch is active"
                return True, reason
            if org_id:
                org_sw = self._kill_switches.get(f"org:{org_id}:outbound") or self._kill_switches.get(f"org:{org_id}")
                if org_sw and org_sw.get("outbound_disabled"):
                    reason = org_sw.get("reason") or "Organization outbound calling is suspended by platform admin"
                    return True, reason
        org = get_organization(org_id) if org_id else None
        if org and org.get("status") != "active":
            return True, f"Organization status is '{org.get('status')}'"
        return False, ""

    def create_impersonation_session(
        self,
        *,
        org_id: str,
        admin_user_id: str,
        admin_email: str,
        reason: str,
        ttl_minutes: int = 15,
    ) -> dict[str, Any]:
        org = get_organization(org_id)
        if not org:
            raise ValueError("Organization not found")
        clean_reason = reason.strip()
        if len(clean_reason) < 5:
            raise ValueError("Impersonation reason (at least 5 characters) is required for audit logging")
        bounded_ttl = max(5, min(int(ttl_minutes), 60))
        expires_at = _utc_now() + timedelta(minutes=bounded_ttl)
        token = create_access_token(
            admin_email,
            user_id=admin_user_id,
            org_id=org_id,
            role="admin",
            is_superadmin=False,
            impersonated_by=admin_user_id,
            expires_minutes=bounded_ttl,
        )
        record = {
            "id": str(uuid.uuid4()),
            "org_id": org_id,
            "org_name": org.get("name", ""),
            "admin_user_id": admin_user_id,
            "admin_email": admin_email,
            "reason": clean_reason,
            "expires_at": expires_at.isoformat(),
            "revoked_at": None,
            "created_at": _utc_now().isoformat(),
        }
        with self._lock:
            self._impersonations.insert(0, record)
            del self._impersonations[200:]
        sb = get_saas_supabase()
        if sb:
            try:
                sb.table("org_impersonations").insert(
                    {
                        "id": record["id"],
                        "org_id": org_id,
                        "admin_user_id": admin_user_id,
                        "admin_email": admin_email,
                        "reason": clean_reason,
                        "expires_at": record["expires_at"],
                    }
                ).execute()
            except Exception:
                pass
        self.record_audit(
            action="superadmin.impersonation.started",
            actor_email=admin_email,
            actor_user_id=admin_user_id,
            org_id=org_id,
            target_type="organization",
            target_id=org_id,
            details={"reason": clean_reason, "ttl_minutes": bounded_ttl, "impersonation_id": record["id"]},
        )
        return {**record, "access_token": token, "ttl_minutes": bounded_ttl}

    def list_impersonations(self, *, org_id: str | None = None) -> list[dict[str, Any]]:
        with self._lock:
            items = [dict(r) for r in self._impersonations]
        if org_id:
            items = [r for r in items if r.get("org_id") == org_id]
        return items

    def list_feature_flags(self) -> dict[str, dict[str, Any]]:
        with self._lock:
            return {k: dict(v) for k, v in self._feature_flags.items()}

    def set_feature_flag(self, key: str, *, enabled: bool, updated_by: str, description: str = "") -> dict[str, Any]:
        clean = key.strip().lower().replace(" ", "_")
        if not clean:
            raise ValueError("Feature flag key required")
        with self._lock:
            existing = self._feature_flags.get(clean) or {}
            entry = {
                "enabled": bool(enabled),
                "description": description.strip() or existing.get("description") or clean,
                "updated_by": updated_by,
                "updated_at": _utc_now().isoformat(),
            }
            self._feature_flags[clean] = entry
        self.record_audit(
            action="feature_flag.updated",
            actor_email=updated_by,
            target_type="feature_flag",
            target_id=clean,
            details={"enabled": bool(enabled)},
        )
        return {"key": clean, **entry}


governance_store = GovernanceStore()
