# VOICELY — Production-Ready SaaS Master Engineering Prompt

**Target tools:** OpenAI Codex, Claude Code, Cursor, or another repository-aware coding agent  
**Repository:** `Ai-voice-main`  
**Primary objective:** Turn the existing Voicely AI voice-agent project into a secure, reliable, production-ready, multi-tenant commercial SaaS platform.

---

## 1. Role and operating rules

Act as a principal software architect, senior full-stack engineer, AI voice/telephony engineer, DevOps engineer, and application security engineer. Work directly in the existing repository.

Your job is to **inspect, implement, test, and document** the production system—not merely write an architecture proposal or a checklist.

Follow these rules:

1. Start by inspecting the entire repository, its directory structure, README, dependency manifests, environment examples, migrations, API routes, frontend applications, workers, tests, and deployment files.
2. Treat the existing code as the source of truth. Do not assume a feature works because a UI screen, route, class, or TODO exists.
3. Preserve and improve the existing voice-agent engine and working integrations. Do not replace the core voice pipeline with a mock implementation or a completely different stack without a compelling, documented reason.
4. Avoid unnecessary rewrites. Prefer small, coherent, tested changes that fit the current architecture.
5. Do not silently remove existing functionality, APIs, database fields, or integrations. Identify compatibility risks and provide migrations or adapters where needed.
6. Never claim a feature is complete until its implementation and tests demonstrate that it works.
7. Do not use fake success responses, placeholder business logic, in-memory production stores, hard-coded credentials, or mock telephony in production paths.
8. Keep secrets out of source control, logs, frontend bundles, test fixtures, and error messages.
9. Use migrations for schema changes. Make migrations safe, repeatable where practical, and compatible with existing data.
10. If a required third-party credential or account is unavailable, implement the integration boundary, configuration validation, safe failure behavior, and tests. Clearly identify the external setup still required. Do not pretend to have tested a live provider when you have not.
11. Before making broad changes, create a concise implementation plan based on the actual repository. Then execute it phase by phase.
12. Keep a running `IMPLEMENTATION_STATUS.md` containing completed work, tests run, known limitations, configuration still required, and remaining tasks.

## 2. Product vision

Build Voicely as a commercial AI calling platform with two distinct experiences:

### A. Platform administration dashboard

For the Voicely platform owner and authorized platform staff to manage:
- Organizations/tenants and their status.
- Plans, subscriptions, usage, billing, invoices, credits, and payment events.
- Telephony providers, phone numbers, trunks, routing, and provider health.
- Platform-wide call, campaign, usage, and revenue analytics.
- Users, roles, support access, audit events, and security alerts.
- Global settings, feature flags, quotas, and service health.

### B. Customer workspace / CRM

For each business customer to manage its own:
- Contacts, leads, companies, tags, custom fields, and lists.
- AI agents, agent instructions, voices, languages, knowledge bases, and schedules.
- Inbound and outbound calling configuration.
- Campaigns, call queues, contact outcomes, retries, and suppression lists.
- Call history, recordings, transcripts, summaries, dispositions, and analytics.
- API keys, webhooks, integrations, team members, and permissions.
- Subscription, usage, invoices, and account settings.

The platform admin and customer CRM must be logically and securely separated. A customer must never access another tenant's records, agents, calls, recordings, credentials, or usage data.

## 3. First task: repository audit and implementation map

Before coding, inspect and map at least:

- Backend framework, entry points, routers, middleware, dependencies, and configuration.
- Frontend applications, routing, authentication state, API client, and CRM screens.
- Database schema, Supabase usage, migrations, row-level security policies, and service-role access.
- Redis usage, queues, background workers, schedulers, and retry mechanisms.
- LiveKit configuration, SIP trunks, dispatch rules, agent runtime, and call lifecycle.
- STT, LLM, TTS, voice selection, and audio streaming integrations.
- Sarvam integration and any other telephony-provider adapters.
- Campaign creation and execution paths.
- API key authentication, webhooks, integrations, and billing.
- Logging, metrics, error handling, tests, CI/CD, Docker, and deployment configuration.

Produce a concise audit table with: component, current implementation, verified behavior, gaps/risks, and planned fix. Trace important user actions end to end—from frontend request to backend route, database/queue, worker, provider, and final persisted result.

Do not infer that a workflow is connected just because its individual components exist. Verify the actual call chain and identify dead code, uncalled workers, injected callbacks without production implementations, in-memory stores, and routes that only create records without triggering the promised action.

## 4. Multi-tenant architecture and data isolation

