import type { SiteContent } from "./site-types";

export const searchCategories = ["연구실 소개","구성원","연구 분야","연구과제","연구장비","논문","특허 및 저작권","수상 실적","뉴스","지원 안내","오시는 길"] as const;
export type SearchCategory = typeof searchCategories[number];
export type SearchEntry = {id:string; category:SearchCategory; title:string; description:string; href:string; keywords?:string};

const categoryNames: Record<SearchCategory,string> = {
  "연구실 소개":"lab about", "구성원":"people members alumni", "연구 분야":"research areas", "연구과제":"research projects",
  "연구장비":"장비 equipment instruments", "논문":"publications papers", "특허 및 저작권":"patents copyrights",
  "수상 실적":"awards", "뉴스":"news activities", "지원 안내":"admissions join", "오시는 길":"contact directions",
};
const normalize = (text:string) => text.normalize("NFKC").toLowerCase().replace(/[\s\p{P}\p{S}]+/gu,"");
const synonyms = [
  ["gpr","지피알","지표투과레이더","지중레이더","groundpenetratingradar"],
  ["lidar","라이다","라이더"],
  ["ndt","nde","비파괴검사","nondestructivetesting","nondestructiveevaluation"],
  ["rtk","알티케이"],
];
const aliases = new Map(synonyms.flatMap(group => group.map(word => [word,group] as const)));

export function localSearchEntries(site:SiteContent, english=false):SearchEntry[] {
  const label = (ko:string,en:string) => english ? en : ko;
  return [
    {id:"about",category:"연구실 소개",title:label("연구실 개요","Laboratory overview"),description:site.overview.mission,href:"/about",keywords:"스마트 센싱 및 비파괴검사 연구실 Smart Sensing and NDE Laboratory 가천대학교 Song Research Group"},
    {id:"vision",category:"연구실 소개",title:label("비전 및 연구전략","Vision and research strategy"),description:site.overview.approach,href:"/about#strategy",keywords:site.overview.headline},
    {id:"specimens",category:"연구실 소개",title:label("연구실 보유 시험체","Laboratory specimens"),description:label("드론으로 촬영한 야외 시험체와 원전 격납건물 콘크리트 모사 시험체를 소개합니다.","Drone photographs of the outdoor specimens and a concrete specimen representing a nuclear containment structure."),href:"/about#specimens",keywords:"시편 시험체 원전 콘크리트 concrete nuclear containment specimens"},
    {id:"bridge-model",category:"연구실 소개",title:label("드론을 이용한 교량 3D 모델링","3D bridge modelling with a drone"),description:label("드론으로 복원한 교량 모델과 검사 영상을 겹쳐 보는 활용 개념입니다.","A drone-derived bridge model and a concept for overlaying inspection images."),href:"/about#bridge-model",keywords:"모델 시각화 이미징 overlay visualisation visualization 3D model"},
    {id:"inspection-film",category:"연구실 소개",title:label("드론·로봇 연계 교량 바닥판 검사 영상","Video of drone and robot bridge deck inspection"),description:label("교량 항공 촬영, 카멜레온 주행 시험, 초음파 영상 활용 예시를 장면별로 봅니다.","Bridge aerial footage, the Chameleon driving test and an ultrasound imaging example, indexed by scene."),href:"/about#bridge-scan-film",keywords:"카멜레온 드론 로봇 영상 재생 chameleon drone robot film video"},
    ...site.history.map(h=>({id:"history-"+h.year,category:"연구실 소개" as const,title:h.year+" "+h.title,description:h.description,href:"/about#year-"+encodeURIComponent(h.year)})),
    ...site.areas.map(a=>({id:"area-"+a.id,category:"연구 분야" as const,title:a.title,description:a.description,href:"/research#"+a.id,keywords:a.english+" "+a.topics.join(" ")})),
    ...site.projects.map(p=>({id:"project-"+p.id,category:"연구과제" as const,title:p.title,description:p.summary,href:"/projects#"+p.id,keywords:p.year+" "+p.organization+" "+p.role})),
    ...site.equipment.map(e=>({id:"equipment-"+e.id,category:"연구장비" as const,title:e.name,description:e.description,href:"/equipment?category="+e.category+"#"+e.id,keywords:e.kind+" "+e.specs.map(s=>s.label+" "+s.value).join(" ")})),
  ];
}

export function searchEntries(entries:SearchEntry[],query:string,locale:"ko"|"en"="ko"):SearchEntry[] {
  const words = query.trim().slice(0,100).split(/\s+/u).map(normalize).filter(Boolean);
  const phrase = words.join("");
  if (phrase.length < 2) return [];
  const results: {entry:SearchEntry;score:number}[] = [];
  for (const entry of entries) {
    const title = normalize(entry.title);
    const fields = [title,normalize(entry.description),normalize(entry.keywords ?? ""),normalize(entry.category+" "+categoryNames[entry.category])];
    let score = title === phrase ? 100 : title.startsWith(phrase) ? 20 : 0;
    let matches = true;
    for (const word of words) {
      const alternatives = aliases.get(word) ?? [word];
      if (title.includes(word)) score += 6;
      else if (alternatives.some(a => title.includes(a))) score += 4;
      else if (alternatives.some(a => fields.some(field => field.includes(a)))) score += 1;
      else { matches = false; break; }
    }
    if (matches) results.push({entry,score});
  }
  return results.sort((a,b)=>b.score-a.score || a.entry.title.localeCompare(b.entry.title,locale)).map(result=>result.entry);
}
