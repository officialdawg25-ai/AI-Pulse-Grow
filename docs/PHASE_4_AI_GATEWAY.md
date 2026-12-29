# Phase 4 — Governed AI gateway and specialist registry

**Status: backend orchestration deployed; model execution intentionally gated.**

## Implemented
- Specialist registry for Business Intelligence, Market Research, Growth Strategy, Creative/Content, SEO, Paid Media Planning and Measurement/Attribution.
- Deterministic executive orchestrator routes task types to the appropriate specialist.
- Authenticated Supabase Edge Function validates user identity, task ownership and workspace membership.
- Only verified Business DNA facts are passed as verified context. Business profile fields are labelled owner-provided/unverified unless explicitly verified.
- Anthropic Messages API adapter uses a server-side key and a configured model identifier.
- Structured tool output is required for findings, recommendations, assumptions, evidence gaps and next steps.
- Output is stored with task, specialist run, token usage and audit event records.
- No external execution tools are available to the specialist agents.

## Spend protection
- Workspace budgets are hard-stop enabled by default and start at USD 0.
- A database reservation function locks the workspace budget row and reserves a conservative maximum estimated cost before a model generation call.
- Reservations are unique per task, preventing repeat execution of the same task.
- Actual token usage and cost are settled into the usage ledger.
- If the provider outcome is uncertain, the reservation is retained for reconciliation instead of silently releasing the amount.
- Pricing is not hardcoded. Provider input/output USD-per-million-token rates must be configured from the current provider pricing schedule before execution is enabled.

## Required server-side configuration
- `ANTHROPIC_API_KEY`
- `ANTHROPIC_MODEL`
- `ANTHROPIC_INPUT_USD_PER_MTOK`
- `ANTHROPIC_OUTPUT_USD_PER_MTOK`
- Optional caps: `ANTHROPIC_MAX_OUTPUT_TOKENS`, `ANTHROPIC_MAX_INPUT_TOKENS`

No provider credential or non-zero budget has been configured. The Edge Function returns a not-configured or budget hard-stop response until those values are deliberately supplied. No model call has been made.

## Limitations
- The current orchestrator delegates one specialist per task; multi-agent collaboration and evaluation loops are not yet implemented.
- Source content extraction and retrieval are not yet available; the agent receives the owner-entered Business DNA profile and verified facts only.
- Provider pricing values must be verified and configured by an authorised owner. A budget ceiling is not a promise of exact spend or provider billing.
- A live end-to-end model run has not been tested because no provider key or spend limit has been supplied.
