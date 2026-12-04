# AI Pulse Grow — gated implementation roadmap

Every phase must end with an evidence-based audit, automated tests, security review and explicit acceptance criteria. A phase is not complete because a UI exists.

## Phase 1 — Foundation and verified baseline
**Status:** Complete for repository and connected-account discovery; documentation committed on `foundation/phase-1-platform-baseline`. Application/runtime implementation has not started.

Deliverables:
- verified repository, infrastructure and permissions inventory;
- target architecture and operating contracts;
- decision log and known blockers;
- isolated development branch and safe change process.

Exit gate:
- repository baseline is committed and readable;
- all external resources are either verified or clearly marked blocked;
- no unrelated venture infrastructure is modified.

## Phase 2 — Platform and tenant foundation
Deliverables:
- identify/activate the correct AI Pulse Grow database project (no new paid project without cost review);
- schema and migration strategy;
- tenant/workspace membership and role model;
- RLS policies, server-side authorisation and audit log;
- secret/configuration boundaries;
- initial app shell and health/diagnostic endpoints.

Exit gate:
- cross-tenant isolation tests pass;
- unauthorised access tests pass;
- migration replay and rollback strategy verified;
- no privileged secret is exposed to a browser bundle.

## Phase 3 — Business DNA and source intelligence
Deliverables:
- structured intake and evidence capture;
- source provenance, confidence, freshness and conflict handling;
- versioned Business DNA;
- secure document/asset ingestion;
- retrieval limited to authorised tenant material.

Exit gate:
- source-to-fact traceability demonstrated;
- unknowns remain unknown;
- tenant-isolation and deletion/retention tests pass.

## Phase 4 — Pulse Intelligence and model gateway
Deliverables:
- provider-neutral model adapter;
- initial Claude provider integration after key and spend limit are configured;
- task/model allowlists and routing;
- token/cost metering, budget guardrails and prompt versioning;
- evaluation suite and quality review.

Exit gate:
- model calls are server-side;
- budget exhaustion blocks billable calls;
- provider failures and timeouts are handled;
- evaluations meet defined task-specific thresholds.

## Phase 5 — Executive orchestration and specialist agents
Deliverables:
- executive orchestrator;
- scoped specialist agent contracts and tool permissions;
- task queue, state machine, retries and idempotency;
- agent memory with tenant scope, provenance and retention;
- human approval centre.

Exit gate:
- every agent action is attributable;
- no agent can self-escalate privileges;
- approvals bind to exact action payloads;
- prohibited actions are blocked in tests.

## Phase 6 — Commercial growth engine
Deliverables:
- prospect research and qualification;
- pipeline and customer lifecycle;
- strategy, experiment and campaign planning;
- proposal/quotation drafting;
- controlled outreach and client onboarding.

Exit gate:
- real source-backed leads only;
- consent, suppression and opt-out controls work;
- no message, contract, price commitment or paid campaign is sent/launched without required approval.

## Phase 7 — Delivery, analytics and adaptive growth
Deliverables:
- client delivery plans and task ownership;
- analytics instrumentation and source reconciliation;
- baseline, KPI and experiment tracking;
- margin/cost reporting;
- periodic strategy review and evidence-led iteration.

Exit gate:
- outputs and business outcomes are clearly separated;
- reports disclose data coverage and attribution limits;
- no synthetic customer or performance data is represented as real.

## Phase 8 — Controlled integrations and scale
Deliverables:
- WhatsApp and approved workspace integrations;
- CRM/advertising/analytics connectors as validated;
- caching, queues, rate limits and capacity controls;
- disaster recovery, retention and incident response;
- load, security and cost tests.

Exit gate:
- each integration has verified permissions and revocation;
- scale behaviour is measured;
- cost per tenant/task is observable;
- incident and recovery procedures are tested.

## Phase 9 — Noctra Hours integration
AI Pulse Grow may become a qualified client-acquisition and growth channel for Noctra Hours. Integration must preserve separate company identity, tenant boundaries, finances, customer agreements and technical delivery responsibilities. Shared services must be explicit and auditable.

## Phase 10 — Orion Ventures integration
Only after AI Pulse Grow and the Noctra integration pass their acceptance gates should the group-level operating system be connected. Orion receives authorised portfolio-level reporting and controls; it does not collapse subsidiary identities, customer data, finances or permissions into one shared tenant.

## Change-control rules

- Work on a feature branch; do not commit directly to `main` during foundation work.
- Inspect before modifying; preserve any newly discovered existing system.
- No destructive production changes without explicit approval.
- No fabricated records, metrics, testimonials, customer logos, integration status or success states.
- Mark findings `VERIFIED`, `PARTIAL`, `INFERRED`, `PROPOSED` or `BLOCKED`.
- Run build, tests, static checks, dependency/security review and visual inspection where applicable.
- Record commands, outcomes and limitations. Never report a test as passed unless it was run.
