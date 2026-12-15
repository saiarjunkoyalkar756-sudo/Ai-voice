# Local Development & Test Guide

## 1. Prerequisites
- Python 3.10+ (`python --version`)
- Virtualenv or global Python environment with dependencies from `requirements.txt`
- Optional local Redis (`REDIS_URL`) and Supabase project (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY`)

## 2. Environment Setup
1. Copy `.env.example` to `.env` inside `Ai-voice/` and populate secrets locally (never commit `.env`):
   - Core Auth: `JWT_SECRET`, `DASHBOARD_USERNAME`, `DASHBOARD_PASSWORD`, `INTEGRATION_ENCRYPTION_KEY`
   - Database: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_ANON_KEY` (and `DATABASE_URL` when running direct Postgres migrations)
   - LiveKit Voice: `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`
   - Telephony / Payments / RAG (as needed): `SARVAM_*`, `RAZORPAY_*` or `STRIPE_*`, `COHERE_API_KEY` (optional Stage-2 reranker)
2. Keep `CAMPAIGN_DRY_RUN=true` during local UI/worker development so outbound campaign tests never place real PSTN calls.

## 3. Running Locally
```powershell
# Start control plane + Client CRM + Platform Admin + Demo UI
uvicorn ui_server:app --host 127.0.0.1 --port 8000

# Separate LiveKit voice agent worker (when testing live WebRTC/SIP voice sessions)
python agent.py start
```
Open:
- Client Workspace (`/crm`): `http://localhost:8000/crm`
- Platform Admin (`/admin`): `http://localhost:8000/admin`
- Public/Scoped Browser Demo (`/demo`): `http://localhost:8000/demo`

## 4. Database Migrations
```powershell
python database/migrator.py status
python database/migrator.py up
```
> If direct PostgreSQL port `5432` is blocked from your workstation/sandbox, apply `database/migrations/001..009_*.up.sql` and `database/policies/rls_policies.sql` directly in the Supabase SQL Editor.

## 5. Automated Verification
```powershell
# Full backend, security, billing, migration, and RAG test suite
python -m pytest tests --tb=short -q

# Phase 7 RAG, Roo governance, SSRF & worker hardening tests
python -m pytest tests/test_phase7_rag_worker_hardening.py -v
```
