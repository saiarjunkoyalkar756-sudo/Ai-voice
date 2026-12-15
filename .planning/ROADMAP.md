# Voicely SaaS Roadmap

- [x] **Audit & Gap Analysis** (`implementation_plan.md`)
- [x] **Phase 0:** Repo hygiene (`pytest.ini`, `.planning/`, removed exposed `frontend/api/*.php`, scrubbed partial key prefixes in `VOICELY_SETUP_REQUIREMENTS.md`)
- [x] **Phase 1:** Reversible database migrations (`database/migrations/*.up.sql`, `*.down.sql`), `database/migrator.py`, and tenant-scoped RLS policies (`database/policies/rls_policies.sql`) + migration/RLS tests
- [x] **Phase 2:** Modular `backend/` core (`auth`, `tenancy`, `organizations`, `crm`, `leads`, `agents`, `calls`, `analytics`) wired into `ui_server.py`
- [x] **Phase 3:** `backend/{telephony,integrations,webhooks,campaigns,billing}` + `workers/{campaign_worker,webhook_worker,usage_worker}` + automated workflow tests
- [x] **Phase 4:** Separate `frontend/admin/`, `frontend/client-crm/`, and `frontend/shared/` + `/admin` & `/crm` routing in `ui_server.py` & `frontend/vercel.json`
- [x] **Phase 5:** `.env.example`, `docs/{ARCHITECTURE,API,DEPLOYMENT,SECURITY}.md`, security test report, and full verification
- [x] **Phase 6:** ₹549 Sarvam Number Pool Marketplace (`009` migration, Admin Pool UI, wallet-first + Razorpay buy flow), Guided Agent Q&A Builder, and agent-scoped Browser WebRTC Demo Call (`test_sarvam_pool_and_guided_demo.py`)
- [x] **Phase 7:** Production Hardening — Semantic 400-600 token RAG chunking + Top-20→Top-5 reranking + Hallucination Guard (`backend/knowledge`), Durable Supabase Persistence (`api_keys`, `webhook_endpoints`, `webhook_deliveries`, `outbound_campaigns`), Connected Campaign Dispatch Worker (`workers/campaign_worker`), Roo Code governance (`.roomodes`, `.roo/rules/`), & `IMPLEMENTATION_STATUS.md` + operational runbooks (`test_phase7_rag_worker_hardening.py`, `304 passed, 3 skipped`)
