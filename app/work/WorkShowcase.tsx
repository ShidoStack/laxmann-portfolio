"use client";

import Image from "next/image";
import {useLayoutEffect,useRef,useState,type CSSProperties} from "react";
import BottomUpLetters from "../smoothui/bottom-up-letters";
import {projects,type Project} from "./projects";
import {Hoist} from "./Hoist";
import {useCraneLift} from "./useCraneLift";
import "./showcase.css";

function Artwork({project,eager=false}:{project:Project;eager?:boolean}){
  return <Image src={"/portfolio/"+project.id+".webp"} width={758} height={502}
    unoptimized loading={eager?"eager":"lazy"} alt={project.art}/>;
}

function ProjectCard({project,open,eager}:{project:Project;eager:boolean;open:(button:HTMLButtonElement)=>void}){
  const ref=useRef<HTMLElement>(null);
  const [seen,setSeen]=useState(false);
  useLayoutEffect(()=>{
    const card=ref.current!;
    if(!("IntersectionObserver" in window))return;
    card.dataset.waiting="";
    const observer=new IntersectionObserver(([entry])=>{
      if(entry.intersectionRatio>=.28){
        setSeen(true);
        observer.disconnect();
      }
    },{threshold:.28});
    observer.observe(card);
    return ()=>observer.disconnect();
  },[]);
  let word=0;
  const words=(text:string)=>text.split(" ").map((value,i)=>
    <span key={i} style={{"--n":word++} as CSSProperties}>{value} </span>
  );
  const title=project.id+"-title";
  return <article className="project-card" ref={ref} data-project={project.id} data-seen={seen}
    aria-labelledby={title} style={{"--card":project.paper,"--ink":project.ink,"--accent":project.accent} as CSSProperties}>
    <button type="button" className="card-art" aria-label={"Enlarge "+project.name+" homepage"}
      aria-haspopup="dialog" onClick={e=>open(e.currentTarget)}>
      <Artwork project={project} eager={eager}/>
    </button>
    <div className="card-copy">
      <div className="signature" aria-hidden="true">
        {project.symbol.map((h,i)=><i key={i} style={{height:h+"%"}}/>)}
      </div>
      <h2 id={title}>{seen?<BottomUpLetters delay={45} stagger={25}>{project.name}</BottomUpLetters>:project.name}<span className="period">.</span></h2>
      <p>{words(project.intro)}<strong>{words(project.emphasis+".")}</strong>{words(project.detail)}</p>
      <button className="card-open" type="button" aria-haspopup="dialog"
        aria-label={"View homepage for "+project.name} onClick={e=>open(e.currentTarget)}>View homepage</button>
    </div>
  </article>;
}

export function WorkShowcase({embedded=false}:{embedded?:boolean}){
  const track=useRef<HTMLElement>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const opener=useRef<HTMLButtonElement|null>(null);
  const [view,setView]=useState<Project|null>(null);
  useCraneLift(track,embedded);
  useLayoutEffect(()=>{
    if(view)dialog.current?.showModal();
  },[view]);
  useLayoutEffect(()=>{
    const root=track.current!;
    const stack=root.querySelector<HTMLElement>(".work-stack")!;
    const measure=()=>{
      const cards=Array.from(stack.querySelectorAll<HTMLElement>(".project-card"));
      // Equal footprints keep the previous card completely covered, even
      // when a narrow viewport adds an extra line to just one description.
      const tallest=Math.max(...cards.map(card=>{
        const style=getComputedStyle(card);
        const image=card.querySelector<HTMLElement>(".card-art")!.offsetHeight;
        const copy=card.querySelector<HTMLElement>(".card-copy")!.offsetHeight;
        const content=style.display==="grid"?Math.max(image,copy):image+copy;
        return Math.ceil(content+parseFloat(style.paddingTop)+parseFloat(style.paddingBottom));
      }));
      stack.style.setProperty("--card-height",tallest+"px");
      const viewport=root.querySelector<HTMLElement>(".work-ruler")!.offsetHeight;
      const clearance=Math.max(76,Math.min(90,viewport*.08+12));
      const top=Math.max(clearance,.08*viewport);
      stack.style.setProperty("--rest",Math.round(top)+"px");
      stack.toggleAttribute("data-flow",tallest+top+12>viewport);
    };
    measure();
    const resize=new ResizeObserver(measure);
    for(const node of root.querySelectorAll(".card-art,.card-copy,.work-ruler"))resize.observe(node);
    return ()=>resize.disconnect();
  },[]);
  return <section id="work" ref={track} aria-label="Work">
    <div className="work-ruler" aria-hidden="true"/>
    <div className="work-surface">
      {embedded&&<Hoist/>}
      <div className="work-stack" onFocusCapture={event=>{
        // A sticky card can be inside the viewport but behind its successor.
        // Reveal that card when tabbing backwards through the deck.
        if(view||!event.target.matches(":focus-visible"))return;
        const card=event.target.closest<HTMLElement>(".project-card");
        const next=card?.nextElementSibling;
        if(!card||!next||next.getBoundingClientRect().top>=event.target.getBoundingClientRect().bottom)return;
        const stack=event.currentTarget;
        const stride=card.getBoundingClientRect().height+parseFloat(getComputedStyle(stack).rowGap);
        const index=Array.from(stack.children).indexOf(card);
        window.scrollBy({top:stack.getBoundingClientRect().top+index*stride,behavior:"instant"});
      }}>
        {projects.map((project,i)=><ProjectCard key={project.id} project={project}
          eager={!embedded&&i===0} open={button=>{opener.current=button;setView(project)}}/>)}
      </div>
    </div>
    <dialog className="homepage-viewer" ref={dialog} aria-label={view?view.name+" homepage preview":"Homepage preview"}
      onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}
      onClose={()=>{
        setView(null);
        opener.current?.focus({preventScroll:true});
      }}>
      {view&&<Artwork project={view} eager/>}
      <button type="button" onClick={()=>dialog.current?.close()}>Close</button>
    </dialog>
  </section>;
}
