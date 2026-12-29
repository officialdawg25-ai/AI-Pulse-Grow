-- AI Pulse Grow canonical baseline generated from verified live schema.
-- Target: clean Supabase PostgreSQL 17 project only. Do not reapply to provisioned production.
begin;
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
set search_path = public, extensions;

CREATE TABLE public.profiles (
  user_id uuid NOT NULL,
  display_name text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT profiles_pkey PRIMARY KEY (user_id),
  CONSTRAINT profiles_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

CREATE TABLE public.organizations (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  name text NOT NULL,
  slug text NOT NULL,
  created_by uuid NOT NULL,
  status text DEFAULT 'active'::text NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT organizations_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE RESTRICT,
  CONSTRAINT organizations_id_created_by_key UNIQUE (id, created_by),
  CONSTRAINT organizations_name_check CHECK (((char_length(TRIM(BOTH FROM name)) >= 2) AND (char_length(TRIM(BOTH FROM name)) <= 120))),
  CONSTRAINT organizations_pkey PRIMARY KEY (id),
  CONSTRAINT organizations_slug_check CHECK ((slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'::text)),
  CONSTRAINT organizations_slug_key UNIQUE (slug),
  CONSTRAINT organizations_status_check CHECK ((status = ANY (ARRAY['active'::text, 'suspended'::text, 'archived'::text])))
);

CREATE TABLE public.organization_members (
  organization_id uuid NOT NULL,
  user_id uuid NOT NULL,
  role text NOT NULL,
  invited_by uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT organization_members_invited_by_fkey FOREIGN KEY (invited_by) REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT organization_members_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT organization_members_pkey PRIMARY KEY (organization_id, user_id),
  CONSTRAINT organization_members_role_check CHECK ((role = ANY (ARRAY['owner'::text, 'admin'::text, 'strategist'::text, 'operator'::text, 'analyst'::text, 'viewer'::text]))),
  CONSTRAINT organization_members_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

CREATE TABLE public.business_profiles (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  organization_id uuid NOT NULL,
  business_name text NOT NULL,
  website_url text,
  country_code character(2) DEFAULT 'ZA'::bpchar NOT NULL,
  industry text,
  business_stage text,
  business_summary text,
  dna_version integer DEFAULT 1 NOT NULL,
  status text DEFAULT 'incomplete'::text NOT NULL,
  created_by uuid NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  verified_by uuid,
  verified_at timestamp with time zone,
  verification_note text,
  CONSTRAINT business_profiles_business_name_check CHECK (((char_length(TRIM(BOTH FROM business_name)) >= 2) AND (char_length(TRIM(BOTH FROM business_name)) <= 180))),
  CONSTRAINT business_profiles_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE RESTRICT,
  CONSTRAINT business_profiles_dna_version_check CHECK ((dna_version > 0)),
  CONSTRAINT business_profiles_id_organization_id_key UNIQUE (id, organization_id),
  CONSTRAINT business_profiles_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT business_profiles_organization_id_key UNIQUE (organization_id),
  CONSTRAINT business_profiles_pkey PRIMARY KEY (id),
  CONSTRAINT business_profiles_status_check CHECK ((status = ANY (ARRAY['incomplete'::text, 'collecting'::text, 'review_required'::text, 'verified'::text]))),
  CONSTRAINT business_profiles_verified_by_fkey FOREIGN KEY (verified_by) REFERENCES auth.users(id) ON DELETE RESTRICT,
  CONSTRAINT business_profiles_verified_signoff_check CHECK (((status <> 'verified'::text) OR ((verified_by IS NOT NULL) AND (verified_at IS NOT NULL) AND (verification_note IS NOT NULL) AND (char_length(TRIM(BOTH FROM verification_note)) >= 10))))
);

CREATE TABLE public.business_sources (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  organization_id uuid NOT NULL,
  source_type text NOT NULL,
  source_url text,
  storage_provider text DEFAULT 'cloudflare_r2'::text NOT NULL,
  object_key text,
  content_hash text,
  title text,
  ingestion_status text DEFAULT 'pending'::text NOT NULL,
  source_freshness_at timestamp with time zone,
  metadata jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_by uuid NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT business_sources_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE RESTRICT,
  CONSTRAINT business_sources_id_organization_id_key UNIQUE (id, organization_id),
  CONSTRAINT business_sources_ingestion_status_check CHECK ((ingestion_status = ANY (ARRAY['pending'::text, 'processing'::text, 'indexed'::text, 'failed'::text, 'needs_review'::text]))),
  CONSTRAINT business_sources_metadata_check CHECK ((jsonb_typeof(metadata) = 'object'::text)),
  CONSTRAINT business_sources_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT business_sources_pkey PRIMARY KEY (id),
  CONSTRAINT business_sources_source_type_check CHECK ((source_type = ANY (ARRAY['website'::text, 'document'::text, 'manual'::text, 'analytics'::text, 'crm'::text, 'other'::text]))),
  CONSTRAINT business_sources_storage_provider_check CHECK ((storage_provider = ANY (ARRAY['cloudflare_r2'::text, 'external_url'::text, 'none'::text])))
);

CREATE TABLE public.business_facts (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  organization_id uuid NOT NULL,
  business_profile_id uuid NOT NULL,
  source_id uuid,
  fact_key text NOT NULL,
  fact_value jsonb NOT NULL,
  confidence numeric(4,3),
  verification_status text DEFAULT 'unverified'::text NOT NULL,
  observed_at timestamp with time zone,
  verified_by uuid,
  created_by uuid NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT business_facts_business_profile_id_organization_id_fkey FOREIGN KEY (business_profile_id, organization_id) REFERENCES business_profiles(id, organization_id) ON DELETE CASCADE,
  CONSTRAINT business_facts_confidence_check CHECK (((confidence >= (0)::numeric) AND (confidence <= (1)::numeric))),
  CONSTRAINT business_facts_confidence_range_check CHECK (((confidence >= (0)::numeric) AND (confidence <= (1)::numeric))),
  CONSTRAINT business_facts_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE RESTRICT,
  CONSTRAINT business_facts_fact_key_check CHECK (((char_length(TRIM(BOTH FROM fact_key)) >= 1) AND (char_length(TRIM(BOTH FROM fact_key)) <= 120))),
  CONSTRAINT business_facts_key_length_check CHECK (((char_length(TRIM(BOTH FROM fact_key)) >= 1) AND (char_length(TRIM(BOTH FROM fact_key)) <= 120))),
  CONSTRAINT business_facts_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT business_facts_pkey PRIMARY KEY (id),
  CONSTRAINT business_facts_source_id_organization_id_fkey FOREIGN KEY (source_id, organization_id) REFERENCES business_sources(id, organization_id),
  CONSTRAINT business_facts_value_object_check CHECK ((jsonb_typeof(fact_value) = 'object'::text)),
  CONSTRAINT business_facts_verification_status_check CHECK ((verification_status = ANY (ARRAY['unverified'::text, 'verified'::text, 'disputed'::text, 'superseded'::text]))),
  CONSTRAINT business_facts_verified_by_fkey FOREIGN KEY (verified_by) REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT business_facts_verified_requires_source_check CHECK (((verification_status <> 'verified'::text) OR ((source_id IS NOT NULL) AND (verified_by IS NOT NULL))))
);

CREATE TABLE public.growth_plans (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  organization_id uuid NOT NULL,
  title text NOT NULL,
  objective text,
  status text DEFAULT 'draft'::text NOT NULL,
  plan jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_by uuid NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT growth_plans_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE RESTRICT,
  CONSTRAINT growth_plans_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT growth_plans_pkey PRIMARY KEY (id),
  CONSTRAINT growth_plans_plan_check CHECK ((jsonb_typeof(plan) = 'object'::text)),
  CONSTRAINT growth_plans_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'review'::text, 'approved'::text, 'active'::text, 'completed'::text, 'archived'::text]))),
  CONSTRAINT growth_plans_title_check CHECK (((char_length(TRIM(BOTH FROM title)) >= 2) AND (char_length(TRIM(BOTH FROM title)) <= 180)))
);

