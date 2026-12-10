"use client";

import { useEffect, useRef } from "react";
import styles from "./about.module.css";

type Cue = { start:number; title:string; description:string };

export function FilmChapters({english,cues}:{english:boolean;cues:Cue[]}) {
  const pending = useRef<AbortController | null>(null);
  useEffect(()=>()=>pending.current?.abort(),[]);

  function playFrom(start:number) {
    const video=document.querySelector<HTMLVideoElement>("#bridge-inspection-video");
    if (!video) return;
    pending.current?.abort();
    const seek = () => { video.currentTime = start; };
    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) seek();
    else {
      pending.current = new AbortController();
      video.addEventListener("loadedmetadata",seek,{once:true,signal:pending.current.signal});
    }
    void video.play().catch(()=>{});
  }

  return <details className={styles.filmChapters}>
    <summary>{english ? "Scenes and transcript" : "장면별 영상 설명"}</summary>
    <ol>{cues.map(cue=><li key={cue.start}>
      <button type="button" aria-controls="bridge-inspection-video" onClick={()=>playFrom(cue.start)}>
        <time dateTime={"PT"+cue.start+"S"}>{Math.floor(cue.start/60)}:{String(Math.floor(cue.start%60)).padStart(2,"0")}</time>
        {cue.title}
      </button>
      <p>{cue.description}</p>
    </li>)}</ol>
  </details>;
}
