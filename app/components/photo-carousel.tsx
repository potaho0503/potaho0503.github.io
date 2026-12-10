"use client";
import {useRef} from "react";
import {ChevronLeft,ChevronRight} from "lucide-react";
import {useSlideMotion} from "./use-slide-motion";
import {useTranslator} from "./language-context";
import styles from "./photo-carousel.module.css";

type Photo={id:string;image_url:string;caption:string|null};
export function PhotoCarousel({photos,title,showCaptions=true}:{photos:Photo[];title:string;showCaptions?:boolean}) {
  const {stage,index,move}=useSlideMotion(photos.length);
  const touch=useRef<{x:number;y:number}|null>(null);
  const english=useTranslator().language==="en";
  if (!photos.length) return null;
  return <section aria-label={title} onKeyDown={event=>{
    if (event.key==="ArrowLeft" || event.key==="ArrowRight") {event.preventDefault();move(event.key==="ArrowRight"?1:-1);}
  }}>
    <div className={styles.viewer} onTouchStart={e=>{touch.current=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;}}
      onTouchCancel={()=>touch.current=null} onTouchEnd={e=>{
        if (!touch.current || !e.changedTouches.length) return;
        const x=e.changedTouches[0].clientX-touch.current.x, y=e.changedTouches[0].clientY-touch.current.y;
        if (Math.abs(x)>48 && Math.abs(x)>Math.abs(y)*1.4) move(x<0?1:-1);
        touch.current=null;
      }}>
      <div ref={stage} className={styles.track}>{photos.map((photo,i)=>
        <img key={photo.id} src={photo.image_url} aria-hidden={i!==index} alt={photo.caption || title}
          loading={i<=index+1?"eager":"lazy"} decoding="async"/>)}</div>
    </div>
    <div className={styles.legend}>
      {showCaptions && <p aria-live="polite">{photos[index].caption}</p>}
      {photos.length > 1 && <div className={styles.paging}>
        <button type="button" onClick={()=>move(-1)} aria-label={english?"Previous photo":"이전 사진"}><ChevronLeft/></button>
        <span aria-live={showCaptions ? undefined : "polite"}>{index+1} / {photos.length}</span>
        <button type="button" onClick={()=>move(1)} aria-label={english?"Next photo":"다음 사진"}><ChevronRight/></button>
      </div>}
    </div>
    {photos.length > 1 && <div className={styles.photoSteps} role="group" aria-label={english?"Choose a photo":"사진 선택"}>
      {photos.map((photo,i)=><button key={photo.id} type="button"
        aria-label={english?`Photo ${i+1}`:`사진 ${i+1}`}
        aria-current={index===i?"true":undefined} onClick={()=>move(i-index)}><span/></button>)}
    </div>}
  </section>;
}
