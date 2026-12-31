import catalog from "../content/publication-records.json";

export const publicationStatuses = {
  submitted:["투고","Submitted"],
  review:["심사 중","Under review"],
  accepted:["게재 승인","Accepted"],
  published:["게재 완료","Published"],
  unconfirmed:["게재 정보 확인 중","Details pending"],
} as const;
export type PublicationStatus = keyof typeof publicationStatuses;
export type Publication = {id:string;title:string;journal:string;year:number|null;status:PublicationStatus;authors:string[];doi:string;source?:string;language?:string};

export const publications: Publication[] = catalog.map(p=>({...p,status:p.status as PublicationStatus}));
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
    const doi=typeof row.doi==="string" ? row.doi.trim() : "";
    if (doi && !doiURL(doi)) throw Error("DOI 형식을 확인해 주세요.");
    return {id:row.id,title:row.title.trim(),journal:typeof row.journal==="string"?row.journal:"",year:row.year,status:row.status as PublicationStatus,authors:row.authors.map(a=>a.trim()).filter(Boolean),doi,language:typeof row.language==="string"?row.language:undefined};
  });
  if (new Set(records.map(p=>p.id)).size!==records.length) throw Error("중복된 논문 식별자가 있습니다.");
  return {revision:"revision" in value && typeof value.revision==="number" ? value.revision : 1,records};
}
export function mergePublications(base:Publication[],changes:Publication[]) {
  const records=new Map(base.map(p=>[p.id,p]));
  for(const change of changes) records.set(change.id,change);
  return [...records.values()].sort((a,b)=>(b.year??0)-(a.year??0));
}

