import {createClient} from "npm:@supabase/supabase-js@2";
const origin=Deno.env.get("SITE_ORIGIN")||"https://osrpdevelopment.github.io";
const headers={"Access-Control-Allow-Origin":origin,"Access-Control-Allow-Headers":"apikey, authorization, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json"};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers});
Deno.serve(async req=>{
if(req.method==="OPTIONS")return new Response(null,{headers});
if(req.method!=="POST")return reply({error:"Method not allowed"},405);
if(req.headers.get("origin")!==origin)return reply({error:"Origin not allowed"},403);
try{
if(Number(req.headers.get("content-length"))>12000000)return reply({error:"Upload too large"},413);
const f=await req.formData();
for(let i=0;i<6;i++)if(f.get("ack"+i)!=="on")return reply({error:"Accept all acknowledgements"},400);
if(f.get("declaration")!=="on")return reply({error:"Declaration required"},400);
const answers:Record<string,string>={};for(const [i,n] of [9,10,8,5].entries())for(let j=0;j<n;j++){const k="q"+i+"_"+j,v=f.get(k);if(typeof v!=="string"||v.length>4000||(!v.trim()&&!(i===3&&j===4)))return reply({error:"Complete all required questions"},400);answers[k]=v.trim();}
const age=Number(answers.q0_3);if(!Number.isInteger(age)||age<16||age>120)return reply({error:"Applicants must be 16 or older"},400);
if(!/^\d{17,20}$/.test(answers.q0_2))return reply({error:"Enter a valid Discord user ID"},400);
const images:File[]=[];for(const k of ["screenshot","extra"]){const v=f.get(k);if(!(v instanceof File)||!v.size){if(k==="screenshot")return reply({error:"Screenshot required"},400);continue;}if(v.size>5242880||!["image/png","image/jpeg","image/webp"].includes(v.type))return reply({error:"Use PNG, JPEG or WebP under 5 MB"},400);images.push(v);}
const db=createClient(Deno.env.get("SUPABASE_URL")!,Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);const id=crypto.randomUUID(),paths:string[]=[];
for(const [i,v] of images.entries()){const path=id+"/"+i+"."+({"image/png":"png","image/jpeg":"jpg","image/webp":"webp"}[v.type]);const {error}=await db.storage.from("applications").upload(path,v,{contentType:v.type});if(error){await db.storage.from("applications").remove(paths);return reply({error:"Upload failed"},500)}paths.push(path);}
const {error}=await db.from("applications").insert({id,answers,attachments:paths});if(error){await db.storage.from("applications").remove(paths);return reply({error:"Could not save application"},500)}
try{const hook=Deno.env.get("DISCORD_WEBHOOK_URL");if(hook){const r=await fetch(hook,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({allowed_mentions:{parse:[]},embeds:[{title:"New OSRP staff application",color:16744486,description:"A Trial Moderator application is awaiting review.",url:origin+"/staff-application/recruitment.html?id="+id,fields:[{name:"Application ID",value:id},{name:"Status",value:"Pending"}]}]})});if(r.ok)await db.from("applications").update({notified:true}).eq("id",id);}}catch{/* saved application remains available */}
return reply({id});
}catch{return reply({error:"Unable to process application"},500)}
});