# AI Pulse Grow — target platform architecture

**Status:** Proposed architecture, subject to infrastructure and provider verification.  
**Purpose:** Build an AI-native growth company that performs accountable business work, not a generic marketing-content generator.

## 1. Business operating model

AI Pulse Grow is intended to operate as a specialist growth and intelligence company with four commercial delivery modes:

- **SaaS:** repeatable intelligence, planning, workflow and reporting capabilities.
- **Managed services:** human-supervised growth programmes with AI-assisted execution.
- **Implementation:** research, systems integration, analytics instrumentation and workflow digitisation.
- **Enterprise:** governed, multi-team programmes with tailored controls and reporting.

No package, price, guarantee, service level or customer result is considered approved until commercially validated.

## 2. Core operating loop

1. Discover the business and its operating context.
2. Collect source material and establish evidence quality.
3. Build and maintain a Business DNA profile.
4. Diagnose constraints, opportunities and measurable objectives.
5. Generate a prioritised growth strategy with assumptions and confidence.
6. Convert approved strategy into tasks, experiments and channel plans.
7. Execute only actions permitted by the tenant's permissions and approval policy.
8. Measure outcomes against a defined baseline.
9. Learn from results, update hypotheses and propose the next cycle.

Every recommendation should connect to an objective, evidence source, owner, expected measurable outcome, cost/risk and review date.

## 3. Business DNA

Business DNA is a versioned, tenant-scoped business context record. It should capture, where supplied and relevant:

- business identity, locations and operating markets;
- products/services, pricing, margins and delivery capacity;
- target customer segments and buying behaviour;
- positioning, differentiators, competitors and constraints;
- brand voice, approved claims, assets and prohibited claims;
- current acquisition channels, website and conversion paths;
- sales process, fulfilment process and customer experience;
- business goals, baseline metrics and time horizons;
- connected data sources, permissions and consent records.

Each material field must carry provenance: `verified_source`, `client_provided`, `derived`, `hypothesis` or `unknown`. Derived values must retain their method and source references. Conflicting or stale facts must be surfaced rather than silently overwritten.

## 4. Pulse Intelligence

Pulse Intelligence is the proposed intelligence layer, not a claim that a trained proprietary model already exists.

Initial implementation should be a governed intelligence system composed of:
- structured Business DNA;
- source ingestion and normalisation;
- retrieval over tenant-authorised material;
- deterministic calculations for financial and performance metrics;
- specialist analysis prompts/tools;
- experiment and outcome history;
- evaluation datasets and human review;
- provider/model routing behind a stable internal interface.

A proprietary model or fine-tuned model should only be considered when there is sufficient lawful, permissioned, high-quality data and a demonstrated advantage over retrieval and model orchestration.

## 5. Agent hierarchy

A central executive orchestrator decomposes objectives, assigns work and enforces policy. Specialist agents should be modular and callable only for defined scopes:

| Agent role | Responsibility | Default authority |
|---|---|---|
| Executive orchestrator | Objective decomposition, prioritisation, coordination and escalation | Plan and delegate |
| Business intelligence / research | Market, customer, competitor and evidence research | Read and analyse approved sources |
| Strategy | Diagnosis, positioning, growth strategy and experiment design | Recommend |
| Marketing | Channel plans, campaign briefs and content strategy | Draft |
| Creative / content | Produce brand-constrained draft assets and copy | Draft |
| SEO / web performance | Technical/content audits and conversion recommendations | Read and recommend |
| Paid media | Budget scenarios, campaign drafts and performance analysis | Recommend; no spend |
| Sales development | Lead research, qualification and outreach drafts | Draft; no unsolicited send |
| Client success | Onboarding, status summaries, service reviews and renewal preparation | Draft and coordinate |
| Operations | Task orchestration, delivery tracking and quality checks | Execute approved internal tasks |
| Finance operations | Cost allocation, usage tracking, margin and ROI calculations | Read and calculate |
| Legal / compliance support | Flag legal, privacy, advertising and contract risks | Flag and escalate; not legal advice |
| Measurement / analytics | Instrumentation, attribution and outcome reporting | Read and report |

