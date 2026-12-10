import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BridgeFigure } from "./bridge-figure";
import { FilmChapters } from "./film-chapters";
import filmChapters from "../../content/bridge-scan-chapters.json";
import { getTranslator } from "../../lib/request-language";
import { getPublicSiteContent } from "../../lib/public-site-content";
import { getActivityAlbums } from "../../lib/public-activity-albums";
import { PhotoCarousel } from "../components/photo-carousel";
import { EnvironmentAlbum } from "./environment-album";
import { projectHistory, projectYearSpan } from "../../lib/project-history";
import { AboutNavigation } from "./about-navigation";
import { SectionTabs } from "../components/section-tabs";
import { StrategyFramework } from "./strategy-framework";
import { SectionBanner } from "../components/section-banner";
import styles from "./about.module.css";

export async function generateMetadata():Promise<Metadata>{
  const t=await getTranslator();return {title:t("연구실 소개")};
}


const environmentActivities = [
  {category:"fieldwork", heading: "현장조사", description: ["현장 기록에는 교량 바닥판의 측정 지점과 계측 장비가 담겨 있습니다. 코어를 채취한 지점에서는 코어 단면을 측정하고 촬영했습니다.", "Field records show the measurement locations and survey equipment on bridge decks. At the sampling locations, the team measured and photographed the core sections."]},
  {category:"workshops", heading: "워크숍", description: ["가천대학교 워크숍 기록에는 발표자와 발표 주제, 시간표가 담겨 있습니다. 건국대학교 워크숍에서는 교량 바닥판의 열화 깊이에 관한 발표와 팀 활동을 기록했습니다.", "The Gachon workshop record includes the presenters, talk titles and schedule. The Konkuk workshop record covers a presentation on bridge deck deterioration depth and the group activities."]},
];

const specimenPhotos = [
  ["specimen-yard-aerial", "드론으로 촬영한 연구실 야외 시험체 배치 전경", "Drone view of the laboratory’s outdoor specimen yard"],
  ["containment-concrete-specimen", "원전 격납건물 콘크리트 모사 시험체", "Concrete specimen representing a nuclear containment structure"],
  ["specimen-yard-rows", "두 줄로 배치한 시험체 여섯 개", "Six specimens arranged in two rows"],
  ["specimen-yard-dark-surfaces", "어두운 표면의 시험체 세 개와 표면에 남은 표시", "Surface markings on three dark specimens"],
  ["specimen-yard-outlines", "밝은 콘크리트 표면에 표시한 사각형과 중심점", "Square outlines and centre marks on the concrete surfaces"],
  ["specimen-yard-corner-marks", "모서리에 녹색 십자 표시가 있는 시험체 두 개", "Two specimens with green crosses at the corners"],
];

const workshopScenes = new Set([
  "/images/activities/workshop-lecture-hall.webp", "/images/activities/workshop-gachon-talk.webp",
  "/images/activities/workshop-2026-team.webp", "/images/activities/workshop-2026-prizes.webp",
  "/images/activities/workshop-2026-conversation.webp", "/images/activities/workshop-2026-group.webp", "/images/activities/dankook-workshop-2025-2.webp", "/images/activities/dankook-team-game.webp",
]);

