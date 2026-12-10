"use client";
import {useSearchParams} from "next/navigation";
import Link from "next/link";
import {SectionTabs} from "../components/section-tabs";
import {SiteSearchForm} from "../components/site-search-form";
import {useTranslator} from "../components/language-context";
import {searchEntries,searchCategories,type SearchEntry} from "../../lib/site-search";
export function StaticSearch({index}:{index:{entries:SearchEntry[];partial:boolean}}){
 const t=useTranslator(),params=useSearchParams();
 const q=(params.get("q")??"").trim().slice(0,100),category=searchCategories.find(c=>c===params.get("category"));
 const valid=q.replace(/[\s\p{P}\p{S}]+/gu,"").length>=2;
 const matches=searchEntries(index.entries,q,t.language),visible=category?matches.filter(e=>e.category===category):matches;
 const url=(c?:string)=>"/search?q="+encodeURIComponent(q)+(c?"&category="+encodeURIComponent(c):"");
 return <div className="container-lab search-content"><SiteSearchForm query={q}/>
 {!valid?<p className="search-empty">{t("두 글자 이상의 검색어를 입력해 주세요.")}</p>:<><p className="search-result-count"><strong>{q}</strong> · {t("검색 결과")} <strong>{visible.length}</strong>{category && <> · {t(category)}</>}</p>{matches.length>0 && <SectionTabs links label={t("검색 결과 분류")}><Link prefetch={false} href={url()} aria-current={!category?"page":undefined}>{t("전체")} <small>{matches.length}</small></Link>{searchCategories.map(c=>{const count=matches.filter(e=>e.category===c).length;return count>0?<Link key={c} prefetch={false} href={url(c)} aria-current={category===c?"page":undefined}>{t(c)} <small>{count}</small></Link>:null})}</SectionTabs>}
 {index.partial&&<p className="search-partial" role="status">{t("논문·소식 자료 일부를 불러오지 못했습니다. 잠시 후 다시 검색해 주세요.")}</p>}
 <p className="sr-only" role="status">{t("검색 결과")} {visible.length}</p><div className="search-results">{visible.map(entry=><article key={entry.id}><span>{t(entry.category)}</span><h2><Link prefetch={false} href={entry.href}>{entry.title}</Link></h2><p>{entry.description}</p></article>)}</div>{visible.length===0&&<p className="search-empty">{category && matches.length ? <>{t.language==="en" ? "No results in this category. " : "이 분류에는 검색 결과가 없습니다. "}<Link prefetch={false} href={url()} className="underline">{t.language==="en" ? "See all results" : "전체 검색 결과 보기"} ({matches.length})</Link></> : t("검색 결과가 없습니다. 장비명이나 연구 분야 등 다른 검색어로 찾아보세요.")}</p>}</>}
 </div>;
}
