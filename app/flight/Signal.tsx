"use client";
import {useLayoutEffect,useRef} from "react";
import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";

const bars=Array.from({length:175},(_,i)=> {
  const x=i*6;
  const rhythm=(Math.cos(i*.114)**10+.11)*Math.abs(Math.sin(i*.81));
  return {x,h:Math.round(1+rhythm*25)};
});

export function Signal(){
  const wave=useRef<SVGSVGElement>(null);
  useLayoutEffect(()=>{
    const svg=wave.current;
    const host=svg?.closest("section");
    if(!svg||!host)return;
    gsap.registerPlugin(ScrollTrigger);
    const mm=gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)",()=>{
      const bars=svg.querySelector("g");
      const pulse=svg.querySelector("g g");
      const fold=svg.querySelector("path");
      // A card entering the center strip pulses the signal in either direction,
      // including when the row is scrubbed by touch or the arrow keys.
      const observer=new IntersectionObserver(entries=>{
        if(document.hidden||!entries.some(e=>e.isIntersecting))return;
        gsap.fromTo(pulse,{scaleY:1.55},{scaleY:1,transformOrigin:"center center",duration:.85,ease:"elastic.out(1,.5)",overwrite:true});
      },{rootMargin:"0px -49% 0px -49%"});
      host.querySelectorAll(".kind-card").forEach(card=>observer.observe(card));
      gsap.timeline({scrollTrigger:{trigger:host,start:"bottom 98%",end:"bottom 46%",scrub:true}})
        .to(bars,{scaleY:.04,autoAlpha:0,transformOrigin:"50% 50%",ease:"none"},0)
        .fromTo(fold,{strokeDashoffset:1,opacity:0},{strokeDashoffset:0,opacity:1,ease:"none"},0);
      return ()=>{observer.disconnect();gsap.killTweensOf(pulse);};
    });
    return ()=>mm.revert();
  },[]);
  return <svg ref={wave} className="flight-wave" aria-hidden="true" viewBox="0 0 1044 80" fill="none" stroke="currentColor">
    <g><g>{bars.map(({x,h})=><line key={x} x1={x} x2={x} y1={40-h} y2={40+h} strokeWidth="2"/>)}</g></g>
    <path d="M0 40H432L630 5L504 74L509 52L630 5L523 50L504 74L545 54L630 5L569 40H1044" pathLength="1" strokeDasharray="1" opacity="0"/>
  </svg>;
}
