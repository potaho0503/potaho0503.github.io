"use client";
import { useTranslator } from "./language-context";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ArrowDown, Pause, Play } from "lucide-react";
import type { Slide } from "../../lib/site-types";
import { useSlideMotion } from "./use-slide-motion";
import { BridgeSurface } from "./bridge-surface";
import { SourceCrop } from "./source-crop";
import styles from "./hero-slideshow.module.css";

import { useVisiblePlayback } from "./use-visible-playback";

const surfaceImage = "/images/research/bridge-surface.webp";
const highlight: Record<string,string> = {
  "/images/research/survey-0721-deck-aerial.webp":"aerial",
  "/images/research/survey-panorama-survey-panorama.webp":"reservoir",
  "/images/research/deck-survey-crew.webp":"field",
  "/images/research/chameleon-field.webp":"robot",
};
const portraitScreen="(max-aspect-ratio: 4/5)";
function highlightAsset(name:string, portrait:boolean, extension:"mp4"|"webp") {
  return "/images/research/highlights/" + name + (portrait?"-portrait.":"-wide.") + extension;
}

export function HeroSlideshow({slides}: {slides: Slide[]}) {
  const t = useTranslator();

  const {stage,index:active,move:step}=useSlideMotion(slides.length);
  const [focused, setFocused] = useState(false);
  const touch = useRef<{x:number; y:number} | null>(null);
  const didSwipe = useRef(false);
  const heroRef = useRef<HTMLElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const count = slides.length;
  const activeClip=highlight[slides[active]?.image];
  const {enabled,running,toggle} = useVisiblePlayback(heroRef);

  useEffect(() => {
    const hero = heroRef.current;
    const ring = ringRef.current;
    const control = ring?.ownerSVGElement;
    const header = document.querySelector<HTMLElement>(".site-header");
    if (!hero || !ring || !control || !header) return;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const travelled = Math.max(0, window.scrollY);
      const remaining = control.getBoundingClientRect().top - header.getBoundingClientRect().bottom;
      const progress = Math.min(1, travelled / Math.max(1, travelled + remaining));
      ring.style.strokeDashoffset = String(100 * (1 - progress));
      // A rounded dash cap leaves a dot at zero, so hide the active stroke at the top.
      ring.style.opacity = progress > 0 ? "1" : "0";
    };
    function onScroll() { if (!frame) frame = requestAnimationFrame(paint); }
    paint();
    const observer = new ResizeObserver(onScroll);
    observer.observe(hero);
    observer.observe(header);
    window.addEventListener("scroll", onScroll, {passive:true});
    return () => { observer.disconnect(); window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, [count]);


  useEffect(() => {
    const video=stage.current?.children[active]?.querySelector("video");
    if (!video || !activeClip) return;
    const screen=matchMedia(portraitScreen);
    const loadCut=()=>{
      const url=highlightAsset(activeClip,screen.matches,"mp4");
      const resume=!video.paused;
      delete video.dataset.ready;
      if (video.getAttribute("src")!==url) video.src=url;
      else if (video.readyState>=1) video.currentTime=0;
      if (resume) void video.play().catch(()=>{});
    };
    loadCut();
    screen.addEventListener("change",loadCut);
    return ()=>screen.removeEventListener("change",loadCut);
  },[active,activeClip,stage]);

  useEffect(() => {
    if (!running || focused) return;
    const video=stage.current?.children[active]?.querySelector("video");
    let timer=0;
    let advanced=false;
    const next=()=>{
      if (!advanced && count>1) {advanced=true;step(1);}
    };
    const wait=(duration:number)=>{
      clearTimeout(timer);
      if (count>1) timer=window.setTimeout(next,duration);
    };
    const stalled=()=>wait(6500);
    const playing=()=>clearTimeout(timer);
    // Still scenes and clips blocked by the browser retain a readable poster.
    wait(video?6500:5600);
    if (video) {
      video.addEventListener("ended",next);
      video.addEventListener("playing",playing);
      video.addEventListener("waiting",stalled);
      video.addEventListener("error",stalled);
      void video.play().catch(()=>{});
    }
    return ()=>{
      clearTimeout(timer);
      video?.removeEventListener("ended",next);
      video?.removeEventListener("playing",playing);
      video?.removeEventListener("waiting",stalled);
      video?.removeEventListener("error",stalled);
      video?.pause();
    };
  },[active,activeClip,running,focused,count,stage,step]);
  if (!count) return null;
  const current = slides[active];
  const volume = current.layout === "volume";
  const description = current.description || (volume ? t("깊이별 계측 단면을 3차원 공간에서 비교합니다.") : "");
  return <figure ref={heroRef} className={`hero-gallery ${styles.hero} ${volume ? "is-volume "+styles.volume : ""}`}
    aria-label={t("연구실 대표 장면")} aria-roledescription={t("슬라이드 쇼")}
    onPointerDownCapture={() => setFocused(false)} onFocusCapture={event => setFocused(event.target.matches(":focus-visible"))} onBlurCapture={event => {if (!event.currentTarget.contains(event.relatedTarget as Node)) setFocused(false);}}
    onKeyDown={event => {
      if (count > 1 && ["ArrowLeft","ArrowRight"].includes(event.key)) { event.preventDefault(); step(event.key === "ArrowLeft" ? -1 : 1); }
    }}
    onTouchStart={event => { didSwipe.current=false; touch.current = event.touches.length === 1 ? {x:event.touches[0].clientX,y:event.touches[0].clientY} : null; }}
    onTouchCancel={() => { touch.current = null; }}
    onTouchEnd={event => {
      if (!touch.current || !event.changedTouches.length) return;
      const dx = event.changedTouches[0].clientX - touch.current.x;
      const dy = event.changedTouches[0].clientY - touch.current.y;
      touch.current = null;
      if (count > 1 && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)*1.4) { didSwipe.current=true; step(dx < 0 ? 1 : -1); }
    }}
    onClickCapture={event => { if (didSwipe.current) { didSwipe.current=false; event.preventDefault(); event.stopPropagation(); } }}>
    <figcaption className={styles.message}>
      <h1>{current.caption}</h1>
      {description && <p>{description}</p>}
    </figcaption>
    <div ref={stage} className={styles.stage}>{slides.map((slide,i) => <div key={slide.id} aria-hidden={i !== active}
      className={`${styles.frame} ${slide.layout === "volume" ? styles.paper : styles.photo} ${i === active ? styles.current : ""}`}>
      {slide.layout === "volume" ? <a href={slide.image} target="_blank" rel="noopener noreferrer" className={styles.figures}
        tabIndex={i === active ? 0 : -1} aria-label={t("3D 계측 영상 원본 보기")}>
        {[0,282].map((y,index) => <SourceCrop key={y} src={slide.image} label={t("3차원 계측 영상")+" "+(index+1)} x={0} y={y}
          width={625} height={282} sourceWidth={625} sourceHeight={564}/>)}
      </a> : <><picture>
        {highlight[slide.image] && <source media={portraitScreen} srcSet={highlightAsset(highlight[slide.image],true,"webp")}/>}
        <img src={highlight[slide.image]?highlightAsset(highlight[slide.image],false,"webp"):slide.image} alt={slide.alt} style={{objectPosition:slide.position || "center"}} decoding="async" loading={i <= 1 ? "eager" : "lazy"} fetchPriority={i===0?"high":"auto"}/></picture>
        {slide.image === surfaceImage && i === active && <BridgeSurface playing={running && !focused}/>}
        {highlight[slide.image] && <video muted playsInline loop={count===1} preload="none" aria-hidden="true"
          onPlaying={e=>{e.currentTarget.dataset.ready="true";}} onError={e=>{delete e.currentTarget.dataset.ready;}}/>}</>}
    </div>)}</div>
    {count>1 && <div className={styles.arrows}>
      <button type="button" aria-label={t("이전 장면")} onClick={()=>step(-1)}><ChevronLeft size={21}/></button>
      <button type="button" aria-label={t("다음 장면")} onClick={()=>step(1)}><ChevronRight size={21}/></button>
    </div>}
    <div className={styles.controls}>
      {(count>1 || activeClip) && <div className={styles.dots}>
        {count>1 && slides.map((slide,i)=><button key={slide.id} type="button" aria-label={t("장면")+" "+(i+1)+" · "+slide.caption}
          aria-current={i===active?"true":undefined} onClick={()=>step(i-active)}><span/></button>)}
        <button className={styles.playback} type="button" onClick={toggle}
          aria-label={enabled ? (t.language==="en"?"Pause hero playback":"대표 장면 일시정지") : (t.language==="en"?"Play hero":"대표 장면 재생")}>{enabled?<Pause size={14}/>:<Play size={14}/>}</button>
      </div>}
      <a className={styles.down} href="#lab-shortcuts-heading" aria-label={t("다음 구역으로 이동")}>
        <svg className={styles.progress} viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <circle cx="22" cy="22" r="19" opacity=".42"/>
          <circle ref={ringRef} cx="22" cy="22" r="19" pathLength="100" strokeDasharray="100" strokeDashoffset="100" opacity="0" strokeWidth="2" strokeLinecap="round"/>
        </svg>
        <ArrowDown size={17} aria-hidden="true"/>
      </a>
    </div>
  </figure>;
}