CREATE TABLE public.prospects (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  organization_id uuid NOT NULL,
  company_name text NOT NULL,
  website_url text,
  contact_name text,
  contact_email text,
  source_url text,
  qualification_status text DEFAULT 'unreviewed'::text NOT NULL,
  consent_status text DEFAULT 'unknown'::text NOT NULL,
  notes text,
  created_by uuid NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  consent_evidence text,
  consent_evidence_recorded_at timestamp with time zone,
  contact_phone text,
  CONSTRAINT prospects_company_name_check CHECK (((char_length(TRIM(BOTH FROM company_name)) >= 2) AND (char_length(TRIM(BOTH FROM company_name)) <= 180))),
  CONSTRAINT prospects_consent_status_check CHECK ((consent_status = ANY (ARRAY['unknown'::text, 'consented'::text, 'legitimate_interest_review'::text, 'opted_out'::text, 'suppressed'::text]))),
  CONSTRAINT prospects_consented_requires_evidence_check CHECK (((consent_status <> 'consented'::text) OR ((consent_evidence IS NOT NULL) AND (char_length(TRIM(BOTH FROM consent_evidence)) >= 5) AND (consent_evidence_recorded_at IS NOT NULL)))),
  CONSTRAINT prospects_contact_phone_length_check CHECK (((contact_phone IS NULL) OR ((char_length(TRIM(BOTH FROM contact_phone)) >= 7) AND (char_length(TRIM(BOTH FROM contact_phone)) <= 30)))),
  CONSTRAINT prospects_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE RESTRICT,
  CONSTRAINT prospects_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT prospects_pkey PRIMARY KEY (id),
  CONSTRAINT prospects_qualification_status_check CHECK ((qualification_status = ANY (ARRAY['unreviewed'::text, 'qualified'::text, 'disqualified'::text, 'needs_research'::text])))
);