Agent roles are not separate unrestricted autonomous identities. They operate under the authenticated tenant, task scope, policy and audit context. Agents may not grant themselves permissions or bypass approval gates.

## 6. Orchestration and runtime

Target shape, to be finalised after account and product-plan inspection:

- **Web application:** client workspace, internal operations console and approval centre.
- **API/orchestration layer:** authenticated server-side endpoints; Cloudflare Workers are a candidate runtime.
- **Durable asynchronous work:** queues/workflows only where retries, idempotency and task lifetime require them.
- **System of record:** Supabase Postgres is a candidate, subject to identifying and activating the correct project.
- **File/object storage:** select after reviewing actual asset needs, egress, retention and Cloudflare account capabilities.
- **Model gateway:** provider-neutral adapter with policy, routing, timeouts, retries and usage capture.
- **Observability:** structured logs, traces, error reporting, cost and task-level audit events.

Do not introduce a service merely because it is available. Every component needs an owner, purpose, cost model, failure behaviour and exit path.

## 7. Model routing

The initial provider discussed is Claude, accessed server-side through an adapter. This is a proposed initial integration, not yet configured.

The internal model interface should support:
- capability-based selection (reasoning, extraction, classification, generation);
- model allowlists per task and tenant;
- input/output token ceilings;
- per-task and per-tenant budget ceilings;
- timeout, retry and fallback policies;
- prompt/model version tracking;
- redaction and data minimisation;
- provider usage and cost reconciliation.

Fallback must never silently change privacy posture, data residency expectations or quality requirements. If the budget is exhausted or no approved provider is available, the task should stop safely and explain why.

## 8. Client and tenant lifecycle

Prospect → qualified lead → discovery → evidence-backed diagnosis → approved proposal → accepted commercial terms → onboarding → baseline → delivery → review → renewal/close-out.

A client workspace is created only after an authorised onboarding event. No cross-tenant retrieval, search, analytics, vector search or agent memory is permitted. Tenant identity must be established server-side; never trust a client-supplied tenant ID as proof of access.

## 9. Commercial execution lifecycle

Research → lead qualification → outreach draft → human approval → permitted communication → discovery → proposal/quotation draft → human approval → acceptance and contract checks → onboarding → delivery → measurement → renewal.

Contracts, legal commitments, payments, ad spend, public publishing, bulk outreach, material pricing changes and irreversible customer-impacting actions require explicit human approval. Approval must bind to the exact action payload and expire when material details change.

## 10. Measurement and accountability

Separate:
- activity (tasks completed, assets drafted, messages sent);
- output (campaigns launched, pages published, leads processed);
- outcome (qualified pipeline, conversion, revenue, retention, margin);
- causal evidence (attribution method, baseline, experiment design and limitations).

Do not claim revenue impact or causal lift from activity metrics. Every report must show source, date range, coverage, missing data and attribution caveats.

## 11. Integrations

Potential integrations include WhatsApp Business Platform, Google Workspace, website analytics, advertising platforms, CRM and payment systems. Each integration remains disabled until:
- account ownership and API access are verified;
- scopes are least-privilege;
- consent and opt-out paths exist;
- rate limits, spend and send limits are configured;
- webhook authenticity, replay protection and idempotency are implemented;
- errors and revocation are handled.

## 12. Scaling and cost efficiency

Use async processing for long-running work, cache only safe and appropriately scoped results, deduplicate repeated jobs, apply per-tenant quotas, batch provider calls where appropriate, and set retention limits. Do not cache sensitive client data across tenants. Autoscaling and service limits must be based on actual platform capabilities and observed load, not assumed.

## 13. Failure behaviour

- Provider outage: bounded retry, then safe pause and visible failure.
- Budget exhaustion: block new billable model calls.
- Missing evidence: return an explicit unknown or request evidence; do not invent.
- Integration revoked: disable dependent actions and surface degraded capability.
- Approval absent/expired: keep action in pending state.
- Tenant context absent: deny access.
- Duplicate webhook/job: idempotent handling.
- Partial workflow failure: persist completed steps and a recoverable state; do not claim total success.

## 14. Architecture status

All components in this document are **PROPOSED** until implemented, tested and evidenced in the repository and connected environments. The Phase 1 audit is the source of truth for currently verified infrastructure.
