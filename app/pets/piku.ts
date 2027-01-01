// Port of Buddy.step and Buddy.draw from the supplied Piko.swift.
// Points use the 64 x 80 window bounds, converted to a downward Y axis.
export const colours=["Original","Black","Cream","Red","Sky Blue"] as const;
export const sizes=["1×","1.5×","2×","Large"] as const;
export const factors=[.5,.75,1,4/3];
export const defaults={cloud:false,tone:4,size:2,float:true,follow:false,pass:false,hidden:false,x:1,y:1};
export type Settings=typeof defaults;
export const key="lj.flight.piku.v1";
export const clamp=(x:number,max=1)=>Math.max(0,Math.min(x,max));

export function readSettings(){
  const result={...defaults};
  try{
    const data=JSON.parse(localStorage.getItem(key)??"{}");
    for(const prop of ["cloud","float","follow","pass","hidden"] as const){
      if(typeof data[prop]==="boolean")result[prop]=data[prop];
    }
    for(const prop of ["tone","size"] as const){
      const options=prop==="size"?sizes:colours;
      if(Number.isInteger(data[prop])&&options[data[prop]])result[prop]=data[prop];
    }
    for(const prop of ["x","y"] as const)if(Number.isFinite(data[prop]))result[prop]=clamp(data[prop]);
  }catch{/* Invalid or inaccessible storage leaves defaults intact. */}
  return result;
}

export function newPose(){
  return {x:0,y:0,lift:0,start:-1,x0:0,y0:0,x1:0,y1:0};
}
export type Pose=ReturnType<typeof newPose>;
export function step(b:Pose,tx:number,ty:number,time:number,dt:number,float:boolean){
  const dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy);
  if(float){
    if(d<1)return;
    const a=Math.min(1-Math.exp(-9*dt),1100*dt/d);
    b.x+=dx*a;b.y+=dy*a;
    return;
  }
  if(b.start<0){
    if(d<4)return;
    const a=Math.min(1,250/d);
    Object.assign(b,{start:time,x0:b.x,y0:b.y,x1:b.x+dx*a,y1:b.y+dy*a});
  }
  const u=clamp((time-b.start)/.34);
  b.lift=4*u*(1-u);b.x=b.x0+(b.x1-b.x0)*u;b.y=b.y0+(b.y1-b.y0)*u;
  if(u>=1)b.start=-1;
}

export function paint(ctx:CanvasRenderingContext2D,body:HTMLImageElement,p:Settings,t:number,age:number,asleep:boolean,lift:number,dx:number,dy:number,still:boolean){
  const unit=ctx.canvas.width/64;
  ctx.setTransform(unit,0,0,unit,0,0);
  ctx.clearRect(0,0,64,80);
  const oval=(x:number,y:number,w:number,h:number,fill:string|CanvasGradient)=>{
    ctx.beginPath();ctx.ellipse(x,y,w/2,h/2,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
  };
  const cycle=(t%4.6)/.52;
  const idleHop=p.float||asleep?0:.67*4*cycle*(1-cycle);
  const hop=still?0:Math.max(lift,idleHop,0,1-((age-.29)/.29)**2);
  const breath=still?0:Math.sin(t*(asleep?1.6:2.6));
  const hover=p.float&&!asleep?5+(still?0:3.5*Math.sin(t*3)):0;
  const h=(p.cloud?36.7:49.2)+breath+2*hop-(asleep?4:0),w=56-.7*breath-2*hop;
  const y=Math.max(1+h/2,72-h/2-14*hop-hover);
  ctx.save();ctx.translate(32,75);ctx.scale(1,10/54.4);
  const shadow=ctx.createRadialGradient(0,0,0,0,0,27.2);
  shadow.addColorStop(0,"rgba(25,23,32,"+(.27-.16*hop)+")");shadow.addColorStop(1,"rgba(25,23,32,0)");
  oval(0,0,54.4,54.4,shadow);ctx.restore();
  ctx.imageSmoothingQuality="high";
  ctx.drawImage(body,32-w/2,y-h/2,w,h);
  const d=Math.max(180,Math.hypot(dx,dy));
  ctx.save();ctx.translate(32+3.6*dx/d,y+.085*h+2*dy/d);ctx.scale(.745,.745);
  const ink=p.tone===1?"#fff7ff":"#211730";
  ctx.strokeStyle=ink;ctx.lineCap="round";
  for(const s of [-1,1]){
    const x=s*12;
    oval(s*20,7,9.6,7,p.tone===3?"#ffb4be91":"#ff799991");
    if(asleep||(!still&&t%4.3<.15)||age<.52){
      const bend=asleep?4:-5;
      ctx.beginPath();ctx.moveTo(x-4,0);ctx.bezierCurveTo(x-2,bend,x+2,bend,x+4,0);ctx.lineWidth=2.7;ctx.stroke();
    }else{
      oval(x,0,8.5,10,ink);oval(x-1.3,-2,3,3,p.tone===1?"#706979":"#fff");
    }
  }
  ctx.beginPath();ctx.arc(0,4,3.6,Math.PI/12,Math.PI*11/12);ctx.lineWidth=2;ctx.stroke();ctx.restore();
  if(asleep||age<1){
    ctx.font="bold 15px system-ui";
    ctx.fillStyle=asleep?"#9073ee":"rgba(255,69,124,"+(still?1:1-age)+")";
    ctx.fillText(asleep?"z":"♥",51,asleep?22+4*breath:22-(still?0:9*age));
  }
}