export default async function About() {
  const [t,site]=await Promise.all([getTranslator(),getPublicSiteContent()]);
  const albums=await getActivityAlbums(t.language === "en");
  const projects=projectHistory(site.projects);
  const years=Array.from(new Set(projects.map(p=>p.year.slice(0,4)))).sort((a,b)=>b.localeCompare(a));
  const latestEndYear=projects.map(project=>projectYearSpan(project.year).slice(-4)).sort().at(-1);
  return <main><SectionBanner title="연구실 소개"/>
    <div className={`container-lab ${styles.story}`}>
      <AboutNavigation/>
      <div className={styles.reading}>
        <section id="overview" aria-labelledby="overview-label" className={styles.section}>
          <h2 id="overview-label">{site.overview.headline}</h2>
          <div className={styles.overviewLayout}>
            <BridgeFigure english={t.language === "en"}/>
            <div className={styles.overviewText}>
              <p className={styles.lead}>{site.overview.mission}</p>
              <p className={styles.lead}>{site.overview.approach}</p>
            </div>
          </div>
        </section>
        <section id="strategy" aria-labelledby="strategy-label" className={styles.section}>
          <h2 id="strategy-label" data-arrival>{t("비전 및 연구전략")}</h2>
          {site.strategyArtwork && t.language==="ko" ? <img className={styles.strategyArtwork} src={site.strategyArtwork.image} alt={site.strategyArtwork.alt}/> : <StrategyFramework english={t.language==="en"}/>}
          <figure id="bridge-scan-film" className={styles.workflowFilm}>
            <video id="bridge-inspection-video" controls playsInline preload="metadata" poster="/images/research/bridge-scan-poster.webp"
              aria-label={t.language==="ko" ? "드론과 카멜레온의 교량 점검 구상 영상" : "Bridge inspection concept with a drone and Chameleon"}>
              <source src="/images/research/bridge-scan-stream/index.m3u8" type="application/vnd.apple.mpegurl"/>
              <source src="/images/research/bridge-scan-film.mp4" type="video/mp4"/>
              <track kind="captions" srcLang="ko" label="한국어" src="/images/research/bridge-scan-ko.vtt" default={t.language==="ko"}/>
              <track kind="captions" srcLang="en" label="English" src="/images/research/bridge-scan-en.vtt" default={t.language==="en"}/>
            </video>
            <figcaption><h3>{t.language==="ko" ? "드론·로봇 연계 교량 바닥판 검사" : "Bridge deck inspection with a drone and a mobile robot"}</h3>
              <p>{t.language==="ko" ? "교량 항공촬영과 카멜레온의 주행 시험을 바탕으로, 드론이 조사한 구간을 로봇으로 정밀검사하는 절차를 보여줍니다. 마지막 장면은 별도로 얻은 초음파 영상을 주행 경로에 겹친 연구 구상입니다." : "Bridge survey footage and a Chameleon driving trial illustrate a proposed workflow for inspecting areas selected from a drone survey. The final scene overlays separately acquired ultrasound images on the robot’s path."}</p>
              <small>{t.language==="ko" ? "교량 항공영상 및 로봇 주행 · 연구실 촬영　|　기체 장면 출처 · " : "Bridge and robot footage by the laboratory. Aircraft footage from "}<a href="https://enterprise.dji.com/matrice-4-series">DJI Matrice 4 Series</a></small>
              <div className={styles.filmAccess}><a href="/images/research/bridge-scan-film.mp4">{t.language==="ko" ? "영상 파일 열기 (MP4 · 30초)" : "Open video file (MP4 · 30 s)"}</a></div>
              <FilmChapters english={t.language==="en"} cues={filmChapters[t.language]}/>
            </figcaption>
          </figure>
        </section>
        <section id="history" aria-labelledby="history-label" className={styles.section}>
          <header className={styles.historyMasthead} data-arrival>
            <div><h2 id="history-label">{t("연구 이력")}</h2>
              {years.length>0 && <p>{t("수행기간")} {years.at(-1)} – {latestEndYear}
                <span>{t.language==="ko" ? "연구과제 "+projects.length+"건" : projects.length+" projects"}</span></p>}
            </div>
            <Link href="/projects">{t("연구과제 전체 보기")} <ArrowRight size={16}/></Link>
          </header>
          <SectionTabs links anchors followActiveOnTouch label={t.language==="ko"?"연도별 연구 이력":"Browse projects by year"}>
            {years.map(year=><a key={year} href={"#history-year-"+year}>{year}</a>)}
          </SectionTabs>
          <div className={styles.timeline}>
            {years.map(year => (
              <section className={styles.yearGroup} key={year} aria-labelledby={"history-year-" + year}>
                <h3 id={"history-year-" + year}>{year}</h3>
                <ul>
                  {projects.filter(project => project.year.startsWith(year)).map(project => (
                    <li key={project.id} id={"project-" + project.id}>
                      {projectYearSpan(project.year)!==year && <small className={styles.yearSpan}>{projectYearSpan(project.year)}</small>}
                      <h4><Link href={"/projects#" + project.id}>{project.title}</Link></h4>
                      {(project.year !== year || project.organization) && (
                        <dl className={styles.projectDetails}>
                          {project.year !== year && <div><dt>{t("수행기간")}</dt><dd>{project.year}</dd></div>}
                          {project.organization && <div><dt>{t("발주·지원기관")}</dt><dd>{project.organization}</dd></div>}
                        </dl>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          {site.history.length>0 && <details className={styles.expand}><summary>{t("연도별 연구 활동")}</summary>
            {[...site.history].reverse().map(h=><div key={h.year} id={"year-"+h.year}><strong>{h.year} · {h.title}</strong><p>{h.description}</p></div>)}</details>}
        </section>
        <section id="plans" aria-labelledby="plans-label" className={styles.section}>
          <h2 id="plans-label" data-arrival>{t("연구 계획")}</h2>
          <dl className={styles.plans}>{site.plans.map(p=><div key={p.title} data-arrival><dt>{p.title}</dt><dd>{p.description}</dd></div>)}</dl>
        </section>
        <section id="environment" aria-labelledby="environment-label" className={styles.section}>
          <h2 id="environment-label" data-arrival>{t("연구 환경")}</h2>
          <dl className={styles.environment}>
            <div>
              <dt>{t("비파괴검사 장비와 로봇·드론")}</dt>
              <dd><p>{t("초음파 장비와 지표투과레이더(GPR)로 콘크리트 내부를 조사합니다. 이동 로봇 카멜레온과 DT-mini, 드론 DJI Mini 2도 연구에 사용합니다.")}</p>
                <Link href="/equipment">{t("연구장비 보기")} <ArrowRight size={15} aria-hidden="true"/></Link></dd>
            </div>
            <div>
              <dt>{t("3D 소프트웨어와 AI 도구")}</dt>
              <dd>{t("3D 모델링 프로그램과 MATLAB을 쓸 수 있습니다. 자료를 정리하거나 코드를 작성할 때는 ChatGPT, Claude, Gemini를 자유롭게 활용하고, 팀원들과는 Slack으로 자료를 공유합니다.")}</dd>
            </div>
          </dl>
          <section id="specimens" className={styles.specimens} aria-labelledby="specimens-heading">
            <h3 id="specimens-heading">{t.language==="ko" ? "연구실 보유 시험체" : "Laboratory specimens"}</h3>
            <p>{t.language==="ko" ? "야외 콘크리트 시험체와 원전 격납건물 콘크리트를 모사한 시험체를 보유하고 있습니다." : "The laboratory has outdoor concrete specimens and a specimen representing the concrete of a nuclear containment structure."}</p>
            <PhotoCarousel showCaptions={false} title={t.language==="ko" ? "시험체 사진" : "Specimen photographs"}
              photos={specimenPhotos.map(([id, ko, en])=>({id, image_url:"/images/research/"+id+".webp", caption:t.language==="ko" ? ko : en}))}/>
          </section>
          {environmentActivities.map(({category,heading,description})=>{
            const items=albums.filter(album=>album.category===category).flatMap(album=>{
              const photos = category === "workshops"
                ? album.photos.filter(([src])=>workshopScenes.has(src))
                : album.photos.slice(0,1);
              return photos.map(([image,alt])=>({id:album.id,title:album.title,date:album.date,image,alt}));
            });
            return <article key={category} className={styles.activityFeature}>
              <div><h3>{t(heading)}</h3><p>{description[t.language==="en" ? 1 : 0]}</p></div>
              {items.length>0 && <EnvironmentAlbum items={items} english={t.language==="en"} interval={category==="fieldwork"?7000:7500}/>}
            </article>;
          })}
        </section>
      </div>
    </div>
  </main>;
}
