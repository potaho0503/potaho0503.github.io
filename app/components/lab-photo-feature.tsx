"use client";
import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslator } from "./language-context";
import { useSlideMotion } from "./use-slide-motion";
import { useOnScreen } from "./use-visible-playback";
import styles from "./home-directory.module.css";

const scenes = [
  {src:"/images/activities/gs9000-deck-pass.webp", ko:"GS9000으로 교량 바닥판 계측", en:"Bridge deck survey with the GS9000", position:"50% 64%"},
  {src:"/images/research/chameleon-field.webp", ko:"이동 로봇 카멜레온의 주행 시험", en:"Field testing the Chameleon mobile robot", position:"center"},
  {src:"/images/research/survey-0721-deck-aerial.webp", ko:"드론으로 본 OO교 조사 구간", en:"A drone’s view of the bridge survey area", position:"center"},
  {src:"/images/activities/workshop-lecture-hall.webp", ko:"스마트 구조재료 워크숍 연구 발표", en:"Presenting at the Smart Structural Materials Workshop", position:"center"},
];

export function LabPhotoFeature() {
  const english=useTranslator().language==="en";
  const frame=useRef<HTMLElement>(null);
  const {stage,index,move}=useSlideMotion(scenes.length);
  const touch=useRef<{x:number;y:number}|null>(null);
  const running=useOnScreen(frame);
  useEffect(()=>{
    if(!running)return;
    const timer=window.setTimeout(()=>move(1),8000);
    return ()=>window.clearTimeout(timer);
  },[running,index,move]);
  return <figure ref={frame} className={styles.photoFeature} aria-label={english?"Lab photographs":"연구실 사진"}
    onTouchStart={e=>{const pt=e.touches[0];touch.current=e.touches.length===1 && !(e.target as Element).closest("button") ? {x:pt.clientX,y:pt.clientY} : null;}}
    onTouchCancel={()=>{touch.current=null;}}
    onTouchEnd={e=>{
      const start=touch.current,pt=e.changedTouches[0];
      touch.current=null;
      if (!start || !pt) return;
      const dx=pt.clientX-start.x,dy=pt.clientY-start.y;
      if (Math.abs(dx)>42 && Math.abs(dx)>Math.abs(dy)*1.3) move(dx<0?1:-1);
    }}>
    <div ref={stage} className={styles.labStage}>
    {scenes.map((scene,i)=><img key={scene.src} src={scene.src} alt="" aria-hidden="true" data-current={i===index}
      style={{objectPosition:scene.position}} loading="lazy" decoding="async"/>)}
    </div>
    <div className={styles.labArrows}>
      <button type="button" aria-label={english?"Previous lab photo":"이전 연구실 사진"} onClick={()=>move(-1)}><ChevronLeft size={21} aria-hidden="true"/></button>
      <button type="button" aria-label={english?"Next lab photo":"다음 연구실 사진"} onClick={()=>move(1)}><ChevronRight size={21} aria-hidden="true"/></button>
    </div>
    <figcaption className={styles.photoBar}>
      <span>{english?scenes[index].en:scenes[index].ko}</span>
      <div>
        {scenes.map((scene,i)=><button key={scene.src} type="button" aria-label={english?scene.en:scene.ko}
          aria-current={i===index?"true":undefined} onClick={()=>move(i-index)}><i/></button>)}
      </div>
    </figcaption>
  </figure>;
}
