import Link from "next/link";
import {authorKey,doiURL,type Publication} from "../../lib/publications";
import {publicationLabel} from "../../lib/publication-label";
import styles from "./publication-catalog.module.css";

export function PublicationDetails({paper,english=false}:{paper:Publication;english?:boolean}) {
  const url=doiURL(paper.doi);
  const label=publicationLabel(paper.status,english);
  return <div className={styles.metadata}>
    {label && <span className={styles.status} data-status={paper.status}>{label}</span>}
    {paper.authors.length>0 && <p className={styles.authors}>{paper.authors.map((author,i)=><span key={author+"-"+i}>
      {i>0 && ", "}<Link href={"/research/publications?author="+encodeURIComponent(authorKey(author))}>{author}</Link>
    </span>)}</p>}
    <p className={styles.journal}>{paper.journal}</p>
    {url && <a className={styles.doi} href={url} target="_blank" rel="noopener noreferrer" aria-label={paper.title+" · DOI"}>DOI · {paper.doi.replace(/^https?:\/\/doi.org\//,"")}</a>}
  </div>;
}