CREATE TABLE public.campaigns (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  organization_id uuid NOT NULL,
  name text NOT NULL,
  objective text,
  status text DEFAULT 'draft'::text NOT NULL,
  budget_amount numeric(14,2) DEFAULT 0 NOT NULL,
  currency character(3) DEFAULT 'ZAR'::bpchar NOT NULL,
  plan jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_by uuid NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT campaigns_budget_amount_check CHECK ((budget_amount >= (0)::numeric)),
  CONSTRAINT campaigns_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE RESTRICT,
  CONSTRAINT campaigns_id_organization_id_key UNIQUE (id, organization_id),
  CONSTRAINT campaigns_name_check CHECK (((char_length(TRIM(BOTH FROM name)) >= 2) AND (char_length(TRIM(BOTH FROM name)) <= 180))),
  CONSTRAINT campaigns_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT campaigns_pkey PRIMARY KEY (id),
  CONSTRAINT campaigns_plan_check CHECK ((jsonb_typeof(plan) = 'object'::text)),
  CONSTRAINT campaigns_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'planning'::text, 'review'::text, 'approved'::text, 'paused'::text, 'completed'::text, 'archived'::text])))
);

CREATE TABLE public.campaign_assets (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  organization_id uuid NOT NULL,
  campaign_id uuid NOT NULL,
  asset_type text NOT NULL,
  channel text,
  title text NOT NULL,
  content text NOT NULL,
  status text DEFAULT 'draft'::text NOT NULL,
  metadata jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_by uuid NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT campaign_assets_asset_type_check CHECK ((asset_type = ANY (ARRAY['social_post'::text, 'ad_copy'::text, 'email'::text, 'landing_page'::text, 'video_script'::text, 'creative_brief'::text]))),
  CONSTRAINT campaign_assets_campaign_id_organization_id_fkey FOREIGN KEY (campaign_id, organization_id) REFERENCES campaigns(id, organization_id) ON DELETE CASCADE,
  CONSTRAINT campaign_assets_content_check CHECK (((char_length(content) >= 1) AND (char_length(content) <= 50000))),
  CONSTRAINT campaign_assets_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE RESTRICT,
  CONSTRAINT campaign_assets_metadata_check CHECK ((jsonb_typeof(metadata) = 'object'::text)),
  CONSTRAINT campaign_assets_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT campaign_assets_pkey PRIMARY KEY (id),
  CONSTRAINT campaign_assets_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'review'::text, 'archived'::text]))),
  CONSTRAINT campaign_assets_title_check CHECK (((char_length(TRIM(BOTH FROM title)) >= 2) AND (char_length(TRIM(BOTH FROM title)) <= 180)))
);

CREATE TABLE public.metric_observations (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  organization_id uuid NOT NULL,
  source_name text NOT NULL,
  source_url text,
  metric_name text NOT NULL,
  metric_value numeric,
  metric_unit text,
  period_start date,
  period_end date,
  coverage_note text,
  attribution_note text,
  observed_at timestamp with time zone DEFAULT now() NOT NULL,
  created_by uuid NOT NULL,
  CONSTRAINT metric_observations_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id) ON DELETE RESTRICT,
  CONSTRAINT metric_observations_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT metric_observations_pkey PRIMARY KEY (id)
);