Implement a robust tenant model:

- Every tenant-owned record must have a tenant/organization identifier.
- Derive the active tenant from the authenticated server-side identity and authorized membership—not from a client-supplied tenant ID alone.
- Enforce tenant scoping in every read, insert, update, delete, export, search, background job, and webhook operation.
- Add database constraints and indexes that reflect tenant ownership. Review globally unique fields such as phone numbers and email addresses; use tenant-scoped uniqueness where appropriate.
- Ensure foreign keys cannot connect records across tenants.
- Use database row-level security where supported. Review every policy and ensure service-role operations apply explicit tenant predicates and authorization checks.
- Never rely on frontend filtering as a security boundary.
- Add automated cross-tenant isolation tests for every major resource.
- Ensure background jobs carry a verified tenant context and cannot process another tenant's data accidentally.
- Ensure recordings, transcripts, exports, and uploaded files use tenant-scoped storage paths and authorization checks.

Create a documented tenant access model and a permission matrix for platform admins, tenant owners, tenant admins, supervisors, agents/operators, and read-only users.

## 5. Authentication, authorization, and account security

Implement or harden:

- Secure signup, login, logout, session refresh, password reset, email verification, and account recovery.
- Server-side authorization on every protected API route.
- Role-based access control with least privilege.
- Tenant membership invitations and revocation.
- Session expiry and revocation, secure cookie/token handling, and CSRF protection where applicable.
- Rate limits for login, password reset, OTP, invitations, and sensitive endpoints.
- Brute-force protections and safe account enumeration behavior.
- Optional MFA support if compatible with the current identity provider.
- Audit logs for authentication, role changes, credential changes, and sensitive operations.

Do not trust role, tenant, user, or permission values supplied by the browser without server-side verification.

## 6. CRM and contact management

Build a functional tenant-scoped CRM:

- Create, view, edit, archive, search, filter, import, and export contacts/leads.
- Support names, multiple phone numbers where needed, email, company, timezone, tags, custom fields, source, owner, notes, and lifecycle status.
- Normalize and validate phone numbers, including international formats and country codes.
- Detect duplicates within the correct tenant and provide safe merge or resolution workflows.
- Support CSV import with preview, field mapping, validation, duplicate handling, row-level error reports, and import history.
- Support CSV export with authorization and audit logging.
- Maintain contact activity timelines for calls, campaign membership, notes, and status changes.
- Add suppression/DNC status and reasons. Suppressed contacts must be excluded from all applicable outbound paths.
- Make pagination, sorting, filtering, and search server-side for large datasets.

Do not create a lead and report that a call has been queued unless the actual durable call-dispatch job has been created successfully.

## 7. AI agent management and voice experience

Create a complete agent-management workflow while preserving the existing runtime:

- Create, edit, clone, archive, and test agents.
- Configure agent name, purpose, system instructions, greeting, language, timezone, business hours, fallback behavior, and call limits.
- Configure the existing supported STT, LLM, and TTS providers through a provider abstraction.
- Support provider/model selection only where the runtime genuinely supports it.
- Store provider credentials securely, preferably using a secrets manager or encrypted server-side storage. Never expose secrets to the frontend.
- Support voice selection, voice previews where available, and per-agent voice settings.
- Add versioning for agent configuration so each call can be traced to the exact configuration used.
- Validate configuration before activation and provide a test-call or simulation workflow that is clearly labeled as a test.
- Add safe fallbacks for provider timeouts, rate limits, unavailable models, and malformed responses.
- Track latency, provider errors, token/audio usage, and call quality signals.

### Voice cloning and consent

If voice cloning is implemented, build a lawful consent-first workflow:
- Require explicit proof of authorization/consent from the voice owner before cloning or use.
- Record who gave consent, when, for what purpose, and the scope/duration of permission.
- Provide revocation and deletion workflows.
- Restrict access to voice samples and generated voice assets.
- Prevent impersonation or deceptive use and provide appropriate disclosure controls.
- Do not claim that a configurable third-party voice ID is a complete voice-cloning product. Clearly distinguish voice selection from actual voice cloning.

## 8. Telephony architecture and call dispatch

Treat telephony as a critical production subsystem.

### Provider abstraction

Create a consistent provider interface for supported telephony providers. It should define capabilities such as:
- Inbound number support.
- Outbound calling support.
- Number purchase/import support.
- SIP trunk support.
- Call status callbacks/webhooks.
- Call recording support.
- Caller ID and number verification.
- Provider-specific limits and required configuration.

