import {applyPublicationEdits,mergePublications,readPublicationUpdates,type Publication,type PublicationEdits} from "./publications";
import {publicationUpdatesPath,siteRepository} from "./site-repository";

const api="https://api.github.com";
const repository="/repos/"+siteRepository.owner+"/"+siteRepository.name;
const file=repository+"/contents/"+publicationUpdatesPath;

export class StoreError extends Error {
  constructor(message:string,readonly status=0){super(message);}
}
async function request(token:string,path:string,init:RequestInit={}) {
  let response:Response;
  try {
    response=await fetch(api+path,{...init,cache:"no-store",headers:{Accept:"application/vnd.github+json",Authorization:"Bearer "+token,"X-GitHub-Api-Version":"2022-11-28"}});
  } catch {throw new StoreError("GitHub에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요.");}
  if(response.ok)return response.json();
  if(response.status===401)throw new StoreError("토큰이 잘못되었거나 만료되었습니다. 새 토큰으로 다시 로그인해 주세요.",401);
  if(response.status===403||response.status===404)throw new StoreError("이 토큰에는 홈페이지 저장소를 수정할 권한이 없습니다. 저장소 초대를 수락했는지, 토큰 권한이 Contents: Read and write 또는 public_repo인지 확인해 주세요.",response.status);
  throw new StoreError("GitHub 저장 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요. ("+response.status+")",response.status);
}
export async function signIn(token:string):Promise<string> {
  const [user,repo]=await Promise.all([request(token,"/user"),request(token,repository)]);
  if(!repo.permissions?.push)throw new StoreError("@"+user.login+" 계정에는 홈페이지 저장소를 수정할 권한이 없습니다.",403);
  return user.login;
}

const decode=(text:string)=>new TextDecoder().decode(Uint8Array.from(atob(text.replace(/\s/g,"")),c=>c.charCodeAt(0)));
const encode=(text:string)=>btoa(Array.from(new TextEncoder().encode(text),byte=>String.fromCharCode(byte)).join(""));

export type StoredUpdates={sha:string;records:Publication[]};
export async function loadUpdates(token:string):Promise<StoredUpdates> {
  const data=await request(token,file+"?ref="+siteRepository.branch);
  let value:unknown;
  try {value=JSON.parse(decode(data.content));}
  catch {throw new StoreError(publicationUpdatesPath+" 파일의 형식이 깨져 있습니다. GitHub에서 이전 버전으로 되돌려 주세요.");}
  return {sha:data.sha,records:readPublicationUpdates(value).records};
}

const same=(a:unknown,b:unknown)=>JSON.stringify(a??null)===JSON.stringify(b??null);
/** Titles of papers where someone else changed the same field, or deleted the paper, since `loaded`. */
export function conflictingTitles(catalog:Publication[],loaded:Publication[],latest:Publication[],edits:PublicationEdits) {
  const before=new Map(mergePublications(catalog,loaded).map(p=>[p.id,p])),now=new Map(mergePublications(catalog,latest).map(p=>[p.id,p]));
  return Object.entries(edits.changed).filter(([id,patch])=>{
    const was=before.get(id),is=now.get(id);
    return Boolean(was)&&(!is||(Object.keys(patch) as (keyof Publication)[]).some(key=>!same(was![key],is[key])&&!same(patch[key],is[key])));
  }).map(([id])=>before.get(id)!.title);
}

export type SaveResult={kind:"saved";stored:StoredUpdates;url:string}|{kind:"conflict";stored:StoredUpdates;titles:string[]};
/** Applies the edits on top of the newest file, so another administrator's changes are kept. */
export async function saveEdits(token:string,catalog:Publication[],loaded:Publication[],edits:PublicationEdits,message:string):Promise<SaveResult> {
  for(let attempt=0;;attempt++) {
    const latest=await loadUpdates(token);
    const titles=conflictingTitles(catalog,loaded,latest.records,edits);
    if(titles.length)return {kind:"conflict",stored:latest,titles};
    const records=applyPublicationEdits(catalog,latest.records,edits);
    const content=JSON.stringify({revision:1,records},null,2)+"\n";
    try {
      const data=await request(token,file,{method:"PUT",body:JSON.stringify({message,content:encode(content),sha:latest.sha,branch:siteRepository.branch})});
      return {kind:"saved",stored:{sha:data.content.sha,records},url:data.commit.html_url};
    } catch(error) {
      if(!(error instanceof StoreError)||error.status!==409||attempt>=2)throw error;
    }
  }
}
