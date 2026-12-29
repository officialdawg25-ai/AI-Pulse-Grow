# Phase 8 — Prospect CRM and consent controls

**Status: prospect records and outreach approval gates implemented. No outreach execution exists.**

## Implemented
- Prospect CRM records company, website, contact name, email, phone, source, qualification status and internal notes.
- Consent status is explicit: unknown, consented, legitimate-interest review, opted out or suppressed.
- Marking a prospect as consented requires a recorded evidence description and timestamp.
- Prospect rows are tenant-isolated and editable by their creator.
- The approval-control Edge Function blocks `send_message` approval requests unless the same-workspace prospect has documented consent and at least one contact method.
- Legitimate-interest review, unknown, opted-out and suppressed records cannot pass the outreach approval gate.

## Boundaries
- This is a consent-recording control, not legal advice or a determination that consent is valid under POPIA or other applicable law.
- No email/SMS/WhatsApp provider is connected and no message is sent.
- Consent evidence is owner-entered and must be genuine, accurate and retained according to the applicable retention policy.
