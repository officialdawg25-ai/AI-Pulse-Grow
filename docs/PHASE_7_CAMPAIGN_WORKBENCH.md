# Phase 7 — Campaign planning and creative delivery

**Status: campaign and creative draft workbench implemented; external media activation remains disabled.**

## Implemented
- Campaign planning captures objective, audience, channels, offer, creative brief, measurement plan and a ZAR planning budget.
- Campaigns are saved as drafts in the tenant workspace.
- Creative assets can be drafted for social posts, ad copy, email, landing pages, video scripts and creative briefs.
- Assets are related to campaigns with a composite tenant-aware foreign key.
- Campaign assets have row-level policies for member access and creator/admin updates.
- Exact creative payloads can be submitted to the approval register through the approval-control Edge Function.

## Not enabled
- No Meta, Google, TikTok, LinkedIn or other ad account is connected.
- No campaign is published or launched; no ad spend occurs.
- No scheduling, delivery, automated optimisation or performance attribution is claimed.
- Approval records do not publish assets; a separate provider executor and final human-confirmed action are still required.
