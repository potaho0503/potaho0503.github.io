import "server-only";
import {isPublishedResearchOutput} from "./published-research-output";
import {isPublishedGalleryPost} from "./gallery-visibility";
import { activityCategories, newsCategory } from "./activity-categories";
import { labActivities } from "./lab-activities";
import { getActivityAlbums } from "./public-activity-albums";
import { getLabMembers } from "./current-members";
import { translator } from "./language";
import {englishSiteContent} from "./public-site-content";
import {requestLanguage} from "./request-language";
import awardRecords from "../content/award-records.json";
import { publicationAnchor } from "./publication-anchor";
import facultyPapers from "../content/publication-records.json";
import {getSiteContent} from "./site-content";
import {isSupabaseConfigured,supabase} from "./supabase";
import {localSearchEntries,type SearchEntry} from "./site-search";
export async function getSearchIndex(){
 const [site, language, members] = await Promise.all([getSiteContent(),requestLanguage(),getLabMembers()]);
 const ko = localSearchEntries(site), en = localSearchEntries(englishSiteContent(site),true);
 const display = language === "en" ? en : ko;
 const alternate = new Map((language === "en" ? ko : en).map(entry => [entry.id,entry]));
 const entries = display.map(entry => {
   const other = alternate.get(entry.id);
   return {...entry, keywords:[entry.keywords,other?.title,other?.description,other?.keywords].filter(Boolean).join(" ")} as SearchEntry;
 });
 let partial=false;
 if(isSupabaseConfigured){
  const results=await Promise.allSettled([
   supabase.from("research_outputs").select("id,title,description,category,year").order("year",{ascending:false}).limit(1000).abortSignal(AbortSignal.timeout(6000)),
   supabase.from("gallery").select("id,title,description,year").order("year",{ascending:false}).limit(1000).abortSignal(AbortSignal.timeout(6000))
  ]);
  const outputs=results[0],news=results[1];
  if(outputs.status==="fulfilled"&&!outputs.value.error){for(const p of (outputs.value.data??[]).filter(isPublishedResearchOutput))entries.push({id:"output-"+p.id,category:p.category==="ip"?"특허 및 저작권":"논문",title:p.title,description:p.description??"",keywords:String(p.year??""),href:(p.category==="ip"?"/research/patents-copyrights":"/research/publications")+"#output-"+encodeURIComponent(p.id)})}else partial=true;
  if(news.status==="fulfilled"&&!news.value.error){for(const n of (news.value.data??[]).filter(n=>isPublishedGalleryPost(n.id)))entries.push({id:"news-"+n.id,category:"뉴스",title:n.title,description:n.description??"",keywords:String(n.year??""),href:"/news/"+encodeURIComponent(n.id)})}else partial=true;
 }
 const indexed = new Set(entries.filter(item => item.category === "논문").map(item => item.title.trim().toLowerCase()));
 for (const paper of facultyPapers) {
   if (!indexed.has(paper.title.trim().toLowerCase())) entries.push({
     id:"faculty-paper-"+paper.title, category:"논문", title:paper.title,
     description:paper.journal, keywords:paper.year+" 송호민 Homin Song "+paper.authors.join(" ")+" "+paper.doi, href:"/research/publications#output-"+paper.id
   });
 }
 entries.push({ id:"homin-song", category:"구성원", title:language==="en"?"Homin Song":"송호민 교수", description:language==="en"?"Assistant Professor of Civil and Environmental Engineering, Gachon University":"가천대학교 건설환경공학과 조교수", keywords:"Homin Song 송호민 교수 소개 Faculty", href:"/people/professor" });
 const otherAlbums = new Map(labActivities(language !== "en").map(album=>[album.id,album]));
 for (const album of await getActivityAlbums(language === "en")) {
   const key = newsCategory(album.category);
   const other = otherAlbums.get(album.id);
   const talks = [album,other].flatMap(record => record && "program" in record ? record.program?.talks ?? [] : []);
   const keywords = [key && activityCategories[key], key, "연구실 활동", album.date, other?.title, other?.description, ...talks.map(talk=>talk.speaker+" "+talk.title)].filter(Boolean).join(" ");
   entries.push({id:album.id,category:"뉴스",title:album.title,description:album.description,keywords,href:"/news/"+album.id});
 }
 const langIndex = language === "en" ? 1 : 0;
 for (const award of awardRecords) {
   entries.push({
     id:award.id,category:"수상 실적",title:award.award[langIndex]+" · "+award.event[langIndex],
     description:award.paper[langIndex],keywords:[...award.paper,...award.event,...award.award,award.authors,award.date].join(" "),
     href:"/awards#"+award.id
   });
 }
 const t = translator(language);
 entries.push(
   {id:"join",category:"지원 안내",title:t("지원 안내"),description:[t("지원 과정"),t("면담 준비"),t("자주 묻는 질문")].join(" · "),keywords:"자주 묻는 질문 FAQ funding 박사후연구원 postdoc 연구실 지원 학부연구생 대학원 지원 면접 서류 이력서 CV graduate undergraduate admissions apply join",href:"/join"},
   {id:"directions",category:"오시는 길",title:t("오시는 길"),description:t("교통 및 주차"),keywords:"연락처 교내 경로 주차장 파스쿠찌 3D 가천대역 길찾기 교통 contact parking campus subway tour map",href:"/contact"}
 );
 for (const member of members) {
   entries.push({id:"member-"+member.id,category:"구성원",title:language==="en" ? member.englishName || member.name : member.name,
     description:[member.outcome || member.role,member.employer,member.department].filter(Boolean).map(v=>t(v!)).join(" · "),
     keywords:[member.name,member.englishName,member.role,member.academicRole,member.graduationYear ? "졸업 졸업생 Alumni" : member.alumni ? "이전 연구원 Former researchers" : "",member.employer,member.department,member.topic].filter(Boolean).join(" "),
     href:(member.alumni && (language === "ko" || member.graduationYear) ? "/people/alumni" : "/people/students")+"#member-"+encodeURIComponent(member.id)});
 }
 return {entries:entries as SearchEntry[],partial};
}
