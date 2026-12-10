"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {ChevronLeft,ChevronRight,Pause,Play} from "lucide-react";
import {useVisiblePlayback} from "../components/use-visible-playback";
import {useSlideMotion} from "../components/use-slide-motion";
import styles from "./about.module.css";

type Entry={id:string;title:string;date:string;image:string;alt:string};
export function EnvironmentAlbum({items,english,interval}:{items:Entry[];english:boolean;interval:number}) {
  const {stage,index,move}=useSlideMotion(items.length);
  const box=useRef<HTMLElement>(null);
  const {running,enabled,toggle}=useVisiblePlayback(box);
  const [focused,setFocused]=useState(false);
  useEffect(()=>{
    if(!running || focused || items.length<2) return;
    const timer=setTimeout(()=>move(1),interval);
    return ()=>clearTimeout(timer);
  },[index,running,focused,items.length,interval,move]);
  const current=items[index];
  return <figure ref={box} onFocusCapture={e=>setFocused(e.target.matches(":focus-visible"))} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setFocused(false);}}>
    <div className={styles.featureWindow}>
      <div className={styles.featureSlides} ref={stage}>{items.map((item,i)=><img key={item.image} src={item.image} alt={item.alt} loading="lazy" decoding="async" aria-hidden={i!==index}/>)}</div>
      {items.length>1 && <div className={styles.featureControls}>
        <button type="button" aria-label={enabled?(english?"Pause slideshow":"사진 자동 전환 일시정지"):(english?"Play slideshow":"사진 자동 전환 재생")} onClick={toggle}>
          {enabled?<Pause size={14}/>:<Play size={14}/>}
        </button>
        <button type="button" aria-label={english?"Previous photo":"이전 사진"} onClick={()=>move(-1)}><ChevronLeft size={16}/></button>
        <button type="button" aria-label={english?"Next photo":"다음 사진"} onClick={()=>move(1)}><ChevronRight size={16}/></button>
      </div>}
    </div>
    <figcaption><Link href={"/news/"+current.id}>{current.title}</Link><span className={styles.activityDate}>{current.date}</span></figcaption>
  </figure>;
}