CREATE TABLE public.ai_tasks (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  organization_id uuid NOT NULL,
  requested_by uuid NOT NULL,
  task_type text NOT NULL,
  status text DEFAULT 'queued'::text NOT NULL,
  input jsonb DEFAULT '{}'::jsonb NOT NULL,
  output jsonb,
  provider text,
  model text,
  input_tokens integer,
  output_tokens integer,
  cost_usd numeric(12,6),
  error_code text,
  error_summary text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT ai_tasks_cost_usd_check CHECK (((cost_usd IS NULL) OR (cost_usd >= (0)::numeric))),
  CONSTRAINT ai_tasks_id_organization_id_key UNIQUE (id, organization_id),
  CONSTRAINT ai_tasks_input_check CHECK ((jsonb_typeof(input) = 'object'::text)),
  CONSTRAINT ai_tasks_input_tokens_check CHECK (((input_tokens IS NULL) OR (input_tokens >= 0))),
  CONSTRAINT ai_tasks_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT ai_tasks_output_check CHECK (((output IS NULL) OR (jsonb_typeof(output) = 'object'::text))),
  CONSTRAINT ai_tasks_output_tokens_check CHECK (((output_tokens IS NULL) OR (output_tokens >= 0))),
  CONSTRAINT ai_tasks_pkey PRIMARY KEY (id),
  CONSTRAINT ai_tasks_requested_by_fkey FOREIGN KEY (requested_by) REFERENCES auth.users(id) ON DELETE RESTRICT,
  CONSTRAINT ai_tasks_status_check CHECK ((status = ANY (ARRAY['queued'::text, 'processing'::text, 'awaiting_approval'::text, 'completed'::text, 'failed'::text, 'cancelled'::text]))),
  CONSTRAINT ai_tasks_task_type_check CHECK ((task_type = ANY (ARRAY['business_dna'::text, 'research'::text, 'strategy'::text, 'content'::text, 'seo'::text, 'campaign_plan'::text, 'analytics'::text, 'sales_research'::text, 'other'::text, 'marketing_strategy'::text, 'client_success'::text, 'operations'::text, 'finance'::text, 'compliance'::text, 'customer_retention'::text, 'campaign_review'::text, 'reporting'::text, 'competitor_analysis'::text])))
);

CREATE TABLE public.agent_runs (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  organization_id uuid NOT NULL,
  ai_task_id uuid NOT NULL,
  agent_name text NOT NULL,
  status text DEFAULT 'queued'::text NOT NULL,
  input jsonb DEFAULT '{}'::jsonb NOT NULL,
  output jsonb,
  started_at timestamp with time zone,
  finished_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT agent_runs_ai_task_id_organization_id_fkey FOREIGN KEY (ai_task_id, organization_id) REFERENCES ai_tasks(id, organization_id) ON DELETE CASCADE,
  CONSTRAINT agent_runs_input_check CHECK ((jsonb_typeof(input) = 'object'::text)),
  CONSTRAINT agent_runs_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT agent_runs_output_check CHECK (((output IS NULL) OR (jsonb_typeof(output) = 'object'::text))),
  CONSTRAINT agent_runs_pkey PRIMARY KEY (id),
  CONSTRAINT agent_runs_status_check CHECK ((status = ANY (ARRAY['queued'::text, 'running'::text, 'awaiting_approval'::text, 'completed'::text, 'failed'::text, 'cancelled'::text])))
);

CREATE TABLE public.approval_requests (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  organization_id uuid NOT NULL,
  requested_by uuid NOT NULL,
  action_type text NOT NULL,
  action_payload jsonb NOT NULL,
  payload_sha256 text NOT NULL,
  status text DEFAULT 'pending'::text NOT NULL,
  decided_by uuid,
  decision_note text,
  expires_at timestamp with time zone,
  decided_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT approval_requests_action_payload_check CHECK ((jsonb_typeof(action_payload) = 'object'::text)),
  CONSTRAINT approval_requests_action_type_check CHECK ((action_type = ANY (ARRAY['send_message'::text, 'publish_content'::text, 'launch_campaign'::text, 'change_budget'::text, 'commit_price'::text, 'sign_contract'::text, 'export_data'::text, 'other'::text]))),
  CONSTRAINT approval_requests_decided_by_fkey FOREIGN KEY (decided_by) REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT approval_requests_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT approval_requests_payload_sha256_check CHECK ((payload_sha256 ~ '^[a-f0-9]{64}$'::text)),
  CONSTRAINT approval_requests_pkey PRIMARY KEY (id),
  CONSTRAINT approval_requests_requested_by_fkey FOREIGN KEY (requested_by) REFERENCES auth.users(id) ON DELETE RESTRICT,
  CONSTRAINT approval_requests_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'approved'::text, 'rejected'::text, 'expired'::text, 'cancelled'::text])))
);

