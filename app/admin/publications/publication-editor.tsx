"use client";
import {useEffect,useState,type FormEvent} from "react";
import {mergePublications,publicationCatalog,publicationStatuses,readPublicationUpdates,type Publication,type PublicationEdits,type PublicationStatus} from "../../../lib/publications";
import {loadUpdates,saveEdits,signIn,StoreError,type StoredUpdates} from "../../../lib/publication-store";
import {siteRepository} from "../../../lib/site-repository";
import styles from "./publication-editor.module.css";

const sessionKey="lab-admin-token";
const noEdits:PublicationEdits={changed:{},added:[],removed:[]};
const editableStatuses:PublicationStatus[]=["accepted","published"];
const statusName=(status:PublicationStatus)=>publicationStatuses[status][0];
const splitAuthors=(value:string)=>value.split(/[;；\n]/).map(a=>a.trim()).filter(Boolean);
const describe=(error:unknown)=>error instanceof Error?error.message:"입력 내용을 확인해 주세요.";
const tokenPage="https://github.com/settings/personal-access-tokens/new?"+new URLSearchParams({name:"연구실 논문 관리",description:"연구실 홈페이지 논문 상태 수정",target_name:siteRepository.owner,expires_in:"366",contents:"write"});
// GitHub has no fine-grained tokens for collaborators on a personal repository, so they need a classic one.
const invitedTokenPage="https://github.com/settings/tokens/new?"+new URLSearchParams({description:"연구실 논문 관리",scopes:"public_repo"});

function remember(token:string|null) {
  try {if(token)sessionStorage.setItem(sessionKey,token);else sessionStorage.removeItem(sessionKey);} catch {/* storage blocked: stay signed in for this page only */}
}

function SignIn({busy,onSubmit}:{busy:boolean;onSubmit:(token:string)=>void}) {
  return <section className={styles.login}>
    <h2>관리자 로그인</h2>
    <p>홈페이지 저장소를 수정할 수 있는 GitHub 계정의 토큰으로 로그인합니다.</p>
    <form onSubmit={e=>{e.preventDefault();onSubmit(String(new FormData(e.currentTarget).get("token")??"").trim());}}>
      <input className={styles.account} name="username" autoComplete="username" defaultValue="연구실 논문 관리" readOnly tabIndex={-1} aria-hidden="true"/>
      <label>GitHub 토큰<input type="password" name="token" autoComplete="current-password" required placeholder="github_pat_..."/></label>
      <button disabled={busy}>{busy?"확인 중":"로그인"}</button>
    </form>
    <details><summary>토큰이 없다면: 초대받은 관리자</summary><ol>
      <li>저장소 초대 메일을 먼저 수락합니다.</li>
      <li><a href={invitedTokenPage} target="_blank" rel="noopener noreferrer">GitHub 토큰 만들기</a>를 엽니다. 이름과 권한(public_repo)이 미리 채워져 있습니다.</li>
      <li>Expiration에서 만료일을 고르고 Generate token을 누릅니다.</li>
      <li>나온 토큰을 위 칸에 붙여 넣습니다.</li>
    </ol><p>이 토큰은 본인의 다른 공개 저장소도 수정할 수 있으니 특히 조심해서 보관해 주세요.</p></details>
    <details><summary>토큰이 없다면: 저장소 주인(@{siteRepository.owner})</summary><ol>
      <li><a href={tokenPage} target="_blank" rel="noopener noreferrer">GitHub 토큰 만들기</a>를 엽니다. 이름과 권한이 미리 채워져 있습니다.</li>
      <li>Repository access에서 <b>Only select repositories</b>를 누르고 <b>{siteRepository.name}</b> 하나만 고릅니다.</li>
      <li>Permissions에 <b>Contents: Read and write</b>가 있는지 확인하고 Generate token을 누릅니다.</li>
      <li>나온 토큰을 위 칸에 붙여 넣습니다.</li>
    </ol></details>
    <p className={styles.note}>토큰은 비밀번호와 같으니 다른 사람에게 보내지 마세요. 이 탭을 닫으면 로그아웃되며, 브라우저의 비밀번호 저장을 쓰면 다음부터 자동으로 채워집니다.</p>
  </section>;
}

