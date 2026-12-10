"use client";
import {authorIs,publications} from "../../lib/publications";
import {usePublications} from "../research/use-publications";
import {PublicationDetails} from "../research/publication-details";
import styles from "./students/members.module.css";

export function MemberPublications({name,english}:{name:string;english:boolean}) {
  const records=usePublications(publications).filter(p=>p.authors.some(a=>authorIs(a,name)));
  if(!records.length)return null;
  return <details className={styles.memberPapers}>
    <summary>{english?"Publications":"참여 논문"} ({records.length})</summary>
    <ul>{records.map(p=><li key={p.id}><h4>{p.title}</h4><PublicationDetails paper={p} english={english}/></li>)}</ul>
  </details>;
}

