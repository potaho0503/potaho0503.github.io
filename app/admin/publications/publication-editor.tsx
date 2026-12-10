"use client";
import {useState,type FormEvent} from "react";
import {publications,publicationStatuses,readPublicationUpdates,mergePublications,type Publication,type PublicationStatus} from "../../../lib/publications";
import {usePublications} from "../../research/use-publications";
import styles from "./publication-editor.module.css";

export function PublicationEditor() {
  const latest=usePublications(publications);
  const [edits,setEdits]=useState<Record<string,Publication>>({});
  const [error,setError]=useState("");
  const [query,setQuery]=useState("");
  const [prepared,setPrepared]=useState("");
  const [notice,setNotice]=useState("");
  const rows=mergePublications(latest,Object.values(edits));
  function update(p:Publication,patch:Partial<Publication>){setEdits({...edits,[p.id]:{...p,...patch}});setError("");}
  function add(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();const form=event.currentTarget,data=new FormData(form);
    const paper:Publication={id:"paper-"+crypto.randomUUID(),title:String(data.get("title")??"").trim(),authors:String(data.get("authors")??"").split(/[;；\n]/).map(a=>a.trim()).filter(Boolean),journal:String(data.get("journal")??"").trim(),year:Number(data.get("year")),status:String(data.get("status")) as PublicationStatus,doi:String(data.get("doi")??"").trim()};
    try {readPublicationUpdates({records:[paper]});setEdits({...edits,[paper.id]:paper});form.reset();setError("");}
    catch(e){setError(e instanceof Error?e.message:"입력 내용을 확인해 주세요.");}
  }
  async function save() {
    try {
      const records=rows.filter(p=>{
        const seed=publications.find(base=>base.id===p.id);
        return !seed || JSON.stringify(p)!==JSON.stringify(seed);
      });
      readPublicationUpdates({records});
      const content=JSON.stringify({revision:1,records},null,2)+"\n";
      setPrepared(content);
      setNotice("GitHub 편집창에서 전체 선택 후 붙여넣고 Commit changes를 눌러 주세요. 자동 복사가 차단되면 아래 수정 내용을 직접 복사할 수 있습니다.");
      window.open("https://github.com/potaho0503/potaho0503.github.io/edit/main/publication-updates.json","_blank","noopener,noreferrer");
      try {await Promise.race([navigator.clipboard.writeText(content),new Promise<never>((_,reject)=>window.setTimeout(()=>reject(new Error("복사 권한 확인")),2000))]);setNotice("수정 내용을 복사했습니다. GitHub 편집창의 전체 내용을 붙여넣기로 바꾼 뒤 Commit changes를 눌러 저장해 주세요.");}
      catch {setNotice("아래 수정 내용을 전체 선택해 복사한 뒤 GitHub 편집창에 붙여넣고 Commit changes를 눌러 주세요.");}
    } catch(e){setError(e instanceof Error?e.message:"입력 내용을 확인해 주세요.");}
  }
  return <div className={"container-lab "+styles.editor}>
    <p>논문 상태와 저자, DOI를 수정한 뒤 내용을 복사해 GitHub에 저장합니다. GitHub 편집창에서 전체 선택 후 붙여넣고 Commit changes를 누르면 홈페이지에 반영됩니다.</p>
    <p className={styles.note}>저장은 저장소 수정 권한이 있는 GitHub 계정으로 진행합니다. DOI는 출판사 원문 연결에 사용됩니다.</p>
    <div className={styles.toolbar}><label>논문 찾기<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="제목 또는 저자"/></label>
      <button onClick={save} type="button" disabled={!Object.keys(edits).length}>수정 내용 복사하고 GitHub 열기</button>
      <span role="status">{Object.keys(edits).length}개 항목 수정 중</span>
    </div>
    {error && <p role="alert">{error}</p>}
    {prepared && <section aria-label="GitHub 저장 안내"><p role="status">{notice}</p><a href="https://github.com/potaho0503/potaho0503.github.io/edit/main/publication-updates.json" target="_blank" rel="noopener noreferrer">GitHub 편집창 열기</a><details><summary>복사할 수정 내용 보기</summary><textarea aria-label="복사할 논문 수정 내용" readOnly value={prepared} rows={10} onFocus={e=>e.currentTarget.select()}/></details></section>}
    <div className={styles.records}>{rows.filter(p=>(p.title+" "+p.authors.join(" ")).toLowerCase().includes(query.toLowerCase())).map(p=><article key={p.id}>
      <h2>{p.title}</h2><p>{p.year} · {p.journal}</p>
      <label>진행 상태<select aria-label={p.title+" 진행 상태"} value={p.status} onChange={e=>update(p,{status:e.target.value as PublicationStatus})}>
        {Object.entries(publicationStatuses).map(([key,label])=><option key={key} value={key}>{label[0]}</option>)}
      </select></label>
      <label>저자 · 세미콜론(;)으로 구분<input value={p.authors.join("; ")} onChange={e=>update(p,{authors:e.target.value.split(";").map(a=>a.trim()).filter(Boolean)})}/></label>
      <label>DOI<input value={p.doi} onChange={e=>update(p,{doi:e.target.value})} placeholder="10.xxxx/논문번호"/></label>
    </article>)}</div>
    <details className={styles.add}><summary>논문 추가</summary><form onSubmit={add}>
      <label>제목<input name="title" required maxLength={600}/></label>
      <label>저자 · 세미콜론(;)으로 구분<input name="authors" required/></label>
      <label>학술지<input name="journal"/></label>
      <label>연도<input type="number" name="year" required min="1900" max="2200" defaultValue={new Date().getFullYear()}/></label>
      <label>진행 상태<select name="status" defaultValue="review">{Object.entries(publicationStatuses).map(([key,label])=><option key={key} value={key}>{label[0]}</option>)}</select></label>
      <label>DOI<input name="doi"/></label><button>목록에 추가</button>
    </form></details>
  </div>;
}
