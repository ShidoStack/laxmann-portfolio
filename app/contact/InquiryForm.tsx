"use client";
import {useEffect,useRef,useState,type FormEvent} from "react";
import DotMorphButton from "../smoothui/dot-morph-button";
import {enquiry} from "./payload";

type FormState="idle"|"sending"|"sent"|"error";

export function InquiryForm(){
  const [state,setState]=useState<FormState>("idle");
  const [message,setMessage]=useState("");
  const form=useRef<HTMLFormElement>(null);
  const pending=useRef<AbortController|null>(null);
  useEffect(()=>()=>pending.current?.abort(),[]);

  const submit=async(event:FormEvent<HTMLFormElement>)=>{
    event.preventDefault();
    if(pending.current||state==="sent")return;
    const request=new AbortController();
    pending.current=request;
    try{
      const payload=enquiry(new FormData(event.currentTarget));
      setState("sending");setMessage("");
      const response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),signal:request.signal});
      const result=await response.json() as {ok?:boolean;error?:string};
      if(request.signal.aborted)return;
      if(!response.ok||result.ok!==true){
        setState("error");setMessage(result.error||"Could not send your note. Please email me directly.");
        return;
      }
      setState("sent");setMessage("Thanks. Your note was sent.");form.current?.reset();
    }catch(error){
      if(request.signal.aborted)return;
      setState("error");setMessage(error instanceof Error&&error.message.startsWith("Please ")?error.message:"Could not send your note. Please email me directly.");
    }finally{if(pending.current===request)pending.current=null}
  };

  return <form id="inquiry" ref={form} className="contact-form" aria-labelledby="form-title"
    onSubmit={submit} aria-busy={state==="sending"}
    onChange={()=>{if(state==="error"||state==="sent"){setState("idle");setMessage("")}}}>
    <h2 id="form-title">Start a project</h2>
    <input type="hidden" name="projectType" value="Project enquiry"/>
    <label>Your name<input name="name" autoComplete="name" placeholder="Name" maxLength={100}
      required pattern=".*\S.*" readOnly={state==="sending"}/></label>
    <label>Email<input name="email" type="email" autoComplete="email" maxLength={254}
      placeholder="you@example.com" required pattern=".+@.+\..+" readOnly={state==="sending"}/></label>
    <label>Project brief<textarea name="message" rows={4} minLength={8} maxLength={5000}
      placeholder="What would you like to build?" required readOnly={state==="sending"}/></label>
    <label className="contact-honeypot" aria-hidden="true">Leave this field empty
      <input name="website" tabIndex={-1} autoComplete="off"/>
    </label>
    <DotMorphButton className="contact-submit" type="submit" disabled={state==="sending"||state==="sent"}
      label={state==="sending"?"Sending…":state==="sent"?"Sent":state==="error"?"Try again":"Send message"}/>
    <p className={"contact-form-message is-"+state} role={state==="error"?"alert":"status"}>{message}</p>
  </form>;
}
