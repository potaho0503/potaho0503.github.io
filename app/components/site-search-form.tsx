"use client";

import { useSyncExternalStore, useRef, useEffect } from "react";
import { Search, X, Clock3 } from "lucide-react";
import { useTranslator } from "./language-context";
import styles from "./site-search-form.module.css";

const key = "song-lab.recent-searches.v1";
const changed = "song-lab:search-history";
let fallback = "[]";
function snapshot() {
  try { return localStorage.getItem(key) || "[]"; }
  catch { return fallback; }
}
function read(raw: string): string[] {
  try {
    const items: unknown = JSON.parse(raw);
    return Array.isArray(items) ? items.filter((s): s is string => typeof s === "string" && s.length <= 100).slice(0,6) : [];
  } catch { return []; }
}
function subscribe(notify: () => void) {
  window.addEventListener("storage",notify);
  window.addEventListener(changed,notify);
  return () => { window.removeEventListener("storage",notify); window.removeEventListener(changed,notify); };
}
function write(items: string[]) {
  fallback = JSON.stringify(items.slice(0,6));
  try { localStorage.setItem(key,fallback); } catch {}
  window.dispatchEvent(new Event(changed));
}
function remember(value: string) {
  const term = value.trim().slice(0,100);
  if (term.replace(/[\s\p{P}\p{S}]+/gu,"").length < 2) return;
  write([term,...read(snapshot()).filter(s => s.toLowerCase() !== term.toLowerCase())]);
}

export function SiteSearchForm({header=false, open=false, query="", onNavigate}:{
  header?: boolean; open?:boolean; query?:string; onNavigate?:()=>void;
}) {
  const t=useTranslator();
  const input=useRef<HTMLInputElement>(null);
  const terms=read(useSyncExternalStore(subscribe,snapshot,()=>"[]"));
  const id=header?"header-query":"result-query";
  useEffect(()=>{ if (header && open) input.current?.focus(); },[header,open]);
  return <div className={styles.wrap}>
    <form action="/search" role="search" autoComplete="off" onSubmit={()=>{remember(input.current?.value || "");onNavigate?.();}}>
      <label htmlFor={id} className={header ? styles.heading : "sr-only"}>{t("통합검색")}</label>
      <div className={styles.field}><input key={query} ref={input} type="search" name="q" id={id} defaultValue={query}
        placeholder={t("연구 분야, 과제명, 장비명을 검색하세요")} autoComplete="off" minLength={2} maxLength={100} required/>
        <button aria-label={t("검색하기")} type="submit"><Search size={22}/></button>
      </div>
    </form>
    <div className={styles.history}><div className={styles.bar}><strong><Clock3 size={15} aria-hidden="true"/>{t("최근 검색어")}</strong>
      {terms.length>0 && <button type="button" onClick={()=>write([])}>{t("전체 삭제")}</button>}</div>
      {terms.length>0 ? <ul>{terms.map(term=><li key={term}><a href={"/search?q="+encodeURIComponent(term)} onClick={()=>{remember(term);onNavigate?.();}}>{term}</a>
        <button type="button" aria-label={term+" · "+t("삭제")} onClick={()=>write(read(snapshot()).filter(s=>s!==term))}><X size={13}/></button></li>)}</ul> :
        <p>{t("최근 검색어가 없습니다.")}</p>}
    </div>
    {header && <div className={styles.suggestions}><strong>{t("추천 검색어")}</strong>{["GPR",t("로봇"),t("초음파")].map(term=><a key={term} href={"/search?q="+encodeURIComponent(term)} onClick={()=>{remember(term);onNavigate?.();}}>{term}</a>)}</div>}
  </div>;
}
