// All positions are in the sticky stage's CSS pixels. Before the Work pin
// reaches the viewport top, subtract its remaining native travel exactly once.
const clamp=(t:number)=>Math.min(1,Math.max(0,t));
export const smooth=(t:number)=>clamp(t)**2*(3-2*clamp(t));

export function liftPose(remaining:number,run:number,height:number,winch:number){
  const f=clamp(1-remaining/run);
  const lift=clamp((f-.17)/.78);
  const edge=(height+12)*(1-lift);
  const hook=winch+86+(height+12-winch-86)*smooth(f/.17);
  const release=smooth((lift-.94)/.06);
  const catchY=f<.17?hook:edge;
  const rigY=Math.min(0,catchY-86-winch);
  return {
    f,lift,edge,rigY,
    translate:edge-Math.min(run,Math.max(0,remaining)),
    hookOffset:catchY-edge,
    cable:catchY-(winch+rigY)-44,
    coupling:1-release,
    services:1-smooth((f-.045)/.065),
    copy:1-smooth((lift-.12)/.28)
  };
}
