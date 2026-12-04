import { createClient } from "npm:@supabase/supabase-js@2.57.0";
const APP_ORIGIN=Deno.env.get("APP_ORIGIN")??"https://ai-pulse-grow.pages.dev";
const allowed=(origin:string|null)=>{if(!origin||origin===APP_ORIGIN||origin==="http://localhost:5173")return true;try{return new URL(origin).hostname.endsWith(".ai-pulse-grow.pages.dev")}catch{return false}};
const cors=(req:Request)=>{const o=req.headers.get("Origin");return{"Access-Control-Allow-Origin":o&&allowed(o)?o:APP_ORIGIN,"Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Vary":"Origin"}};
const reply=(req:Request,status:number,data:Record<string,unknown>)=>new Response(JSON.stringify(data),{status,headers:{...cors(req),"Content-Type":"application/json"}});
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
 const action=String(body.action||""),org=String(body.organization_id||"");
 if(!/^[0-9a-f-]{36}$/i.test(org))return reply(req,400,{error:"valid_organization_id_required"});
 const{data:member}=await admin.from("organization_members").select("role").eq("organization_id",org).eq("user_id",u.user.id).maybeSingle();
 if(!member)return reply(req,403,{error:"workspace_access_denied"});
 const adminRole=["owner","admin"].includes(member.role);
 if(action==="add_fact"){
  const key=String(body.fact_key||"").trim(),value=String(body.fact_value||"").trim(),sourceId=String(body.source_id||""),confidence=Number(body.confidence??0.5);
  if(key.length<1||key.length>120||value.length<1||value.length>4000||!Number.isFinite(confidence)||confidence<0||confidence>1)return reply(req,400,{error:"valid_fact_key_value_and_confidence_required"});
  if(!/^[0-9a-f-]{36}$/i.test(sourceId))return reply(req,400,{error:"source_reference_required"});
  const{data:source}=await admin.from("business_sources").select("id").eq("id",sourceId).eq("organization_id",org).maybeSingle();
  if(!source)return reply(req,404,{error:"source_not_found_in_workspace"});
  const{data:profile}=await admin.from("business_profiles").select("id").eq("organization_id",org).maybeSingle();
  if(!profile)return reply(req,409,{error:"business_profile_required"});
  const{data:fact,error}=await admin.from("business_facts").insert({organization_id:org,business_profile_id:profile.id,source_id:sourceId,fact_key:key,fact_value:{value},confidence,verification_status:"unverified",created_by:u.user.id}).select("id,fact_key,fact_value,source_id,confidence,verification_status,created_at").single();
  if(error||!fact)return reply(req,500,{error:"fact_creation_failed"});
  await admin.from("audit_events").insert({organization_id:org,actor_id:u.user.id,event_type:"business_fact_created",resource_type:"business_fact",resource_id:fact.id,event_data:{fact_key:key,source_id:sourceId}});
  return reply(req,201,{fact});
 }
 if(action==="verify_fact"||action==="dispute_fact"){
  if(!adminRole)return reply(req,403,{error:"owner_or_admin_required"});
  const factId=String(body.fact_id||""),note=String(body.note||"").trim();
  if(!/^[0-9a-f-]{36}$/i.test(factId))return reply(req,400,{error:"valid_fact_id_required"});
  const{data:fact}=await admin.from("business_facts").select("id,source_id,verification_status").eq("id",factId).eq("organization_id",org).maybeSingle();
  if(!fact)return reply(req,404,{error:"fact_not_found"});
  if(fact.verification_status!=="unverified"&&action==="verify_fact")return reply(req,409,{error:"fact_not_unverified"});
  if(action==="verify_fact"&&!fact.source_id)return reply(req,422,{error:"source_reference_required"});
  const nextStatus=action==="verify_fact"?"verified":"disputed";
  const patch=action==="verify_fact"?{verification_status:nextStatus,verified_by:u.user.id,observed_at:new Date().toISOString()}:{verification_status:nextStatus,verified_by:null};
  const{data:updated,error}=await admin.from("business_facts").update(patch).eq("id",factId).eq("organization_id",org).select("id,verification_status,verified_by,observed_at").single();
  if(error||!updated)return reply(req,500,{error:"fact_review_update_failed"});
  await admin.from("audit_events").insert({organization_id:org,actor_id:u.user.id,event_type:"business_fact_"+nextStatus,resource_type:"business_fact",resource_id:factId,event_data:{source_id:fact.source_id,review_note:note}});
  return reply(req,200,{fact:updated});
 }
 if(action==="verify_profile"){
  if(!adminRole)return reply(req,403,{error:"owner_or_admin_required"});
  const note=String(body.verification_note||"").trim();
  if(note.length<10||note.length>2000)return reply(req,400,{error:"verification_note_required"});
  const{count}=await admin.from("business_facts").select("id",{count:"exact",head:true}).eq("organization_id",org).eq("verification_status","verified");
  if(!count||count<1)return reply(req,422,{error:"verified_source_facts_required"});
  const{data:profile}=await admin.from("business_profiles").update({status:"verified",verified_by:u.user.id,verified_at:new Date().toISOString(),verification_note:note}).eq("organization_id",org).select("id,business_name,status,verified_by,verified_at").single();
  if(!profile)return reply(req,500,{error:"profile_verification_failed"});
  await admin.from("audit_events").insert({organization_id:org,actor_id:u.user.id,event_type:"business_profile_verified",resource_type:"business_profile",resource_id:profile.id,event_data:{verified_fact_count:count,verification_note:note}});
  return reply(req,200,{profile});
 }
 return reply(req,400,{error:"unknown_action"});
});