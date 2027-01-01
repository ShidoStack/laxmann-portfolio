"use client";

import PendulumBadge from "../smoothui/pendulum-badge";
import Image from "next/image";
import {useRef,useState} from "react";

export function Badge(){
  const url="https://laxman-folio-3d.vercel.app/";
  return <PendulumBadge firstName="Laxman" lastName="Joshi" className="studio-pass"
    detail="Creative Developer & Designer" serial="Art of Flight" url={url}
    fallback={<StaticPass/>}/>;
}

function StaticPass(){
  const [reverse,flip]=useState(false);
  const start=useRef<number|null>(null);
  const swiped=useRef(false);
  return <div className="badge-stage">
    <div className="pass-webbing" aria-hidden><span>LJ / STUDIO</span><span>LJ / STUDIO</span></div>
    <button className="portrait-pass" type="button" aria-pressed={reverse} aria-label="Flip Laxman Joshi’s identity card"
      onPointerDown={e=>{
        if(e.button!==0||!e.isPrimary)return;
        start.current=e.clientX;swiped.current=false;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerUp={e=>{
        if(start.current!==null&&Math.abs(e.clientX-start.current)>32){swiped.current=true;flip(value=>!value)}
        start.current=null;
      }}
      onPointerCancel={()=>{start.current=null;swiped.current=false}}
      onClick={e=>{if(e.detail===0||!swiped.current)flip(value=>!value);swiped.current=false}}
      onKeyDown={e=>{if(["ArrowLeft","ArrowRight"].includes(e.key)){e.preventDefault();flip(e.key==="ArrowRight")}}}>
      <span className="pass-face" aria-hidden>
        <span className="pass-top">LJ <span>ART OF FLIGHT</span></span>
        <span className="pass-id">
          <span className="pass-photo"><Image alt="" src="/badge/badge-front.webp" width={1232} height={1232} unoptimized draggable={false}/></span>
          <span><strong>LAXMAN JOSHI</strong>Creative Developer &amp; Designer</span>
        </span>
        <span className="pass-bottom"><span>AVAILABLE</span><Image className="pass-code" src="/badge/portfolio-qr.png" alt="" width={444} height={444} unoptimized draggable={false}/></span>
      </span>
      <span className="pass-face pass-back" aria-hidden>
        <span className="pass-top">LJ <span>BEHIND THE WORK</span></span>
        <Image alt="" src="/badge/badge-back.webp" width={1232} height={1232} unoptimized draggable={false}/>
        <span className="pass-foot">LAXMAN JOSHI <span>DESIGN &amp; CODE</span></span>
      </span>
    </button>
  </div>;
}
