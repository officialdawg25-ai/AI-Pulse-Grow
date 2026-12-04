import { createClient } from "npm:@supabase/supabase-js@2.57.0";
const APP_ORIGIN=Deno.env.get("APP_ORIGIN")??"https://ai-pulse-grow.pages.dev";
const allowed=(origin:string|null)=>{if(!origin||origin===APP_ORIGIN||origin==="http://localhost:5173")return true;try{return new URL(origin).hostname.endsWith(".ai-pulse-grow.pages.dev")}catch{return false}};
const cors=(req:Request)=>{const o=req.headers.get("Origin");return{"Access-Control-Allow-Origin":o&&allowed(o)?o:APP_ORIGIN,"Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"}};
const reply=(req:Request,status:number,data:Record<string,unknown>)=>new Response(JSON.stringify(data),{status,headers:{...cors(req),"Content-Type":"application/json"}});
function stable(v:unknown):string{if(Array.isArray(v))return"["+v.map(stable).join(",")+"]";if(v&&typeof v==="object"){const o=v as Record<string,unknown>;return"{"+Object.keys(o).sort().map(k=>JSON.stringify(k)+":"+stable(o[k])).join(",")+"}"}return JSON.stringify(v)}
async function hash(v:unknown){const bytes=new TextEncoder().encode(stable(v));const digest=await crypto.subtle.digest("SHA-256",bytes);return Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,"0")).join("")}
Deno.serve(async(req:Request)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors(req)});
 if(req.method!=="POST")return reply(req,405,{error:"method_not_allowed"});
 if(!allowed(req.headers.get("Origin")))return reply(req,403,{error:"origin_not_allowed"});
 const auth=req.headers.get("Authorization");if(!auth?.startsWith("Bearer "))return reply(req,401,{error:"authentication_required"});
 const token=auth.slice(7),url=Deno.env.get("SUPABASE_URL"),anon=Deno.env.get("SUPABASE_ANON_KEY"),service=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
 if(!url||!anon||!service)return reply(req,503,{error:"server_configuration_incomplete"});
 const userClient=createClient(url,anon,{auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:"Bearer "+token}}});
 const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
 const{data:u,error:ue}=await userClient.auth.getUser(token);if(ue||!u.user)return reply(req,401,{error:"invalid_session"});
 let body:Record<string,unknown>;try{body=await req.json()}catch{return reply(req,400,{error:"invalid_json"})}
 const action=body.action;
 if(action==="request"){
  const org=String(body.organization_id||""),type=String(body.action_type||""),payload=body.action_payload;
  const types=["send_message","publish_content","launch_campaign","change_budget","commit_price","sign_contract","export_data","other"];
  if(!/^[0-9a-f-]{36}$/i.test(org)||!types.includes(type))return reply(req,400,{error:"valid_workspace_and_action_type_required"});
  if(!payload||typeof payload!=="object"||Array.isArray(payload)||stable(payload).length>100000)return reply(req,400,{error:"valid_action_payload_required"});
  const{data:member}=await admin.from("organization_members").select("role").eq("organization_id",org).eq("user_id",u.user.id).maybeSingle();
  if(!member)return reply(req,403,{error:"workspace_access_denied"});
  if(type==="send_message"){
   const prospectId=String((payload as Record<string,unknown>).prospect_id||"");
   if(!/^[0-9a-f-]{36}$/i.test(prospectId))return reply(req,400,{error:"prospect_id_required_for_outreach"});
   const{data:prospect}=await admin.from("prospects").select("consent_status,consent_evidence,contact_email,contact_phone").eq("id",prospectId).eq("organization_id",org).maybeSingle();
   if(!prospect)return reply(req,404,{error:"prospect_not_found"});
   if(prospect.consent_status!=="consented"||!prospect.consent_evidence)return reply(req,403,{error:"documented_consent_required"});
   if(!prospect.contact_email&&!prospect.contact_phone)return reply(req,422,{error:"prospect_contact_method_missing"});
  }
  const digest=await hash(payload);
  const{data:created,error}=await admin.from("approval_requests").insert({organization_id:org,requested_by:u.user.id,action_type:type,action_payload:payload,payload_sha256:digest,status:"pending",expires_at:new Date(Date.now()+7*24*60*60*1000).toISOString()}).select("id,action_type,action_payload,payload_sha256,status,expires_at,created_at").single();
  if(error)return reply(req,500,{error:"approval_request_creation_failed"});
  await admin.from("audit_events").insert({organization_id:org,actor_id:u.user.id,event_type:"approval_requested",resource_type:"approval_request",resource_id:created.id,event_data:{action_type:type,payload_sha256:digest}});
  return reply(req,201,{approval:created,execution:"not_executed"});
 }
 if(action==="decide"){
  const id=String(body.approval_id||""),decision=String(body.decision||""),note=String(body.decision_note||"").slice(0,2000);
  if(!/^[0-9a-f-]{36}$/i.test(id)||!["approved","rejected"].includes(decision))return reply(req,400,{error:"valid_approval_and_decision_required"});
  const{data:approval,error}=await admin.from("approval_requests").select("id,organization_id,action_payload,payload_sha256,status,expires_at").eq("id",id).maybeSingle();
  if(error||!approval)return reply(req,404,{error:"approval_not_found"});
  const{data:member}=await admin.from("organization_members").select("role").eq("organization_id",approval.organization_id).eq("user_id",u.user.id).maybeSingle();
  if(!member||!["owner","admin"].includes(member.role))return reply(req,403,{error:"owner_or_admin_required"});
  if(approval.status!=="pending")return reply(req,409,{error:"approval_already_decided"});
  if(approval.expires_at&&new Date(approval.expires_at).getTime()<Date.now())return reply(req,410,{error:"approval_expired"});
  if(await hash(approval.action_payload)!==approval.payload_sha256)return reply(req,409,{error:"payload_integrity_check_failed"});
  const{data:updated,error:updateError}=await admin.from("approval_requests").update({status:decision,decided_by:u.user.id,decided_at:new Date().toISOString(),decision_note:note||null}).eq("id",id).eq("status","pending").select("id,status,decided_at").maybeSingle();
  if(updateError||!updated)return reply(req,409,{error:"approval_decision_conflict"});
  await admin.from("audit_events").insert({organization_id:approval.organization_id,actor_id:u.user.id,event_type:"approval_"+decision,resource_type:"approval_request",resource_id:id,event_data:{payload_sha256:approval.payload_sha256}});
  return reply(req,200,{approval:updated,execution:"not_executed"});
 }
 return reply(req,400,{error:"unknown_action"});
});