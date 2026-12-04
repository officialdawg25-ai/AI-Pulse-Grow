import { createClient } from "npm:@supabase/supabase-js@2.57.0";

const cors = {
  "Access-Control-Allow-Origin": Deno.env.get("APP_ORIGIN") ?? "https://ai-pulse-grow.pages.dev",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
const response = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (request.method !== "POST") return response(405, { error: "method_not_allowed" });

  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return response(401, { error: "authentication_required" });
  const token = authorization.slice(7);
  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return response(503, { error: "server_configuration_incomplete" });

  const userClient = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false }, global: { headers: { Authorization: `Bearer ${token}` } } });
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: authData, error: authError } = await userClient.auth.getUser(token);
  if (authError || !authData.user) return response(401, { error: "invalid_session" });

  let payload: { task_id?: string };
  try { payload = await request.json(); } catch { return response(400, { error: "invalid_json" }); }
  if (!payload.task_id || !/^[0-9a-f-]{36}$/i.test(payload.task_id)) return response(400, { error: "valid_task_id_required" });

  const { data: task, error: taskError } = await admin.from("ai_tasks")
    .select("id,organization_id,requested_by,status,task_type,input")
    .eq("id", payload.task_id).maybeSingle();
  if (taskError || !task) return response(404, { error: "task_not_found" });
  if (task.requested_by !== authData.user.id) return response(403, { error: "task_owner_mismatch" });

  const { data: membership } = await admin.from("organization_members")
    .select("role").eq("organization_id", task.organization_id).eq("user_id", authData.user.id).maybeSingle();
  if (!membership) return response(403, { error: "workspace_access_denied" });
  if (task.status !== "queued") return response(409, { error: "task_not_queued", status: task.status });

  const { data: budget } = await admin.from("org_ai_budgets")
    .select("monthly_limit_usd,hard_stop_enabled").eq("organization_id", task.organization_id).maybeSingle();
  const limit = Number(budget?.monthly_limit_usd ?? 0);
  const hardStop = budget?.hard_stop_enabled ?? true;
  const monthStart = new Date();
  monthStart.setUTCDate(1); monthStart.setUTCHours(0, 0, 0, 0);
  const { data: usageRows, error: usageError } = await admin.from("ai_usage_events")
    .select("cost_usd").eq("organization_id", task.organization_id).gte("created_at", monthStart.toISOString());
  if (usageError) return response(503, { error: "usage_check_unavailable" });
  const spent = (usageRows ?? []).reduce((sum, row) => sum + Number(row.cost_usd ?? 0), 0);
  if (hardStop && (limit <= 0 || spent >= limit)) return response(402, { error: "ai_budget_hard_stop", monthly_limit_usd: limit, month_to_date_usd: spent });

  // Provider execution is deliberately disabled until provider credentials,
  // model allowlists, budget reservation and evaluations are configured.
  const providerReady = Boolean(Deno.env.get("ANTHROPIC_API_KEY"));
  if (!providerReady) return response(503, { error: "provider_not_configured", task_id: task.id, queued: true });
  return response(501, { error: "provider_execution_not_enabled", task_id: task.id, queued: true });
});