Do not advertise a capability that the provider adapter does not implement. Represent unsupported capabilities explicitly.

### LiveKit SIP calling

Preserve and harden the existing LiveKit SIP flow:
- Keep inbound and outbound trunk identifiers separate.
- Validate the outbound trunk configuration before dispatch.
- Validate destination numbers and normalize them consistently.
- Create outbound SIP participants using the supported LiveKit API and the correct room/agent lifecycle.
- Ensure the correct agent job is running and associated with the call.
- Handle ringing, answered, busy, rejected, no-answer, failed, cancelled, and completed states.
- Handle provider/API timeouts and transient errors with bounded retries and idempotency.
- Prevent duplicate dialing when a request is retried.
- Persist provider call identifiers and correlate them to internal call IDs.
- Reconcile missed callbacks and stale call states.
- Securely validate provider webhooks.
- Record call start/end times, duration, outcome, hangup reason, and cost/usage data where available.

### Inbound calling

Implement a verifiable inbound path:
1. Caller dials the configured DID.
2. Telephony provider routes the call to the configured SIP endpoint/trunk.
3. LiveKit receives the SIP call and applies the correct dispatch rule.
4. The correct tenant and agent are resolved securely.
5. The agent joins the call and begins the configured conversation workflow.
6. Call events, transcript, recording metadata, and final disposition are persisted.

Ensure unknown numbers, unassigned DIDs, inactive tenants, and unavailable agents have safe fallback behavior.

### Outbound calling

Implement a verifiable outbound path:
1. An authorized user or campaign requests a call.
2. Backend checks tenant status, user permissions, plan limits, calling window, DNC/consent, number validity, and available balance/credits.
3. Backend creates a durable call record and idempotent dispatch job.
4. Worker claims the job using a reliable queue/lease mechanism.
5. Worker rechecks critical compliance and billing conditions.
6. Worker resolves the agent and provider configuration.
7. Provider initiates the call.
8. Provider callbacks update call state.
9. Agent handles the conversation.
10. Final outcome, duration, usage, recording/transcript references, and billing are persisted.

A successful API response must distinguish between “request accepted/queued” and “call actually initiated/answered.”

### Sarvam and external virtual numbers

Keep provider-specific flows separate and accurately represented. If a Sarvam API starts a Sarvam Samvaad application call, do not label that as a Voicely LiveKit agent call unless the audio path is demonstrably routed to Voicely. If using externally supplied virtual numbers with Voicely's own AI, verify that the provider supports the required SIP forwarding/termination or other approved routing method. Do not assume number ownership automatically permits arbitrary routing. Document the actual supported topology and provider prerequisites.

## 9. Durable campaigns and background processing

Turn campaigns into a real production workflow:

- Campaign CRUD, draft/ready/running/paused/completed/cancelled states.
- Audience selection from tenant-owned contacts and lists.
- Campaign schedule, timezone, calling windows, pacing, concurrency, and per-tenant limits.
- Contact-level eligibility checks, DNC/consent checks, duplicate prevention, and suppression handling.
- Durable queue backed by the repository's supported infrastructure (for example Redis-backed jobs or a database queue), not an in-memory production list.
- Worker registration and a real production dial function connected to the telephony dispatch service.
- Bounded retries with configurable retry policy and terminal failure states.
- Per-contact attempt history and campaign-level progress.
- Pause/resume/cancel behavior that safely affects queued work.
- Idempotency keys and distributed locking/leases to prevent duplicate calls across worker instances.
- Dead-letter handling and operator-visible failed-job diagnostics.
- Per-tenant concurrency, rate, and spend limits.
- Recovery after process restart or worker crash.

Verify the complete chain from campaign creation through audience selection, queue insertion, worker claim, real provider dispatch, callbacks, and final campaign statistics. A campaign worker that accepts an injected `dial_fn` is not complete until a production implementation is registered and invoked by the actual scheduler/worker process.

## 10. Call records, recordings, transcripts, and summaries

Build a complete call detail experience:
- Call list with filters by date, agent, campaign, contact, status, direction, and outcome.
- Call detail page with timeline and provider/internal identifiers.
- Recording storage using private tenant-scoped object storage.
- Short-lived signed URLs for authorized playback/download.
- Transcript storage with speaker labels and timestamps where supported.
- AI-generated summaries, disposition, extracted fields, and follow-up tasks.
- Clear status when recording/transcription is unavailable or processing is pending.
- Retention and deletion policies configurable by platform/tenant policy.
- Access audit logs for recordings and transcripts.
- Do not expose public recording URLs or store large media blobs directly in ordinary relational rows.

