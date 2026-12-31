"use client";
import {useEffect,useState} from "react";
import {authorIs,authorKey,authorLabel,publicationStatuses,type Publication,type PublicationStatus} from "../../lib/publications";
import {SectionTabs} from "../components/section-tabs";
import {useTranslator} from "../components/language-context";
import {PublicationDetails} from "./publication-details";
import {usePublications} from "./use-publications";
import styles from "./publication-catalog.module.css";

export function PublicationCatalog({initial}:{initial:Publication[]}) {
  const t=useTranslator(),en=t.language==="en";
  const papers=usePublications(initial);
  const [author,setAuthor]=useState(""),[status,setStatus]=useState("");
  useEffect(()=>{
    const follow=()=>{const q=new URLSearchParams(location.search);setAuthor(authorKey(q.get("author")??""));setStatus(Object.hasOwn(publicationStatuses,q.get("status")??"")?q.get("status")!:"");};
    follow();window.addEventListener("popstate",follow);
    return ()=>window.removeEventListener("popstate",follow);
  },[]);
  function change(name:string,value:string) {
    const url=new URL(location.href);url.hash="";
    if(value)url.searchParams.set(name,value);else url.searchParams.delete(name);
    history.pushState(history.state,"",url);if(name==="author")setAuthor(value);else setStatus(value);
  }
  const authors=[...new Set(papers.flatMap(p=>p.authors.map(authorKey)))].sort((a,b)=>authorLabel(a,en).localeCompare(authorLabel(b,en),t.language));
  const visible=papers.filter(p=>(!author || p.authors.some(a=>authorIs(a,author))) && (!status || p.status===status));
  const years=[...new Set(visible.map(p=>p.year))];
  const statuses=(Object.keys(publicationStatuses) as PublicationStatus[]).filter(key=>key===status||papers.some(p=>p.status===key));
  const filtered=Boolean(author||status);
  return <>
    <div className={styles.filters}>
      <label>{en?"Author":"저자"}<select value={author} onChange={e=>change("author",e.target.value)}>
        <option value="">{en?"All authors":"전체 저자"}</option>{author && !authors.includes(author) && <option value={author}>{authorLabel(author,en)}</option>}
        {authors.map(a=><option key={a} value={a}>{authorLabel(a,en)}</option>)}
      </select></label>
      {statuses.length>1 && <label>{en?"Publication status":"논문 상태"}<select value={status} onChange={e=>change("status",e.target.value)}>
        <option value="">{en?"All statuses":"전체 상태"}</option>{statuses.map(key=><option key={key} value={key}>{publicationStatuses[key][en?1:0]}</option>)}
      </select></label>}
      <p role="status">{visible.length}{en?" publications":"편"}</p>
      {filtered && <button type="button" onClick={()=>{const url=new URL(location.href);url.search="";url.hash="";history.pushState(history.state,"",url);setAuthor("");setStatus("");}}>{en?"Clear filters":"조건 초기화"}</button>}
    </div>
    {years.length>0 && <SectionTabs links anchors followActiveOnTouch compact label={en?"Publication years":"논문 연도"}>
      {years.map(y=><a key={String(y)} href={"#papers-"+(y??"undated")}>{y??(en?"Undated":"연도 미상")}</a>)}
    </SectionTabs>}
    {years.map(year=><section key={String(year)} id={"papers-"+(year??"undated")} className={styles.year}>
      <header><h2>{year??(en?"Undated":"연도 미상")}</h2><span>{visible.filter(p=>p.year===year).length}{en?" publications":"편"}</span></header>
      {visible.filter(p=>p.year===year).map(p=><article key={p.id} id={"output-"+p.id} className={styles.paper}>
        <h3 lang={p.language}>{p.title}</h3><PublicationDetails paper={p} english={en}/>
      </article>)}
    </section>)}
    {!visible.length && <p className={styles.empty}>{en?"No publications match these filters.":"선택한 조건에 해당하는 논문이 없습니다."}</p>}
  </>;
}

