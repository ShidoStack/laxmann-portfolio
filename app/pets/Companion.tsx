"use client";

import {useCallback,useEffect,useLayoutEffect,useRef,useState} from "react";
import {colours,defaults,key,readSettings,sizes,type Settings} from "./piku";
import {mountPiku} from "./controller";
import {reactions} from "./interaction";

export function Companion(){
  const [p,set]=useState(defaults);
  const [message,announce]=useState("");
  const [speech]=useState(()=>reactions(announce));
  const [expanded,show]=useState(false);
  const pet=useRef<HTMLButtonElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  const picker=useRef<HTMLDivElement>(null);
  const rig=useRef<ReturnType<typeof mountPiku>|null>(null);
  const prefs=useRef(defaults);
  const change=useCallback((patch:Partial<Settings>)=>{
    const next={...prefs.current,...patch};
    prefs.current=next;set(next);
    if(patch.hidden||patch.pass||"cloud" in patch||"tone" in patch)speech.clear();
    try{localStorage.setItem(key,JSON.stringify(next))}catch{/* Session state remains usable. */}
  },[speech]);
  const open=useCallback(()=>{speech.clear();show(true)},[speech]);
  function close(){show(false);trigger.current?.focus({preventScroll:true})}
  useEffect(()=>{
    const id=requestAnimationFrame(()=>{
      const saved=readSettings();
      prefs.current=saved;set(saved);
      rig.current=mountPiku(pet.current!,saved,change,speech.press,open);
    });
    return ()=>{cancelAnimationFrame(id);speech.cancel();rig.current?.dispose()};
  },[change,open,speech]);
  useLayoutEffect(()=>{rig.current?.sync(p,expanded)},[p,expanded]);
  useEffect(()=>{
    if(!expanded)return;
    const box=picker.current!;
    box.querySelector<HTMLButtonElement>('button[aria-pressed="true"]')?.focus({preventScroll:true});
    const outside=(e:Event)=>{
      const target=e.target as Node;
      if(!box.contains(target)&&!trigger.current?.contains(target))show(false);
    };
    const keys=(e:KeyboardEvent)=>{
      if(e.key==="Escape"){e.preventDefault();close();return}
      if(!["ArrowDown","ArrowRight","ArrowUp","ArrowLeft","Home","End"].includes(e.key))return;
      e.preventDefault();
      const all=[...box.querySelectorAll("button")],current=all.indexOf(document.activeElement as HTMLButtonElement);
      all[e.key==="Home"?0:e.key==="End"?all.length-1:(current+(/Up|Left/.test(e.key)?-1:1)+all.length)%all.length].focus();
    };
    document.addEventListener("pointerdown",outside);document.addEventListener("focusin",outside);document.addEventListener("keydown",keys);
    return ()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("focusin",outside);document.removeEventListener("keydown",keys)};
  },[expanded]);
  const option=(name:string,selected:boolean,patch:Partial<Settings>)=>
    <button key={name} type="button" aria-pressed={selected} onClick={()=>change(patch)}>{name}</button>;
  return <div className="piku-dock">
    <div className="piku-anchor">
      <div className="piku-motion">
        <button className="piku" type="button" ref={pet} hidden={p.hidden} disabled={p.pass} tabIndex={p.pass?-1:0}
          aria-label={"Tickle Piku, "+colours[p.tone]+" "+(p.cloud?"Cloud":"Bear")} aria-describedby="piku-help">
          <canvas width="216" height="270" aria-hidden="true"/>
          <span role="status" aria-live="polite" aria-atomic="true" className="piku-word">{message}</span>
        </button>
        <span className="sr" id="piku-help">Drag to park. Double-click to toggle following. Open settings for all controls.</span>
        <button className="piku-settings" type="button" ref={trigger} aria-expanded={expanded} aria-controls="piku-picker" aria-label={p.hidden?"Restore Piku and settings":"Piku settings"} title="Piku settings"
          onClick={()=>expanded?close():open()} onKeyDown={e=>{if(e.key==="ArrowDown"){e.preventDefault();open()}}}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
            {[6,12,18].map(x=><circle cx={x} cy="12" r="1.55" key={x}/>)}
          </svg>
        </button>
      </div>
    </div>
    <div id="piku-picker" ref={picker} hidden={!expanded} role="group" aria-label="Piku settings">
      <div className="piku-title">Piku<button type="button" aria-label="Close Piku settings" onClick={close}>×</button></div>
      <div>{option("Bear",!p.cloud,{cloud:false})}{option("Cloud",p.cloud,{cloud:true})}</div>
      <div>{option("Parked",!p.follow,{follow:false})}{option("Follow cursor",p.follow,{follow:true})}
      {option("Hop",!p.float,{float:false})}{option("Float",p.float,{float:true})}</div>
      <div className="piku-tones">{colours.map((name,tone)=>option(name,tone===p.tone,{tone}))}</div>
      <div>{sizes.map((name,size)=>option(name,size===p.size,{size}))}</div>
      <div>{option("Click through",p.pass,{pass:!p.pass})}
        <button type="button" onClick={()=>change({hidden:!p.hidden})}>{p.hidden?"Show Piku":"Hide Piku"}</button>
        <button type="button" className="restore" onClick={()=>{change({x:1,y:1,hidden:false,pass:false,follow:false});close()}}>Return to corner</button>
      </div>
    </div>
  </div>;
}
