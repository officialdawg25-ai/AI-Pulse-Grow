# AI Pulse Grow — decision log

This log records decisions and constraints established during the initial repository and connected-infrastructure audit. Proposed decisions are not evidence of implementation.

| ID | Decision / finding | Status | Rationale / next action |
|---|---|---|---|
| D-001 | Preserve the existing repository and work on a dedicated feature branch. | VERIFIED / ADOPTED | The repository was effectively empty; baseline work is isolated on `foundation/phase-1-platform-baseline`. |
| D-002 | Do not treat the inactive Supabase project as production until its intended use is confirmed. | BLOCKED | The AI Pulse Grow organization lists one inactive project with an Ocean Breeze-related name. Confirm ownership and purpose, then inspect only after it is healthy. |
| D-003 | Do not create or modify Cloudflare resources for AI Pulse Grow until the deployment design and account constraints are checked. | ADOPTED | No AI Pulse Grow Pages project or Worker was found in the connected account-level listings. |
| D-004 | Use a provider-neutral model gateway; Claude is the proposed initial provider, not yet configured. | PROPOSED | Keeps routing, cost limits and future provider changes independent of business logic. Verify key, account, privacy terms and spend ceiling before enabling calls. |
| D-005 | Enforce tenant isolation, server-side authorisation, auditability and human approval for consequential external actions. | REQUIRED DESIGN CONSTRAINT | Prevents cross-client data exposure and unauthorised messages, publication, spend or commitments. |
| D-006 | Treat Pulse Intelligence as a governed intelligence system first; do not claim a proprietary trained model exists. | REQUIRED DESIGN CONSTRAINT | Start with evidence-backed Business DNA, retrieval, deterministic metrics, specialist analysis and evaluation. Consider training only when data and measurable benefit justify it. |
| D-007 | Integrate Noctra Hours only after AI Pulse Grow's commercial and operational gates; integrate Orion Ventures after both subsidiaries' gates. | ADOPTED ROADMAP | Preserves separate entities, customer data, finances and responsibilities. |
| D-008 | Do not invent brand assets, customer data, case studies, metrics, prices or integration status. | REQUIRED DESIGN CONSTRAINT | Use verified source material and clearly label unknowns, hypotheses and proposed values. |
