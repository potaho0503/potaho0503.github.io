"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import styles from "./home-directory.module.css";

const playbackKey = "lab-album-strip-playback";

type Album = {id:string; title:string; date:string; description?:string; image:string};
type Props = { albums:Album[]; english:boolean; heading:string; headingId:string; railId:string; listHref?:string; gentleAutoplay?:boolean };
export function AlbumStrip({albums,english,heading,headingId,railId,listHref,gentleAutoplay=false}:Props){
  const [showAll, setShowAll] = useState(false);
  const [playing,setPlaying] = useState(false);
  const [canCycle,setCanCycle] = useState(false);
  const preference = useRef<boolean|null>(null);
  const toggle = useRef<()=>void>(()=>{});
  const rail=useRef<HTMLDivElement>(null);
  const original=useRef<HTMLDivElement>(null);
  const belt=useRef<HTMLDivElement>(null);
  const advance=useRef<(direction:number)=>void>(()=>{});
  useEffect(()=>{
    const el=rail.current,group=original.current,track=belt.current;
    if(!el || !group || !track || albums.length<2)return;
    try {
      const saved=localStorage.getItem(playbackKey);
      if(saved==="play" || saved==="pause")preference.current=saved==="play";
    } catch { /* Playback still works when storage is unavailable. */ }
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let loop:Animation|undefined, jump=0, cycle=0, focused=false;
    let down:{x:number;y:number;offset:number;started:number;link:HTMLAnchorElement|null}|undefined, swiped=false;
    let resumeTimer=0;
    // Pixel distances are independent of card width and the display refresh rate.
    const pixelsPerSecond=()=>gentleAutoplay ? (reduced.matches ? 12 : 22) : 64;
    let speed=pixelsPerSecond()/1000;
    let onscreen=true;
    const shouldMove=()=>preference.current ?? (gentleAutoplay || !reduced.matches);
    const wrap=(n:number)=>cycle ? ((n%cycle)+cycle)%cycle : 0;
    const offset=()=>wrap(Number(loop?.currentTime??0)*speed);
    function play(){
      if(!loop)return;
      if(onscreen && shouldMove() && !document.hidden && !focused && !down && !jump && !resumeTimer) loop.play();
      else loop.pause();
    }
    let viewportWidth=-1, nativeMode:boolean|undefined;
    function resize(){
      const nextCycle=group!.getBoundingClientRect().width;
      const nextSpeed=pixelsPerSecond()/1000;
      const nativeScroll=reduced.matches && !shouldMove();
      if(nextCycle===cycle && viewportWidth===el!.clientWidth && nativeMode===nativeScroll && speed===nextSpeed){
        setPlaying(shouldMove());play();return;
      }
      viewportWidth=el!.clientWidth;
      nativeMode=nativeScroll;
      const old=cycle ? (loop ? offset() : el!.scrollLeft)/cycle : 0;
      cancelAnimationFrame(jump);jump=0;
      loop?.cancel();loop=undefined;
      speed=nextSpeed;
      cycle=nextCycle;
      const duplicate=track!.children[1] as HTMLElement | undefined;
      const overflows=cycle-parseFloat(getComputedStyle(group!).columnGap)>el!.clientWidth+1;
      setCanCycle(Boolean(duplicate && overflows));
      setPlaying(shouldMove());
      el!.dataset.nativeScroll=String(nativeScroll);
      if(duplicate)duplicate.hidden=nativeScroll || !overflows;
      if(nativeScroll || !duplicate || !overflows){
        el!.scrollLeft=old*cycle;
        return;
      }
      el!.scrollLeft=0;
      loop=track!.animate([{transform:"translate3d(0,0,0)"},{transform:"translate3d("+(-cycle)+"px,0,0)"}],
        {duration:cycle/speed,iterations:Infinity,easing:"linear"});
      loop.currentTime=old*cycle/speed;play();
    }
    function setOffset(px:number){if(loop)loop.currentTime=wrap(px)/speed;}
    advance.current=(direction)=>{
      const first=group.firstElementChild;if(!first)return;
      const distance=first.getBoundingClientRect().width+parseFloat(getComputedStyle(group).columnGap);
      if(!loop){el.scrollBy({left:direction*distance,behavior:"instant"});return;}
      cancelAnimationFrame(jump);loop.pause();
      const start=offset(),begin=performance.now();
      const slide=(now:number)=>{
        const t=Math.min(1,(now-begin)/580);
        setOffset(start+direction*distance*(1-Math.pow(1-t,3)));
        if(t<1)jump=requestAnimationFrame(slide);else {jump=0;play();}
      };
      jump=requestAnimationFrame(slide);
    };
    function focus(e:FocusEvent){
      const item=(e.target as Element).closest("a");
      if(!loop || !item?.matches(":focus-visible"))return;
      focused=true;play();el!.scrollLeft=0;
      const slot=Array.from(group!.children).indexOf(item);
      if(slot>=0)setOffset(slot*cycle/albums.length);
    }
    function blur(e:FocusEvent){if(!el!.contains(e.relatedTarget as Node)){focused=false;play();}}
    function start(e:TouchEvent){
      if(!loop || e.touches.length!==1){down=undefined;play();return;}
      const touch=e.touches[0];
      swiped=false;
      down={x:touch.clientX,y:touch.clientY,offset:offset(),started:e.timeStamp,link:(e.target as Element).closest("a")};
      play();
    }
    function drag(e:TouchEvent){
      if(!down || e.touches.length!==1)return;
      const dx=down.x-e.touches[0].clientX, dy=down.y-e.touches[0].clientY;
      if(!swiped && Math.abs(dy)>9 && Math.abs(dy)>Math.abs(dx)){down=undefined;play();return;}
      if(Math.abs(dx)>9)swiped=true;
      if(swiped)setOffset(down.offset+dx);
    }
    function end(e:TouchEvent){
      if(!down)return;
      const gesture=down;
      down=undefined;
      window.clearTimeout(resumeTimer);
      resumeTimer=window.setTimeout(()=>{resumeTimer=0;play();},swiped?950:160);
      play();
      if(e.type==="touchcancel" || e.touches.length || !e.cancelable)return;
      if(swiped){e.preventDefault();return;}
      const touch=e.changedTouches[0];
      const shortTap=touch && Math.hypot(touch.clientX-gesture.x,touch.clientY-gesture.y)<10 && e.timeStamp-gesture.started<450;
      if(shortTap && gesture.link===document.elementFromPoint(touch.clientX,touch.clientY)?.closest("a") && gesture.link){
        // Complete a tap on the moving link once, including immediately after a swipe.
        e.preventDefault();
        gesture.link.click();
      }
    }
    toggle.current=()=>{
      preference.current=!shouldMove();
      try {localStorage.setItem(playbackKey,preference.current?"play":"pause");} catch { /* Keep the choice for this visit. */ }
      if(reduced.matches)resize();
      else {setPlaying(shouldMove());play();}
    };
    const bounds=el.getBoundingClientRect();
    onscreen=bounds.bottom>0 && bounds.top<window.innerHeight;
    const visibility=new IntersectionObserver(([entry])=>{
      onscreen=entry.isIntersecting;
      play();
    });
    visibility.observe(el);
    const size=new ResizeObserver(resize);size.observe(group);resize();
    el.addEventListener("focusin",focus);el.addEventListener("focusout",blur);el.addEventListener("touchstart",start,{passive:true});el.addEventListener("touchmove",drag,{passive:true});
    el.addEventListener("touchend",end,{passive:false});el.addEventListener("touchcancel",end);
    reduced.addEventListener("change",resize);document.addEventListener("visibilitychange",play);
    return ()=>{window.clearTimeout(resumeTimer);loop?.cancel();cancelAnimationFrame(jump);size.disconnect();visibility.disconnect();toggle.current=()=>{};
      el.removeEventListener("focusin",focus);el.removeEventListener("focusout",blur);el.removeEventListener("touchstart",start);el.removeEventListener("touchmove",drag);
      el.removeEventListener("touchend",end);el.removeEventListener("touchcancel",end);
      reduced.removeEventListener("change",resize);document.removeEventListener("visibilitychange",play);advance.current=()=>{};
    };
  },[albums.length,showAll,gentleAutoplay]);
  function cards(duplicate:boolean){
    return (duplicate ? albums.slice(0,4) : albums).map(a=><Link href={"/news/"+a.id} key={a.id} prefetch={false} tabIndex={duplicate?-1:undefined}>
      <div className={styles.cover}>{a.image.startsWith("/images/") ?
        <Image src={a.image} alt="" width={720} height={480} sizes="(max-width: 680px) 85vw, (min-width: 1500px) 445px, 32vw"/> :
        <img src={a.image} alt="" loading="lazy" decoding="async"/>}</div>
      {a.date && <small>{a.date}</small>}<h3>{a.title}</h3>{a.description && <p>{a.description}</p>}
    </Link>);
  }
  return <>
    <header className={styles.heading}><h2 id={headingId}>{heading}</h2>
      <div className={styles.stripTools}>
        {listHref ? <Link href={listHref} className={styles.stripView}>{english?"News list":"뉴스 목록"}</Link> : <button type="button" className={styles.stripView} aria-expanded={showAll} aria-controls={railId} onClick={()=>setShowAll(!showAll)}>
          {showAll ? (english?"Back to carousel":"슬라이드 보기") : (english?"View all":"전체 보기")}
        </button>}
        {!showAll && canCycle && <button type="button" aria-controls={railId}
          aria-label={playing ? (english?"Pause automatic scrolling":"자동 이동 일시정지") : (english?"Play automatic scrolling":"왼쪽 자동 이동 재생")}
          onClick={()=>toggle.current()}>{playing ? <Pause/> : <Play/>}</button>}
        {!showAll && albums.length > 1 && <><button type="button" onClick={()=>advance.current(-1)} aria-label={english?"Previous albums":"이전 앨범"}><ChevronLeft/></button>
        <button type="button" onClick={()=>advance.current(1)} aria-label={english?"Next albums":"다음 앨범"}><ChevronRight/></button></>}
      </div>
    </header>
    {showAll ? <div id={railId} className={styles.allSurveys}>{cards(false)}</div> : <div id={railId} className={styles.strip} ref={rail}><div className={styles.belt} ref={belt}>
      <div className={styles.surveys} ref={original}>{cards(false)}</div>
      {albums.length>1 && <div className={styles.surveys} aria-hidden="true">{cards(true)}</div>}
    </div></div>}
  </>;
}
