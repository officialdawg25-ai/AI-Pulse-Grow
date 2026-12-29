# Phase 5 — Human approval and controlled execution

**Status: approval request and decision recording deployed; external execution remains disabled.**

## Implemented
- Authenticated `approval-control` Edge Function.
- Workspace membership is checked for every request.
- Only workspace owners and admins can approve or reject a request.
- Supported categories include messages, publication, campaign launch, budget changes, price commitments, contracts and data exports.
- Approval payloads are canonicalised and SHA-256 hashed server-side.
- Decision flow verifies the stored payload hash, pending status and expiry before recording the decision.
- Request and decision events are written to the workspace audit ledger.
- UI displays the proposed action payload and provides request, approve and reject workflows.

## Important boundary
An approval is a decision record—not permission for the system to execute an action automatically. Email, social publishing, ad platform spend, financial changes, contracts and exports still require separately implemented executors, provider permissions, idempotency controls and their own final pre-flight checks.

No external message has been sent, no post has been published, no campaign has been launched and no payment or financial commitment has been made by this phase.
