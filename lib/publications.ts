import catalog from "../content/publication-records.json";
import savedUpdates from "../publication-updates.json";

// Submitted and under-review papers are left out on purpose: this repository is public, so
// anything saved here can be read even when a page hides it. Other values are rejected on save.
export const publicationStatuses = {
  accepted:["게재 승인","Accepted"],
  published:["게재 완료","Published"],
  unconfirmed:["게재 정보 확인 중","Details pending"],
} as const;
export type PublicationStatus = keyof typeof publicationStatuses;
export type Publication = {id:string;title:string;journal:string;year:number|null;month?:number;status:PublicationStatus;authors:string[];doi:string;source?:string;language?:string};

export type PublicationEdits = {changed:Record<string,Partial<Publication>>;added:Publication[];removed:string[]};

/** The records shipped with the source, before any change made on the admin page. */
export const publicationCatalog: Publication[] = catalog.map(p=>({...p,status:p.status as PublicationStatus}));
export const authorAliases: Record<string,string[]> = {
  "송호민":["송호민","Homin Song","Song Homin","H. Song"],
  "강준구":["강준구","Jungu Kang","Kang Jungu","Jungoo Kang","Kang Jungoo"],
  "김현수":["김현수","Hyeonsu Kim","Kim Hyeonsu"],
  "한기표":["한기표","Gi-Pyo Han","Gipyo Han","Han Gi Pyo"],
  "최하진":["최하진","Hajin Choi"],
  "박주혜":["박주혜","Joohye Park"],
  // The 2024 JKSNT paper lists 민지영 (KICT); its record here spells the name "Jiyong".
  "민지영":["민지영","Jiyoung Min","Jiyong Min"],
  "John S. Popovics":["John S. Popovics"],
  "Dong Kook Woo":["Dong Kook Woo"],
  "Hoon Sohn":["Hoon Sohn","H. Sohn"],
  "Hyung Jin Lim":["Hyung Jin Lim","H.J. Lim"],
};
// Records keep each name as published; "Last, First" is only reordered for matching and the filter.
const givenFirst = (name:string) => name.trim().replace(/^([^,]+),\s*(.+)$/,"$2 $1");
const normal = (name:string) => givenFirst(name).normalize("NFKC").toLowerCase().replace(/[\s.,'-]+/g,"");
export function authorIs(author:string,name:string) {
  return (authorAliases[name] ?? [name]).some(alias=>normal(alias)===normal(author));
}
export function authorKey(author:string) {
  return Object.keys(authorAliases).find(name=>authorIs(author,name)) ?? givenFirst(author);
}
export function authorLabel(key:string,english:boolean) {
  return english && /[가-힣]/.test(key) ? authorAliases[key]?.[1] ?? key : key;
}
export function doiURL(value:string) {
  const doi=value.trim().replace(/^https?:\/\/(?:dx\.)?doi\.org\//i,"");
  return /^10\.\d{4,9}\/\S+$/i.test(doi) ? "https://doi.org/"+encodeURI(doi) : "";
}
export function readPublicationUpdates(value:unknown): {revision:number;records:Publication[]} {
  if (!value || typeof value!=="object" || !("records" in value) || !Array.isArray(value.records)) throw Error("논문 자료 형식을 확인해 주세요.");
  const records=value.records.map((item:unknown)=>{
    if (!item || typeof item!=="object") throw Error("논문 항목을 확인해 주세요.");
    const row=item as Record<string,unknown>;
    if (typeof row.id!=="string" || !row.id || typeof row.title!=="string" || !row.title.trim() || typeof row.status!=="string" || !Object.hasOwn(publicationStatuses,row.status) || !Array.isArray(row.authors) || !row.authors.every(a=>typeof a==="string")) throw Error("제목·저자·진행 상태를 확인해 주세요.");
    if (row.year!==null && (typeof row.year!=="number" || !Number.isInteger(row.year) || row.year<1900 || row.year>2200)) throw Error("연도를 확인해 주세요.");
    if (row.month!=null && (typeof row.month!=="number" || !Number.isInteger(row.month) || row.month<1 || row.month>12)) throw Error("월은 1부터 12까지 입력해 주세요.");
    const doi=typeof row.doi==="string" ? row.doi.trim() : "";
    if (doi && !doiURL(doi)) throw Error("DOI 형식을 확인해 주세요.");
    return {id:row.id,title:row.title.trim(),journal:typeof row.journal==="string"?row.journal:"",year:row.year,...(row.month==null?{}:{month:row.month as number}),status:row.status as PublicationStatus,authors:row.authors.map(a=>a.trim()).filter(Boolean),doi,...(typeof row.source==="string"?{source:row.source}:{}),...(typeof row.language==="string"?{language:row.language}:{})};
  });
  if (new Set(records.map(p=>p.id)).size!==records.length) throw Error("중복된 논문 식별자가 있습니다.");
  return {revision:"revision" in value && typeof value.revision==="number" ? value.revision : 1,records};
}
// Newest first. A paper without a month (usually one still in progress) comes first within its year.
export function newestFirst(a:{year:number|null;month?:number},b:{year:number|null;month?:number}) {
  return (b.year??0)-(a.year??0) || (b.month??13)-(a.month??13);
}
export function mergePublications(base:Publication[],changes:Publication[]) {
  const records=new Map(base.map(p=>[p.id,p]));
  for(const change of changes) records.set(change.id,change);
  return [...records.values()].sort(newestFirst);
}
/** Returns the records to store: only papers that were added or that differ from the catalog. */
export function applyPublicationEdits(base:Publication[],stored:Publication[],edits:PublicationEdits) {
  const original=new Map(base.map(p=>[p.id,p])),records=new Map(stored.map(p=>[p.id,p]));
  for(const paper of edits.added) records.set(paper.id,paper);
  for(const [id,patch] of Object.entries(edits.changed)) {
    const current=records.get(id)??original.get(id);
    if(current) records.set(id,{...current,...patch});
  }
  for(const id of edits.removed) records.delete(id);
  const canonical=(p:Publication)=>JSON.stringify(readPublicationUpdates({records:[p]}).records[0]);
  const kept=[...records.values()].filter(p=>{const seed=original.get(p.id);return !seed || canonical(seed)!==canonical(p);});
  return readPublicationUpdates({records:kept}).records;
}
/** Papers counted on the professor page and the home page. */
export const isAchievement = (p:Publication) => p.status==="accepted" || p.status==="published";

export const publications: Publication[] = mergePublications(publicationCatalog,readPublicationUpdates(savedUpdates).records);
