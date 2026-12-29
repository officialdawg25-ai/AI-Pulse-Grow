# Security, privacy and autonomy contract

**Status:** Required design constraints; implementation and legal review pending.

## Tenant isolation
- Every client workspace and every business-owned record must have a tenant/workspace boundary.
- Resolve tenant membership and role on the server from the authenticated principal.
- Never authorise from user-editable profile metadata or a client-provided tenant identifier alone.
- Apply RLS to all exposed tables and test access as each role.
- Scope search, retrieval, embeddings, caches, logs, exports and agent memory to the tenant.
- Cross-tenant access is denied by default.

## Authentication and authorisation
- Use one authenticated identity per human operator, with explicit organisation/workspace memberships and roles.
- Store privileged role claims in trusted server-managed metadata or database membership records, not user-editable metadata.
- Apply least privilege to service credentials and integration scopes.
- Never expose Supabase service-role keys, provider API keys or Cloudflare secrets to browser code.
- Use short-lived signed actions for approvals and external side effects.

## Human approval requirements
Require explicit, attributable approval before:
- sending external messages or bulk outreach;
- publishing public content;
- creating or changing paid advertising or budgets;
- making payments, refunds or financial commitments;
- issuing or accepting contractual commitments;
- changing customer-facing prices or guarantees;
- deleting or exporting sensitive customer data;
- executing irreversible or high-impact operations.

An approval record must include actor, timestamp, tenant, action type, exact payload hash, expiry, policy version and execution result. Material payload changes invalidate approval.

## POPIA and privacy
- Define lawful purpose, data minimisation, transparency, retention and deletion for each data category.
- Capture consent and communication preferences where required.
- Maintain suppression/opt-out records and honour them across connected channels.
- Provide appropriate access, correction, export and deletion workflows.
- Treat uploaded documents, personal information and model prompts as confidential tenant data.
- Review operator roles, subprocessors, cross-border processing and incident response before production.
- Do not claim POPIA compliance solely because technical controls exist; obtain appropriate legal/privacy review.

## Model and agent governance
- Agents are scoped software processes, not autonomous administrators.
- Tool allowlists and policy checks must run server-side before every consequential tool call.
- No agent may alter its own role, permissions, budget or approval policy.
- Keep model/provider, model version, prompt version, input/output usage and task outcome metadata.
- Redact unnecessary personal or confidential data before model calls.
- Respect provider retention, training and data-processing settings after verification.
- Use evaluation and human review for high-impact or customer-facing outputs.

## Financial and usage controls
- Set global, per-tenant, per-provider and per-task limits.
- Track estimated and reconciled costs; stop billable calls when hard limits are reached.
- Require approval for budget increases.
- Do not equate provider token estimates with final invoices; reconcile actual usage.
- Track service delivery cost and gross margin separately from client media spend.

## Auditability and operations
- Record authentication, authorisation decisions, approvals, agent actions, integrations, model calls, cost events and data exports.
- Protect logs from tenant access and accidental secret disclosure.
- Use idempotency keys and replay protection for webhooks and external actions.
- Define alerting, incident response, backup, restore and disaster recovery before production launch.

## Release gates
No production release until tenant isolation, RLS, role tests, approval enforcement, secret scanning, dependency checks, cost-limit tests, privacy review and rollback readiness have been evidenced.
