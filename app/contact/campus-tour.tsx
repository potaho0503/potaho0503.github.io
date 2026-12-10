"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { CampusModel } from "./campus-model";
import styles from "./tour.module.css";

const stops = {
  station: {x:-97.4,y:-172.4, title:["가천대역","Gachon University Station"], body:["수인분당선에서 내려 비전타워 연결통로 표지를 따라가세요.","Leave the Suin–Bundang Line and follow signs for the Vision Tower passage."]},
  gate: {x:-78,y:30, title:["글로벌캠퍼스 정문","Global Campus main gate"], body:["성남대로에서 캠퍼스로 들어오세요. 교내에서 파스쿠찌 가천대점이 있는 방향으로 이동합니다.","Enter from Seongnam-daero and head toward Caffè Pascucci on campus."]},
  vision: {x:-28.3,y:-44.4, title:["비전타워 광장","Vision Tower plaza"], body:["연결통로를 지나 비전타워 광장으로 나오세요. 다음 이정표는 파스쿠찌 가천대점입니다.","The passage opens onto the Vision Tower plaza. The next landmark is Caffè Pascucci."]},
  cafe: {x:-11.4,y:83.4,title:["파스쿠찌 가천대점","Caffè Pascucci"],body:["파스쿠찌 옆에 주차장이 있습니다. 여기서 공과대학1 표지를 따라 건물로 이동하세요.","The parking area is beside the café. From here, follow signs to Engineering Building 1."]},
  lab: {x:16.8,y:154.3,title:["공과대학1","Engineering Building 1"],body:["교내 지도 4번 건물입니다. 연구실은 3층 317호, 송호민 교수실은 505C호입니다.","Look for building 4 on the campus map. The lab is in Room 317 on the third floor. Professor Song’s office is Room 505C."]},
} as const;
const routes = {station:["station","vision","cafe","lab"], gate:["gate","cafe","lab"]} as const;
const vr = "https://www.gachon.ac.kr/gachon_VR/index.html";
export function CampusTour({english}:{english:boolean}) {
  const lang = english ? 1 : 0;
  const [origin,setOrigin] = useState<keyof typeof routes>("station");
  const [index,setIndex] = useState(0);
  const route = routes[origin];
  const current = stops[route[index]];
  function choose(value:keyof typeof routes) {setOrigin(value);setIndex(0);}
  return <section className={styles.tour} id="campus-tour" aria-labelledby="tour-heading">
    <div className={styles.head}><h2 id="tour-heading">{english ? "Explore the route in 3D" : "공과대학1까지 3D로 둘러보기"}</h2>
      <div role="group" aria-label={english?"Starting point":"출발지"}>{(["station","gate"] as const).map(key=>
        <button key={key} aria-pressed={key===origin} onClick={()=>choose(key)}>{key==="gate" ? (english?"Main gate":"정문 출발") : (english?"Gachon Univ. Station":"가천대역 출발")}</button>)}</div>
    </div>
    <div className={styles.layout}>
      <div className={styles.stage}>
        <CampusModel english={english} index={index} stops={route.map(key=>({...stops[key],name:stops[key].title[lang],roof:key==="lab"}))}/>
        <div className={styles.credit}><span>{english?"Illustrated building heights":"건물 높이는 도식화"}</span>
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a></div>
      </div>
      <div className={styles.itinerary}>
        <ol>{route.map((key,i)=><li key={key}><button onClick={()=>setIndex(i)} aria-current={i===index?"step":undefined}>
          <span className={styles.dot}>{i+1}</span><span>{stops[key].title[lang]}</span><ChevronRight size={15}/></button></li>)}</ol>
        <p aria-live="polite">{current.body[lang]}</p>
      </div>
    </div>
    <div className={styles.links}>
      <a target="_blank" rel="noreferrer" href={vr+"?startscene="+(origin==="station"?"scene_04":"scene_01")}>{english?"University photo VR tour":"학교 실사 VR 투어"}</a>
      <a target="_blank" rel="noreferrer" href="https://www.gachon.ac.kr/game/tour/">{english?"University 3D tour to the Semiconductor College":"학교 3D 투어 · 가천대역–반도체대학"}</a>
    </div>
  </section>;
}
