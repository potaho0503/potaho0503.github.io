"use client";

import { useState } from "react";
import { BridgeSurface } from "../components/bridge-surface";
import styles from "./about.module.css";

export function BridgeFigure({english}: {english: boolean}) {
  const [model, setModel] = useState(false);
  const [ready, setReady] = useState<boolean | null>(null);
  const [angle, setAngle] = useState(-22);
  const caption = model
    ? (english ? "Bridge geometry reconstructed from the laboratory’s drone photographs." : "연구실에서 드론으로 촬영한 사진을 이용해 복원한 교량의 3D 형상입니다.")
    : (english ? "Research concept. Inspection images are linked to locations on the 3D bridge so that suspected defects and their inspection history can be managed in a database." : "연구 구상도입니다. 교량 3D 모델에 검사 영상을 겹쳐 결함 의심 위치를 표시하고, 위치별 검사 이력을 데이터베이스에서 관리하는 방법을 연구합니다.");

  return <figure id="bridge-model" className={styles.bridgeFigure} aria-label={english ? "3D bridge and inspection imaging" : "교량 3D 모델과 검사 영상"}>
    <div className={styles.bridgeViews} role="group" aria-label={english ? "Choose a bridge view" : "교량 보기 선택"}>
      <button type="button" aria-pressed={!model} onClick={() => {setModel(false); setReady(null);}}>
        {english ? "Inspection mapping concept" : "검사 영상 연결 구상"}
      </button>
      <button type="button" aria-pressed={model} onClick={() => setModel(true)}>
        {english ? "Drone 3D model" : "드론 촬영 3D 모델"}
      </button>
    </div>
    <div className={styles.bridgeStage}>
      {model ? <>
        <img src="/images/research/bridge-surface.webp" width="1600" height="900"
          alt={english ? "Aerial reconstruction of the bridge deck, approaches and surrounding terrain" : "교량 바닥판과 진입로, 주변 지형을 드론 사진으로 복원한 모습"}/>
        <BridgeSurface playing={false} angleDegrees={angle} onReady={setReady}/>
      </> : <img src="/images/research/bridge-imaging-mapping.webp" width="913" height="525" fetchPriority="high"
        alt={english ? "Illustration with colour-coded inspection images overlaid on the deck of a 3D bridge" : "교량 바닥판 위에 색으로 표현한 검사 영상을 겹친 연구 구상도"}/>}
    </div>
    {model && ready === null && <p role="status" className={styles.staticModel}>{english ? "Loading the 3D bridge model…" : "교량 3D 모델을 불러오는 중입니다."}</p>}
    {model && ready === false && <p role="status" className={styles.staticModel}>{english ? "The interactive model could not be displayed. The image shows the reconstruction from the lab’s drone photographs." : "3D 모델을 표시할 수 없어 드론 사진으로 복원한 교량의 정지 화면을 보여드립니다."}</p>}
    {model && ready && <div className={styles.bridgeAngle}><label htmlFor="bridge-angle">
      {english ? "Rotate model" : "모델 회전"}</label>
      <input id="bridge-angle" type="range" aria-valuetext={english ? angle+" degrees" : angle+"도"} min="-180" max="180" value={angle} onChange={event => setAngle(Number(event.target.value))}/>
      <output htmlFor="bridge-angle">{angle}°</output>
      <button type="button" disabled={angle === -22} onClick={()=>setAngle(-22)}>{english ? "Reset angle" : "초기 각도"}</button>
    </div>}
    <figcaption>{caption}</figcaption>
  </figure>;
}
