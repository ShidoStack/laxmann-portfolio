export const runtime="nodejs";

type ContactPayload={name:string;email:string;projectType:string;message:string;website:string};
const allowedProjects=new Set(["Brand identity","Website design or development","Full-stack development","Automation","Other"]);
const buckets=new Map<string,{count:number;resetAt:number}>();
const LIMIT=4;
const WINDOW_MS=15*60*1000;
const json=(body:Record<string,string|boolean>,status:number)=>Response.json(body,{status,headers:{"Cache-Control":"no-store"}});

function rateLimit(key:string,now=Date.now()){
  for(const [candidate,value] of buckets){if(value.resetAt<=now)buckets.delete(candidate);}
  const current=buckets.get(key);
  if(!current||current.resetAt<=now){buckets.set(key,{count:1,resetAt:now+WINDOW_MS});return true;}
  if(current.count>=LIMIT)return false;
  current.count+=1;return true;
}

function validPayload(value:unknown):value is ContactPayload{
  if(!value||typeof value!=="object")return false;
  const data=value as Record<string,unknown>;
  return typeof data.name==="string"&&typeof data.email==="string"&&typeof data.projectType==="string"&&typeof data.message==="string"&&typeof data.website==="string";
}

async function readPayload(request:Request):Promise<unknown>{
  if(!request.body)return null;
  const reader=request.body.getReader();
  const chunks:Uint8Array[]=[];
  let total=0;
  try{
    while(true){
      const {done,value}=await reader.read();
      if(done)break;
      total+=value.byteLength;
      if(total>9000){await reader.cancel();throw new RangeError("payload-too-large");}
      chunks.push(value);
    }
  }finally{reader.releaseLock();}
  const joined=new Uint8Array(total);
  let offset=0;
  for(const chunk of chunks){joined.set(chunk,offset);offset+=chunk.byteLength;}
  return JSON.parse(new TextDecoder().decode(joined));
}

export async function POST(request:Request){
  const length=Number(request.headers.get("content-length")||0);
  if(length>9000)return json({ok:false,error:"That message is too large."},413);
  if(!request.headers.get("content-type")?.toLowerCase().startsWith("application/json"))return json({ok:false,error:"Use the contact form to send a message."},415);

  const origin=request.headers.get("origin");
  if((origin&&origin!==new URL(request.url).origin)||request.headers.get("sec-fetch-site")==="cross-site")return json({ok:false,error:"This request could not be verified."},403);

  const forwarded=request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip=request.headers.get("x-real-ip")||forwarded||"unknown-client";
  if(!rateLimit(ip))return json({ok:false,error:"Too many messages have been sent. Please try again later or email me directly."},429);

  let payload:unknown;
  try{payload=await readPayload(request);}
  catch(error){return error instanceof RangeError?json({ok:false,error:"That message is too large."},413):json({ok:false,error:"The message was not readable."},400);}
  if(!validPayload(payload))return json({ok:false,error:"Complete each field and try again."},400);
  const name=payload.name.trim();
  const email=payload.email.trim();
  const projectType=payload.projectType.trim();
  const message=payload.message.trim();
  if(payload.website.trim())return json({ok:false,error:"This message could not be accepted."},400);
  if(name.length<1||name.length>100||email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!allowedProjects.has(projectType)||message.length<8||message.length>5000){
    return json({ok:false,error:"Check the fields and try again."},400);
  }

  const apiKey=process.env.RESEND_API_KEY;
  const from=process.env.RESEND_FROM_EMAIL;
  const to=process.env.CONTACT_TO_EMAIL;
  if(!apiKey||!from||!to)return json({ok:false,error:"Email delivery is not configured yet. Please email me directly."},503);

  try{
    const response=await fetch("https://api.resend.com/emails",{
      method:"POST",
      headers:{Authorization:`Bearer ${apiKey}`,"Content-Type":"application/json"},
      body:JSON.stringify({
        from,to:[to],reply_to:email,subject:`Portfolio enquiry — ${projectType}`,
        text:`Name: ${name}\nEmail: ${email}\nProject type: ${projectType}\n\n${message}`,
      }),
      signal:AbortSignal.timeout(12000),
      cache:"no-store",
    });
    if(!response.ok)return json({ok:false,error:"The email service could not deliver your message. Please email me directly."},502);
    return json({ok:true},200);
  }catch{
    return json({ok:false,error:"The email service is temporarily unavailable. Please email me directly."},502);
  }
}
