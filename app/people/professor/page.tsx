import { SectionTabs } from "../../components/section-tabs";
import { EmailLink } from "../../components/email-link";
import { SectionBanner } from "../../components/section-banner";

import { getTranslator } from "../../../lib/request-language";
import { labContact } from "../../../lib/lab-contact";
import type { Metadata } from "next";
import { getPeople } from "../../../lib/content";
import { publicationAnchor } from "../../../lib/publication-anchor";
import {authorIs,isAchievement,publications as allPublications} from "../../../lib/publications";
import {LivePublicationDetails} from "../../research/live-publication-details";
import { PeopleTabs, ProfessorProfile, peopleCategory } from "../people-components";
import styles from "./profile.module.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("송호민 교수") };
}


const publications = allPublications.filter(paper => isAchievement(paper) && paper.authors.some(author => authorIs(author,"송호민")));
const years = Array.from(new Set(publications.map(paper => paper.year)));
const experience = [
  "2022.03 – 현재   가천대학교 조교수",
  "2021.10 – 2022.01   미국 로스알라모스 국립연구소 박사후연구원",
  "2020.12 – 2021.10   미국 미시간공과대학교 전임연구원",
  "2019.05 – 2020.09   미국 아르곤 국립연구소 박사후연구원",
];
const education = [
  "2005.03 – 2011.02   한양대학교 토목공학 학사",
  "2011.02 – 2013.02   한국과학기술원(KAIST) 구조공학 공학석사",
  "2014.08 – 2019.05   University of Illinois at Urbana-Champaign, Civil Engineering 공학박사",
];

export default async function ProfessorPage() {
  const t = await getTranslator();

  const professors = (await getPeople()).filter(person => peopleCategory(person) === "professor");
  const isSong = (person: typeof professors[number]) =>
    person.email?.toLowerCase() === "hominsong@gachon.ac.kr" || /송호민|homin\s+song|song,?\s+homin/i.test(person.name);
  const email = labContact.email;
  const profile = professors.find(person => person.email?.trim().toLowerCase() === email);
  return <main><SectionBanner title="교수 소개"/><div className={`container-lab ${styles.page}`}>
    <PeopleTabs active="professor" />
    <article className={styles.profile} aria-labelledby="professor-name">
      <div className={styles.identity}>
        <img src="/images/people/homin-song.jpg" alt={t("송호민 교수")} width="120" height="150" />
        <div><h2 id="professor-name">{t("송호민 교수")}</h2><p lang={t.language==="ko"?"en":"ko"}>{t.language==="ko"?"Homin Song":"송호민"}</p></div>
      </div>
      <dl className={styles.facts}>
        <div><dt>{t("직급")}</dt><dd>{t("조교수")}</dd></div>
        <div><dt>{t("학위전공")}</dt><dd>Civil Engineering</dd></div>
        <div><dt>{t("교수실")}</dt><dd>{t(labContact.office)}</dd></div>
        <div><dt>{t("전화")}</dt><dd><a href={"tel:"+labContact.telephone}>{t(labContact.phoneLabel)}</a></dd></div>
        <div><dt>{t("이메일")}</dt><dd><EmailLink email={email}/></dd></div>
      </dl>
    </article>
    {profile?.bio && <p className={styles.bio}>{profile.bio}</p>}
    <section className={styles.row}><h2>{t("학력")}</h2><ul className={styles.education}>{education.map(line => <li key={line}>{t(line)}</li>)}</ul></section>
    {[[ t("경력"), experience.join("\n") ],[ t("연구 분야"), profile?.research_interests || profile?.research_topic ]].map(([label, value]) =>
      value && <section className={styles.row} key={label}><h2>{label}</h2><p className={styles.bio}>{value.split("\n").map(t).join("\n")}</p></section>)}
    <section className={styles.papers} aria-labelledby="publication-title">
      <header><h2 id="publication-title">{t("논문 실적")}</h2><span>{publications.length}{t("편")}</span></header>
      <SectionTabs links anchors followActiveOnTouch label={t("논문 발표 연도")}>{years.map(year => <a key={String(year)} href={`#papers-${year}`}>{year}</a>)}</SectionTabs>
      {years.map(year => <section id={`papers-${year}`} className={styles.yearGroup} key={String(year)}>
        <h3>{year}</h3><ul>{publications.filter(paper => paper.year === year).map(paper =>
          <li id={publicationAnchor(paper.title)} key={paper.id}><p>{paper.title}</p><LivePublicationDetails paper={paper} english={t.language==="en"}/></li>)}</ul>
      </section>)}
    </section>
    <section className={styles.row}><h2>{t("학술활동")}</h2><div><strong>2022</strong><p>{t("비접촉식 초음파 계측을 통한 콘크리트 분산균열의 감지 및 특성화")}</p><small>{t("한국콘크리트학회 2022년도 가을 학술대회")}</small></div></section>
    <section className={styles.row}><h2>{t("수상 실적")}</h2><div><strong>2022</strong><p>{t("우수논문발표상")}</p><small>{t("한국비파괴검사학회")}</small>{profile?.honors && <p className={styles.bio}>{profile.honors}</p>}</div></section>
    {professors.filter(person => !isSong(person)).map(person => <ProfessorProfile person={person} key={person.id}/>)}
  </div></main>;
}
