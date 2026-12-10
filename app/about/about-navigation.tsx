"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronRight, PanelRightClose, List } from "lucide-react";
import { useTranslator } from "../components/language-context";
import styles from "./about.module.css";
const sections=[["overview","연구실 개요"],["strategy","비전 및 연구전략"],["history","연구 이력"],["plans","연구 계획"],["environment","연구 환경"]];

export function AboutNavigation(){
  const t=useTranslator();const nav=useRef<HTMLElement>(null);
  const [folded,setFolded]=useState(false);
  const [current,setCurrent]=useState("overview");
  const selected = useRef<string|null>(null);
  useLayoutEffect(()=>{
    if (!folded || !selected.current) return;
    const target = document.getElementById(selected.current);
    selected.current = null;
    if (!target || !nav.current) return;
    const header = document.querySelector<HTMLElement>(".site-header");
    const gap = (header?.offsetHeight ?? 0) + nav.current.offsetHeight + 10;
    window.scrollTo({top:window.scrollY + target.getBoundingClientRect().top - gap,behavior:"instant"});
  },[folded]);
  useEffect(()=>{
    const bar=nav.current,header=document.querySelector<HTMLElement>(".site-header");
    const story=bar?.parentElement;if(!bar || !header || !story) return;
    if(window.matchMedia("(max-width:580px)").matches)setFolded(true);
    const blocks=sections.map(([id])=>document.getElementById(id));
    const measure=()=>{
      story.style.setProperty("--site-head",header.offsetHeight+"px");
      story.style.setProperty("--toc-height",bar.offsetHeight+"px");
    };
    const update=()=>{
      const line=header.offsetHeight+(window.matchMedia("(max-width:850px)").matches?bar.offsetHeight:0)+32;
      const active=blocks.filter(el=>el && el.getBoundingClientRect().top<=line).at(-1);
      const last = blocks.at(-1);
      const viewportBottom = document.documentElement.clientHeight;
      const atEnd = window.scrollY + viewportBottom >= document.documentElement.scrollHeight - 2;
      const lastVisible = last && last.getBoundingClientRect().top < viewportBottom &&
        last.getBoundingClientRect().bottom <= viewportBottom + 1;
      setCurrent(last && (atEnd || lastVisible) ? last.id : active?.id || "overview");
    };
    let resizeFrame=0;
    const resize=new ResizeObserver(()=>{
      if (!resizeFrame) resizeFrame=requestAnimationFrame(()=>{resizeFrame=0;measure();update();});
    });
    resize.observe(header);resize.observe(bar);resize.observe(story);
    const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add(styles.arrive);reveal.unobserve(e.target);}}));
    story.querySelectorAll("[data-arrival]").forEach(el=>reveal.observe(el));
    const hash=()=>{
      const el=document.getElementById(location.hash.slice(1));const details=el?.closest("details");
      if(details && !details.open){details.open=true;requestAnimationFrame(()=>el?.scrollIntoView());}
    };
    measure();hash();update();
    window.addEventListener("hashchange",hash);window.addEventListener("scroll",update,{passive:true});
    return ()=>{resize.disconnect();cancelAnimationFrame(resizeFrame);reveal.disconnect();window.removeEventListener("hashchange",hash);window.removeEventListener("scroll",update);};
  },[]);
  const english=t.language==="en";
  const activeTitle=t(sections.find(([id])=>id===current)?.[1] || sections[0][1]);
  return <nav ref={nav} className={styles.nav} data-folded={folded} aria-label={t("연구실 소개 목차")}>
    <button type="button" className={styles.tocToggle} onClick={()=>setFolded(!folded)} aria-expanded={!folded}
      aria-controls="about-sections" aria-label={folded?(english?"Open contents, ":"목차 펼치기, ")+activeTitle:(english?"Collapse contents":"목차 접기")}>
      {folded ? <List size={19}/> : <PanelRightClose size={18}/>}<span>{folded?(english?"Contents":"목차"):t("연구실 소개")}{folded && <span className={styles.currentSection}> · {activeTitle}</span>}</span>
    </button>
    <div id="about-sections" hidden={folded}>
      {sections.map(([id,label])=><a key={id} href={"#"+id} aria-current={current===id?"location":undefined} onClick={event=>{
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !matchMedia("(max-width:850px)").matches) return;
        event.preventDefault();
        if (location.hash !== "#"+id) history.pushState(history.state,"","#"+id);
        selected.current = id;
        setCurrent(id);
        setFolded(true);
      }}>{t(label)} <ChevronRight size={15}/></a>)}
    </div>
  </nav>;
}
