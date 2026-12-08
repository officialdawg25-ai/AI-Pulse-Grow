-- =============================================================================
-- PULSE INTELLIGENCE CORE — PROPOSED SCHEMA (Release 1 foundations)
-- STATUS: PROPOSED. NOT APPLIED TO ANY DATABASE.
--
-- No Supabase project exists for AI Pulse Grow (the only accessible project
-- belongs to an unrelated business and was deliberately not touched). Create a
-- dedicated project, review this file, then apply it as a migration.
--
-- Design principles:
--   * Every business table carries organisation_id; RLS isolates organisations.
--   * Membership + role decide access; helper functions are SECURITY DEFINER
--     with a fixed search_path and are not callable by anon.
--   * Facts carry a knowledge class (verified / owner / ai / unknown).
--   * Consequential actions go through approvals; everything is audit-logged.
--   * AI usage is metered per organisation for allowance and cost control.
-- =============================================================================

create extension if not exists pgcrypto;

create type public.member_role as enum ('owner', 'admin', 'member', 'viewer');
create type public.knowledge_class as enum ('verified', 'owner', 'ai', 'unknown');
create type public.approval_status as enum ('pending', 'approved', 'rejected', 'withdrawn');

-- Organisations ---------------------------------------------------------------
create table public.organisations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 160),
  plan text not null default 'explorer' check (plan in ('explorer','essential','growth','professional','enterprise')),
  ai_credit_allowance integer not null default 50 check (ai_credit_allowance >= 0),
  created_at timestamptz not null default now()
);

create table public.memberships (
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.member_role not null default 'member',
  created_at timestamptz not null default now(),
  primary key (organisation_id, user_id)
);
create index memberships_user_idx on public.memberships (user_id);

-- Access helpers (used by RLS) -------------------------------------------------
create or replace function public.has_org_role(org uuid, min_role public.member_role)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.memberships m
    where m.organisation_id = org
      and m.user_id = (select auth.uid())
      and case min_role
            when 'viewer' then true
            when 'member' then m.role in ('member','admin','owner')
            when 'admin'  then m.role in ('admin','owner')
            when 'owner'  then m.role = 'owner'
          end
  );
$$;
revoke all on function public.has_org_role(uuid, public.member_role) from public, anon;
grant execute on function public.has_org_role(uuid, public.member_role) to authenticated;

-- Business DNA ------------------------------------------------------------------
create table public.dna_facts (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  section text not null,           -- e.g. 'offering', 'segments', 'objectives'
  statement text not null check (char_length(statement) <= 4000),
  knowledge public.knowledge_class not null,
  source_document_id uuid,         -- set for 'verified' facts from documents
  source_note text,                -- e.g. 'owner interview 2026-12-08', URL
  confidence smallint check (confidence between 0 and 100),
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint verified_has_source check (knowledge <> 'verified' or source_document_id is not null or source_note is not null)
);
create index dna_facts_org_idx on public.dna_facts (organisation_id, section);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  storage_path text not null unique,  -- private bucket: <organisation_id>/<uuid>
  filename text not null,
  mime_type text not null,
  size_bytes bigint not null check (size_bytes > 0 and size_bytes <= 26214400),
  uploaded_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create index documents_org_idx on public.documents (organisation_id);
alter table public.dna_facts add constraint dna_facts_doc_fk foreign key (source_document_id) references public.documents(id) on delete set null;

-- Human approvals ---------------------------------------------------------------
create table public.approvals (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  subject_type text not null,     -- 'publish', 'campaign_launch', 'spend', 'account_change'
  subject_ref text not null,
  summary text not null,
  amount_zar numeric(12,2),
  status public.approval_status not null default 'pending',
  requested_by uuid references auth.users(id),
  decided_by uuid references auth.users(id),
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  constraint decision_consistent check ((status = 'pending') = (decided_at is null))
);
create index approvals_org_status_idx on public.approvals (organisation_id, status);

