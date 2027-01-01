import {useLayoutEffect,type RefObject} from "react";
import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {liftPose} from "./exhibition";

export function useCraneLift(track:RefObject<HTMLElement|null>,embedded:boolean){
  useLayoutEffect(()=>{
    if(!embedded||!track.current)return;
    const el=track.current;
    gsap.registerPlugin(ScrollTrigger);
    const sequence=el.parentElement!;
    const stage=sequence.querySelector<HTMLElement>(".freelance-inner")!;
    const crane=stage.querySelector<HTMLElement>(".flight-crane")!;
    const socket=crane.querySelector<HTMLElement>(".trolley-anchor")!;
    const surface=el.querySelector<HTMLElement>(".work-surface")!;
    const ruler=el.querySelector<HTMLElement>(".work-ruler")!;
    const collar=surface.querySelector<HTMLElement>(".coupling")!;
    const chain=collar.querySelector(".hoist-links")!;
    const trolley=collar.querySelector(".trolley")!;
    const hook=collar.querySelector(".lift-hook")!;
    const media=gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)",()=>{
      let height=0,run=1,winch=0;
      const approach=()=>Math.max(0,stage.offsetHeight-ruler.offsetHeight);
      function measure(){
        height=ruler.offsetHeight;
        const r=crane.getBoundingClientRect(),s=stage.getBoundingClientRect();
        // Subtract the current lift so refresh at mid-travel recovers the resting pulley.
        const pin=socket.getBoundingClientRect();
        const rig=socket.parentElement!.getBoundingClientRect();
        const work=el.getBoundingClientRect();
        run=Math.max(1,work.top-sequence.getBoundingClientRect().top-approach());
        winch=r.top-s.top+(pin.top-rig.top)-(s.height-height);
        surface.style.setProperty("--eye-x",pin.left-work.left+"px");
      }
      function paint(){
        const remaining=Math.max(0,el.getBoundingClientRect().top);
        const lift=liftPose(remaining,run,height,winch);
        stage.style.setProperty("--rig-y",lift.rigY+"px");
        stage.style.setProperty("--legibility",String(lift.copy));
        stage.style.setProperty("--service-vis",String(lift.services));
        stage.inert=lift.copy<.1;
        // The real surface, including Fold, moves only before its native anchor.
        surface.style.transform=remaining>0?"translate3d(0,"+lift.translate+"px,0)":"none";
        const pulley=-44-lift.cable;
        hook.setAttribute("transform","translate(0 "+lift.hookOffset+")");
        trolley.setAttribute("transform","translate(0 "+pulley+")");
        chain.setAttribute("y",String(pulley));
        chain.setAttribute("height",String(lift.cable));
        collar.style.visibility=lift.coupling===0?"hidden":"visible";
        collar.style.opacity=String(lift.coupling);
      }
      const refresh=()=>{measure();paint()};
      refresh();
      ScrollTrigger.create({
        trigger:sequence,start:()=>approach()+"px top",endTrigger:el,end:"top top",
        onUpdate:paint,onRefresh:refresh,invalidateOnRefresh:true
      });
      const resize=new ResizeObserver(refresh);
      for(const node of [stage,crane,ruler])resize.observe(node);
      return ()=>{
        resize.disconnect();
        stage.inert=false;
        for(const key of ["--rig-y","--legibility","--service-vis"])stage.style.removeProperty(key);
        surface.style.removeProperty("transform");
        collar.style.visibility="hidden";
      };
    });
    return ()=>media.revert();
  },[embedded,track]);
}
