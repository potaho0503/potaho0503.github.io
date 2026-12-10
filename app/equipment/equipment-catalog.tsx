"use client";

import Link from "next/link";
import photoCredits from "../../content/equipment-photo-credits.json";
import { equipmentCategories, type Equipment, type EquipmentCategory } from "../../lib/site-types";
import { SectionTabs } from "../components/section-tabs";
import { useTranslator } from "../components/language-context";

const chameleonInstruments = ["robot-lidar", "robot-rtk", "robot-mini-pc"];
const credits: Record<string, {maker:string; url:string}> = photoCredits;

export function EquipmentCatalog({equipment, initialCategory="ndt"}:{equipment:Equipment[]; initialCategory?:EquipmentCategory}) {
  const t = useTranslator();
  const category = initialCategory;

  const mounted = equipment.filter(item => chameleonInstruments.includes(item.id));
  const robot = equipment.find(item => item.id === "chameleon");
  const english = t.language === "en";
  const group = equipmentCategories.find(c=>c.id===category)!;
  const items = equipment.filter(e=>e.category===category);
  return <div className="equipment-directory">
    <SectionTabs links label={t("장비 분류")}>{equipmentCategories.map(item=>
      <Link key={item.id} href={"/equipment?category="+item.id} scroll={false} aria-current={category===item.id ? "page" : undefined}>
        {t(item.label)}<small>{equipment.filter(e=>e.category===item.id).length}</small>
      </Link>
    )}</SectionTabs>
    <section className="equipment-list-section">
      <header className="equipment-list-heading"><h2>{t(group.label)}</h2><p>{t(group.description)}</p>
        <span className="sr-only" aria-live="polite">{items.length}{t("종의 장비")}</span>
      </header>
      <table className="equipment-table"><thead><tr>
        <th scope="col">{t("장비")}</th><th scope="col">{t("용도 · 방식")}</th><th scope="col">{t("주요 제원 · 구성")}</th>
      </tr></thead><tbody>{items.map(item=>{
        const credit=credits[item.image];
        return <tr key={item.id} id={item.id} className="equipment-row">
          <th scope="row"><div className="equipment-model">
            {item.image && <a href={item.image} target="_blank" rel="noopener noreferrer" aria-label={t("사진 원본 보기")+" · "+item.name}>
              <img src={item.image} alt={item.id==="chameleon" ? t("카멜레온 기본 플랫폼 · 트리즈 제품 사진") : item.name} loading="lazy"/>
            </a>}
            <div><h3>{item.name}</h3><p>{item.kind}</p>
              {credit && <a className="equipment-credit" href={credit.url} target="_blank" rel="noreferrer"
                aria-label={item.name+" · "+t("제품 사진 출처")+" · "+credit.maker}>{item.id === "chameleon" ? (english ? "Official TREEZE product photo" : "트리즈 공식 제품 사진") : credit.maker}</a>}
            </div>
          </div></th>
          <td className="equipment-use">{item.description}
            {item.id==="chameleon" && <a className="spec-source" href="/images/research/chameleon-run.mp4">{english ? "Chameleon outdoor driving test (MP4)" : "카멜레온 야외 주행 시험 (MP4)"}</a>}
          </td>
          <td className="equipment-notes"><dl>{item.specs.map((s,i)=><div key={i}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>
            {item.id === "chameleon" && mounted.length > 0 && <div className="equipment-related">
              <strong>{english ? "Onboard equipment" : "탑재 장비"}</strong>
              <ul>{mounted.map(part => <li key={part.id}><a href={"/equipment?category=" + part.category + "#" + part.id}>{part.name}</a></li>)}</ul>
            </div>}
            {robot && chameleonInstruments.includes(item.id) && <a className="spec-source" href={"/equipment?category=" + robot.category + "#" + robot.id}>
              {english ? "Chameleon mobile platform" : "카멜레온 로봇 플랫폼"}
            </a>}
            {item.sourceUrl && <a href={item.sourceUrl} target="_blank" rel="noreferrer" className="spec-source">{t("제원 출처")}</a>}
          </td>
        </tr>;
      })}</tbody></table>
      {!items.length && <p className="empty-state">{t("등록된 장비가 없습니다.")}</p>}
    </section>
  </div>;
}