-- Audit log (append-only) --------------------------------------------------------
create table public.audit_log (
  id bigint generated always as identity primary key,
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  actor_id uuid,
  action text not null,
  entity text not null,
  entity_id text,
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index audit_org_time_idx on public.audit_log (organisation_id, created_at desc);

-- AI usage metering ----------------------------------------------------------------
create table public.ai_usage (
  id bigint generated always as identity primary key,
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  user_id uuid references auth.users(id),
  feature text not null,          -- 'business_manager', 'document_analysis', ...
  credits integer not null check (credits > 0),
  input_tokens integer, output_tokens integer,
  cost_usd_micros bigint,         -- provider cost, for margin tracking
  created_at timestamptz not null default now()
);
create index ai_usage_org_time_idx on public.ai_usage (organisation_id, created_at);

-- Row-level security ---------------------------------------------------------------
alter table public.organisations enable row level security;
alter table public.memberships   enable row level security;
alter table public.dna_facts     enable row level security;
alter table public.documents     enable row level security;
alter table public.approvals     enable row level security;
alter table public.audit_log     enable row level security;
alter table public.ai_usage      enable row level security;

create policy org_read on public.organisations for select to authenticated using (public.has_org_role(id, 'viewer'));
create policy org_update on public.organisations for update to authenticated using (public.has_org_role(id, 'owner')) with check (public.has_org_role(id, 'owner'));

create policy mem_read on public.memberships for select to authenticated using (public.has_org_role(organisation_id, 'viewer'));
create policy mem_manage on public.memberships for all to authenticated using (public.has_org_role(organisation_id, 'admin')) with check (public.has_org_role(organisation_id, 'admin'));

create policy dna_read on public.dna_facts for select to authenticated using (public.has_org_role(organisation_id, 'viewer'));
create policy dna_write on public.dna_facts for insert to authenticated with check (public.has_org_role(organisation_id, 'member'));
create policy dna_update on public.dna_facts for update to authenticated using (public.has_org_role(organisation_id, 'member')) with check (public.has_org_role(organisation_id, 'member'));
create policy dna_delete on public.dna_facts for delete to authenticated using (public.has_org_role(organisation_id, 'admin'));

create policy doc_read on public.documents for select to authenticated using (public.has_org_role(organisation_id, 'viewer'));
create policy doc_write on public.documents for insert to authenticated with check (public.has_org_role(organisation_id, 'member'));
create policy doc_delete on public.documents for delete to authenticated using (public.has_org_role(organisation_id, 'admin'));

create policy appr_read on public.approvals for select to authenticated using (public.has_org_role(organisation_id, 'viewer'));
create policy appr_request on public.approvals for insert to authenticated
  with check (public.has_org_role(organisation_id, 'member') and status = 'pending' and requested_by = (select auth.uid()));
-- Only owners/admins decide; deciding records who decided.
create policy appr_decide on public.approvals for update to authenticated
  using (public.has_org_role(organisation_id, 'admin'))
  with check (public.has_org_role(organisation_id, 'admin') and decided_by = (select auth.uid()));

-- Audit log and AI usage: readable by admins; written only by server-side code
-- (service role bypasses RLS). No insert/update/delete policies for clients.
create policy audit_read on public.audit_log for select to authenticated using (public.has_org_role(organisation_id, 'admin'));
create policy usage_read on public.ai_usage for select to authenticated using (public.has_org_role(organisation_id, 'admin'));

-- Storage: private bucket, path prefix = organisation id
insert into storage.buckets (id, name, public) values ('org-documents', 'org-documents', false) on conflict do nothing;
create policy "org docs read" on storage.objects for select to authenticated
  using (bucket_id = 'org-documents' and public.has_org_role(((storage.foldername(name))[1])::uuid, 'viewer'));
create policy "org docs write" on storage.objects for insert to authenticated
  with check (bucket_id = 'org-documents' and public.has_org_role(((storage.foldername(name))[1])::uuid, 'member'));

-- Monthly usage view for allowance checks and cost/margin reporting
create view public.ai_usage_monthly with (security_invoker = true) as
  select organisation_id, date_trunc('month', created_at) as month,
         sum(credits) as credits, sum(cost_usd_micros) as cost_usd_micros
  from public.ai_usage group by 1, 2;
