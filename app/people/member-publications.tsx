"use client";
import Link from "next/link";
import {authorIs,doiURL,publications,publicationStatuses} from "../../lib/publications";
import {usePublications} from "../research/use-publications";
import {janProfile} from "./jan-profile";
import {publicationLabel} from "../../lib/publication-label";
import styles from "./papers.module.css";

export function MemberPublications({name,english}:{name:string;english:boolean}) {
  const jan=name===janProfile.name;
  const records=usePublications(publications)
    .filter(p=>p.authors.some(a=>authorIs(a,name)||(jan&&/^(Abdullah Jan|Jan,? Abdullah)$/i.test(a))))
    .map(p=>({...p,byline:p.authors.join(" · ")}));
  const personal=jan?janProfile.papers.filter(row=>!records.some(p=>doiURL(p.doi)===doiURL(row[4])))
    .map(([year,title,byline,journal,doi])=>({year,title,byline,journal,doi,status:"published" as const})):[];
  const papers=[...records,...personal].sort((a,b)=>(b.year??0)-(a.year??0));
  if(!papers.length)return null;
  return <details className={styles.list}>
    <summary>{english?"Journal articles":"학술지 논문"} <span>{papers.length}</span></summary>
    {jan&&<p>{english?"Includes work from previous affiliations.":"이전 소속에서 발표한 논문을 포함합니다."}</p>}
    <ul>{papers.map(p=>{
      const url=doiURL(p.doi);
      return <li key={p.doi||p.title}>
        <small>{[p.year,publicationLabel(p.status,english)].filter(Boolean).join(" · ")}</small>
        <h4>{url?<a href={url} target="_blank" rel="noopener noreferrer">{p.title} ↗</a>:p.title}</h4>
        <p>{p.byline}</p><p><i>{p.journal}</i></p>
      </li>;
    })}</ul>
    {jan&&<section><small>2023 · {english?"Thesis · Kyungpook National University":"학위논문 · 경북대학교"}</small>
      <h4><a href={janProfile.scholar} target="_blank" rel="noopener noreferrer">Monocular Depth Estimation using Res-UNet with Attention Model ↗</a></h4></section>}
    {!!records.length&&<Link href={"/research/publications?author="+encodeURIComponent(jan?janProfile.englishName:name)}>{english?"View in publication list":"논문 목록에서 보기"} →</Link>}
  </details>;
}
