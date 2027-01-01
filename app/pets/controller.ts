import {clamp,factors,newPose,paint,step,type Settings} from "./piku";

type Point={x:number;y:number};
type SettingsChange=(patch:Partial<Settings>)=>void;

export function mountPiku(el:HTMLButtonElement,initial:Settings,change:SettingsChange,tickle:()=>void,open:()=>void){
  const canvas=el.querySelector("canvas")!,ctx=canvas.getContext("2d");
  const media=matchMedia("(prefers-reduced-motion: reduce)");
  const events=new AbortController(),signal=events.signal;
  const motion=el.parentElement!,anchor=motion.parentElement!;
  const b=newPose(),origin={x:0,y:0};
  let p=initial,paused=false,body:HTMLImageElement|undefined,loaded=-1;
  let width=0,height=0,W=0,H=0,top=0,margin=0;
  let timer=0,frame=0,last=0,awake=performance.now()/1000,bounce=-100;
  let drag:{id:number;pointer:Point;origin:Point;moved:boolean}|undefined;
  let skipClick=false,freeze=false;
  let lastX=NaN,lastY=NaN;
  let pointer:Point|undefined;
  const stopJump=()=>{b.start=-1;b.lift=0};
  const limit=(x:number,y:number)=>{
    x=margin+clamp(x-margin,W-width-margin*2);y=top+clamp(y-top,H-height-top);
    return {x,y};
  };
  function savePosition(){
    change({x:clamp((b.x-margin)/Math.max(1,W-width-2*margin)),y:clamp((b.y-top)/Math.max(1,H-height-top)),follow:false});
  }
  function resize(){
    W=document.documentElement.clientWidth;
    H=window.innerHeight;
    margin=W<=710?4:12;
    width=Math.round((W<=710?73:108)*factors[p.size]);
    height=width*1.25;
    top=Math.min(H-height,Math.max(68,Math.min(124,.07*W)));
    anchor.style.width=width+"px";anchor.style.height=height+"px";
    canvas.width=Math.round(width*2);canvas.height=Math.round(height*2);
    b.x=margin+p.x*(W-width-margin*2);b.y=top+p.y*(H-height-top);
    origin.x=lastX=b.x;origin.y=lastY=b.y;
    anchor.style.left=b.x+"px";
    anchor.style.top=b.y+"px";
    motion.style.transform="none";
    stopJump();wake();
  }
  function load(){
    const n=2*p.tone+Number(p.cloud);
    if(n===loaded)return;
    loaded=n;
    const img=new Image();
    img.onload=()=>{if(!signal.aborted&&loaded===n){body=img;wake()}};
    img.src="/piku/body"+n+".png";
  }
  function sleep(){cancelAnimationFrame(frame);clearTimeout(timer);frame=timer=0}
  function wake(){
    if(!signal.aborted&&!paused&&!p.hidden&&!document.hidden&&!frame){
      clearTimeout(timer);frame=requestAnimationFrame(draw);
    }
  }
  function draw(now:number){
    frame=0;
    const t=now/1000,dt=clamp(t-last,.05),still=media.matches;
    if(!still&&dt<.031){wake();return}
    last=t;
    const asleep=t-awake>40;
    if(!drag&&!freeze&&p.follow&&pointer&&!still){
      const {x,y}=pointer;
      if(x>b.x-4&&x<b.x+width+4&&y>b.y-4&&y<b.y+height+4)stopJump();
      else{
        const target=limit(x+width+14<W?x+14:x-width-14,y-height*.55);
        step(b,target.x,target.y,t,dt,p.float);
      }
    }
    const point=limit(b.x,b.y);
    Object.assign(b,point);
    if(point.x!==lastX||point.y!==lastY){
      motion.style.transform="translate3d("+(point.x-origin.x)+"px,"+(point.y-origin.y)+"px,0)";
      lastX=point.x;lastY=point.y;
    }
    const side=point.x+width+85>W?"left":"right";
    if(el.dataset.side!==side)el.dataset.side=side;
    if(body&&ctx)paint(ctx,body,p,t,t-bounce,asleep,b.lift,
      !still&&pointer?pointer.x-point.x-width/2:0,!still&&pointer?pointer.y-point.y-height/2:0,still);
    if(!still)wake();
    else if(t-bounce<1||!asleep)timer=window.setTimeout(wake,t-bounce<1?530:40020);
  }
  function react(){bounce=awake=performance.now()/1000;tickle();wake()}
  function toggleFollow(){
    stopJump();awake=performance.now()/1000;
    if(p.follow)savePosition();else change({follow:true});
  }
  function down(e:PointerEvent){
    if(e.button!==0||!e.isPrimary)return;
    stopJump();skipClick=false;
    drag={id:e.pointerId,pointer:{x:e.clientX,y:e.clientY},origin:{x:b.x,y:b.y},moved:false};
    el.setPointerCapture(e.pointerId);
  }
  let tap=0;
  function move(e:PointerEvent){
    awake=performance.now()/1000;
    if(e.pointerType!=="touch"&&(pointer?.x!==e.clientX||pointer?.y!==e.clientY))pointer={x:e.clientX,y:e.clientY};
    if(drag&&drag.id===e.pointerId){
      const dx=e.clientX-drag.pointer.x,dy=e.clientY-drag.pointer.y;
      if(Math.hypot(dx,dy)>3)drag.moved=true;
      if(drag.moved)Object.assign(b,limit(drag.origin.x+dx,drag.origin.y+dy));
    }
    wake();
  }
  function end(e:PointerEvent){
    if(!drag||drag.id!==e.pointerId)return;
    const moved=drag.moved;drag=undefined;
    if(e.type==="pointercancel"){skipClick=true;stopJump();wake();return}
    skipClick=moved;
    if(moved){Object.assign(b,limit(b.x,b.y));savePosition()}
    else if(e.pointerType==="touch"&&e.type==="pointerup"){
      if(tap&&e.timeStamp-tap<320){toggleFollow();skipClick=true;tap=0}else tap=e.timeStamp;
    }
    wake();
  }
  el.addEventListener("click",e=>{
    if(e.detail===0||!skipClick){if(e.detail===2)toggleFollow();else react()}
    skipClick=false;
  },{signal});
  el.addEventListener("contextmenu",e=>{e.preventDefault();drag=undefined;skipClick=true;open()},{signal});
  el.addEventListener("pointerdown",down,{signal});
  window.addEventListener("pointermove",move,{signal,passive:true});
  for(const name of ["pointerup","pointercancel","lostpointercapture"] as const)el.addEventListener(name,end,{signal});
  document.documentElement.addEventListener("pointerleave",()=>{pointer=undefined;stopJump();wake()},{signal});
  window.addEventListener("resize",()=>{
    if(W!==document.documentElement.clientWidth||H!==window.innerHeight)resize();
  },{signal});
  media.addEventListener("change",()=>{stopJump();wake()},{signal});
  const visibility=()=>{sleep();paused=!!document.querySelector("dialog[open]");wake()};
  const observer=new MutationObserver(visibility);
  observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:["open"]});
  document.addEventListener("visibilitychange",visibility,{signal});
  load();resize();visibility();
  return {
    sync(next:Settings,menuOpen:boolean){
      freeze=menuOpen;
      const resized=next.size!==p.size||next.x!==p.x||next.y!==p.y||p.hidden!==next.hidden||(p.follow&&!next.follow);
      if(next.float!==p.float||next.follow!==p.follow)stopJump();
      p=next;
      if(p.hidden){sleep();return}
      if(resized)resize();
      load();wake();
    },
    dispose(){events.abort();observer.disconnect();sleep()}
  };
}