## 11. Webhooks and integrations

Implement reliable outbound webhooks:
- Tenant-scoped webhook endpoints and event subscriptions.
- Signed payloads using per-endpoint secrets and timestamp/replay protection.
- Event IDs and idempotency semantics.
- Durable event/outbox storage.
- Asynchronous delivery worker.
- Bounded retries with exponential backoff and jitter.
- Delivery history, response status, failure reason, and replay controls.
- Secret rotation and endpoint disablement.
- SSRF protections: reject unsafe internal/private destinations and validate redirects/DNS resolution as appropriate.
- Do not send secrets, full recordings, or unnecessary personal data by default.

Implement API integrations:
- Tenant-scoped API keys with hashed storage, scopes, expiry, revocation, and last-used metadata.
- Show a newly created secret only once.
- Enforce scopes and tenant boundaries on every API endpoint.
- Rate limits and usage tracking.
- Versioned API routes and consistent error responses.
- OpenAPI documentation that matches actual behavior.

Review existing in-memory API key and webhook stores. Replace them with durable persistent storage before production use.

## 12. Billing, plans, and usage metering

Implement a reliable commercial billing foundation:
- Plans, entitlements, quotas, and feature flags.
- Tenant subscription state and billing period.
- Usage metering for calls, minutes, provider charges, AI/STT/TTS usage, phone numbers, and other billable resources as applicable.
- Atomic balance/credit reservation before outbound dispatch.
- Final usage settlement after call completion.
- Refund/release reservations on failed or cancelled calls where appropriate.
- Idempotent billing events and immutable ledger entries.
- Prevent negative balances and race conditions under concurrent calls.
- Usage limits checked in API and worker paths.
- Invoice/payment-provider integration through a secure adapter.
- Graceful handling of payment failure, grace periods, suspension, and reactivation.
- Admin adjustments with reason and audit trail.

Never rely solely on frontend checks for plan or credit enforcement. Do not double-charge when callbacks or workers retry.

## 13. Platform admin and customer UI

Build consistent, responsive interfaces that are functional rather than decorative.

### Platform admin
- Overview dashboard for tenants, calls, usage, revenue, provider health, and incidents.
- Tenant search, detail, status, plan, limits, and support tools.
- User and role management.
- Provider/trunk/number configuration and health indicators.
- Billing and usage ledger views.
- Campaign and call monitoring across tenants with strict privileged access and audit logging.
- Global configuration and feature flags.
- Audit log and operational diagnostics.

### Customer CRM
- Overview dashboard.
- Contacts/leads and import/export.
- AI agents and configuration.
- Phone numbers and calling settings.
- Campaign builder and execution monitor.
- Call history, details, recordings, transcripts, and summaries.
- Analytics and reports.
- API keys, webhooks, integrations.
- Team members and permissions.
- Billing, plans, and usage.
- Settings and audit history.

UX requirements:
- Loading, empty, success, validation, and error states for every major workflow.
- Server-side pagination and filtering.
- Accessible forms and keyboard navigation.
- Mobile/tablet responsiveness.
- Consistent design system and reusable components.
- Confirm destructive actions.
- Avoid fake buttons and controls that do not perform their stated action.
- Show clear distinction between queued, initiated, ringing, answered, and completed calls.

## 14. Analytics and reporting

Provide accurate tenant-scoped and platform-level analytics as appropriate:
- Total calls, inbound/outbound, answered, missed, failed, busy, and no-answer.
- Answer rate, completion rate, average duration, campaign progress, and contact outcomes.
- Agent and campaign performance.
- Usage and cost breakdowns.
- Date range and timezone controls.
- Exportable reports with tenant authorization.

Define metric formulas explicitly. Avoid counting retries as unique contacts reached unless the metric says attempts. Use database queries or materialized aggregates appropriate to data volume; do not compute enterprise dashboards by loading every row into the browser.

## 15. Security and compliance baseline

Perform a defensive security review and implement protections appropriate to a SaaS handling personal data and voice communications:

- Validate and sanitize all inputs.
- Parameterized database queries and safe ORM usage.
- Authentication and authorization on every sensitive route.
- Tenant isolation and RLS verification.
- Rate limiting and abuse controls.
- Secure CORS configuration.
- Secure headers and TLS deployment assumptions.
- CSRF protection where applicable.
- SSRF protections for webhook and URL-fetching features.
- Upload validation, size limits, and safe file handling.
- Secrets management and rotation.
- Dependency vulnerability scanning and lockfile hygiene.
- Audit logs for sensitive actions.
- PII minimization, retention, deletion, and export controls.
- Encryption in transit and appropriate encryption at rest.
- Backup and restore procedures.
- Incident response and security contact process.

