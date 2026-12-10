"use client";

import { useEffect, useRef, useState } from "react";
import { Minus, Plus, Scaling } from "lucide-react";
import styles from "./site-zoom.module.css";

const scales = [70, 80, 90, 100, 110, 125, 150];
const storageKey = "lab-page-zoom";

function apply(scale:number) {
  document.documentElement.style.zoom = scale===100 ? "" : String(scale/100);
}

export function SiteZoom({english}:{english:boolean}) {
  const [value,setValue]=useState(100);
  const [open,setOpen]=useState(false);
  const dock=useRef<HTMLDivElement>(null);
  const button=useRef<HTMLButtonElement>(null);
  const label=english?"Page zoom":"화면 배율";
  useEffect(()=>{
    try {
      const saved=Number(localStorage.getItem(storageKey));
      if(scales.includes(saved)){setValue(saved);apply(saved);}
    } catch { /* Zoom remains available for this visit. */ }
  },[]);
  useEffect(()=>{
    if(!open)return;
    const outside=(e:PointerEvent)=>{if(!dock.current?.contains(e.target as Node))setOpen(false);};
    const escape=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);button.current?.focus();}};
    document.addEventListener("pointerdown",outside);
    document.addEventListener("keydown",escape);
    return ()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape);};
  },[open]);
  function change(next:number){
    setValue(next);apply(next);
    try {localStorage.setItem(storageKey,String(next));} catch { /* Keep the current scale. */ }
  }
  const index=scales.indexOf(value);
  return <div className={styles.dock} ref={dock}>
    {open && <div className={styles.panel} role="group" aria-label={label} id="zoom-choices">
      <button type="button" aria-label={english?"Zoom out":"화면 축소"} disabled={index===0} onClick={()=>change(scales[index-1])}><Minus size={17}/></button>
      <button type="button" aria-label={english?"Reset to 100%":"기본 배율 100%로 복원"} onClick={()=>change(100)}>100%</button>
      <button type="button" aria-label={english?"Zoom in":"화면 확대"} disabled={index===scales.length-1} onClick={()=>change(scales[index+1])}><Plus size={17}/></button>
    </div>}
    <button ref={button} className={styles.trigger} type="button" title={label}
      aria-label={label+" "+value+"%"} aria-expanded={open} aria-controls={open?"zoom-choices":undefined} onClick={()=>setOpen(!open)}>
      <Scaling size={15} aria-hidden="true"/><span aria-live="polite">{value}%</span>
    </button>
  </div>;
}
