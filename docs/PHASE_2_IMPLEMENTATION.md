# Phase 2 — Platform and tenant foundation

**Database: APPLIED.** Supabase accepted the tenant foundation migration and subsequent policy hardening migrations. The public schema contains 16 AI Pulse Grow application tables, all with RLS enabled. The monthly AI budget defaults to USD 0 with hard-stop enabled.

**Frontend: source committed.** React/Vite workspace includes authentication, first-owner bootstrap, Business DNA, growth-plan drafts, prospect records, campaign drafts, AI task queue, measurement, approvals and settings. It does not fabricate records or claim live provider connections.

**Backend gate: deployed.** The authenticated `pulse-intelligence` Edge Function is active with JWT verification enabled. It validates the caller, task ownership, workspace membership and current-month budget before provider access. It intentionally returns a blocked/not-configured response; it does not call Claude or spend money.

## Security controls
- Tenant predicates explicitly qualify the outer table's `organization_id`.
- Workspace bootstrap permits only self-membership as owner in a workspace created by that user.
- Anonymous table access is revoked; authenticated access is governed by RLS.
- Business DNA updates are limited to a profile creator or workspace admin and cannot mark it verified.
- AI task execution and approval decisions are not writable from the browser.
- The pre-existing public `rls_auto_enable()` event-trigger function has direct EXECUTE grants revoked for API roles; the event trigger itself remains in place.
- No service-role key is included in browser code.

## Verification and limitations
- Supabase table inspection confirmed all 16 application tables exist and RLS is enabled.
- RLS policy definitions were inspected in `pg_policies`; tenant references are explicitly qualified.
- Supabase security, performance and health issue checks returned no findings at the final check.
- The first migration attempt failed on a composite foreign-key constraint and was corrected before the successful application.
- GitHub Actions CI passed for commit `b9a78312eeb29ad95b77bd85a7c25e47dd5eec30`: dependency installation, TypeScript typecheck and Vite production build all completed successfully.
- Remote migrations were applied via Supabase MCP. A canonical baseline migration was exported from the live catalog and committed at `supabase/migrations/20261204120000_canonical_platform_baseline.sql`. It is a clean-project baseline, not a migration to reapply to the already-provisioned live project. The pre-existing `public.rls_auto_enable()` permission hardening is environment-specific and documented separately.
- The official logo asset is not in the repository tree; the current typographic mark is a temporary placeholder, not the official logo.
- Supabase project URL and publishable key are configured as public frontend build variables in Cloudflare Pages. Provider credentials, R2 and a custom domain are not configured.
- No AI model calls, outreach, publication, paid campaigns, billing or customer-facing automation are active.