CREATE TABLE public.org_ai_budgets (
  organization_id uuid NOT NULL,
  monthly_limit_usd numeric(12,2) DEFAULT 0 NOT NULL,
  alert_threshold_percent integer DEFAULT 70 NOT NULL,
  hard_stop_enabled boolean DEFAULT true NOT NULL,
  updated_by uuid,
  updated_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT org_ai_budgets_alert_threshold_percent_check CHECK (((alert_threshold_percent >= 1) AND (alert_threshold_percent <= 100))),
  CONSTRAINT org_ai_budgets_monthly_limit_usd_check CHECK ((monthly_limit_usd >= (0)::numeric)),
  CONSTRAINT org_ai_budgets_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT org_ai_budgets_pkey PRIMARY KEY (organization_id),
  CONSTRAINT org_ai_budgets_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE TABLE public.ai_usage_events (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  organization_id uuid NOT NULL,
  ai_task_id uuid,
  provider text NOT NULL,
  model text NOT NULL,
  input_tokens integer DEFAULT 0 NOT NULL,
  output_tokens integer DEFAULT 0 NOT NULL,
  cost_usd numeric(12,6) DEFAULT 0 NOT NULL,
  status text NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT ai_usage_events_ai_task_id_organization_id_fkey FOREIGN KEY (ai_task_id, organization_id) REFERENCES ai_tasks(id, organization_id),
  CONSTRAINT ai_usage_events_cost_usd_check CHECK ((cost_usd >= (0)::numeric)),
  CONSTRAINT ai_usage_events_input_tokens_check CHECK ((input_tokens >= 0)),
  CONSTRAINT ai_usage_events_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT ai_usage_events_output_tokens_check CHECK ((output_tokens >= 0)),
  CONSTRAINT ai_usage_events_pkey PRIMARY KEY (id),
  CONSTRAINT ai_usage_events_status_check CHECK ((status = ANY (ARRAY['succeeded'::text, 'failed'::text, 'blocked'::text])))
);

CREATE TABLE public.audit_events (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  organization_id uuid NOT NULL,
  actor_id uuid,
  event_type text NOT NULL,
  resource_type text,
  resource_id uuid,
  event_data jsonb DEFAULT '{}'::jsonb NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT audit_events_actor_id_fkey FOREIGN KEY (actor_id) REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT audit_events_event_data_check CHECK ((jsonb_typeof(event_data) = 'object'::text)),
  CONSTRAINT audit_events_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT audit_events_pkey PRIMARY KEY (id)
);

CREATE TABLE public.ai_usage_reservations (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  organization_id uuid NOT NULL,
  ai_task_id uuid NOT NULL,
  reserved_usd numeric(12,6) NOT NULL,
  status text DEFAULT 'pending'::text NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  settled_at timestamp with time zone,
  CONSTRAINT ai_usage_reservations_ai_task_id_key UNIQUE (ai_task_id),
  CONSTRAINT ai_usage_reservations_ai_task_id_organization_id_fkey FOREIGN KEY (ai_task_id, organization_id) REFERENCES ai_tasks(id, organization_id) ON DELETE CASCADE,
  CONSTRAINT ai_usage_reservations_organization_id_fkey FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  CONSTRAINT ai_usage_reservations_pkey PRIMARY KEY (id),
  CONSTRAINT ai_usage_reservations_reserved_usd_check CHECK ((reserved_usd > (0)::numeric)),
  CONSTRAINT ai_usage_reservations_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'settled'::text, 'released'::text])))
);

CREATE OR REPLACE FUNCTION private.touch_updated_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'pg_catalog'
AS $function$ begin new.updated_at = now(); return new; end; $function$


CREATE OR REPLACE FUNCTION public.reserve_ai_budget(p_organization_id uuid, p_task_id uuid, p_estimated_usd numeric)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public'
AS $function$
declare v_limit numeric(12,2); v_spent numeric(12,6); v_reserved numeric(12,6); v_existing text; v_month_start timestamptz := date_trunc('month',now());
begin
 if p_estimated_usd is null or p_estimated_usd<=0 then return false; end if;
 select monthly_limit_usd into v_limit from public.org_ai_budgets where organization_id=p_organization_id for update;
 if not found or v_limit<=0 then return false; end if;
 select status into v_existing from public.ai_usage_reservations where ai_task_id=p_task_id;
 if found then return false; end if;
 select coalesce(sum(cost_usd),0) into v_spent from public.ai_usage_events where organization_id=p_organization_id and created_at>=v_month_start;
 select coalesce(sum(reserved_usd),0) into v_reserved from public.ai_usage_reservations where organization_id=p_organization_id and status='pending' and created_at>=v_month_start;
 if v_spent+v_reserved+p_estimated_usd>v_limit then return false; end if;
 insert into public.ai_usage_reservations(organization_id,ai_task_id,reserved_usd) values(p_organization_id,p_task_id,p_estimated_usd);
 return true;
end; $function$


