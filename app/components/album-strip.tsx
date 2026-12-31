"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./home-directory.module.css";

type Album = {id:string; title:string; date:string; description?:string; image:string};
type Props = { albums:Album[]; english:boolean; heading:string; headingId:string; railId:string; listHref?:string };
export function AlbumStrip({albums,english,heading,headingId,railId,listHref}:Props){
  const [showAll,setShowAll]=useState(false);
  const [ends,setEnds]=useState({start:true,end:true});
  const rail=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const el=rail.current;
    if(!el)return;
    const update=()=>{
      const start=el.scrollLeft<=2, end=el.scrollLeft+el.clientWidth>=el.scrollWidth-2;
      setEnds(old=>old.start===start && old.end===end ? old : {start,end});
    };
    const size=new ResizeObserver(update);size.observe(el);
    el.addEventListener("scroll",update,{passive:true});
    return ()=>{size.disconnect();el.removeEventListener("scroll",update);};
  },[albums.length,showAll]);
  function move(direction:number){
    const el=rail.current,first=el?.firstElementChild;
    if(!el || !first)return;
    const distance=first.getBoundingClientRect().width+parseFloat(getComputedStyle(el).columnGap);
    el.scrollBy({left:direction*distance,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  }
  const cards=albums.map(a=><Link href={"/news/"+a.id} key={a.id} prefetch={false}>
    <div className={styles.cover}>{a.image.startsWith("/images/") ?
      <Image src={a.image} alt="" width={720} height={480} sizes="(max-width: 680px) 85vw, (min-width: 1500px) 445px, 32vw"/> :
      <img src={a.image} alt="" loading="lazy" decoding="async"/>}</div>
    {a.date && <small>{a.date}</small>}<h3>{a.title}</h3>{a.description && <p>{a.description}</p>}
  </Link>);
  return <>
    <header className={styles.heading}><h2 id={headingId}>{heading}</h2>
      <div className={styles.stripTools}>
        {listHref ? <Link href={listHref} className={styles.stripView}>{english?"News list":"뉴스 목록"}</Link> : <button type="button" className={styles.stripView} aria-expanded={showAll} aria-controls={railId} onClick={()=>setShowAll(!showAll)}>
          {showAll ? (english?"Back to carousel":"슬라이드 보기") : (english?"View all":"전체 보기")}
        </button>}
        {!showAll && !(ends.start && ends.end) && <><button type="button" disabled={ends.start} onClick={()=>move(-1)} aria-label={english?"Previous albums":"이전 앨범"}><ChevronLeft/></button>
        <button type="button" disabled={ends.end} onClick={()=>move(1)} aria-label={english?"Next albums":"다음 앨범"}><ChevronRight/></button></>}
      </div>
    </header>
    {showAll ? <div id={railId} className={styles.allSurveys}>{cards}</div> : <div id={railId} className={styles.strip} ref={rail}>{cards}</div>}
  </>;
}
