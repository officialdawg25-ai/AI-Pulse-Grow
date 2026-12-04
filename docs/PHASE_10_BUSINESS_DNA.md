# Phase 10 — Business DNA evidence and verification

**Status: source-linked fact capture and reviewer sign-off deployed.**

## Implemented
- Business facts are linked to a source record in the same workspace.
- New facts are always inserted as `unverified`; authenticated members cannot insert verified facts or update verification state directly.
- Only workspace owners/admins can verify or dispute facts through the authenticated `business-dna-control` Edge Function.
- Database constraints require a source reference and reviewer identity for a verified fact.
- Business profile verification requires at least one verified fact and a reviewer note; the database records reviewer and timestamp.
- Pulse Intelligence receives only facts whose verification status is `verified`. Owner-entered profile fields are labelled unverified until profile sign-off.
- Verification and dispute events are written to the audit ledger.

## Source review limitation
The source library stores private documents and can fetch one authorised public HTTPS page into private text storage. It does not extract PDF/Office documents or crawl links. A reviewer must inspect the original document or fetched website text before verifying a fact. The system does not claim that raw source content was automatically analysed by AI.

## Outreach control
The Prospect CRM can now submit an exact message and recipient for approval. The approval service requires a same-workspace prospect, documented consent and a contact method. This only records an approval request; no message is sent.
