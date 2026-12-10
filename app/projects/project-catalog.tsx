"use client";

import { SectionTabs } from "../components/section-tabs";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { useTranslator } from "../components/language-context";
import { type Project, type ProjectSector, projectSectors, projectCategories, projectStatuses } from "../../lib/site-types";
import styles from "./projects.module.css";

export function ProjectCatalog({projects,initialSector}:{projects:Project[];initialSector:ProjectSector|"all"}) {
  const t=useTranslator();
  const sector=initialSector;
  const router=useRouter();
  const [expanded,setExpanded]=useState("");
  useEffect(()=>{
    const followHash=()=>{
      const id=window.location.hash.slice(1);
      const project=projects.find(item=>item.id===id);
      if (!project) return;
      const actual=project.sector ?? "structures";
      if (sector!=="all" && actual!==sector) {
        const corrected=new URL(window.location.href);
        corrected.searchParams.set("sector",actual);
        router.replace(corrected.pathname+corrected.search+corrected.hash,{scroll:false});
        return;
      }
      setExpanded(id);
      requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:"start"}));
    };
    followHash();window.addEventListener("hashchange",followHash);
    return ()=>window.removeEventListener("hashchange",followHash);
  },[projects,sector,router]);
  const fields=Object.keys(projectSectors) as ProjectSector[];
  const groups=fields.filter(field=>sector==="all" || field===sector).map(field=>({
    field, projects:projects.filter(project=>(project.sector ?? "structures")===field)
  })).filter(group=>group.projects.length);
  const count=groups.reduce((total,group)=>total+group.projects.length,0);
  return <div className={styles.catalog}>
    <SectionTabs links label={t("과제 분야")}>{(["all", ...fields] as ("all"|ProjectSector)[]).map(key=>
      <Link key={key} href={key==="all" ? "/projects" : "/projects?sector="+key} scroll={false} aria-current={key===sector ? "page" : undefined} onNavigate={()=>setExpanded("")}>
        {t(key==="all"?"전체":projectSectors[key])}
      </Link>)}
    </SectionTabs>
    <p className="sr-only" aria-live="polite">{count}{t("개 과제")}</p>
    {groups.map(group=><section className={styles.group} key={group.field} aria-labelledby={"group-"+group.field}>
      <h2 id={"group-"+group.field}>{t(projectSectors[group.field])}<small>{group.projects.length}</small></h2>
    <div className={styles.columns} aria-hidden="true"><span>{t("과제명")}</span><span>{t("수행기간")}</span><span>{t("발주·지원기관")}</span><span/></div>
    <ul>{group.projects.map(p=><li key={p.id} id={p.id} className={styles.row}>
      <h3><button type="button" aria-expanded={expanded===p.id} aria-controls={"details-"+p.id} onClick={()=>setExpanded(expanded===p.id?"":p.id)}>
        <strong>{p.title}</strong><span className={styles.period}>{p.year}</span><span className={styles.org} data-empty={!p.organization}>{p.organization || "—"}</span><ChevronDown size={18} aria-hidden="true"/>
      </button></h3>
      <div id={"details-"+p.id} hidden={expanded!==p.id} className={styles.details}>
        {p.summary && <p>{p.summary}</p>}<dl>{[[t("과제 종류"),t(projectCategories[p.category])],[t("수행 상태"),t(projectStatuses[p.status])],[t("담당"),p.role]].filter(([,v])=>v).map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        {p.image && <img src={p.image} alt={p.title+t(" 관련 연구 자료")} loading="lazy"/>}
        {p.id==="kalis-deck-y1" && <a href="/news/yesan-demonstration">{t.language==="en"?"Field demonstration in Yesan":"충남 예산 현장 실증 보기"}</a>}
        {p.url && <a href={p.url} target="_blank" rel="noopener noreferrer">{t("관련 자료")}</a>}
      </div>
    </li>)}</ul></section>)}{!count && <p className="empty-state">{t("선택한 조건에 해당하는 과제가 없습니다.")}</p>}
  </div>;
}
