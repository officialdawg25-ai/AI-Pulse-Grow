const MAX_FILE_SIZE = 20 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "application/pdf",
  "text/plain",
  "text/csv",
  "application/json",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation"
]);
function allowedOrigin(origin, env) {
  if (!origin) return true;
  if (origin === env.APP_ORIGIN || origin === "http://localhost:5173") return true;
  try {
    const host = new URL(origin).hostname;
    return host.endsWith(".ai-pulse-grow.pages.dev");
  } catch { return false; }
}
function headers(origin, env) {
  return {
    "Access-Control-Allow-Origin": origin && allowedOrigin(origin, env) ? origin : (env.APP_ORIGIN || "https://ai-pulse-grow.pages.dev"),
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, apikey, content-type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
    "X-Content-Type-Options": "nosniff"
  };
}
function json(request, env, status, body, extra = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...headers(request.headers.get("Origin"), env), "Content-Type": "application/json; charset=utf-8", ...extra } });
}
function supabaseHeaders(env, token, extra = {}) {
  return { "apikey": env.SUPABASE_ANON_KEY, "Authorization": "Bearer " + token, ...extra };
}
async function authenticate(request, env) {
  const auth = request.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return { error: "authentication_required", status: 401 };
  const token = auth.slice(7);
  const response = await fetch(env.SUPABASE_URL.replace(/\/$/, "") + "/auth/v1/user", { headers: supabaseHeaders(env, token) });
  if (!response.ok) return { error: "invalid_session", status: 401 };
  const user = await response.json();
  if (!user?.id) return { error: "invalid_session", status: 401 };
  return { user, token };
}
async function membership(env, token, userId, organizationId) {
  const url = env.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/organization_members?organization_id=eq." + encodeURIComponent(organizationId) + "&user_id=eq." + encodeURIComponent(userId) + "&select=role";
  const response = await fetch(url, { headers: supabaseHeaders(env, token) });
  if (!response.ok) return false;
  const rows = await response.json();
  return Array.isArray(rows) && rows.length === 1;
}
async function createSource(env, token, row) {
  return fetch(env.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/business_sources", {
    method: "POST",
    headers: supabaseHeaders(env, token, { "Content-Type": "application/json", "Prefer": "return=representation" }),
    body: JSON.stringify(row)
  });
}
function safeName(value) {
  return String(value || "source").normalize("NFKC").replace(/[^a-zA-Z0-9._-]+/g, "_").replace(/^\.+/, "").slice(0, 100) || "source";
}
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    if (!allowedOrigin(origin, env)) return json(request, env, 403, { error: "origin_not_allowed" });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: headers(origin, env) });
    const url = new URL(request.url);
    if (request.method === "GET" && url.pathname === "/health") return json(request, env, 200, { status: "ok", service: "source-ingestion", storage: "private-r2" });
    if (!["POST", "GET"].includes(request.method)) return json(request, env, 405, { error: "method_not_allowed" });
    const auth = await authenticate(request, env);
    if (auth.error) return json(request, env, auth.status, { error: auth.error });
    const user = auth.user, token = auth.token;

    if (request.method === "POST" && url.pathname === "/upload") {
      let form;
      try { form = await request.formData(); } catch { return json(request, env, 400, { error: "invalid_multipart_form" }); }
      const organizationId = String(form.get("organization_id") || "");
      const title = String(form.get("title") || "").trim();
      const file = form.get("file");
      if (!/^[0-9a-f-]{36}$/i.test(organizationId)) return json(request, env, 400, { error: "valid_organization_id_required" });
      if (!(file instanceof File)) return json(request, env, 400, { error: "file_required" });
      if (file.size < 1 || file.size > MAX_FILE_SIZE) return json(request, env, 413, { error: "file_size_out_of_range", maximum_bytes: MAX_FILE_SIZE });
      if (!ALLOWED_TYPES.has(file.type)) return json(request, env, 415, { error: "file_type_not_allowed", received_type: file.type || "unknown" });
      if (!(await membership(env, token, user.id, organizationId))) return json(request, env, 403, { error: "workspace_access_denied" });
      const filename = safeName(file.name);
      const key = "org/" + organizationId + "/sources/" + crypto.randomUUID() + "/" + filename;
      try {
        await env.SOURCE_BUCKET.put(key, file.stream(), { httpMetadata: { contentType: file.type, contentDisposition: "attachment; filename=\"" + filename + "\"" } });
      } catch {
        return json(request, env, 502, { error: "object_storage_write_failed" });
      }
      const row = {
        organization_id: organizationId,
        source_type: "document",
        storage_provider: "cloudflare_r2",
        object_key: key,
        title: title || filename,
        created_by: user.id,
        metadata: { original_filename: filename, file_size_bytes: file.size, mime_type: file.type, uploaded_at: new Date().toISOString() }
      };
      const inserted = await createSource(env, token, row);
      if (!inserted.ok) {
        await env.SOURCE_BUCKET.delete(key);
        return json(request, env, 502, { error: "source_record_creation_failed" });
      }
      const rows = await inserted.json();
      return json(request, env, 201, { source: rows[0], storage: "private-r2", ingestion_status: "pending" });
    }

    if (request.method === "POST" && url.pathname === "/url") {
      let body;
      try { body = await request.json(); } catch { return json(request, env, 400, { error: "invalid_json" }); }
      const organizationId = String(body.organization_id || "");
      const sourceUrl = String(body.url || "").trim();
      if (!/^[0-9a-f-]{36}$/i.test(organizationId)) return json(request, env, 400, { error: "valid_organization_id_required" });
      let parsed;
      try { parsed = new URL(sourceUrl); } catch { return json(request, env, 400, { error: "valid_url_required" }); }
      if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.hostname === "localhost" || parsed.hostname.endsWith(".local")) return json(request, env, 400, { error: "https_public_url_required" });
      if (!(await membership(env, token, user.id, organizationId))) return json(request, env, 403, { error: "workspace_access_denied" });
      const inserted = await createSource(env, token, {
        organization_id: organizationId, source_type: "website", source_url: parsed.toString(),
        storage_provider: "external_url", title: String(body.title || parsed.hostname).slice(0, 180),
        created_by: user.id, metadata: { ingestion_requested_at: new Date().toISOString(), ingestion_mode: "pending" }
      });
      if (!inserted.ok) return json(request, env, 502, { error: "source_record_creation_failed" });
      const rows = await inserted.json();
      return json(request, env, 201, { source: rows[0], ingestion_status: "pending", note: "URL recorded only; content has not yet been fetched or analysed." });
    }

    if (request.method === "GET" && url.pathname === "/download") {
      const organizationId = url.searchParams.get("organization_id") || "";
      const sourceId = url.searchParams.get("source_id") || "";
      if (!/^[0-9a-f-]{36}$/i.test(organizationId) || !/^[0-9a-f-]{36}$/i.test(sourceId)) return json(request, env, 400, { error: "valid_source_and_organization_ids_required" });
      if (!(await membership(env, token, user.id, organizationId))) return json(request, env, 403, { error: "workspace_access_denied" });
      const query = env.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/business_sources?id=eq." + encodeURIComponent(sourceId) + "&organization_id=eq." + encodeURIComponent(organizationId) + "&select=object_key,title,metadata,storage_provider";
      const found = await fetch(query, { headers: supabaseHeaders(env, token) });
      if (!found.ok) return json(request, env, 502, { error: "source_lookup_failed" });
      const rows = await found.json();
      if (!Array.isArray(rows) || !rows.length || rows[0].storage_provider !== "cloudflare_r2" || !rows[0].object_key) return json(request, env, 404, { error: "private_file_not_found" });
      const object = await env.SOURCE_BUCKET.get(rows[0].object_key);
      if (!object) return json(request, env, 404, { error: "private_file_not_found" });
      const filename = safeName(rows[0].metadata?.original_filename || rows[0].title || "download");
      return new Response(object.body, { status: 200, headers: { ...headers(origin, env), "Content-Type": object.httpMetadata?.contentType || "application/octet-stream", "Content-Disposition": "attachment; filename=\"" + filename + "\"", "Content-Length": String(object.size), "Cache-Control": "private, no-store" } });
    }
    return json(request, env, 404, { error: "route_not_found" });
  }
};