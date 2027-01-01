"use client";
import {useEffect,useRef,useState} from "react";
import {usePathname} from "next/navigation";
import {Menu,X} from "lucide-react";
import ThemeToggle from "../smoothui/theme-toggle";

const preference="lj.portfolio.theme";
function Appearance(){
  const [dark,setDark]=useState(false);
  useEffect(()=>{
    const sync=()=>setDark(document.documentElement.dataset.scheme==="dark");
    const id=requestAnimationFrame(sync);
    const storage=(e:StorageEvent)=>{
      if(e.key!==preference&&e.key!==null)return;
      document.documentElement.dataset.scheme=e.newValue==="dark"?"dark":"light";
      sync();
    };
    window.addEventListener("storage",storage);
    return ()=>{cancelAnimationFrame(id);window.removeEventListener("storage",storage)};
  },[]);
  return <ThemeToggle className="scheme-control" variant="sun-moon" showSystem={false}
    theme={dark?"dark":"light"} onThemeChange={scheme=>{
      document.documentElement.dataset.scheme=scheme;
      setDark(scheme==="dark");
      try{localStorage.setItem(preference,scheme)}catch{/* Private browsing. */}
    }}/>;
}

const main=["about","work","contact"];
const more=["toolbox","freelance","play"];
const sections=["home","about","toolbox","freelance","work","play","testimonials","contact","footer"];

export function Header(){
  const pathname=usePathname();
  const [section,setSection]=useState(pathname==="/work"?"work":"home");
  const [expanded,setExpanded]=useState(false);
  const header=useRef<HTMLElement>(null);
  const menu=useRef<HTMLDivElement>(null);
  const trigger=useRef<HTMLButtonElement>(null);
  useEffect(()=>{
    const bar=header.current!;
    const anchors=sections.flatMap(id=>{
      const el=document.querySelector<HTMLElement>(id==="work"?"#work .work-surface":"#"+id);
      return el?[{el,id}]:[];
    });
    const name=document.getElementById("home-name");
    const gallery=document.querySelector(".play-gallery-box");
    let frame=0,active="";
    function measure(){
      frame=0;
      const threshold=bar.offsetHeight;
      let visible=pathname==="/credits"?"play":"home";
      let surface=pathname==="/credits"?"gallery":"home";
      for(const {el,id} of anchors){
        const {top}=el.getBoundingClientRect();
        if(top<=innerHeight*.32)visible=id;
        if(top<threshold-2)surface=id;
      }
      if(surface==="play"&&gallery){
        const r=gallery.getBoundingClientRect();
        if(r.top<threshold&&r.bottom>threshold)surface="gallery";
      }
      if(surface!==bar.dataset.surface)bar.dataset.surface=surface;
      bar.toggleAttribute("data-compact",window.scrollY>30||pathname!=="/");
      bar.toggleAttribute("data-over-name",surface==="home"&&!!name&&name.getBoundingClientRect().top<threshold+12);
      if(visible!==active){active=visible;setSection(visible)}
    }
    const update=()=>{if(!frame)frame=requestAnimationFrame(measure)};
    const resize=new ResizeObserver(update);
    anchors.forEach(({el})=>resize.observe(el));
    window.addEventListener("scroll",update,{passive:true});
    window.addEventListener("pageshow",update);
    window.addEventListener("resize",update);
    update();
    return ()=>{
      cancelAnimationFrame(frame);
      resize.disconnect();
      window.removeEventListener("scroll",update);
      window.removeEventListener("pageshow",update);
      window.removeEventListener("resize",update);
    };
  },[pathname]);
  useEffect(()=>{
    if(!expanded)return;
    const outside=(e:Event)=>{
      if(!menu.current?.contains(e.target as Node)&&!trigger.current?.contains(e.target as Node))setExpanded(false);
    };
    const escape=(e:KeyboardEvent)=>{
      if(e.key==="Escape"){setExpanded(false);trigger.current?.focus({preventScroll:true})}
    };
    document.addEventListener("pointerdown",outside);
    document.addEventListener("focusin",outside);
    document.addEventListener("keydown",escape);
    return ()=>{
      document.removeEventListener("pointerdown",outside);
      document.removeEventListener("focusin",outside);
      document.removeEventListener("keydown",escape);
    };
  },[expanded]);

  function navigate(event:React.MouseEvent<HTMLAnchorElement>,id:string){
    if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
    setExpanded(false);
    const target=document.getElementById(id);
    if(!target)return;
    event.preventDefault();
    const href=event.currentTarget.href;
    if(location.href!==href)history.pushState(null,"",href);
    target.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
    if(id==="inquiry")target.querySelector<HTMLInputElement>("input[name=name]")?.focus({preventScroll:true});
  }
  function link(id:string,label=id[0].toUpperCase()+id.slice(1),cls=""){
    const current=id===section||(id==="contact"&&section==="footer");
    return <a key={id} className={cls} href={id==="home"?"/":id==="work"&&pathname==="/work"?"#work":"/#"+id}
      aria-current={current?"location":undefined} onClick={e=>navigate(e,id)}>{label}</a>;
  }
  return (
    <header className="site-header" data-section={section} ref={header}>
      <nav aria-label="Portfolio">
        {link("home","Laxman","site-brand")}
        {main.map(id=>link(id,undefined,"main-link"))}
        {link("inquiry","Start a Project","inquiry-link")}
        <button className="menu-toggle" type="button" ref={trigger} aria-expanded={expanded}
          aria-controls="site-menu" aria-label={expanded?"Close menu":"More sections and settings"}
          onClick={()=>setExpanded(open=>!open)}>
          {expanded?<X/>:<Menu/>}
        </button>
        <div id="site-menu" ref={menu} hidden={!expanded}>
          {main.map(id=>link(id,undefined,"small-link"))}
          {more.map(id=>link(id))}
          <div>Theme <Appearance/></div>
        </div>
      </nav>
    </header>
  );
}
