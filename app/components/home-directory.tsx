"use client";

import { useOnScreen } from "./use-visible-playback";
import { SectionTabs } from "./section-tabs";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { SiteContent } from "../../lib/site-types";
import { useTranslator } from "./language-context";
import styles from "./home-directory.module.css";

type Area = SiteContent["areas"][number];
type Entry = {label:string; meta:string; href:string};
const areaLabels:Record<string,string>={ndt:"구조물 비파괴검사(NDT)"};
const mobileAreaNames:Record<string,[string,string]> = {
  ndt:["비파괴검사","NDT"], robotics:["로봇","Robots"], drones:["드론","Drones"], "multimodal-ai":["AI 진단","AI"]
};

const openPanelWeight = 2.6;
const rotationIntervalMs = 8500;
const rotationKey = "lab-research-area-rotation";

export function ResearchGallery({areas}:{areas:Area[]}) {
  const t=useTranslator();
  const [selected,setSelected]=useState(0);
  const gallery=useRef<HTMLDivElement>(null);
  const [hovered,setHovered]=useState(false);
  const [cycling,setCycling]=useState(true);
  const [touching,setTouching]=useState(false);
  const selectArea=useCallback((index:number)=>{
    const rail=gallery.current;
    const card=rail?.children[index] as HTMLElement | undefined;
    if (rail && card && getComputedStyle(rail).scrollSnapType!=="none") {
      const origin=(rail.firstElementChild as HTMLElement).offsetLeft;
      const left=card.offsetLeft-origin;
      const smooth=Math.abs(rail.scrollLeft-left)<=rail.clientWidth+2 && !matchMedia("(prefers-reduced-motion: reduce)").matches;
      rail.scrollTo({left,behavior:smooth?"smooth":"instant"});
    } else setSelected(index);
  },[]);
  function syncScroll() {
    const rail=gallery.current;
    if (!rail || getComputedStyle(rail).scrollSnapType==="none") return;
    const cards=Array.from(rail.children) as HTMLElement[];
    const x=rail.scrollLeft+cards[0].offsetLeft;
    setSelected(cards.reduce((nearest,card,i)=>Math.abs(card.offsetLeft-x)<Math.abs(cards[nearest].offsetLeft-x) ? i : nearest,0));
  }
  useEffect(()=>{
    const rail=gallery.current;
    if (!rail) return;
    const resize=new ResizeObserver(()=>{
      const active=rail.querySelector<HTMLElement>("[data-active=true]");
      if (active && getComputedStyle(rail).scrollSnapType!=="none") {
        rail.scrollLeft=active.offsetLeft-(rail.firstElementChild as HTMLElement).offsetLeft;
      }
    });
    resize.observe(rail);
    return ()=>resize.disconnect();
  },[]);
  function toggleRotation(){
    const enabled=!cycling;
    setCycling(enabled);
    try {localStorage.setItem(rotationKey,enabled?"play":"pause");} catch { /* Use this session's choice. */ }
  }
  const [onscreen,setOnscreen]=useState(false),[focused,setFocused]=useState(false);
  useEffect(()=>{
    const el=gallery.current;if(!el)return;
    try {
      const saved=localStorage.getItem(rotationKey);
      setCycling(saved ? saved==="play" : !matchMedia("(prefers-reduced-motion: reduce)").matches);
    } catch { /* Automatic rotation is the default on a first visit. */ }
    let visible=false;
    const update=()=>setOnscreen(visible && !document.hidden);
    const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting;update();});
    observer.observe(el);document.addEventListener("visibilitychange",update);
    return ()=>{observer.disconnect();document.removeEventListener("visibilitychange",update);};
  },[]);
  useEffect(()=>{
    if(!onscreen || !cycling || focused || hovered || touching || areas.length<2)return;
    const timer=setTimeout(()=>selectArea((selected+1)%areas.length),rotationIntervalMs);
    return ()=>clearTimeout(timer);
  },[onscreen,cycling,focused,hovered,touching,selected,areas.length,selectArea]);
  if (!areas.length) return null;
  const trackStyle = {
    "--panel-tracks": areas.map((_,i) => `minmax(0, ${i === selected ? openPanelWeight : 1}fr)`).join(" "),
    "--open-weight": openPanelWeight,
    "--panel-weight-total": openPanelWeight + areas.length - 1,
    "--gap-count": areas.length - 1,
  } as CSSProperties;

  return <section className={styles.research} aria-labelledby="field-heading">
    <div className="container-lab" data-home-reveal><header className={styles.heading}><h2 id="field-heading">{t("연구 분야")}</h2>
      <div className={styles.stripTools}>
        <Link href="/research" className={styles.stripView}>{t("전체 보기")}</Link>
        {areas.length>1 && <button type="button" aria-controls="research-cards"
          aria-label={cycling ? (t.language==="en"?"Pause research area rotation":"연구 분야 자동 전환 일시정지") : (t.language==="en"?"Play research area rotation":"연구 분야 자동 전환 재생")}
          onClick={toggleRotation}>{cycling?<Pause/>:<Play/>}</button>}
      </div></header>
      <div className={styles.mobileAreas}>
        <SectionTabs label={t("연구 분야")}>{areas.map((area,i)=>
          <button key={area.id} type="button" aria-controls={"field-"+area.id} aria-pressed={selected===i}
            onClick={()=>selectArea(i)}>{mobileAreaNames[area.id]?.[t.language==="en"?1:0] ?? area.title}</button>)}</SectionTabs>
      </div>
      <div id="research-cards" ref={gallery} className={styles.gallery} style={trackStyle} data-interacting={hovered || focused}
        onScroll={syncScroll} onTouchStart={()=>setTouching(true)} onTouchEnd={()=>setTouching(false)} onTouchCancel={()=>setTouching(false)}
        onPointerLeave={()=>setHovered(false)}
        onFocusCapture={e=>setFocused(e.target.matches(":focus-visible"))} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))setFocused(false);}}>{areas.map((area,i)=>{
        const active=selected===i;
        const title=t(areaLabels[area.id] || area.title);
        return <article key={area.id} data-active={active}
          onPointerMove={event=>{
            if ((event.pointerType!=="mouse" && event.pointerType!=="pen") ||
                (gallery.current && getComputedStyle(gallery.current).scrollSnapType!=="none")) return;
            if(!hovered)setHovered(true);
            if(!active)setSelected(i);
          }}>
          {area.image === "/images/research/ndt-field-instruments.webp" ? <div className={styles.instrumentPhotos} aria-hidden="true">
            {["/images/research/impact-echo-deck.webp", "/images/activities/gs9000-deck-pass.webp", "/images/research/pd8000-paired-measurement.webp"].map(src => <img key={src} src={src} alt="" loading="lazy" decoding="async"/>)}
          </div> : <img src={area.image} alt="" loading="lazy" decoding="async"/>}
          <h3><button type="button" aria-expanded={active} aria-controls={"field-"+area.id}
            onFocus={e=>{if(e.target.matches(":focus-visible"))selectArea(i);}} onClick={()=>selectArea(i)}>
            <span className={styles.compactTitle}>{title}</span>
          </button></h3>
          <div id={"field-"+area.id} className={styles.fieldInfo} inert={!active} aria-hidden={!active}>
            <span className={styles.expandedTitle} aria-hidden="true">{title}</span>
            <p>{area.description.split(/(?<=[.!?])\s+/).slice(0,["robotics","drones","multimodal-ai"].includes(area.id) ? 2 : 1).join(" ")}</p>
          </div>
        </article>;
      })}</div>
    </div>
  </section>;
}

