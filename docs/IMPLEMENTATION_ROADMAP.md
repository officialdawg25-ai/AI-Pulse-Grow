# AI Pulse Grow — implementation roadmap and release gates

The first thirteen foundation phases have been implemented on `foundation/phase-1-platform-baseline`. Production remains on `main`; this branch is available for review through PR #1. “Implemented” below means code/schema/deployment exists, not that every external workflow has been live-tested.

## Phase 1 — Verified baseline
**Status: complete.** Repository, connected GitHub/Supabase/Cloudflare accounts, permissions, project identity and known blockers audited. No unrelated venture resources were modified.

## Phase 2 — Platform and tenant foundation
**Status: implemented; adversarial isolation tests still required.** Multi-tenant schema, owner bootstrap, role model, RLS on all 18 public tables, audit events, canonical clean-project migration, frontend shell and CI.

## Phase 3 — Business DNA and source intelligence
**Status: partially implemented.** Private R2 document storage, authenticated downloads, bounded one-page public HTTPS text extraction, source-linked facts and human verification. PDF/Office parsing, OCR, multi-page crawling, embeddings, semantic retrieval, retention lifecycle and malware scanning remain pending.

## Phase 4 — Pulse Intelligence and model gateway
**Status: backend deployed; live calls gated.** Anthropic adapter, 12-role registry, structured output, usage ledger, atomic budget reservation/settlement and hard stop. A provider key, model ID, verified current pricing and a non-zero workspace budget have not been configured. No live model call has been made.

## Phase 5 — Human approvals and controlled actions
**Status: approval controls implemented; external executors pending.** Immutable action-payload hash, owner/admin decisions and audit trail. Approval is a decision record only; it does not send, publish, spend, export or sign.

## Phase 6 — Commercial growth engine
**Status: core planning workflows implemented.** Prospect CRM, qualification, consent evidence, outreach approval checks, campaign planning and creative drafts. No email/SMS/WhatsApp, CRM, social or ad platform is connected.

## Phase 7 — Measurement and adaptive growth
**Status: measurement register implemented.** Owner-reported metric observations feed analytics/reporting tasks with attribution caveats. Automatic analytics collection, source reconciliation, client reporting exports and outcome attribution remain pending.

## Phase 8 — Controlled integrations and scale
**Status: pending.** Integrations require owner-authorised credentials, scopes, cost review, idempotency, revocation and action-specific approvals. Rate limiting, quotas, retention, disaster recovery, load tests and incident exercises remain required.

## Phase 9 — Noctra Hours integration
**Status: not started.** Any future shared acquisition/delivery workflow must preserve separate company identity, tenant boundaries, finances, contracts, customer data and permissions.

## Phase 10 — Orion Ventures integration
**Status: not started.** Orion may receive authorised portfolio-level reporting only after subsidiary controls are accepted. It must not collapse subsidiary identities, customer data, finances or permissions into a shared tenant.

## Additional release-readiness phases

### Phase 11 — Production identity and brand
Restore the official AI Pulse Grow logo and exact slogan, configure the approved domain, Supabase Auth Site URL/Redirect URLs and authorised SMTP provider, and complete a visual/accessibility review.

### Phase 12 — End-to-end validation
Run authenticated workspace creation, tenant-isolation tests, source upload/download/website-fetch smoke tests, Business DNA verification, budget-hard-stop tests, provider failure/reconciliation tests and approval permission tests. Record evidence and failures.

### Phase 13 — Provider activation and agent evaluation
Configure the approved model key, model ID, current pricing and explicit budget cap. Run task-specific evaluations, red-team prompt-injection tests, model-quality checks and cost-per-task measurements before enabling production generation.

### Phase 14 — Multi-agent collaboration
Implement explicit workflow graphs, delegated subtasks, bounded retries, shared task context, evaluation checkpoints and deterministic stop conditions. No parallel agent execution is claimed today.

### Phase 15 — Document intelligence
Add isolated parsers for PDF/Office, OCR where required, chunking, embeddings, provenance and deletion propagation. Raw source content remains untrusted and must never become executable instructions.

### Phase 16 — External execution integrations
Add email, messaging, social publishing, advertising, analytics and CRM integrations individually. Each needs verified scopes, tenant isolation, budget caps, idempotency, revocation, payload-bound approval and a separate post-action receipt.

### Phase 17 — Commercial operations
Add service catalogue/pricing supplied by the owner, proposal and quotation workflow, contracts with legal review, client onboarding, delivery ownership, billing and retention policies. No prices or legal terms are invented.

### Phase 18 — Scale and reliability
Implement per-user/workspace rate limits, quotas, cost-per-tenant reporting, caching, queues, backup/restore, incident response and load testing. Validate actual costs before increasing capacity.

## Non-negotiable change controls
- Keep implementation on a feature branch until review and release gates pass.
- Inspect before modifying; preserve existing systems.
- No destructive production changes without explicit approval.
- No fabricated records, metrics, testimonials, customer logos, integration status or success states.
- Classify findings as `VERIFIED`, `PARTIAL`, `INFERRED`, `PROPOSED` or `BLOCKED`.
- Record tests only when run; visual inspection and authenticated runtime smoke tests are still outstanding.
