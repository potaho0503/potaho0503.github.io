import type { Metadata } from "next";
import Link from "next/link";
import { getPublicSiteContent } from "../../lib/public-site-content";
import { getTranslator } from "../../lib/request-language";
import { PageHeading } from "../components/page-heading";
import { SectionTabs } from "../components/section-tabs";

const photos: Record<string, [string, string]> = {
  "/images/research/ndt-field-instruments.webp": ["콘크리트 표면의 탐촉자, 교면에서 미는 계측 장비, 측정 위치를 표시한 콘크리트", "A probe on concrete, a pushcart survey instrument on a bridge deck and marked measurement positions"],
  "/images/research/chameleon-field.webp": ["포장면에서 주행 시험 중인 카멜레온 이동 로봇", "The Chameleon mobile robot during a driving test on pavement"],
  "/images/activities/bridge-aerial-overview.webp": ["물길을 가로지르는 교량과 양쪽 진입로", "A bridge crossing water and the approach roads on both banks"],
  "/images/research/ai-inspection.webp": ["여러 색의 층으로 표현한 입체 영상 예시", "An illustrative volume rendered in layers of colour"],
};

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslator())("연구 분야") };
}


export default async function Research() {
  const [t, site] = await Promise.all([getTranslator(), getPublicSiteContent()]);
  const en = t.language === "en";
  return <main>
    <PageHeading tag={t("Research")} title={t("연구 분야")} image="/images/activities/bundang-concrete-survey-2.webp" position="center 63%"
      description={en ? "Structural NDT, mobile robots, drone surveys and AI for structural diagnostics." : "구조물 비파괴검사, 로봇 계측, 드론 조사와 AI 기반 구조물 진단을 연구합니다."}/>
    <div className="container-lab research-content">
      <SectionTabs links anchors followActiveOnTouch label={t("연구 분야")}>
        {site.areas.map(area => <a key={area.id} href={"#" + area.id}>{area.title}</a>)}
      </SectionTabs>
      {site.areas.map(area => <section className="research-detail" id={area.id} key={area.id}>
        <div className="research-detail-image"><img src={area.image} alt={photos[area.image]?.[en ? 1 : 0] ?? area.title} loading="lazy"/></div>
        <div>{!en && <p className="section-label">{area.english}</p>}
          <h2>{area.title}</h2><p>{area.description}</p>
          <ul className="topic-list">{area.topics.map(topic => <li key={topic}>{topic}</li>)}</ul>
        </div>
      </section>)}
      <div className="research-links"><p>{t("연구 결과")}</p><Link href="/research/publications">{t("논문")}</Link><Link href="/research/patents-copyrights">{t("특허 · 저작권")}</Link></div>
    </div>
  </main>;
}