CREATE OR REPLACE FUNCTION public.settle_ai_budget(p_organization_id uuid, p_task_id uuid, p_provider text, p_model text, p_input_tokens integer, p_output_tokens integer, p_actual_cost_usd numeric, p_status text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public'
AS $function$
declare
 v_reservation public.ai_usage_reservations%rowtype;
begin
 if p_actual_cost_usd is null or p_actual_cost_usd < 0
    or p_input_tokens is null or p_input_tokens < 0
    or p_output_tokens is null or p_output_tokens < 0
    or p_status not in ('succeeded','failed','blocked') then return false; end if;
 select * into v_reservation from public.ai_usage_reservations
 where ai_task_id=p_task_id and organization_id=p_organization_id for update;
 if not found or v_reservation.status <> 'pending' then return false; end if;
 insert into public.ai_usage_events(organization_id,ai_task_id,provider,model,input_tokens,output_tokens,cost_usd,status)
 values(p_organization_id,p_task_id,p_provider,p_model,p_input_tokens,p_output_tokens,p_actual_cost_usd,p_status);
 update public.ai_usage_reservations
 set status=case when p_status='succeeded' then 'settled' else 'released' end, settled_at=now()
 where id=v_reservation.id;
 return true;
end;
$function$


CREATE INDEX agent_runs_org_task_idx ON public.agent_runs USING btree (organization_id, ai_task_id, created_at);
CREATE INDEX ai_reservations_org_status_idx ON public.ai_usage_reservations USING btree (organization_id, status, created_at DESC);
CREATE INDEX ai_tasks_org_status_idx ON public.ai_tasks USING btree (organization_id, status, created_at DESC);
CREATE INDEX approvals_org_status_idx ON public.approval_requests USING btree (organization_id, status, created_at DESC);
CREATE INDEX audit_org_created_idx ON public.audit_events USING btree (organization_id, created_at DESC);
CREATE INDEX business_facts_org_key_idx ON public.business_facts USING btree (organization_id, fact_key);
CREATE INDEX business_facts_org_status_idx ON public.business_facts USING btree (organization_id, verification_status, created_at DESC);
CREATE INDEX business_sources_org_created_idx ON public.business_sources USING btree (organization_id, created_at DESC);
CREATE INDEX campaign_assets_org_campaign_idx ON public.campaign_assets USING btree (organization_id, campaign_id, created_at DESC);
CREATE INDEX campaign_assets_org_status_idx ON public.campaign_assets USING btree (organization_id, status, created_at DESC);
CREATE INDEX campaigns_org_status_idx ON public.campaigns USING btree (organization_id, status, created_at DESC);
CREATE INDEX growth_plans_org_status_idx ON public.growth_plans USING btree (organization_id, status, created_at DESC);
CREATE INDEX metrics_org_metric_date_idx ON public.metric_observations USING btree (organization_id, metric_name, observed_at DESC);
CREATE INDEX organization_members_user_idx ON public.organization_members USING btree (user_id, organization_id);
CREATE INDEX prospects_org_consent_qualification_idx ON public.prospects USING btree (organization_id, consent_status, qualification_status, created_at DESC);
CREATE INDEX prospects_org_status_idx ON public.prospects USING btree (organization_id, qualification_status, created_at DESC);
CREATE INDEX usage_org_created_idx ON public.ai_usage_events USING btree (organization_id, created_at DESC);

CREATE TRIGGER ai_tasks_touch_updated_at BEFORE UPDATE ON public.ai_tasks FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();
CREATE TRIGGER business_profiles_touch_updated_at BEFORE UPDATE ON public.business_profiles FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();
CREATE TRIGGER set_campaign_assets_updated_at BEFORE UPDATE ON public.campaign_assets FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();
CREATE TRIGGER campaigns_touch_updated_at BEFORE UPDATE ON public.campaigns FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();
CREATE TRIGGER growth_plans_touch_updated_at BEFORE UPDATE ON public.growth_plans FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();
CREATE TRIGGER organizations_touch_updated_at BEFORE UPDATE ON public.organizations FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();
CREATE TRIGGER profiles_touch_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();
CREATE TRIGGER prospects_touch_updated_at BEFORE UPDATE ON public.prospects FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();

ALTER TABLE public.agent_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_usage_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_usage_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approval_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_facts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaign_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.growth_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.metric_observations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.org_ai_budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.prospects ENABLE ROW LEVEL SECURITY;

CREATE POLICY agent_runs_member_select ON public.agent_runs AS permissive FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = agent_runs.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid))))));
CREATE POLICY ai_tasks_member_insert ON public.ai_tasks AS permissive FOR INSERT TO authenticated WITH CHECK (((requested_by = ( SELECT auth.uid() AS uid)) AND (status = 'queued'::text) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = ai_tasks.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)))))));
CREATE POLICY ai_tasks_member_select ON public.ai_tasks AS permissive FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = ai_tasks.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid))))));
CREATE POLICY usage_admin_select ON public.ai_usage_events AS permissive FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = ai_usage_events.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text]))))));
CREATE POLICY ai_reservations_admin_select ON public.ai_usage_reservations AS permissive FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = ai_usage_reservations.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text]))))));
CREATE POLICY approvals_member_insert ON public.approval_requests AS permissive FOR INSERT TO authenticated WITH CHECK (((requested_by = ( SELECT auth.uid() AS uid)) AND (status = 'pending'::text) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = approval_requests.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)))))));
CREATE POLICY approvals_member_select ON public.approval_requests AS permissive FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = approval_requests.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid))))));
CREATE POLICY audit_member_select ON public.audit_events AS permissive FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = audit_events.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid))))));
CREATE POLICY business_facts_member_insert ON public.business_facts AS permissive FOR INSERT TO authenticated WITH CHECK (((created_by = ( SELECT auth.uid() AS uid)) AND (verification_status = 'unverified'::text) AND (verified_by IS NULL) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = business_facts.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)))))));
CREATE POLICY business_facts_member_select ON public.business_facts AS permissive FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = business_facts.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid))))));
CREATE POLICY business_profiles_member_insert ON public.business_profiles AS permissive FOR INSERT TO authenticated WITH CHECK (((created_by = ( SELECT auth.uid() AS uid)) AND (status = ANY (ARRAY['incomplete'::text, 'collecting'::text, 'review_required'::text])) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = business_profiles.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)))))));
CREATE POLICY business_profiles_member_select ON public.business_profiles AS permissive FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = business_profiles.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid))))));
CREATE POLICY business_profiles_member_update ON public.business_profiles AS permissive FOR UPDATE TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = business_profiles.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND ((m.role = ANY (ARRAY['owner'::text, 'admin'::text])) OR (business_profiles.created_by = ( SELECT auth.uid() AS uid))))))) WITH CHECK (((status = ANY (ARRAY['incomplete'::text, 'collecting'::text, 'review_required'::text])) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = business_profiles.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND ((m.role = ANY (ARRAY['owner'::text, 'admin'::text])) OR (business_profiles.created_by = ( SELECT auth.uid() AS uid))))))));
CREATE POLICY business_sources_member_insert ON public.business_sources AS permissive FOR INSERT TO authenticated WITH CHECK (((created_by = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = business_sources.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)))))));
CREATE POLICY business_sources_member_select ON public.business_sources AS permissive FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = business_sources.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid))))));
CREATE POLICY campaign_assets_member_insert ON public.campaign_assets AS permissive FOR INSERT TO authenticated WITH CHECK (((created_by = ( SELECT auth.uid() AS uid)) AND (status = 'draft'::text) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = campaign_assets.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)))))));
CREATE POLICY campaign_assets_member_select ON public.campaign_assets AS permissive FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = campaign_assets.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid))))));
CREATE POLICY campaign_assets_member_update ON public.campaign_assets AS permissive FOR UPDATE TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = campaign_assets.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND ((campaign_assets.created_by = ( SELECT auth.uid() AS uid)) OR (m.role = ANY (ARRAY['owner'::text, 'admin'::text]))))))) WITH CHECK (((status = ANY (ARRAY['draft'::text, 'review'::text, 'archived'::text])) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = campaign_assets.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND ((campaign_assets.created_by = ( SELECT auth.uid() AS uid)) OR (m.role = ANY (ARRAY['owner'::text, 'admin'::text]))))))));
CREATE POLICY campaigns_creator_update_draft ON public.campaigns AS permissive FOR UPDATE TO authenticated USING (((created_by = ( SELECT auth.uid() AS uid)) AND (status = ANY (ARRAY['draft'::text, 'planning'::text, 'review'::text])) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = campaigns.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid))))))) WITH CHECK (((created_by = ( SELECT auth.uid() AS uid)) AND (status = ANY (ARRAY['draft'::text, 'planning'::text, 'review'::text])) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = campaigns.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)))))));
CREATE POLICY campaigns_member_insert ON public.campaigns AS permissive FOR INSERT TO authenticated WITH CHECK (((created_by = ( SELECT auth.uid() AS uid)) AND (status = ANY (ARRAY['draft'::text, 'planning'::text, 'review'::text])) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = campaigns.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)))))));
CREATE POLICY campaigns_member_select ON public.campaigns AS permissive FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = campaigns.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid))))));
CREATE POLICY growth_plans_creator_update ON public.growth_plans AS permissive FOR UPDATE TO authenticated USING (((created_by = ( SELECT auth.uid() AS uid)) AND (status = ANY (ARRAY['draft'::text, 'review'::text])) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = growth_plans.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid))))))) WITH CHECK (((created_by = ( SELECT auth.uid() AS uid)) AND (status = ANY (ARRAY['draft'::text, 'review'::text])) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = growth_plans.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)))))));
CREATE POLICY growth_plans_member_insert ON public.growth_plans AS permissive FOR INSERT TO authenticated WITH CHECK (((created_by = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = growth_plans.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)))))));
CREATE POLICY growth_plans_member_select ON public.growth_plans AS permissive FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = growth_plans.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid))))));
CREATE POLICY metrics_member_insert ON public.metric_observations AS permissive FOR INSERT TO authenticated WITH CHECK (((created_by = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = metric_observations.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)))))));
CREATE POLICY metrics_member_select ON public.metric_observations AS permissive FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = metric_observations.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid))))));
CREATE POLICY ai_budgets_admin_insert ON public.org_ai_budgets AS permissive FOR INSERT TO authenticated WITH CHECK (((updated_by = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = org_ai_budgets.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text])))))));
CREATE POLICY ai_budgets_admin_select ON public.org_ai_budgets AS permissive FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = org_ai_budgets.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text]))))));
CREATE POLICY ai_budgets_admin_update ON public.org_ai_budgets AS permissive FOR UPDATE TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = org_ai_budgets.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text])))))) WITH CHECK (((updated_by = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = org_ai_budgets.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text])))))));
CREATE POLICY organization_members_delete_self_non_owner ON public.organization_members AS permissive FOR DELETE TO authenticated USING (((user_id = ( SELECT auth.uid() AS uid)) AND (role <> 'owner'::text)));
CREATE POLICY organization_members_insert_owner_bootstrap ON public.organization_members AS permissive FOR INSERT TO authenticated WITH CHECK (((user_id = ( SELECT auth.uid() AS uid)) AND (role = 'owner'::text) AND (EXISTS ( SELECT 1
   FROM organizations o
  WHERE ((o.id = organization_members.organization_id) AND (o.created_by = ( SELECT auth.uid() AS uid)))))));
