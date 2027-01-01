"use client";
import SoftBlurIn from "../smoothui/soft-blur-in";
import DepthParallaxWords from "../smoothui/depth-parallax-words";

import {useCallback,useLayoutEffect,useRef,useState,type CSSProperties,type KeyboardEvent,type PointerEvent} from "react";
import Image from "next/image";
import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";

import {previews,type Preview} from "./previews";
import {MobilePreview} from "./MobilePreview";
import "./previews.css";

function ProjectScreen({item}:{item:Preview}){
  return <div className="about-provided-preview" data-preview={item.id}>
    <Image src={item.desktop} width={item.width} height={item.height} alt={item.name+" project preview"} unoptimized loading="eager" decoding="sync" draggable={false}/>
  </div>;
}

export function AboutSection(){
  const sectionRef=useRef<HTMLElement>(null);
  const pinRef=useRef<HTMLDivElement>(null);
  const stageRef=useRef<HTMLDivElement>(null);
  const scrollTriggerRef=useRef<ScrollTrigger|null>(null);
  const gesture=useRef({id:-1,x:0,y:0,dragged:false});
  const activeRef=useRef(0);
  const [active,setActive]=useState(0);
  const [reduced,setReduced]=useState(false);
  const item=previews[active];

  const select=useCallback((index:number)=>{
    const next=Math.max(0,Math.min(previews.length-1,index));
    const trigger=scrollTriggerRef.current;
    if(trigger&&trigger.end>trigger.start){
      const settleRange=.92;
      const maxIndex=previews.length-1;
      const progress=(next/maxIndex)*settleRange;
      window.scrollTo({top:trigger.start+(trigger.end-trigger.start)*progress,behavior:reduced?"instant":"smooth"});
      return;
    }
    activeRef.current=next;
    setActive(next);
  },[reduced]);

  useLayoutEffect(()=>{
    const section=sectionRef.current;
    const pin=pinRef.current;
    const stage=stageRef.current;
    if(!section||!pin||!stage)return;
    gsap.registerPlugin(ScrollTrigger);
    const pref=window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(pref.matches);
    let disposed=false;
    const pending=new Map<Preview,Promise<unknown>>();
    function load(item:Preview){
      const cached=pending.get(item);
      if(cached)return cached;
      const pair=Promise.all([item.desktop,item.mobile].map(src=>{
        const image=new window.Image();
        image.src=src;
        return image.decode().then(()=>image);
      })).catch(()=>{pending.delete(item)});
      pending.set(item,pair);
      return pair;
    }
    const warmup=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting)return;
      previews.forEach(load);
      warmup.disconnect();
    },{rootMargin:"35% 0px"});
    warmup.observe(section);
    // A single commit changes both screens, controls and caption. Ignore
    // slower image decodes if the user has already reversed or moved on.
    function sync(self:ScrollTrigger){
      const progress=gsap.utils.clamp(0,1,self.progress/.92);
      const next=Math.round(progress*(previews.length-1));
      if(next===activeRef.current)return;
      activeRef.current=next;
      load(previews[next]).then(()=>{
        if(!disposed&&activeRef.current===next)setActive(next);
      });
    }
    const ctx=gsap.context(()=>{
      const trigger=ScrollTrigger.create({
        trigger:section,start:"top top",end:"bottom bottom",invalidateOnRefresh:true,
        onUpdate:sync,onRefresh:sync,
        onLeave:()=>{document.body.style.backgroundColor="#faf9f5";document.body.dataset.theme="light";},
        onEnterBack:()=>{document.body.dataset.theme="dark";},
      });
      scrollTriggerRef.current=trigger;
      document.fonts?.ready.then(()=>{if(!disposed)ScrollTrigger.refresh()});
    },section);
    const change=()=>{setReduced(pref.matches);ScrollTrigger.refresh();};
    pref.addEventListener("change",change);
    return ()=>{disposed=true;warmup.disconnect();pending.clear();pref.removeEventListener("change",change);scrollTriggerRef.current=null;ctx.revert();};
  },[]);

  useLayoutEffect(()=>{
    const stage=stageRef.current;
    if(!stage||reduced)return;
    const ctx=gsap.context(()=>{
      gsap.from(".about-provided-preview,.mobile-page",{scale:1.035,filter:"blur(2px)",duration:.48,ease:"power3.out",clearProps:"transform,filter"});
    },stage);
    return ()=>ctx.revert();
  },[active,reduced]);

  const onPointerDown=(event:PointerEvent<HTMLDivElement>)=>{
    if(event.pointerType!=="touch"&&(event.button!==0))return;
    gesture.current={id:event.pointerId,x:event.clientX,y:event.clientY,dragged:false};
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove=(event:PointerEvent<HTMLDivElement>)=>{
    const rect=event.currentTarget.getBoundingClientRect();
    const x=(event.clientX-rect.left)/rect.width-.5;
    const y=(event.clientY-rect.top)/rect.height-.5;
    if(!reduced&&event.pointerType!=="touch"){
      const host=event.currentTarget.closest<HTMLElement>(".about-visual-column");
      host?.style.setProperty("--pointer-x",`${x*12}px`);
      host?.style.setProperty("--pointer-y",`${y*10}px`);
      host?.style.setProperty("--tilt-x",`${x*2.2}deg`);
      host?.style.setProperty("--tilt-y",`${y*-1.8}deg`);
    }
    if(gesture.current.id===event.pointerId&&Math.hypot(event.clientX-gesture.current.x,event.clientY-gesture.current.y)>8)gesture.current.dragged=true;
  };
  const onPointerUp=(event:PointerEvent<HTMLDivElement>)=>{
    const current=gesture.current;
    if(current.id!==event.pointerId)return;
    const dx=event.clientX-current.x,dy=event.clientY-current.y;
    if(current.dragged&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.25)select(activeRef.current+(dx<0?1:-1));
    current.id=-1;
    if(event.currentTarget.hasPointerCapture(event.pointerId))event.currentTarget.releasePointerCapture(event.pointerId);
  };
  const resetPointer=(event:PointerEvent<HTMLDivElement>)=>{
    const host=event.currentTarget.closest<HTMLElement>(".about-visual-column");
    host?.style.setProperty("--pointer-x","0px");host?.style.setProperty("--pointer-y","0px");
    host?.style.setProperty("--tilt-x","0deg");host?.style.setProperty("--tilt-y","0deg");
  };
  const onKeyDown=(event:KeyboardEvent<HTMLDivElement>)=>{
    if(event.key==="ArrowRight"){event.preventDefault();select(activeRef.current+1);}
    if(event.key==="ArrowLeft"){event.preventDefault();select(activeRef.current-1);}
    if(event.key==="Home"){event.preventDefault();select(0);}
    if(event.key==="End"){event.preventDefault();select(previews.length-1);}
  };
  const magnetic=(event:PointerEvent<HTMLButtonElement>)=>{
    if(reduced||event.pointerType==="touch")return;
    const rect=event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.transform=`translate(${(event.clientX-rect.left-rect.width/2)*.13}px,${(event.clientY-rect.top-rect.height/2)*.17}px)`;
  };
  const goWork=useCallback((event:React.MouseEvent<HTMLAnchorElement>)=>{
    event.preventDefault();
    const work=document.getElementById("work");
    if(work){history.pushState(null,"","#work");work.scrollIntoView({behavior:reduced?"instant":"smooth"});}
  },[reduced]);

  return <section id="about" className="about-section" ref={sectionRef} aria-labelledby="about-heading">
    <div className="about-pin" ref={pinRef}>

      <div className="about-grid">
        <div className="about-copy">
          <Image className="flight-feather" src="/flight/feather.webp" alt="" width={660} height={1470} unoptimized/>
          <h2 id="about-heading" className="about-title" aria-label="Curious by nature. Restless by choice.">
            <span className="about-title__line" aria-hidden="true"><DepthParallaxWords triggerOnView delay={0}>CURIOUS</DepthParallaxWords></span>
            <span className="about-title__line" aria-hidden="true"><DepthParallaxWords triggerOnView delay={100}>BY NATURE.</DepthParallaxWords></span>
            <span className="about-title__line about-title__line--accent" aria-hidden="true"><DepthParallaxWords triggerOnView delay={200}>RESTLESS</DepthParallaxWords></span>
            <span className="about-title__line" aria-hidden="true"><DepthParallaxWords triggerOnView delay={300}>BY CHOICE.</DepthParallaxWords></span>
          </h2>
          <p className="about-intro"><b>Laxman Joshi</b> <SoftBlurIn triggerOnView stagger={6}>— Creative Developer &amp; Designer. I turn curious ideas into tactile digital experiences, then stay for the last four pixels.</SoftBlurIn></p>
          <div className="about-selected">
            <h3 aria-live="polite">{item.line}</h3>
          </div>
          <div className="about-controls" aria-label="Showcase controls">
            <button type="button" className="about-arrow" aria-label="Previous preview" disabled={active===0} onClick={()=>select(active-1)} onPointerMove={magnetic} onPointerLeave={e=>{e.currentTarget.style.transform="";}}>Prev</button>
            <div className="about-pagination" role="group" aria-label="Choose a project preview">
              {previews.map((preview,i)=><button key={preview.id} type="button" aria-label={`Show ${preview.name} preview`} aria-pressed={active===i} onClick={()=>select(i)}><span/></button>)}
            </div>
            <button type="button" className="about-arrow" aria-label="Next preview" disabled={active===previews.length-1} onClick={()=>select(active+1)} onPointerMove={magnetic} onPointerLeave={e=>{e.currentTarget.style.transform="";}}>Next</button>
          </div>
          <a className="about-work-link" href="#work" onClick={goWork}>Explore work</a>
        </div>

        <div className="about-visual-column">
          <div className="about-gallery" style={{"--preview-ratio":item.width/item.height} as CSSProperties} ref={stageRef} role="region" aria-roledescription="carousel" aria-label="Seven project previews; scroll vertically to browse" tabIndex={0} onKeyDown={onKeyDown} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onPointerLeave={resetPointer}>
            <div className={`about-orbit about-orbit--back about-tone--${item.id}`} aria-hidden="true"/>
            <div className="about-browser about-device--desktop">
              <div className="about-browser__bar"><span className="browser-lights"><i/><i/><i/></span><span className="browser-address"><i>◈</i> {item.name}</span><span className="browser-menu">•••</span></div>
              <div className="about-window-screen"><ProjectScreen key={item.id} item={item}/></div>
              <div className="about-browser__chin" aria-hidden/>
            </div>
            <div className="about-phone about-device--phone" aria-hidden="true">
              <div className="about-phone__island"/><div className="about-phone__screen"><MobilePreview key={item.id} item={item}/></div>
            </div>
            <span className="about-corner about-corner--one" aria-hidden="true">✳</span><span className="about-corner about-corner--two" aria-hidden="true">↗</span>
          </div>
        </div>
      </div>
    </div>
  </section>;
}
