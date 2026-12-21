# Voicely (Ai-voice) — Project Instructions

Global rules live in `~/.claude/CLAUDE.md` (Ultimate Workspace). This file adds Voicely-only
constraints — project rules win on conflict for this repo, but never override security rules.

## Stack (single source of truth: code)
- FastAPI app: `ui_server.py` + modular `backend/` (auth, tenancy, organizations, crm, leads,
  agents, calls, analytics, telephony, integrations, webhooks, campaigns, billing, knowledge)
- LiveKit voice pipeline — **keep 100% operational:** `agent.py`, `engine/agent_runtime.py`, `agent_process.py`
- Tenancy: PostgreSQL/Supabase RLS, `org_id` from verified server-side AuthContext only
- Migrations: `database/migrations/*.up.sql` / `*.down.sql` (reversible, with rollback notes)
- Billing: `Decimal` math, atomic credit reservation/settlement, unique idempotency keys
- RAG: semantic chunking 400–600 tokens / 50 overlap → retrieve top-20 → rerank top-5
  (Cohere if key else deterministic offline) + hallucination guard (see `.roo/rules/02-rag-and-telephony.md`)

## Hard constraints (from `.planning/PROJECT.md` + `.roo/rules/`)
1. Derive `org_id` exclusively from `require_org_context` / `require_org_roles`; never trust body/query `org_id`.
2. `FORCE ROW LEVEL SECURITY` + cross-tenant IDOR regression test for every new resource.
3. Never return raw API keys / webhook secrets / service-role keys after creation; never log secrets.
4. URL fetches + webhook delivery must pass `backend.security.validate_safe_external_url`; CSV exports use `sanitize_csv_row/cell`.
5. No real outbound PSTN calls without confirmation + DNC/consent/quota/kill-switch. Never fabricate provider success.
6. Secrets only in env vars (`.env.example` documented, zero hardcoded keys). `.env` is gitignored — never print/commit.
7. Never claim phase completion without passing automated tests (`pytest`).

## Workflow tools in this repo
- **GSD Core** (local `.claude/`, standard profile): `/gsd-onboard` (existing codebase — reconcile with
  existing `.planning/PROJECT.md|ROADMAP.md|STATE.md`, do NOT blind-overwrite), `/gsd-progress`,
  `/gsd-discuss-phase`, `/gsd-plan-phase`, `/gsd-execute-phase`, `/gsd-verify-work`. Restart Claude Code to pick up commands.
- **ZooCode** (VS Code, successor to shut-down Roo Code): `.roomodes` (5 modes: gsd-orchestrator,
  architect [read-only], code, debug, reviewer) + `.roo/rules/*.md` carry over unchanged.
- **Ralph** (`tools/ralph/`): vendored loop, inspected. Feature branch only (`ralph/<name>`), never `main`.
  See `tools/ralph/README.md`. Requires `jq` on PATH.
- Existing state: `.planning/` Phases 0–7 checked (Phase 7 conditionally ready; blockers are
  external: Supabase 009 apply, prod OAuth origins, Razorpay webhook secret). Keep `.planning/STATE.md`
  + `IMPLEMENTATION_STATUS.md` synced after each phase.

## Project skill mapping
| Need | Use |
|---|---|
| Spec-driven phases | GSD commands (`.claude/commands/gsd-*.md`) |
| TDD / debugging / plans | Superpowers (if installed globally) |
| Security review of diffs | Trail of Bits: differential-review, insecure-defaults, static-analysis |
| Python quality | Trail of Bits: modern-python, fp-check, code-improver |
| UI/UX polish | UI UX Pro Max skill / DART-AI `.agents/skills/premium-ui-design` (reference) |
| Docs (docx/pdf/pptx/xlsx) | Anthropic document-skills (if installed) |
| Voice/RAG/telephony domain | `.roo/rules/02-rag-and-telephony.md` (always) |