CREATE POLICY organization_members_select_self ON public.organization_members AS permissive FOR SELECT TO authenticated USING ((user_id = ( SELECT auth.uid() AS uid)));
CREATE POLICY organizations_insert_creator ON public.organizations AS permissive FOR INSERT TO authenticated WITH CHECK ((created_by = ( SELECT auth.uid() AS uid)));
CREATE POLICY organizations_select_creator_or_member ON public.organizations AS permissive FOR SELECT TO authenticated USING (((created_by = ( SELECT auth.uid() AS uid)) OR (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = organizations.id) AND (m.user_id = ( SELECT auth.uid() AS uid)))))));
CREATE POLICY organizations_update_admin ON public.organizations AS permissive FOR UPDATE TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = organizations.id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text])))))) WITH CHECK ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = organizations.id) AND (m.user_id = ( SELECT auth.uid() AS uid)) AND (m.role = ANY (ARRAY['owner'::text, 'admin'::text]))))));
CREATE POLICY profiles_insert_self ON public.profiles AS permissive FOR INSERT TO authenticated WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY profiles_select_self ON public.profiles AS permissive FOR SELECT TO authenticated USING ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY profiles_update_self ON public.profiles AS permissive FOR UPDATE TO authenticated USING ((( SELECT auth.uid() AS uid) = user_id)) WITH CHECK ((( SELECT auth.uid() AS uid) = user_id));
CREATE POLICY prospects_creator_update ON public.prospects AS permissive FOR UPDATE TO authenticated USING (((created_by = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = prospects.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid))))))) WITH CHECK (((created_by = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = prospects.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)))))));
CREATE POLICY prospects_member_insert ON public.prospects AS permissive FOR INSERT TO authenticated WITH CHECK (((created_by = ( SELECT auth.uid() AS uid)) AND (EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = prospects.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid)))))));
CREATE POLICY prospects_member_select ON public.prospects AS permissive FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1
   FROM organization_members m
  WHERE ((m.organization_id = prospects.organization_id) AND (m.user_id = ( SELECT auth.uid() AS uid))))));

revoke all on all tables in schema public from anon, authenticated;
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles, public.organizations, public.organization_members, public.business_profiles, public.business_sources, public.business_facts, public.growth_plans, public.prospects, public.campaigns, public.campaign_assets, public.metric_observations, public.ai_tasks, public.agent_runs, public.approval_requests, public.org_ai_budgets, public.ai_usage_events, public.audit_events to authenticated;
grant select on public.ai_usage_reservations to authenticated;
grant usage, select on all sequences in schema public to authenticated;
revoke insert, update, delete on public.ai_usage_reservations from authenticated;
grant all on public.ai_usage_reservations to service_role;
revoke all on function public.reserve_ai_budget(uuid, uuid, numeric) from public, anon, authenticated;
grant execute on function public.reserve_ai_budget(uuid, uuid, numeric) to service_role;
revoke all on function public.settle_ai_budget(uuid, uuid, text, text, integer, integer, numeric, text) from public, anon, authenticated;
grant execute on function public.settle_ai_budget(uuid, uuid, text, text, integer, integer, numeric, text) to service_role;
revoke all on function private.touch_updated_at() from public, anon, authenticated;
commit;
