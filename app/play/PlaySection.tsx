"use client";
import SoftBlurIn from "../smoothui/soft-blur-in";
import DepthParallaxWords from "../smoothui/depth-parallax-words";

import Image from "next/image";
import {useCallback,useEffect,useLayoutEffect,useMemo,useRef,useState} from "react";
import {gsap} from "gsap";
import {ScrollTrigger} from "gsap/ScrollTrigger";
import {Landscape} from "./Landscape";
import {mosaic} from "./mosaic";
import photosJson from "./gallery.json";

type Photo={
  id:string;category:string;title:string;alt:string;credit:string;source:string;
  license:string;licenseUrl:string;width:number;height:number;full:string;thumb:string;
};
const photos=photosJson as Photo[];
const categories=["Everything",...Array.from(new Set(photos.map(photo=>photo.category)))];

export function PlaySection(){
  const gallery=useRef<HTMLDivElement>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const restoreFocus=useRef<HTMLElement|null>(null);
  const touchStart=useRef<number|null>(null);
  const [category,setCategory]=useState("Everything");
  const [lightsOff,setLightsOff]=useState(false);
  const [lightbox,setLightbox]=useState<{items:Photo[];index:number}|null>(null);

  const visiblePhotos=useMemo(()=>category==="Everything"?photos:photos.filter(photo=>photo.category===category),[category]);
  const currentPhoto=lightbox?.items[lightbox.index]??null;

  useLayoutEffect(()=>{gsap.registerPlugin(ScrollTrigger)},[]);

  useEffect(()=>{
    const el=dialog.current;
    if(!el||!lightbox||el.open)return;
    el.showModal();
  },[lightbox]);

  const openPhoto=useCallback((item:Photo,items:Photo[],opener:HTMLElement)=>{
    const index=Math.max(0,items.findIndex(photo=>photo.id===item.id));
    restoreFocus.current=opener;
    setLightbox({items,index});
  },[setLightbox]);

  const stepPhoto=useCallback((delta:number)=>{
    setLightbox(current=>current?{...current,index:(current.index+delta+current.items.length)%current.items.length}:current);
  },[setLightbox]);

  const closePhoto=useCallback(()=>dialog.current?.close(),[]);

  useLayoutEffect(()=>{
    const container=gallery.current;
    if(!container)return;
    const buttons=container.querySelectorAll<HTMLElement>(".play-photo");
    let lastWidth=0;
    let frame=0;
    const layout=()=>{
      const style=getComputedStyle(container);
      const width=parseFloat(style.width);
      if(!width||width===lastWidth)return;
      lastWidth=width;
      const gap=parseFloat(style.columnGap);
      const {height,tiles}=mosaic(visiblePhotos,width,Number(style.getPropertyValue("--photo-columns")),gap);
      container.style.height=height+"px";
      container.dataset.ready="true";
      tiles.forEach(({left,top,width,height},index)=>{
        const button=buttons[index];
        Object.assign(button.style,{
          left:left+"px",top:top+"px",width:width+"px",height:height+"px",
        });
        // Zoom the whole print within the gutter so hover never crops the image.
        button.style.setProperty("--photo-zoom",String(1+Math.min(.055,gap/Math.max(width,height))));
      });
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>ScrollTrigger.refresh());
    };
    layout();
    const observer=new ResizeObserver(layout);
    observer.observe(container);
    return()=>{
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  },[visiblePhotos]);

  const ridge=photos.find(photo=>photo.id==="golden-peak")!;
  const trail=photos.find(photo=>photo.id==="study27009821")!;
  const allCount=photos.length;

  return <section id="play" className={`play-section${lightsOff?" is-lights-off":""}`} aria-labelledby="play-title">
    <div className="play-page">
      <div className="play-lead">
        <div className="play-intro">
          <h2 className="play-title" id="play-title" aria-label="Off the clock"><span className="depth-type"><DepthParallaxWords triggerOnView delay={0}>OFF</DepthParallaxWords></span> <span className="play-title-outline"><DepthParallaxWords triggerOnView delay={100}>THE</DepthParallaxWords></span> <span className="depth-type"><DepthParallaxWords triggerOnView delay={200}>CLOCK</DepthParallaxWords></span></h2>
          <p className="play-copy"><SoftBlurIn triggerOnView stagger={6}>I’m usually behind the camera. Give me a mountain trail, a river bend or a temple at sunrise and I’ll come back with a full camera roll and no selfies.</SoftBlurIn></p>
          <p className="play-copy play-copy-secondary"><SoftBlurIn triggerOnView stagger={6}>I’ve always had a soft spot for fleeting moments — the first light over a mountain, the last colour in the sky, and the moon quietly taking its place.</SoftBlurIn></p>
          <div className="trail-tools" role="group" aria-label="Trail photographs">
            <button type="button" onClick={event=>openPhoto(ridge,photos,event.currentTarget)} aria-label={`Open ${ridge.title} photograph`}>{ridge.title}</button>
            <button type="button" onClick={event=>openPhoto(trail,photos,event.currentTarget)} aria-label="Open the long way trail photograph">Take the long way</button>
          </div>
        </div>
        <Landscape/>
      </div>

      <div className="play-gallery-box">
        <div className="play-gallery-bar">
          <div className="play-filter-list" role="group" aria-label="Filter photographs">
            {categories.map(item=>{
              const count=item==="Everything"?allCount:photos.filter(photo=>photo.category===item).length;
              return <button key={item} type="button" aria-pressed={category===item} onClick={()=>setCategory(item)}>{item}<small>{String(count).padStart(2,"0")}</small></button>;
            })}
          </div>
          <button className="play-lights" type="button" aria-pressed={lightsOff} onClick={()=>setLightsOff(value=>!value)}><span aria-hidden="true">{lightsOff?"☀":"☼"}</span>{lightsOff?"Lights on":"Lights off"}</button>
        </div>

        <div className="play-gallery" ref={gallery} aria-live="polite" aria-label={`${visiblePhotos.length} ${category.toLowerCase()} photographs`}>
          {visiblePhotos.map(photo=><button key={photo.id} data-flip-id={photo.id} type="button" className="play-photo" onClick={event=>openPhoto(photo,visiblePhotos,event.currentTarget)} aria-label={`Open ${photo.title} photograph`}>
            <Image src={photo.thumb} alt={photo.alt} width={photo.width} height={photo.height} sizes="auto, (max-width: 540px) 48vw, (max-width: 850px) 31vw, (max-width: 1080px) 23vw, 18vw" loading="lazy"/>
            <span className="play-photo-caption"><b>{photo.title}</b></span>
          </button>)}
        </div>
      </div>
    </div>

    <dialog ref={dialog} className="play-lightbox" aria-labelledby="play-lightbox-title" onClose={()=>{setLightbox(null);restoreFocus.current?.focus({preventScroll:true});}} onKeyDown={event=>{if(event.key==="ArrowLeft"){event.preventDefault();stepPhoto(-1);}if(event.key==="ArrowRight"){event.preventDefault();stepPhoto(1);}}} onClick={event=>{if(event.target===dialog.current)closePhoto();}}>
      {currentPhoto&&<>
        <div className="play-lightbox-actions"><h3 id="play-lightbox-title">{currentPhoto.title}</h3><span>{lightbox?.index!==undefined?String(lightbox.index+1).padStart(2,"0"):"01"} / {String(lightbox?.items.length??0).padStart(2,"0")}</span><button type="button" aria-label="Previous photograph" onClick={()=>stepPhoto(-1)}>Prev</button><button type="button" aria-label="Next photograph" onClick={()=>stepPhoto(1)}>Next</button><button type="button" onClick={closePhoto}>CLOSE ×</button></div>
        <div className="play-lightbox-image" onPointerDown={event=>{touchStart.current=event.clientX;}} onPointerUp={event=>{if(touchStart.current===null)return;const delta=event.clientX-touchStart.current;if(Math.abs(delta)>45)stepPhoto(delta<0?1:-1);touchStart.current=null;}}>
          <Image src={currentPhoto.full} alt={currentPhoto.alt} width={currentPhoto.width} height={currentPhoto.height} sizes="94vw" unoptimized loading="eager"/>
        </div>
      </>}
    </dialog>
  </section>;
}