const bulletinTabs = [
  {key:"conferences", label:"학회 활동", href:"/news?category=conferences"},
  {key:"workshops", label:"워크숍 활동", href:"/news?category=workshops"},
  {key:"projects", label:"연구과제", href:"/projects"},
  {key:"papers", label:"논문", href:"/research/publications"},
] as const;

function SlidingRecords({entries, activity}: {entries:Entry[]; activity:boolean}) {
  const english = useTranslator().language === "en";
  const perPage = 4;
  const pages = Math.ceil(entries.length / perPage);
  const [slide, setSlide] = useState({page:0, previous:-1, direction:1});
  const gesture = useRef<{x:number; y:number} | null>(null);
  const swiped = useRef(false);
  const viewport = useRef<HTMLDivElement>(null);

  const visible = useOnScreen(viewport);

  function advance(direction:number) {
    setSlide(old => ({page:(old.page + direction + pages) % pages, previous:old.page, direction}));
  }
  useEffect(() => {
    if (pages < 2 || !visible) return;
    const timer = window.setTimeout(() => setSlide(old => ({page:(old.page + 1) % pages, previous:old.page, direction:1})), 6500);
    return () => clearTimeout(timer);
  }, [pages, visible, slide.page]);

  function rows(page:number, outgoing:boolean) {
    return <ul key={(outgoing ? "old-" : "page-") + page}
      className={[styles.recordPage, activity ? styles.activityRows : ""].join(" ")}
      data-moving={slide.previous < 0 ? undefined : outgoing ? "out" : "in"} inert={outgoing} aria-hidden={outgoing || undefined}
      onAnimationEnd={outgoing ? undefined : e => {
        if (e.target === e.currentTarget) setSlide(current => current.page === page ? {...current, previous:-1} : current);
      }}>
      {entries.slice(page*perPage,(page+1)*perPage).map(entry=><li key={entry.href+entry.label}><Link href={entry.href} title={entry.label}>
        <span>{entry.label}</span>{entry.meta && <small>{entry.meta}</small>}
      </Link></li>)}
    </ul>;
  }
  return <>
    <div className={styles.recordViewport} ref={viewport} data-direction={slide.direction}
      onTouchStart={e=>{
        swiped.current=false;
        gesture.current=e.touches.length===1 ? {x:e.touches[0].clientX,y:e.touches[0].clientY} : null;
      }}
      onTouchCancel={()=>{gesture.current=null;}}
      onTouchEnd={e=>{
        const start=gesture.current;
        gesture.current=null;
        if (!start || !e.changedTouches.length || pages<2) return;
        const dx=e.changedTouches[0].clientX-start.x, dy=e.changedTouches[0].clientY-start.y;
        if (Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.4) {
          swiped.current=true;
          advance(dx<0 ? 1 : -1);
        }
      }}
      onClickCapture={e=>{if (swiped.current && e.detail>0) {swiped.current=false;e.preventDefault();e.stopPropagation();}}}
      onPointerDownCapture={()=>{swiped.current=false;}}>
      {slide.previous >= 0 && rows(slide.previous,true)}
      {rows(slide.page,false)}
    </div>
    <div className={styles.recordFooter}>
      <span>{english ? entries.length+" records" : "전체 "+entries.length+"건"}</span>
      {pages>1 && <div className={styles.stripTools}>
        <small>{slide.page+1} / {pages}</small>
        <button type="button" onClick={()=>advance(-1)} aria-label={english?"Previous records":"이전 기록"}><ChevronLeft/></button>
        <button type="button" onClick={()=>advance(1)} aria-label={english?"Next records":"다음 기록"}><ChevronRight/></button>
      </div>}
    </div>
  </>;
}

