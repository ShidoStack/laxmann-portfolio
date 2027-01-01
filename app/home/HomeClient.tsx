"use client";
import {useEffect,useRef,type CSSProperties} from "react";
import Image from "next/image";
import {Wordmark} from "../components/Wordmark";
import {AboutSection} from "../about/AboutSection";
import {ToolboxSection} from "../experience/ToolboxSection";
import {FreelanceSection} from "../experience/FreelanceSection";
import {WorkShowcase} from "../work/WorkShowcase";
import {PlaySection} from "../play/PlaySection";
import {TestimonialsSection} from "../testimonials/TestimonialsSection";
import {ContactSection} from "../contact/ContactSection";
import {Footer} from "../contact/Footer";
import "../flight/flight.css";
import "./home.css";

const lines=["Blending Creative Design With Emerging","AI & Machine Learning To Craft Digital","Experiences That Captivate, Connect,","And Scale."];

function Hero(){
  const home=useRef<HTMLElement>(null);
  useEffect(()=>{
    const element=home.current!;
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0;
    function paint(){
      frame=0;
      const height=element.offsetHeight;
      const offset=media.matches?0:Math.max(0,Math.min(height,scrollY))*.065;
      element.style.setProperty("--photo-y",offset+"px");
    }
    function request(){if(!frame)frame=requestAnimationFrame(paint)}
    const visible=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){
        window.addEventListener("scroll",request,{passive:true});
        request();
      }else window.removeEventListener("scroll",request);
    });
    visible.observe(element);
    media.addEventListener("change",request);
    window.addEventListener("resize",request);
    return ()=>{
      visible.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll",request);
      window.removeEventListener("resize",request);
      media.removeEventListener("change",request);
    };
  },[]);
  const wordCount=lines.join(" ").split(" ").length;
  let index=0;
  return <section id="home" ref={home} aria-labelledby="home-name">
    <div className="hero-portrait">
      <Image src="/portfolio/silhouette.webp" width={1536} height={1024} unoptimized preload
        alt="Laxman Joshi in silhouette" draggable={false}/>
    </div>
    <h1 id="home-name"><Wordmark/></h1>
    <p className="hero-statement">
      {lines.map(line=><span key={line}>{line.split(" ").map((word,i)=>
        <span key={i} style={{"--order":index++} as CSSProperties}>{word}{index<wordCount?" ":""}</span>
      )}</span>)}
    </p>
  </section>;
}

export function HomeClient(){
  return <>
    <main className="home-main">
      <Hero/>
      <AboutSection/>
      <ToolboxSection/>
      <div className="exhibition-track">
        <FreelanceSection/>
        <WorkShowcase embedded/>
      </div>
      <PlaySection/>
      <TestimonialsSection/>
      <ContactSection/>
    </main>
    <Footer/>
  </>;
}
