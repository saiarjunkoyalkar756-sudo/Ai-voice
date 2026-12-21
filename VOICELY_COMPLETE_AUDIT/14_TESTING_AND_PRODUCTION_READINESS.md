# 14 — Testing and Production Readiness

**Audit Date:** 2026-12-19  
**Note:** Local `pytest` execution was not re-run in this turn due to a local `C:` disk-space shim error during `run_command` (`There is not enough space on the disk`). Test file inventory and live browser/Supabase/EC2 verifications below are directly observed.

---

## 1. Automated Test Suite Inventory (`Ai-voice/tests/`)

- **Configuration (`pytest.ini:1-8`):** `testpaths = tests`, `python_files = test_*.py`, markers `timeout`, `integration`.
- **Coverage Breadth (46 test files total):**
  - **Preflight (`tests/preflight/`, 8 files):** `test_dashboard_secrets.py`, `test_engine_imports.py`, `test_packager_unit.py`, `test_production_config.py`, `test_runtime_gates.py`, `test_ship_e2e.py`, `test_ship_safety.py`, `test_template_hygiene.py`.
  - **SaaS, Security & Billing:** `test_admin_customer_separation.py`, `test_admin_panel_and_crm_hardening.py`, `test_billing_and_payments.py`, `test_database_migrations_and_rls.py`, `test_phase1_subdomains_auth_status_docs.py`, `test_phase2_support_partners_billing.py`, `test_phase3_4_5_workflows.py`, `test_phase7_rag_worker_hardening.py`, `test_saas_platform_workflows.py`, `test_sarvam_pool_and_guided_demo.py`, `test_security_and_isolation.py`, `test_public_marketing_pages.py`.
  - **Voice Engine & Latency:** `test_engine_complete.py`, `test_engine_foundation.py`, `test_golden_calls.py`, `test_latency_pipeline_30s.py`, `test_llm_tiered_guard.py`, `test_p2_latency.py`, `test_partial_turn_tracker.py`, `test_phase2_latency.py`, `test_reply_cache.py`, `test_speaker_profiler.py`, `test_stt_adaptive.py`, `test_tinglish_eval_suite.py`, `test_tts_normalizer.py`, `test_tts_normalizer_golden.py`, `test_turn_context_injection.py`, `test_whatsapp_chat.py`, `test_whatsapp_routes.py`.
- **Test Caveat (`backend/supabase_store.py`):** Supabase persistence is disabled during `pytest` unless `VOICELY_ALLOW_SUPABASE_IN_TESTS=1`, meaning most billing/CRM tests exercise **in-memory** paths and did NOT catch the `BillingStore` Postgres restart/hydration gap!
- **CI/CD Pipelines:** **None** (`.github/workflows/` missing).

---

## 2. Production Readiness Checklist

| Domain | Status | Evidence / Blockers |
|---|---|---|
| **Functional Completeness** | **FAIL (Partial)** | Customer CRM & Admin portals work, but Google OAuth crashes (`NameError`), `/contact` Framer form is dead, `/demo` calls `contact.php`, and 8 Framer placeholder pages are live. |
| **Authentication & Separation** | **FAIL (High Risks)** | Admin/Customer cookies are separated, but `switch-org` / `refresh` allow scope escalation, `SessionManager` is RAM-only, and `/admin/compiler` is unauthenticated. |
| **Security & Tenant Isolation** | **FAIL (Critical)** | `/api/demo-token` is unauthenticated without `agent_id`; v1 memory/settings/appointments endpoints allow cross-tenant IDOR & global `config.json` mutation. |
| **Database & Migrations** | **PARTIAL** | Supabase `nxztbipouwesdiewsnkk` is healthy with RLS enabled, but shared with 136k unrelated student rows; `010`/`011` drafts out of sync locally; `v_pin_pim_resolved` security definer error. |
| **Payments & Billing** | **FAIL (Critical)** | Razorpay Test Mode modal works, but `RAZORPAY_WEBHOOK_SECRET` is missing, `BillingStore` loses subscriptions/invoices/refunds on restart, and LiveKit shutdown skips `usage_worker`. |
| **Voice Calls & Recording** | **PARTIAL** | LiveKit SIP/WebRTC, Gemini/Cartesia/Sarvam TTS, and S3 recordings work; `FORCE_SARVAM_STT=1` override and missing `DEEPSEEK_API_KEY` limit flexibility. |
| **Reliability & Scaling** | **PARTIAL** | Circuit breakers exist in engine, but `ui_server` runs `--workers 1` with in-memory sessions/rate-limits/billing. |
| **Monitoring & Alerting** | **FAIL** | `SENTRY_DSN` and `METRICS_PORT` unset; no uptime/error alerting configured. |
| **Backups & Rollback** | **FAIL** | Manual git/zip backups only; no automated Postgres `pg_dump` or SQLite/volume backup schedule. |
| **Domain Config & SSL** | **PARTIAL** | Vercel + Caddy configs exist; `billing.voicelyai.in` rewrite is broken; live Cloudflare DNS/WAF `NOT VERIFIED`. |
| **Legal Pages & Privacy** | **FAIL** | Live Vercel `/privacy` and `/terms` serve Framer **"Review pending / Placeholder"** pages instead of `frontend/privacy.html` & `frontend/terms.html`! |
| **Deployment Automation** | **FAIL** | No GitHub Actions CI/CD; `scripts/canary_rollout.sh` references invalid compose service `agent`. |

**Overall Production Readiness Score:** **44% (NO-GO for unattended commercial launch)** — *Scoring methodology documented in `00_EXECUTIVE_SUMMARY.md`.*
