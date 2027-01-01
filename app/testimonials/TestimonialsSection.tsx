"use client";
import SoftBlurIn from "../smoothui/soft-blur-in";
import PerWordCrossfade from "../smoothui/per-word-crossfade";

import {useLayoutEffect,useRef} from "react";
import {Signal} from "../flight/Signal";
import Image from "next/image";
import {testimonials,type Testimonial} from "./testimonials-data";

const rows:Testimonial[][]=[[],[]];
testimonials.forEach((item,index)=>rows[index%2].push(item));

export function TestimonialsSection(){
  const section=useRef<HTMLElement>(null);
  const drag=useRef<{pointer:number;x:number}|null>(null);

  useLayoutEffect(()=>{
    const element=section.current;
    if(!element)return;
    const observer=new IntersectionObserver(([entry])=>{
      element.toggleAttribute("data-away",!entry.isIntersecting);
    });
    observer.observe(element);
    return ()=>observer.disconnect();
  },[]);

  // Seek the running animation without changing its rate or playing state.
  const nudge=(lane:HTMLDivElement,delta:number)=>{
    const track=lane.querySelector<HTMLElement>(".kind-track");
    const animation=track?.getAnimations()[0];
    if(!track||!animation)return;
    const width=track.getBoundingClientRect().width/2;
    const period=Number(animation.effect?.getTiming().duration);
    if(!width||!period)return;
    const direction=lane.classList.contains("kind-lane-1")?-1:1;
    const time=Number(animation.currentTime)+direction*delta*period/width;
    animation.currentTime=((time%period)+period)%period;
  };
  const startDrag=(event:React.PointerEvent<HTMLDivElement>)=>{
    if(!event.isPrimary||event.button!==0)return;
    drag.current={pointer:event.pointerId,x:event.clientX};
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.dragging="true";
  };
  const moveDrag=(event:React.PointerEvent<HTMLDivElement>)=>{
    const current=drag.current;
    if(current?.pointer!==event.pointerId)return;
    nudge(event.currentTarget,event.clientX-current.x);
    current.x=event.clientX;
  };
  const endDrag=(event:React.PointerEvent<HTMLDivElement>)=>{
    if(drag.current?.pointer!==event.pointerId)return;
    drag.current=null;
    delete event.currentTarget.dataset.dragging;
  };
  const moveByKeyboard=(event:React.KeyboardEvent<HTMLDivElement>)=>{
    if(event.key!=="ArrowLeft"&&event.key!=="ArrowRight")return;
    event.preventDefault();
    nudge(event.currentTarget,event.key==="ArrowRight"?-92:92);
  };
  const pointerGlow=(event:React.PointerEvent<HTMLElement>)=>{
    if(event.pointerType==="touch")return;
    const rect=event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--gloss-x",`${((event.clientX-rect.left)/rect.width)*100}%`);
    event.currentTarget.style.setProperty("--gloss-y",`${((event.clientY-rect.top)/rect.height)*100}%`);
    event.currentTarget.style.setProperty("--gloss-opacity","1");
  };
  const clearGlow=(event:React.PointerEvent<HTMLElement>)=>event.currentTarget.style.setProperty("--gloss-opacity","0");

  const renderCards=(items:readonly Testimonial[],duplicate=false)=>items.map(item=><article className="kind-card" key={`${duplicate?"copy-":""}${item.id}`} role="listitem" onPointerMove={pointerGlow} onPointerLeave={clearGlow}>
    <div className="kind-card-top">
      {item.sample&&<span className="kind-sample-tag">SAMPLE</span>}
      <span className="kind-project">{item.project}</span>
    </div>
    <p className="kind-quote">“{item.quote}”</p>
    <div className="kind-person"><span className="kind-avatar" aria-hidden="true">{item.initials}</span><span className="kind-person-copy"><b>{item.name}</b><small>{item.role}</small></span><span className="kind-mark" aria-hidden="true">✳</span></div>
  </article>);

  return <section id="testimonials" className="kind-section" ref={section} aria-labelledby="kind-title">
    <div className="kind-heading-wrap">
      <Image className="quote-open" src="/flight/quote.webp" width={668} height={580} alt="" unoptimized/>
      <Image className="quote-close" src="/flight/quote.webp" width={668} height={580} alt="" unoptimized/>
      <p className="kind-eyebrow"><span/>A SMALL NOTE FROM THE WORK</p>
      <h2 className="kind-title" id="kind-title"><PerWordCrossfade triggerOnView stagger={150}>Kind words</PerWordCrossfade></h2>
      <p className="kind-support"><SoftBlurIn triggerOnView stagger={6}>A few words from the people behind the projects.</SoftBlurIn></p>
    </div>

    <div className="kind-rows" role="group" aria-label="Testimonial carousels">
      {rows.map((items,index)=><div key={index} className={`kind-lane kind-lane-${index+1}`} role="group" aria-label={`Testimonials row ${index+1}`} tabIndex={0} onKeyDown={moveByKeyboard} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag}>
        <div className="kind-track">
          <div className="kind-set" role="list" aria-label={`Row ${index+1}`}>{renderCards(items)}</div>
          <div className="kind-set" role="list" aria-hidden="true">{renderCards(items,true)}</div>
        </div>
      </div>)}
    </div>

    <Signal/>
    <div className="kind-controls"><span className="kind-control-note">DRAG TO EXPLORE &nbsp;·&nbsp; ARROW KEYS NUDGE THE ROW</span></div>
  </section>;
}
