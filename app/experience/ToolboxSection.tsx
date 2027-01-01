"use client";
import SoftBlurIn from "../smoothui/soft-blur-in";
import BottomUpLetters from "../smoothui/bottom-up-letters";

import {useCallback,useLayoutEffect,useRef,useState} from "react";
import Image from "next/image";
import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {skillCategories,totalSkillCount} from "./skills-data";

const flowerAngles=[0,82,164,246];

export function ToolboxSection(){
  const sectionRef=useRef<HTMLElement>(null);
  const shadowRef=useRef<HTMLDivElement>(null);
  const scrollRotorRef=useRef<HTMLDivElement>(null);
  const flowerRef=useRef<HTMLDivElement>(null);
  const listRef=useRef<HTMLDivElement>(null);
  const activeRef=useRef("full-stack");
  const [active,setActive]=useState("full-stack");
  const [group,setGroup]=useState("frontend");
  const [reduced,setReduced]=useState(false);
  const panelRefs=useRef(new Map<string,HTMLDivElement>());
  const pointerTo=useRef<((value:number)=>void)|null>(null);
  const tiltTo=useRef<((value:number)=>void)|null>(null);
  const pointerRXRef=useRef<((value:number)=>void)|null>(null);
  const pointerRYRef=useRef<((value:number)=>void)|null>(null);
  const categoryIndex=Math.max(0,skillCategories.findIndex(category=>category.id===active));
  const current=skillCategories[categoryIndex];
  const currentGroup=current.groups?.find(item=>item.id===group)??current.groups?.[0];

  const selectCategory=useCallback((id:string)=>{
    activeRef.current=id;
    setActive(id);
    const selected=skillCategories.find(category=>category.id===id);
    if(selected?.groups?.length)setGroup(selected.groups[0].id);
  },[]);

  const setPanel=(id:string,node:HTMLDivElement|null)=>{
    if(node)panelRefs.current.set(id,node);else panelRefs.current.delete(id);
  };

  useLayoutEffect(()=>{
    const section=sectionRef.current;
    const flower=flowerRef.current;
    const rotor=scrollRotorRef.current;
    if(!section||!flower||!rotor)return;
    gsap.registerPlugin(ScrollTrigger);
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(motion.matches);
    const ctx=gsap.context(()=>{
      const pointerX=gsap.quickTo(flower,"x",{duration:.65,ease:"power3.out"});
      const pointerY=gsap.quickTo(flower,"y",{duration:.65,ease:"power3.out"});
      const pointerRX=gsap.quickTo(flower,"rotationY",{duration:.65,ease:"power3.out"});
      const pointerRY=gsap.quickTo(flower,"rotationX",{duration:.65,ease:"power3.out"});
      const scrollRotate=gsap.quickTo(rotor,"rotation",{duration:.22,ease:"power2.out"});
      pointerTo.current=pointerX;
      tiltTo.current=pointerY;
      pointerRXRef.current=pointerRX;
      pointerRYRef.current=pointerRY;
      ScrollTrigger.create({
        trigger:section,
        start:"top bottom",
        end:"bottom top",
        invalidateOnRefresh:true,
        onUpdate:self=>{
          section.style.setProperty("--trace",String(motion.matches?1:Math.min(1,self.progress*2.3)));
          const progressAngle=self.progress*175;
          const inertia=motion.matches?0:gsap.utils.clamp(-10,10,self.getVelocity()/260);
          if(motion.matches)gsap.set(rotor,{rotation:progressAngle});else scrollRotate(progressAngle+inertia);
          if(shadowRef.current)shadowRef.current.style.transform=`translateX(${Math.sin(self.progress*Math.PI*2)*10}px) scaleX(${1+Math.min(Math.abs(inertia),8)*.012})`;
        },
      });
      if(!motion.matches){
        gsap.fromTo(section.querySelectorAll(".toolbox-copy-reveal"),{autoAlpha:0},{autoAlpha:1,stagger:.08,duration:.75,ease:"power3.out",scrollTrigger:{trigger:section,start:"top 78%",once:true}});
      }
      document.fonts?.ready.then(()=>ScrollTrigger.refresh());
    },section);
    const onMotion=()=>setReduced(motion.matches);
    motion.addEventListener("change",onMotion);
    return ()=>{
      pointerTo.current=null;tiltTo.current=null;pointerRXRef.current=null;pointerRYRef.current=null;
      motion.removeEventListener("change",onMotion);ctx.revert();
    };
  },[]);

  useLayoutEffect(()=>{
    const flower=flowerRef.current;
    if(!flower)return;
    const tween=gsap.to(flower,{rotation:flowerAngles[categoryIndex],duration:reduced?0:.82,ease:"back.out(1.35)",overwrite:"auto"});
    return ()=>{tween.kill();};
  },[categoryIndex,reduced]);

  useLayoutEffect(()=>{
    const panels=panelRefs.current;
    const selected=panels.get(active);
    if(reduced){
      for(const [id,panel] of panels){panel.style.height=id===active?"auto":"0px";panel.style.opacity=id===active?"1":"0";panel.style.visibility=id===active?"visible":"hidden";}
      ScrollTrigger.refresh();
      return;
    }
    const work:gsap.core.Animation[]=[];
    for(const [id,panel] of panels){
      if(id===active){
        panel.style.visibility="visible";
        work.push(gsap.fromTo(panel,{height:0,autoAlpha:0},{height:"auto",autoAlpha:1,duration:.42,ease:"power3.out",onComplete:()=>ScrollTrigger.refresh()}));
      }else{
        work.push(gsap.to(panel,{height:0,autoAlpha:0,duration:.25,ease:"power2.in",onComplete:()=>{panel.style.visibility="hidden";}}));
      }
    }
    const marks=selected?.querySelectorAll<HTMLElement>(".skill-entry");
    if(marks?.length)work.push(gsap.fromTo(marks,{y:12,scale:.92,autoAlpha:0},{y:0,scale:1,autoAlpha:1,stagger:.025,duration:.38,ease:"back.out(1.5)"}));
    return ()=>{work.forEach(animation=>animation.kill());};
  },[active,group,reduced]);

  const pointerMove=(event:React.PointerEvent<HTMLElement>)=>{
    if(reduced||event.pointerType==="touch"||!flowerRef.current)return;
    const rect=event.currentTarget.getBoundingClientRect();
    const x=(event.clientX-rect.left)/rect.width-.5;
    const y=(event.clientY-rect.top)/rect.height-.5;
    pointerTo.current?.(x*13);
    tiltTo.current?.(y*8);
    pointerRXRef.current?.(x*4);
    pointerRYRef.current?.(y*-3);
  };
  const pointerLeave=()=>{
    pointerTo.current?.(0);tiltTo.current?.(0);
    pointerRXRef.current?.(0);pointerRYRef.current?.(0);
  };
  const selectGroup=(index:number)=>{
    const groups=current.groups??[];
    if(!groups.length)return;
    const next=(index+groups.length)%groups.length;
    setGroup(groups[next].id);
  };

  return <section id="toolbox" className="toolbox-section" ref={sectionRef} aria-labelledby="toolbox-heading">
    <svg className="calibration-lead" aria-hidden="true" viewBox="0 0 300 120" preserveAspectRatio="none">
      <path d="M273 0 Q260 59 169 59 H50 Q5 59 5 116" strokeDasharray="2 6" />
      <path d="M278 0 Q264 65 171 65 H135" stroke="#ff632e" strokeDasharray="1 5"/>
    </svg>
    <div className="toolbox-layout">
      <div className="toolbox-editorial">
        <h2 id="toolbox-heading" aria-label="Toolbox." className="toolbox-heading"><BottomUpLetters triggerOnView className="dark-type" stagger={45}>TOOLBOX</BottomUpLetters><span>.</span></h2>
        <p className="toolbox-deck"><SoftBlurIn triggerOnView stagger={6}>Always learning.</SoftBlurIn><br/><SoftBlurIn triggerOnView stagger={6}>Never quite satisfied.</SoftBlurIn></p>
        <div className="flower-stage toolbox-copy-reveal" onPointerMove={pointerMove} onPointerLeave={pointerLeave} aria-label="Reflective chrome flower with an orange mechanical center">
          <div className="flower-ticks" aria-hidden="true">{Array.from({length:96},(_,index)=><i key={index} style={{transform:`rotate(${index*3.75}deg)`}} className={index%8===0?"is-long":""}/>)}</div>
          <div className="flower-shadow" ref={shadowRef}/>
          <div className="flower-scroll-rotor" ref={scrollRotorRef}>
            <div className="flower-art" ref={flowerRef}>
              <Image className="flower-echo" src="/flight/outline.webp" width={1488} height={1376} alt="" unoptimized/>
              <Image className="flower-image" src="/skills/chrome-flower.png" alt="" width={1312} height={1199} sizes="(max-width: 760px) 68vw, (max-width: 1100px) 35vw, 28vw" priority={false}/>
            </div>
          </div>
          <svg aria-hidden="true" className="flower-type" viewBox="0 0 400 400">
            <defs><path id="petal-track" d="M200 25a175 175 0 1 1 0 350a175 175 0 1 1 0-350"/></defs>
            {["learn.build","test.iterate","ship.repeat","experiment","code.design"].map((phrase,i)=>
              <text key={phrase}><textPath href="#petal-track" startOffset={i*20+"%"}>{phrase}<tspan fill="#ff632e"> ◆</tspan></textPath></text>)}
          </svg>
        </div>
        <p className="toolbox-count toolbox-copy-reveal"><strong>{String(totalSkillCount).padStart(2,"0")}</strong> ways to keep learning</p>
      </div>

      <div className="skills-list" ref={listRef} aria-label="Skills and technologies">
        {skillCategories.map(category=>{
          const expanded=category.id===active;
          const groups=category.groups??[];
          const activeTab=category.id===active?currentGroup?.id:groups[0]?.id;
          const currentSkills=category.skills??groups.find(item=>item.id===activeTab)?.skills??[];
          return <div className={`skill-category${expanded?" is-active":""}`} key={category.id} data-category={category.id}>
            <button type="button" className="skill-category__toggle" aria-expanded={expanded} aria-controls={`skills-${category.id}`} onClick={()=>selectCategory(category.id)}>
              <span className="skill-category__number">{category.number}</span>
              <span className="skill-category__name">{category.name}</span>
              <span className="skill-category__control" aria-hidden="true">{expanded?"−":"+"}</span>
            </button>
            <div id={`skills-${category.id}`} className="skills-panel" ref={node=>setPanel(category.id,node)} aria-hidden={!expanded} inert={!expanded}>
              {groups.length>0&&<div className="skill-tabs" role="tablist" aria-label="Full Stack Development skill groups" onKeyDown={event=>{if(event.key==="ArrowRight"||event.key==="ArrowLeft"){event.preventDefault();const direction=event.key==="ArrowRight"?1:-1;const nextIndex=(groups.findIndex(item=>item.id===activeTab)+direction+groups.length)%groups.length;selectGroup(nextIndex);document.getElementById(`skill-tab-${groups[nextIndex].id}`)?.focus();}}}>
                {groups.map(item=><button key={item.id} type="button" role="tab" id={`skill-tab-${item.id}`} aria-selected={item.id===activeTab} aria-controls="skill-group-panel" tabIndex={item.id===activeTab?0:-1} onClick={()=>setGroup(item.id)}>{item.label}<span>{String(item.skills.length).padStart(2,"0")}</span></button>)}
              </div>}
              <div id="skill-group-panel" className="skill-grid" role={groups.length?"tabpanel":undefined} aria-labelledby={groups.length?`skill-tab-${activeTab}`:undefined}>
                {currentSkills.map(item=><div className="skill-entry" key={item.name}>
                  <span className="skill-mark" style={{"--skill-color":item.color} as React.CSSProperties} aria-hidden="true">{item.mark}</span>
                  <span className="skill-name">{item.name}</span>
                </div>)}
              </div>
            </div>
          </div>;
        })}
      </div>
    </div>
  </section>;
}
