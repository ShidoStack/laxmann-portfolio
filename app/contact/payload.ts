// Keep the five-field contact endpoint and its allowlist intact.
export function enquiry(data:FormData){
  const field=(key:string)=>String(data.get(key)??"").trim();
  const type=field("projectType"),budget=field("budget"),text=field("message");
  if(text.length<8)throw new Error("Please write at least eight characters.");
  const general=type==="Project enquiry";
  const message=[text,general?type:"",budget?"Budget: "+budget:""].filter(Boolean).join("\n\n");
  if(message.length>5000)throw new Error("Please shorten your message or budget.");
  return {name:field("name"),email:field("email"),website:field("website"),projectType:general?"Other":type,message};
}
