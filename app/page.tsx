import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getTranslator } from "../lib/request-language";
import { projectHistory, projectYearSpan } from "../lib/project-history";
import { getPublicSiteContent } from "../lib/public-site-content";
import { getActivityAlbums } from "../lib/public-activity-albums";
import { publicationAnchor } from "../lib/publication-anchor";
import {authorIs,isAchievement,publications} from "../lib/publications";
import { AlbumStrip } from "./components/album-strip";
import { HeroSlideshow } from "./components/hero-slideshow";
import { LabPhotoFeature } from "./components/lab-photo-feature";
import { LabShortcuts } from "./components/lab-shortcuts";
import { HomeScrollMotion, ResearchGallery, ResearchBulletin } from "./components/home-directory";
import styles from "./components/home-directory.module.css";


export default async function Home() {
  const t=await getTranslator();
  const site=await getPublicSiteContent();
  const projects=projectHistory(site.projects).map(p=>({label:p.title,meta:projectYearSpan(p.year),href:"/projects#"+p.id}));
  const papers=publications.filter(p=>isAchievement(p)&&p.authors.some(a=>authorIs(a,"송호민"))).map(p=>({label:p.title,meta:String(p.year),href:"/people/professor#"+publicationAnchor(p.title)}));
  const areas=[...site.areas].sort((a,b)=>Number(b.id==="ndt")-Number(a.id==="ndt"));
  const albums=await getActivityAlbums(t.language==="en");
  const surveys=albums.filter(album=>album.category==="fieldwork" && album.photos.length)
    .map(({id,title,description,date,photos})=>({id,title,description,date,image:photos[0][0]}));
  const activities=(category:"conferences"|"workshops")=>albums.filter(album=>album.category===category)
    .map(album=>({label:album.title,meta:album.date,href:"/news/"+album.id}));
  return <main className="home-page home-portal">
    <section className="home-hero-region"><HeroSlideshow slides={site.slides}/></section>
    <LabShortcuts/>
    <ResearchGallery areas={areas}/>
    <div className={styles.records}><div data-home-reveal className={`container-lab ${styles.lower}`}>
      <section id="lab-intro" className={styles.intro}><h2>{t("연구실 소개")}</h2><p>{site.overview.mission}</p><LabPhotoFeature/>
        <Link href="/about">{t("연구 목표와 발자취")} <ArrowRight size={16}/></Link></section>
      <ResearchBulletin projects={projects} papers={papers} conferences={activities("conferences")} workshops={activities("workshops")}/>
    </div></div>
    {surveys.length>0 && <section className={styles.archive} aria-labelledby="field-albums-heading"><div className="container-lab">
      <AlbumStrip gentleAutoplay albums={surveys} english={t.language==="en"} heading={t.language==="en"?"Field Surveys":"현장조사"}
        headingId="field-albums-heading" railId="field-albums"/>
    </div></section>}
    <section id="join-guide" className={styles.join}><div className="container-lab" data-home-reveal>
      <div><h2>{t("지원 안내")}</h2><p>{t.language==="en" ? "Undergraduate research · Master’s and doctoral study" : "학부연구생 · 석사과정 · 박사과정"}</p></div>
      <Link href="/join">{t.language==="en"?"Welcome":"환영합니다"} <ArrowRight size={17}/></Link>
    </div></section>
    <HomeScrollMotion/>
  </main>;
}
