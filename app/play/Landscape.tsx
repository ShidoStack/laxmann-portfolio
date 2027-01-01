"use client";

import Image from "next/image";
import {useEffect,useLayoutEffect,useRef,useState,type KeyboardEvent} from "react";
import {X} from "lucide-react";
import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {horizons} from "./horizons";
import skyline from "./skyline.json";
import "./landscape.css";

function useDepth(){
  const scene=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const el=scene.current!;
    gsap.registerPlugin(ScrollTrigger);
    const media=gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)",()=>{
      let visible=false;
      const update=()=>el.toggleAttribute("data-active",visible&&!document.hidden&&!document.querySelector("dialog[open]"));
      const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()});
      observer.observe(el);
      document.addEventListener("visibilitychange",update);
      const modal=new MutationObserver(update);
      modal.observe(el.closest("#play")!,{subtree:true,attributes:true,attributeFilter:["open"]});
      gsap.fromTo(el,{"--depth":-1},{"--depth":1,ease:"none",
        scrollTrigger:{trigger:el.parentElement,start:"top bottom",end:"bottom top",scrub:true}});
      return ()=>{
        observer.disconnect();
        modal.disconnect();
        document.removeEventListener("visibilitychange",update);
        el.removeAttribute("data-active");
      };
    });
    return ()=>media.revert();
  },[]);
  return scene;
}

export function Landscape(){
  const scene=useDepth();
  const sun=useRef<HTMLButtonElement>(null);
  const viewer=useRef<HTMLDialogElement>(null);
  const saved=useRef(0);
  const pointer=useRef<{x:number;y:number;id:number}|null>(null);
  const [index,setIndex]=useState<number|null>(null);
  const item=index===null?null:horizons[index];
  const move=(delta:number)=>setIndex(i=>i===null?i:(i+delta+horizons.length)%horizons.length);

  function open(){
    const dialog=viewer.current!;
    if(dialog.open)return;
    saved.current=window.scrollY;
    const {left,top,width,height}=sun.current!.getBoundingClientRect();
    const x=left+width/2,y=top+height/2;
    setIndex(0);
    dialog.showModal();
    if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    const radius=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    const circle=(r:number)=>"circle("+r+"px at "+x+"px "+y+"px)";
    dialog.animate([{clipPath:circle(width/2)},{clipPath:circle(radius+2)}],
      {duration:740,easing:"cubic-bezier(.55,.03,.17,1)"});
  }

  function restore(){
    viewer.current?.getAnimations().forEach(animation=>animation.cancel());
    setIndex(null);
    pointer.current=null;
    window.scrollTo({top:saved.current,behavior:"instant"});
    sun.current?.focus({preventScroll:true});
  }

  function onKey(event:KeyboardEvent<HTMLDialogElement>){
    if(event.key==="Tab"){
      const elements=event.currentTarget.querySelectorAll<HTMLElement>("button,a");
      const first=elements[0],last=elements[elements.length-1];
      if(event.shiftKey?document.activeElement===first:document.activeElement===last){
        event.preventDefault();
        (event.shiftKey?last:first).focus();
      }
    }
    if(event.key==="ArrowLeft"||event.key==="ArrowRight"){
      event.preventDefault();
      move(event.key==="ArrowLeft"?-1:1);
    }
  }

  useEffect(()=>{
    if(index===null)return;
    // Only small neighbouring previews. Full-size requests belong to the active slide.
    const images=[-1,1].map(step=>horizons[(index+step+horizons.length)%horizons.length].thumb);
    for(const src of images)if(src){
      const next=new window.Image();
      next.fetchPriority="low";
      next.src=src;
    }
  },[index]);

  return <>
    <div className="summit-scene" ref={scene}>
      <Image className="far-range" src="/play/alpine/ranges.webp" width={1920} height={1080} alt="" unoptimized/>
      <div className="snow-line">
        {/* The skyline is measured in the summit plate's local coordinates.
            Clipping the button's parent excludes every buried part from hit testing. */}
        <div className="sun-window" style={{clipPath:skyline}}>
          <button type="button" ref={sun} onClick={open} className="mountain-sun"
            aria-haspopup="dialog" aria-controls="horizon-viewer" aria-label="Open sunrise, sunset and moon photography"/>
        </div>
        <Image src="/play/alpine/summit.webp" width={1774} height={887} alt="" unoptimized/>
      </div>
      <div className="valley-mist"/>
      <Image className="near-pass" src="/play/alpine/pass.webp" width={2400} height={528} alt="" unoptimized/>
      <Image className="traveller" src="/play/alpine/traveller.webp" width={1774} height={887}
        alt="A solitary backpacker looks across mist-filled valleys toward a snow-covered peak." unoptimized/>
    </div>
    <dialog className="horizon-viewer" id="horizon-viewer" aria-label="Sunrise, sunset and moon photography"
      ref={viewer} onClose={restore} onKeyDown={onKey}>
      <button type="button" className="horizon-close" aria-label="Close photography" onClick={()=>viewer.current?.close()}><X size={21}/></button>
      {item&&index!==null&&<>
        <div className="horizon-image"
          onPointerDown={event=>{
            if(!event.isPrimary||event.button!==0)return;
            pointer.current={id:event.pointerId,x:event.clientX,y:event.clientY};
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerCancel={()=>{pointer.current=null}}
          onPointerUp={event=>{
            const start=pointer.current;
            pointer.current=null;
            if(!start||start.id!==event.pointerId)return;
            const dx=event.clientX-start.x,dy=event.clientY-start.y;
            if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.25)move(dx<0?1:-1);
          }}>
          <div key={item.id} className="horizon-print" style={{backgroundImage:item.thumb?"url("+item.thumb+")":undefined}}>
            <Image src={item.src} alt={item.alt} fill loading="eager" draggable={false} fetchPriority="high"
              sizes={item.width&&item.height?"min(94vw,"+Math.round(88*item.width/item.height)+"vh)":"94vw"}/>
          </div>
        </div>
        <div className="horizon-controls">
          <button type="button" aria-label="Previous image" onClick={()=>move(-1)}>Prev</button>
          <div role="status" aria-atomic="true">
            <strong>{item.category}</strong> <span>{index+1} / {horizons.length}</span>
            <small>{item.demo?"Demo artwork":<a href={"/credits#"+item.id} target="_blank" rel="noopener noreferrer">Photo credits</a>}{item.caption&&" · "+item.caption}</small>
            <span className="sr-only">{item.alt}</span>
          </div>
          <button type="button" aria-label="Next image" onClick={()=>move(1)}>Next</button>
        </div>
      </>}
    </dialog>
  </>;
}