For outbound calling, implement configurable consent/DNC controls, calling-hour restrictions by recipient timezone where required, identity/disclosure settings, and auditability. Do not present the software as legally compliant in every jurisdiction by default. Document that the operator must configure and follow applicable local laws, telecom rules, privacy requirements, and provider terms.

Do not perform destructive production tests, contact real people, or initiate real calls during development/testing unless the owner explicitly authorizes the exact test and destination. Use provider sandboxes and controlled test numbers.

## 16. Reliability, observability, and operations

Implement:
- Structured JSON logs with correlation/request/call/job/tenant IDs, while minimizing PII.
- Centralized exception handling and actionable error responses.
- Metrics for API latency, queue depth, job failures, provider errors, call outcomes, and resource usage.
- Health/readiness endpoints that verify critical dependencies appropriately.
- Timeouts, bounded retries, circuit breakers where useful, and graceful degradation.
- Queue visibility, dead-letter inspection, and safe job replay.
- Database connection pooling and query performance checks.
- Graceful shutdown and worker recovery.
- Backups, restore validation, and migration procedures.
- Alert thresholds and an operations runbook.

Do not expose stack traces, secrets, internal hostnames, or sensitive provider responses to customers.

## 17. Database and migration quality

- Review the existing schema before changing it.
- Add missing foreign keys, constraints, indexes, and tenant-scoped uniqueness.
- Use transactions for multi-step operations that must be atomic.
- Avoid race-prone read-then-write logic for credits, call dispatch, and job claiming.
- Include `created_at`, `updated_at`, and relevant actor/audit fields consistently.
- Use explicit status enums or constrained values for lifecycle state.
- Design migrations to preserve existing records and avoid destructive defaults.
- Add rollback or recovery notes for risky migrations.
- Test migrations against a representative existing schema/data fixture.

## 18. Testing strategy and acceptance criteria

Create or improve tests at multiple levels:

### Unit tests
- Phone normalization and validation.
- Tenant and role authorization.
- DNC/consent eligibility.
- Plan limits and credit reservation/settlement.
- Campaign state transitions and retry policy.
- Provider adapters and error mapping.
- Webhook signing and verification.

### Integration tests
- Authenticated API flows.
- Tenant isolation across all major resources.
- Database persistence and RLS behavior.
- Queue insertion, worker claim, retry, and recovery.
- LiveKit/provider dispatch using mocks or sandbox APIs.
- Provider callback processing and idempotency.
- Webhook event creation and delivery retries.
- Billing idempotency and concurrent reservation.

### End-to-end tests
- Customer signup/login and workspace creation.
- Create a contact and import a CSV.
- Create/configure an agent.
- Initiate a controlled test call through a sandbox/test destination.
- Verify call lifecycle, transcript/recording metadata, and final call record.
- Create a campaign and verify that eligible test contacts flow through the real queue-to-dialer integration.
- Verify that a second tenant cannot access the first tenant's resources.
- Verify admin and customer role boundaries.

### Minimum release gates
- No critical or high-severity known security issue left unexplained.
- No cross-tenant access in automated tests.
- No production-critical in-memory persistence.
- No unconnected campaign worker or placeholder dialer represented as production-ready.
- No duplicate calls or duplicate billing from retried requests/callbacks in tested scenarios.
- All core migrations apply successfully.
- Backend tests and frontend build pass.
- Worker starts and processes a controlled test job.
- Deployment configuration and environment documentation are complete.

If a live provider cannot be tested due to missing credentials, clearly report the exact untested integration and provide a sandbox test procedure. Do not mark it as fully verified.

## 19. DevOps, deployment, and environment configuration

Prepare a production deployment suitable for the repository's existing stack:
- Separate development, staging, and production configuration.
- Docker images/builds with pinned dependencies and non-root runtime users where practical.
- Health checks and graceful shutdown.
- Secure environment variable handling.
- Database migrations as a controlled deployment step.
- Redis/queue service configuration and persistence where required.
- Worker and scheduler processes deployed separately from API processes where appropriate.
- Reverse proxy/TLS configuration.
- Static frontend build and secure API configuration.
- Centralized logs and monitoring integration.
- Backup and restore runbook.
- Rollback procedure.

