"use client";
import SoftBlurIn from "../smoothui/soft-blur-in";
import PerCharacterRise from "../smoothui/per-character-rise";

import {useLayoutEffect,useRef,useState} from "react";
import {Crane} from "../flight/Crane";
import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";

const services=["Brand Identity","Website Design","Website Development","Café & Restaurant Websites","Fitness & Gym Websites"];

export function FreelanceSection({months=7,projects=11}:{months?:number;projects?:number}){
  const sectionRef=useRef<HTMLElement>(null);
  const statRefs=useRef<Array<HTMLSpanElement|null>>([]);
  const servicesRef=useRef<HTMLDivElement>(null);
  const [activeService,setActiveService]=useState<number|null>(null);
  const [reduced,setReduced]=useState(false);

  useLayoutEffect(()=>{
    const section=sectionRef.current;
    if(!section)return;
    gsap.registerPlugin(ScrollTrigger);
    const preference=window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(preference.matches);
    const context=gsap.context(()=>{
      if(!preference.matches){
        statRefs.current.forEach((node,index)=>{
          if(!node)return;
          gsap.fromTo(node,{yPercent:115,rotateX:-45,autoAlpha:0},{yPercent:0,rotateX:0,autoAlpha:1,duration:.82,delay:index*.12,ease:"power4.out",scrollTrigger:{trigger:section,start:"top 70%",once:true}});
        });
        const labels=servicesRef.current?.querySelectorAll<HTMLElement>(".service-label");
        if(labels?.length)gsap.fromTo(labels,{autoAlpha:0},{autoAlpha:1,stagger:.07,duration:.5,ease:"power2.out",scrollTrigger:{trigger:servicesRef.current,start:"top 98%",once:true}});
        gsap.fromTo(section.querySelectorAll(".freelance-copy-reveal"),{autoAlpha:0},{autoAlpha:1,stagger:.12,duration:.7,ease:"power3.out",scrollTrigger:{trigger:section,start:"top 72%",once:true}});
      }
      document.fonts?.ready.then(()=>ScrollTrigger.refresh());
    },section);
    const onPreference=()=>setReduced(preference.matches);
    preference.addEventListener("change",onPreference);
    return ()=>{preference.removeEventListener("change",onPreference);context.revert();};
  },[]);

  return <section id="freelance" className="freelance-section" ref={sectionRef} aria-labelledby="freelance-heading">
    <div className="freelance-inner">

      <svg className="tower-lead" aria-hidden="true" viewBox="0 0 1000 100" preserveAspectRatio="none">
        <path d="M235 0 Q235 54 303 54 H504 Q560 54 560 100" strokeDasharray="2 5"/>
      </svg>
      <div className="practice-stage">
        <div className="practice-copy">
          <h2 id="freelance-heading" aria-label="Freelance." className="freelance-heading"><PerCharacterRise className="dark-type" triggerOnView stagger={54}>FREELANCE</PerCharacterRise><span>.</span></h2>
          <div className="freelance-grid">
            <div className="freelance-introduction">
              <p className="freelance-role">Independent Developer &amp; Designer</p>
              <p className="freelance-description"><SoftBlurIn triggerOnView stagger={6}>From a café’s first impression to a gym’s digital presence.</SoftBlurIn><br className="freelance-desktop-break"/><SoftBlurIn triggerOnView stagger={6}> I help small businesses find their identity online.</SoftBlurIn></p>
              <span className="freelance-caption">A SMALL PRACTICE FOR DISTINCTIVE DIGITAL WORK</span>
            </div>
            <div className="freelance-stats" aria-label="Freelance experience statistics">
              <div className="freelance-stat"><span className="freelance-stat__value" aria-label={`${String(months).padStart(2,"0")} months freelancing`}><span className="freelance-number-window"><span ref={node=>{statRefs.current[0]=node;}}>{String(months).padStart(2,"0")}</span></span></span><span className="freelance-stat__label">Months freelancing</span></div>
              <div className="freelance-stat"><span className="freelance-stat__value" aria-label={`${String(projects).padStart(2,"0")} or more projects delivered`}><span className="freelance-number-window"><span ref={node=>{statRefs.current[1]=node;}}>{String(projects).padStart(2,"0")}<b>+</b></span></span></span><span className="freelance-stat__label">Projects delivered</span></div>
            </div>
          </div>
        </div>
        <Crane/>
      </div>
      <div className="freelance-services">
        <div className="freelance-services__label freelance-copy-reveal"><span>WHAT I CAN HELP WITH</span></div>
        <div className="services-window"><div className="services-track" ref={servicesRef} role="group" aria-label="Freelance services">
          {services.map((service,index)=><button key={service} type="button" className={`service-label${activeService===index?" is-selected":""}`} aria-pressed={activeService===index} onClick={()=>setActiveService(activeService===index?null:index)} onPointerMove={event=>{if(reduced||event.pointerType==="touch")return;const r=event.currentTarget.getBoundingClientRect();const dx=event.clientX-(r.left+r.width/2);event.currentTarget.style.transform=`translateY(-3px) translateX(${gsap.utils.clamp(-4,4,dx*.045)}px)`;}} onPointerLeave={event=>{event.currentTarget.style.transform="";}}><span>{String(index+1).padStart(2,"0")}</span>{service}</button>)}
        </div></div>
      </div>
      <div className="freelance-bottom freelance-copy-reveal"><span>INDEPENDENT BY DESIGN</span><span>GOOD IDEAS DESERVE GOOD DETAILS <b>✳</b></span></div>
    </div>
  </section>;
}