function PaperFields({paper,onChange}:{paper:Publication;onChange:(patch:Partial<Publication>)=>void}) {
  const number=(value:string)=>value===""?undefined:Number(value);
  return <div className={styles.fields}>
    <label className={styles.wide}>제목<input defaultValue={paper.title} maxLength={600} onChange={e=>onChange({title:e.target.value.trim()})}/></label>
    <label className={styles.wide}>저자 · 세미콜론(;)으로 구분<input defaultValue={paper.authors.join("; ")} onChange={e=>onChange({authors:splitAuthors(e.target.value)})}/></label>
    <label className={styles.wide}>학술지<input defaultValue={paper.journal} onChange={e=>onChange({journal:e.target.value.trim()})}/></label>
    <label>연도<input type="number" min="1900" max="2200" defaultValue={paper.year??""} onChange={e=>onChange({year:number(e.target.value)??null})}/></label>
    <label>월<input type="number" min="1" max="12" defaultValue={paper.month??""} onChange={e=>onChange({month:number(e.target.value)})}/></label>
    <label className={styles.wide}>DOI<input defaultValue={paper.doi} placeholder="10.xxxx/논문번호" onChange={e=>onChange({doi:e.target.value.trim()})}/></label>
  </div>;
}

export function PublicationEditor() {
  const [session,setSession]=useState<{token:string;login:string;stored:StoredUpdates}>();
  const [edits,setEdits]=useState(noEdits);
  const [version,setVersion]=useState(0);
  const [query,setQuery]=useState(""),[filter,setFilter]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState(""),[saved,setSaved]=useState("");

  async function open(token:string) {
    setBusy(true);setError("");
    try {
      const [login,stored]=await Promise.all([signIn(token),loadUpdates(token)]);
      remember(token);setSession({token,login,stored});
    } catch(e) {remember(null);setError(describe(e));}
    setBusy(false);
  }
  useEffect(()=>{
    let token:string|null=null;
    try {token=sessionStorage.getItem(sessionKey);} catch {/* storage blocked */}
    if(token)void open(token);
  },[]);
  const count=new Set([...Object.keys(edits.changed),...edits.added.map(p=>p.id),...edits.removed]).size;
  useEffect(()=>{
    if(!count)return;
    const warn=(event:BeforeUnloadEvent)=>event.preventDefault();
    window.addEventListener("beforeunload",warn);
    return ()=>window.removeEventListener("beforeunload",warn);
  },[count]);

  if(!session)return <div className={"container-lab "+styles.editor}>{error&&<p role="alert" className={styles.error}>{error}</p>}<SignIn busy={busy} onSubmit={open}/></div>;

  const {token,login,stored}=session;
  const current=mergePublications(publicationCatalog,stored.records);
  const catalogIds=new Set(publicationCatalog.map(p=>p.id));
  const all=[...edits.added,...current];
  const shown=all.filter(p=>(!filter||p.status===filter||edits.changed[p.id])&&(p.title+" "+p.authors.join(" ")).toLowerCase().includes(query.toLowerCase()));
  const reset=()=>{setEdits(noEdits);setVersion(v=>v+1);};

  function change(paper:Publication,patch:Partial<Publication>) {
    setSaved("");setError("");
    if(edits.added.some(p=>p.id===paper.id)) {setEdits({...edits,added:edits.added.map(p=>p.id===paper.id?{...p,...patch}:p)});return;}
    const next:Partial<Publication>={...edits.changed[paper.id],...patch};
    for(const key of Object.keys(next) as (keyof Publication)[]) if(JSON.stringify(next[key])===JSON.stringify(paper[key]))delete next[key];
    const changed={...edits.changed};
    if(Object.keys(next).length)changed[paper.id]=next;else delete changed[paper.id];
    setEdits({...edits,changed});
  }
  function remove(paper:Publication) {
    setSaved("");
    const changed={...edits.changed};delete changed[paper.id];
    if(edits.added.some(p=>p.id===paper.id))setEdits({...edits,added:edits.added.filter(p=>p.id!==paper.id)});
    else if(edits.removed.includes(paper.id))setEdits({...edits,removed:edits.removed.filter(id=>id!==paper.id)});
    else setEdits({...edits,changed,removed:[...edits.removed,paper.id]});
  }
  function add(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();const form=event.currentTarget,data=new FormData(form),text=(name:string)=>String(data.get(name)??"").trim();
    const paper:Publication={id:"paper-"+crypto.randomUUID(),title:text("title"),authors:splitAuthors(text("authors")),journal:text("journal"),year:Number(text("year")),...(text("month")?{month:Number(text("month"))}:{}),status:text("status") as PublicationStatus,doi:text("doi")};
    try {readPublicationUpdates({records:[paper]});setEdits({...edits,added:[paper,...edits.added]});form.reset();setError("");setSaved("");}
    catch(e){setError(describe(e));}
  }
  function commitMessage() {
    const lines=[
      ...edits.added.map(p=>"논문 추가: "+p.title+" ("+statusName(p.status)+")"),
      ...Object.entries(edits.changed).map(([id,patch])=>{const p=current.find(row=>row.id===id)!;return patch.status?"논문 상태 변경: "+p.title+" ("+statusName(p.status)+" → "+statusName(patch.status)+")":"논문 정보 수정: "+p.title;}),
      ...edits.removed.map(id=>"논문 삭제: "+current.find(p=>p.id===id)!.title),
    ];
    return lines.length===1?lines[0]:"논문 "+lines.length+"편 수정\n\n"+lines.join("\n");
  }
  async function save() {
    setBusy(true);setError("");setSaved("");
    try {
      const result=await saveEdits(token,publicationCatalog,stored.records,edits,commitMessage());
      setSession({token,login,stored:result.stored});
      if(result.kind==="saved"){reset();setSaved(result.url);}
      else setError("그 사이 다른 관리자가 같은 항목을 수정했습니다: "+result.titles.join(", ")+". 최신 상태를 불러왔으니 확인한 뒤 다시 저장하면 지금 입력한 내용으로 바뀝니다.");
    } catch(e) {
      if(e instanceof StoreError&&e.status===401){remember(null);}
      setError(describe(e));
    }
    setBusy(false);
  }
  function signOut() {
    if(count&&!window.confirm("저장하지 않은 수정 내용이 사라집니다. 로그아웃할까요?"))return;
    remember(null);setSession(undefined);reset();setSaved("");setError("");
  }

  return <div className={"container-lab "+styles.editor}>
    <div className={styles.account_bar}><p>@{login} 계정으로 로그인했습니다.</p><button type="button" className={styles.plain} onClick={signOut}>로그아웃</button></div>
    <p className={styles.note}>게재 승인 또는 게재 완료된 논문만 올립니다. 저장한 내용과 기록은 누구나 볼 수 있으니 투고나 심사 중인 논문은 입력하지 마세요.</p>
    <div className={styles.toolbar}>
      <label>논문 찾기<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="제목 또는 저자"/></label>
      <label>상태<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="">전체 상태</option>{editableStatuses.map(key=><option key={key} value={key}>{statusName(key)}</option>)}</select></label>
      <button onClick={save} type="button" disabled={busy||!count}>{busy?"저장 중":count?count+"편 저장":"저장"}</button>
    </div>
    {error&&<p role="alert" className={styles.error}>{error}</p>}
    {saved&&<p role="status" className={styles.saved}>저장했습니다. 홈페이지에는 2~3분 뒤에 반영됩니다. <a href={saved} target="_blank" rel="noopener noreferrer">저장 기록 보기</a></p>}
    <details className={styles.add}><summary>논문 추가</summary><form onSubmit={add}>
      <label className={styles.wide}>제목<input name="title" required maxLength={600}/></label>
      <label className={styles.wide}>저자 · 세미콜론(;)으로 구분<input name="authors" required/></label>
      <label className={styles.wide}>학술지<input name="journal"/></label>
      <label>진행 상태<select name="status" defaultValue="accepted">{editableStatuses.map(key=><option key={key} value={key}>{statusName(key)}</option>)}</select></label>
      <label>DOI<input name="doi" placeholder="10.xxxx/논문번호"/></label>
      <label>연도<input type="number" name="year" required min="1900" max="2200" defaultValue={new Date().getFullYear()}/></label>
      <label>월<input type="number" name="month" min="1" max="12"/></label>
      <button>목록에 추가</button>
    </form></details>
    <p className={styles.note}>{shown.length}편</p>
    <div className={styles.records} key={version}>{shown.map(p=>{
      const isNew=edits.added.some(row=>row.id===p.id),removed=edits.removed.includes(p.id),patch=edits.changed[p.id];
      return <article key={p.id} data-changed={Boolean(isNew||removed||patch)}>
        <div><h2>{p.title}</h2><p>{[p.year,p.journal].filter(Boolean).join(" · ")}{isNew?" · 새 논문":removed?" · 삭제 예정":patch?" · 수정됨":""}</p></div>
        <label>진행 상태<select aria-label={p.title+" 진행 상태"} disabled={removed} value={patch?.status??p.status} onChange={e=>change(p,{status:e.target.value as PublicationStatus})}>
          {(editableStatuses.includes(p.status)?editableStatuses:[p.status,...editableStatuses]).map(key=><option key={key} value={key}>{statusName(key)}</option>)}
        </select></label>
        {!removed&&<details><summary>논문 정보 수정</summary><PaperFields paper={p} onChange={value=>change(p,value)}/></details>}
        {!catalogIds.has(p.id)&&<button type="button" className={styles.plain} onClick={()=>remove(p)}>{removed?"삭제 취소":"이 논문 삭제"}</button>}
      </article>;
    })}</div>
  </div>;
}
