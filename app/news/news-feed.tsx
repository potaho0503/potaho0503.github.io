"use client";
import Link from "next/link";
import { SectionTabs } from "../components/section-tabs";
import { useTranslator } from "../components/language-context";
import { activityCategories, newsCategory, newsURL, type ActivityCategory } from "../../lib/activity-categories";
import styles from "./news.module.css";

const introductions = {
  conferences: [
    "콘크리트·비파괴검사·구조물진단 학술대회에서 연구 결과를 구두로 발표하고 동료 연구자들과 토론합니다. 한국로봇종합학술대회와 Proceq 기술 행사에서는 로봇 주행과 계측 장비의 새로운 활용법을 살펴봅니다.",
    "We give oral presentations at conferences on concrete, nondestructive testing and structural diagnostics. The Korea Robotics Society conference and Proceq technical events also give us a chance to explore new approaches to robot navigation and sensing."
  ],
  workshops: [
    "가천대학교 워크숍에서는 초음파와 레이더를 활용한 연구를 발표했습니다. 행사별 기록에서 발표 주제와 현장 사진을 볼 수 있습니다.",
    "Presentations at the Gachon workshop covered ultrasound and radar research. Individual workshop records include the presentation topics and photographs available for each event."
  ],
  fieldwork: [
    "현장조사 기록에는 교량별 조사 구간과 측정 지점이 담겨 있습니다. 코어를 채취한 지점에서는 같은 위치에서 얻은 초음파·레이더 신호와 코어 단면을 비교합니다.",
    "Field records document the surveyed sections and measurement locations on each bridge. Where cores are available, the team compares their cross sections with ultrasound and radar signals from the same locations."
  ],
  events: [
    "연구실에서 다녀온 세미나와 가천대학교 랩페어, 학위수여식, 회식 소식을 모았습니다.",
    "Seminars we attended, the Gachon University Lab Fair, graduations and lab dinners."
  ],
} as const;

export type NewsItem = { id:string; title:string; description:string|null; date:string; category:string; cover?:string; attachment?:{url:string; label:string} };
export function NewsFeed({items, initialCategory, legacyError}:{items:NewsItem[]; initialCategory:ActivityCategory; legacyError:boolean}) {
  const t = useTranslator();
  const category = initialCategory;
  const filtered = items.filter(item=>item.category===category);
  return <>
    <SectionTabs links label={t("활동")}>
      {Object.entries(activityCategories).map(([key,label])=><Link key={key} href={newsURL(newsCategory(key))} scroll={false}
        aria-current={key===category ? "page" : undefined}>{t(label)}</Link>)}
    </SectionTabs>
    <p className={styles.introduction}>{introductions[category][t.language==="en"?1:0]}</p>
    {legacyError && category==="events" && <p role="status">{t.language==="ko"?"이전 게시물을 불러오지 못했습니다.":"Earlier posts could not be loaded."}</p>}
    {filtered.length ? <ul className={styles.feed} aria-label={t(activityCategories[category])}>{filtered.map(post=>
      <li key={post.id}><Link className={post.cover ? styles.story : styles.textStory} href={"/news/"+post.id}>
        {post.cover && <div className={styles.cover}><img src={post.cover} alt="" loading="lazy" decoding="async"/></div>}
        <div className={styles.copy}>
          {post.date && <div className={styles.meta}>{post.date}</div>}
          <h2>{post.title}</h2>
          {post.description && <p>{post.description}</p>}
        </div>
      </Link>
        {post.attachment && <a className={styles.programLink} href={post.attachment.url} target="_blank" rel="noopener noreferrer">{post.attachment.label}</a>}
      </li>)}</ul> : <p className={styles.empty}>{t("등록된 뉴스가 없습니다.")}</p>}
  </>;
}