Create/update `.env.example` with variable names, descriptions, and safe placeholders only. Never include real secrets. Validate required configuration at startup and fail with clear, non-secret error messages.

Document exact commands for local development, tests, migrations, worker startup, production build, and deployment. Avoid commands that overwrite user data or destroy existing services without explicit confirmation.

## 20. Documentation deliverables

Update the repository documentation with:

1. `README.md` — product overview, architecture, prerequisites, quick start, and links to detailed docs.
2. `docs/ARCHITECTURE.md` — components, data flow, tenant boundaries, call lifecycle, and provider topology.
3. `docs/LOCAL_DEVELOPMENT.md` — local setup and test commands.
4. `docs/ENVIRONMENT.md` — every environment variable and provider prerequisite.
5. `docs/TELEPHONY.md` — inbound/outbound call setup, LiveKit SIP, provider limitations, callbacks, and troubleshooting.
6. `docs/CAMPAIGNS.md` — queue/worker architecture, scheduling, retries, compliance controls, and recovery.
7. `docs/SECURITY.md` — threat model, tenant isolation, secrets, webhook security, data retention, and incident response.
8. `docs/DEPLOYMENT.md` — staging/production deployment, migrations, monitoring, backups, and rollback.
9. `docs/API.md` or generated OpenAPI documentation — accurate API usage and authentication.
10. `IMPLEMENTATION_STATUS.md` — completed items, test evidence, known gaps, and external setup still needed.

## 21. Required implementation phases

Execute in this order, adjusting only when repository dependencies require it:

### Phase 0 — Baseline and audit
- Inspect repository and run existing tests/builds.
- Map critical user journeys and actual call paths.
- Identify broken, incomplete, disconnected, or unsafe features.
- Record baseline failures before changing code.

### Phase 1 — Foundation and tenant security
- Establish tenant context and authorization helpers.
- Fix tenant schema, constraints, RLS, and service-role access patterns.
- Harden authentication, roles, and audit logging.
- Add cross-tenant tests.

### Phase 2 — Core CRM and agent management
- Complete contacts/leads and imports.
- Complete agent CRUD/configuration/versioning.
- Connect frontend forms to real backend persistence.

### Phase 3 — Telephony and call lifecycle
- Harden inbound/outbound provider adapters.
- Verify LiveKit SIP dispatch and agent association.
- Persist call lifecycle and callbacks idempotently.
- Add controlled sandbox/test-call workflow.

### Phase 4 — Durable campaigns
- Implement durable queue, scheduler, worker registration, production dial function, retries, and recovery.
- Verify full campaign-to-provider path.

### Phase 5 — Calls, recordings, transcripts, and analytics
- Complete call details, secure media access, summaries, and accurate reporting.

### Phase 6 — API, webhooks, and integrations
- Persist API keys and webhook endpoints.
- Add scopes, signatures, retries, delivery history, and SSRF defenses.

### Phase 7 — Billing and plans
- Add metering, atomic credit reservations, settlement, ledger, and plan enforcement.

### Phase 8 — Admin/customer UX completion
- Complete platform admin and customer CRM journeys.
- Remove dead controls and placeholder screens.

### Phase 9 — Hardening and release
- Run full test suite, security review, load-oriented checks, migration validation, and frontend production build.
- Complete operational documentation and deployment runbooks.
- Produce final release assessment with verified items and remaining external dependencies.

## 22. Final response required from the coding agent

At the end, provide a concise but evidence-based report containing:

1. What was implemented, grouped by phase.
2. Important files and migrations changed.
3. Commands/tests/builds executed and their actual results.
4. Verified end-to-end workflows.
5. Security and tenant-isolation test results.
6. Any features that remain incomplete or only partially implemented.
7. External credentials, provider settings, DNS, phone-number routing, or account actions still required.
8. Exact local run and deployment commands.
9. Risks that must be resolved before real customers or live outbound calls are enabled.

Never say “production ready” solely because code was generated. Use one of these honest statuses:
- **Verified for release:** all defined release gates passed.
- **Conditionally ready:** code gates passed, but named external provider/account setup remains.
- **Not ready:** one or more critical release gates failed or remain unverified.

---

## Execution instruction

Begin with **Phase 0**. Inspect the repository and report the actual architecture and baseline test status briefly, then proceed to implementation. Do not stop after producing a plan. Continue through the phases, making focused changes and running tests after each meaningful group. Preserve working functionality, avoid destructive operations, and ask for clarification only when a decision genuinely cannot be made safely from the repository or existing configuration.