export function ResearchBulletin(entries:Record<typeof bulletinTabs[number]["key"],Entry[]>) {
  const t=useTranslator();
  const [tab,setTab]=useState<typeof bulletinTabs[number]>(bulletinTabs[0]);
  return <section className={styles.bulletin} aria-label={t("연구 활동 및 성과")}>
    <header className={styles.heading}><SectionTabs label={t("자료 구분")} compact>
      {bulletinTabs.map(item=><button key={item.key} aria-pressed={item.key===tab.key} onClick={()=>setTab(item)}>{t(item.label)}</button>)}
    </SectionTabs><Link href={tab.href}>{t("전체 보기")}</Link></header>
    <SlidingRecords key={tab.key} entries={entries[tab.key]} activity={tab.key==="conferences" || tab.key==="workshops"}/>
  </section>;
}

export function HomeScrollMotion() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = document.querySelectorAll<HTMLElement>("main.home-portal [data-home-reveal]");
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        (entry.target as HTMLElement).dataset.homeReveal = "visible";
        observer.unobserve(entry.target);
      }
    }, {threshold:0, rootMargin:"0px 0px -4% 0px"});
    for (const item of items) if (item.getBoundingClientRect().top >= window.innerHeight) {
      item.dataset.homeReveal = "waiting";
      observer.observe(item);
    }
    return () => { observer.disconnect(); items.forEach(item => {item.dataset.homeReveal = "";}); };
  }, []);
  return null;
}
