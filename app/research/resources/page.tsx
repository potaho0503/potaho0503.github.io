import type {Metadata} from "next";
import Link from "next/link";
import {getTranslator} from "../../../lib/request-language";
import {PageHeading} from "../../components/page-heading";
import styles from "./resources.module.css";
export async function generateMetadata():Promise<Metadata>{return {title:(await getTranslator())("연구 자료")};}
export default async function Page(){
  const t=await getTranslator(),en=t.language==="en";
  const groups=[
    {title:en?"Publications and citation records":"논문과 서지정보",items:[
      [en?"Research group publications":"연구실 논문 목록","/research/publications",en?"Authors, publication status and DOI links.":"저자별 논문, 진행 상태와 DOI를 확인합니다."],
      [en?"Homin Song · Gachon ScholarWorks":"송호민 교수 · 가천대학교 ScholarWorks","https://gachon.scholarworks.kr/researcher/c91589bb-f5be-4ee3-bb38-647c4152abae/item",en?"The university’s official record of published research.":"가천대학교에서 제공하는 공식 연구 실적과 서지정보입니다."],
    ]},
    {title:en?"Workshop programme":"워크숍 프로그램",items:[
      [en?"5th Smart Structural Materials Workshop · 2024":"제5회 스마트 구조재료 워크숍 · 2024","/documents/workshops/gachon-2024-program.pdf",en?"Gachon University · Programme book (PDF).":"가천대학교 · 발표 일정과 주제를 담은 프로그램북 (PDF)."],
      [en?"Workshop photographs and presentations":"워크숍 사진과 발표 기록","/news?category=workshops",en?"Records from Gachon, Chung-Ang, Dankook, UNIST and Konkuk.":"가천대·중앙대·단국대·UNIST·건국대 워크숍 기록입니다."],
    ]},
    {title:en?"Research facilities and records":"연구 기반과 현장 기록",items:[
      [en?"Equipment directory":"연구장비","/equipment",en?"Instrument specifications, onboard equipment and sources.":"계측 장비 제원과 로봇 탑재 장비를 확인합니다."],
      [en?"Laboratory specimens":"연구실 보유 시험체","/about#specimens",en?"Outdoor concrete specimens and the containment concrete specimen.":"야외 콘크리트 시험체와 원전 격납건물 콘크리트 모사 시험체입니다."],
      [en?"Awards and certificates":"수상 실적과 상장 원본","/awards",en?"Research presentation awards with original certificates.":"논문·발표 수상 기록과 상장 원본입니다."],
    ]},
  ];
  return <main><PageHeading title={t("연구 자료")}/><div className={"container-lab "+styles.resources}>{groups.map(group=><section key={group.title}><h2>{group.title}</h2><ul>{group.items.map(([title,href,description])=><li key={href}><h3><Link href={href} target={href.startsWith("https:")||href.endsWith(".pdf")?"_blank":undefined} rel="noopener noreferrer">{title}</Link></h3><p>{description}</p></li>)}</ul></section>)}</div></main>;
}

