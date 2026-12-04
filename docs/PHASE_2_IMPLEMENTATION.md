# Phase 2 — Platform and tenant foundation

**Database status: APPLIED.** The remote Supabase project accepted the migration `phase_2_tenant_platform_foundation` and a follow-up bootstrap visibility policy. The public schema now contains 16 AI Pulse Grow application tables, each with RLS enabled. The initial AI budget policy defaults to zero USD and hard-stop enabled.

**Frontend status: source authored on the foundation branch.** React/Vite application shell includes authentication, first-owner workspace bootstrap, Business DNA, growth-plan drafts, prospect records, campaign drafts, AI task queue, measurements, approvals and settings. It does not fabricate records or claim live provider connections.

## Security notes
- Tenant data is scoped through `organization_members` RLS predicates.
- Owner bootstrap permits only self-membership as owner in a workspace the user created.
- Anonymous table access is revoked; authenticated users are governed by RLS.
- No service-role key is used in browser code.
- External execution, invitations, provider configuration and AI task processing are not enabled in this phase.

## Verification and limitations
- Supabase table inspection confirmed all 16 application tables exist and RLS is enabled.
- The initial migration attempt failed on a composite foreign-key constraint and was corrected before the successful application. The correction added a unique `(id, organization_id)` key to AI tasks.
- A follow-up SELECT policy permits a workspace creator to read their just-created workspace before owner membership is inserted; this is necessary for safe two-step onboarding.
- Application build and browser tests have not yet run in this environment.
- The migration was applied remotely via the Supabase migration tool; a canonical local migration file still needs to be exported and committed before a clean-room replay claim can be made.
- The official uploaded logo is not in the repository tree; the current mark is an explicit temporary typographic placeholder, not the official logo.
- Provider credentials, R2 configuration, custom domain and deployment environment variables are not configured.
