// Read-only status for Orion Ventures (Rigel). Counts only: no names, contacts or content.
// Deployed with verify_jwt = false; it checks its own secret, ORION_STATUS_TOKEN (32+ characters).
import { createClient } from "npm:@supabase/supabase-js@2.57.0";

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });

function sameText(a: string, b: string) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "GET") return json(405, { error: "method_not_allowed" });
  const token = Deno.env.get("ORION_STATUS_TOKEN") ?? "", url = Deno.env.get("SUPABASE_URL"), service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (token.length < 32 || !url || !service) return json(503, { error: "not_configured" });
  if (!sameText(req.headers.get("Authorization") ?? "", `Bearer ${token}`)) return json(401, { error: "unauthorized" });

  const db = createClient(url, service, { auth: { persistSession: false } });
  const count = async (table: string, narrow: (q: any) => any = (q) => q) => {
    const { count: n, error } = await narrow(db.from(table).select("*", { count: "exact", head: true }));
    if (error || n === null) throw new Error(`count_failed:${table}`);
    return n as number;
  };
  try {
    const day = new Date(Date.now() - 86_400_000).toISOString(), twoDays = new Date(Date.now() - 2 * 86_400_000).toISOString();
    const [workspaces, prospects, campaigns, approvals, staleApprovals, failed] = await Promise.all([
      count("organizations"),
      count("prospects"),
      count("campaigns"),
      count("approval_requests", (q) => q.eq("status", "pending")),
      count("approval_requests", (q) => q.eq("status", "pending").lt("created_at", twoDays)),
      count("ai_tasks", (q) => q.eq("status", "failed").gt("created_at", day)),
    ]);
    const issues = [
      ...(failed ? [{ key: "ai_task_failures", severity: "warning", title: "AI tasks failed in the last day", detail: `${failed} tasks failed.` }] : []),
      ...(staleApprovals ? [{ key: "approvals_waiting", severity: "warning", title: "Approvals waiting more than two days", detail: `${staleApprovals} approvals are still pending.` }] : []),
    ];
    return json(200, {
      generated_at: new Date().toISOString(),
      metrics: [
        { key: "workspaces", label: "Workspaces", value: workspaces, unit: "" },
        { key: "prospects", label: "Prospects", value: prospects, unit: "" },
        { key: "campaigns", label: "Campaigns", value: campaigns, unit: "" },
        { key: "approvals_pending", label: "Approvals pending", value: approvals, unit: "" },
      ],
      issues,
    });
  } catch (error) {
    console.error("status_failed", (error as Error).message);
    return json(502, { error: "data_unavailable" });
  }
});
