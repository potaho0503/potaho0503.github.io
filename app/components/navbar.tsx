"use client";
import { useTranslator } from "./language-context";

import { MenuLink, usePageScroll } from "./page-scroll";
import {usePathname} from "next/navigation";
import {useState,useEffect,useRef,useLayoutEffect} from "react";
import styles from "./header-controls.module.css";
import { SectionTabs } from "./section-tabs";
import { SiteSearchForm } from "./site-search-form";
import { LanguageSwitch } from "./language-switch";
import {Menu,X,Search,House,UsersRound,Layers3,Newspaper,MapPin} from "lucide-react";
import { englishNameParts, labNames } from "../../lib/lab-identity";
import {navigation} from "./navigation-data";

function NavigationColumns({section,onNavigate,pathname}: {
  section:typeof navigation[number]; onNavigate:()=>void; pathname:string;
}) {
  const t = useTranslator();
  const currentURL = typeof window === "undefined" ? pathname : pathname + window.location.search + window.location.hash;
  return section.columns.map(column => <div className={styles.column} key={column.title}>
    <h3>{t(column.title)}</h3>
    <ul>{column.items.map(([label, href]) => <li key={href}>
      <MenuLink href={href} onClick={onNavigate} aria-current={currentURL === href ? "page" : undefined}>{t(label)}</MenuLink>
    </li>)}</ul>
  </div>);
}

const mobileDestinations = [
  {href:"/", ko:"홈", en:"Home", icon:House},
  {href:navigation[0].href, ko:"연구실", en:"About", icon:UsersRound},
  {href:navigation[1].href, ko:"연구", en:"Research", icon:Layers3},
  {href:navigation[2].href, ko:"뉴스", en:"News", icon:Newspaper},
  {href:navigation[3].href, ko:"지원·방문", en:"Join / Visit", icon:MapPin},
];

function MobileDock({pathname, active, covered}: {pathname:string; active:number; covered:boolean}) {
  const t=useTranslator();
  const [pastHero,setPastHero]=useState(false);
  useLayoutEffect(()=>{
    if (pathname!=="/") {setPastHero(false);return;}
    const hero=document.querySelector(".home-hero-region");
    const header=document.querySelector(".site-header");
    if (!hero || !header) return;
    let observer:IntersectionObserver;
    const watch=()=>{
      observer?.disconnect();
      const edge=Math.max(header.getBoundingClientRect().height,
        parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + 2;
      const update=()=>setPastHero(hero.getBoundingClientRect().bottom<=edge+1);
      update();
      observer=new IntersectionObserver(update,{rootMargin:"-"+edge+"px 0px 0px"});
      observer.observe(hero);
    };
    const resize=new ResizeObserver(watch);
    watch();resize.observe(header);
    return ()=>{observer.disconnect();resize.disconnect();};
  },[pathname]);
  return <div className={styles.mobileDock} hidden={covered || (pathname==="/" && !pastHero)}>
    <SectionTabs links label={t("주 메뉴")}>{mobileDestinations.map(({href,ko,en,icon:Icon},i)=>
      <MenuLink href={href} key={href} aria-current={(i===0 ? pathname==="/" : active===i-1) ? "location" : undefined}>
        <Icon size={21} strokeWidth={1.8} aria-hidden="true"/><span>{t.language==="en"?en:ko}</span>
      </MenuLink>)}</SectionTabs>
  </div>;
}

type Panel="section"|"all"|"search"|null;
export function Navbar(){
  const t = useTranslator();

 const pathname=usePathname();
 usePageScroll(pathname);
 const [panel,setPanel]=useState<Panel>(null),[selected,setSelected]=useState(0),[scrolled,setScrolled]=useState(false);
 const menuButton=useRef<HTMLButtonElement>(null),searchButton=useRef<HTMLButtonElement>(null),sectionPanel=useRef<HTMLDivElement>(null);
 const [pointed,setPointed]=useState<number|null>(null);
 const primary=useRef<HTMLElement>(null);
 const parentLinks=useRef<(HTMLAnchorElement|null)[]>([]);
 const pending = useRef<number | null>(null);
 const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
 const lastPosition = useRef<{y:number; time:number} | null>(null);
 function cancelSwitch() {
   if (timer.current !== null) clearTimeout(timer.current);
   pending.current = null;
   timer.current = null;
 }
 const close=()=>{cancelSwitch();setPointed(null);setPanel(null);};
 useEffect(()=>{cancelSwitch(); setPanel(null); return cancelSwitch;},[pathname]);

 useEffect(()=>{const update=()=>setScrolled(window.scrollY>24);update();window.addEventListener("scroll",update,{passive:true});return()=>window.removeEventListener("scroll",update)},[]);
 const showSection=(index:number)=>{
   cancelSwitch();
   setPointed(index);
   if(panel==="all")return;
   setSelected(index);setPanel("section");
 };
 function scheduleSwitch(index:number, delay:number) {
   cancelSwitch();
   pending.current=index;
   timer.current=setTimeout(()=>showSection(index),delay);
 }
 function hoverSection(index:number, y:number) {
   if (panel === "search") return;
   setPointed(index);
   if (panel === "all") return;
   const previous = lastPosition.current;
   const diagonal = previous && performance.now()-previous.time < 110 && y-previous.y > 1;
   if (panel === "section" && index !== selected && diagonal) scheduleSwitch(index,220);
   else showSection(index);
 }
 function trackDirection(y:number) {
   lastPosition.current={y,time:performance.now()};
 }
 const matchesPath = (href:string) => {
   const path = href.split(/[?#]/)[0];
   return pathname === path || pathname.startsWith(path + "/");
 };
 const activeIndex = navigation.findIndex(section =>
   matchesPath(section.href) || section.columns.some(column => column.items.some(([, href]) => matchesPath(href)))
 );
 const marked = pointed ?? (panel === "section" ? selected : activeIndex);
 const section = navigation[selected];
 useEffect(() => {
   const narrow = window.matchMedia("(max-width:899px)");
   const dismiss = () => {
     if (narrow.matches) {cancelSwitch(); setPanel(current => current === "section" ? null : current);}
   };
   narrow.addEventListener("change", dismiss);
   return () => narrow.removeEventListener("change", dismiss);
 }, []);
 useLayoutEffect(()=>{
   const nav=primary.current;
   if (!nav) return;
   const position=()=>{
     const link=parentLinks.current[marked];
     nav.dataset.indicator=link ? "on" : "off";
     if (!link) return;
     nav.style.setProperty("--mark-x",link.offsetLeft+"px");
     nav.style.setProperty("--mark-width",link.offsetWidth+"px");
   };
   position();
   const observer=new ResizeObserver(position);
   observer.observe(nav);
   parentLinks.current.forEach(link=>{if(link)observer.observe(link)});
   return ()=>observer.disconnect();
 },[marked,t.language]);
 return <><header className={"site-header"+(pathname==="/"?" home-header":"")+(scrolled?" is-scrolled":"")+(panel?" menu-expanded":"")} onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();if(panel==="search")searchButton.current?.focus();else if(panel==="all")menuButton.current?.focus();else parentLinks.current[selected]?.focus();close()}}} onMouseLeave={()=>{if(panel==="section")close()}} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node))close()}}>
 <div className="site-header-inner"><MenuLink href="/" className="site-brand" onClick={close}><strong lang="en" className="lab-wordmark">
     <b>{englishNameParts[0]}</b>{" "}<span>{englishNameParts[1]}</span>
   </strong>{" "}
   <span lang="ko" className="lab-name-ko">{labNames.ko}</span></MenuLink>
 <nav ref={primary} onMouseMove={e=>trackDirection(e.clientY)} onMouseLeave={()=>{cancelSwitch();setPointed(null);}} className="primary-navigation" aria-label={t("주 메뉴")}>{navigation.map((link,index)=><MenuLink ref={el=>{parentLinks.current[index]=el}} key={link.href} href={link.href} className={panel==="section"&&selected===index?"is-open":undefined} onMouseEnter={event=>hoverSection(index,event.clientY)} onFocus={()=>showSection(index)} onKeyDown={e=>{if(e.key==="ArrowDown"){e.preventDefault();showSection(index);requestAnimationFrame(()=>sectionPanel.current?.querySelector<HTMLAnchorElement>("nav a")?.focus())}}} onClick={event=>{if(panel==="all"){event.preventDefault();setPointed(index);document.getElementById("sitemap-col-"+index)?.focus();}else close();}} aria-expanded={panel==="section"&&selected===index} aria-controls="site-section-menu" aria-current={activeIndex === index ? "location" : undefined}><span>{t(link.label)}</span></MenuLink>)}</nav>
 <div className={styles.tools} onFocus={() => {if (panel === "section") close()}} onMouseEnter={() => {if (panel === "section") close()}}>
   <button ref={searchButton} type="button" className={styles.search}
     aria-label={panel === "search" ? t("검색창 닫기") : t("통합검색 열기")}
     aria-expanded={panel === "search"} aria-controls="site-search-panel"
     onClick={() => {
       const resultInput = document.getElementById("result-query");
       if (pathname === "/search" && resultInput) { close();resultInput.scrollIntoView({block:"center"});resultInput.focus({preventScroll:true}); }
       else setPanel(panel === "search" ? null : "search");
     }}>
     {panel === "search" ? <X size={19} aria-hidden="true"/> : <Search size={19} aria-hidden="true"/>}
     <span className={styles.searchLabel}>
       <span aria-hidden={panel === "search"}>{t("검색어를 입력하세요")}</span>
       {panel === "search" && <span>{t("검색창 닫기")}</span>}
     </span>
   </button>
   <LanguageSwitch/>
   <button ref={menuButton} type="button" className={styles.menu}
     aria-label={panel === "all" ? t("전체 메뉴 닫기") : t("전체 메뉴 열기")}
     aria-expanded={panel === "all"} aria-controls="site-mega-menu"
     onClick={() => {setPointed(null);setSelected(Math.max(0,activeIndex));setPanel(panel === "all" ? null : "all");}}>
     {panel === "all" ? <X size={21} aria-hidden="true"/> : <Menu size={21} aria-hidden="true"/>}
   </button>
 </div>
 </div>
 <div ref={sectionPanel} onMouseEnter={cancelSwitch} id="site-section-menu" className="section-menu" hidden={panel!=="section"}>
   <div className={"container-lab " + styles.flyout} key={section.href}>
     <h2><MenuLink href={section.href} onClick={close}>{t(section.label)}</MenuLink></h2>
     <nav aria-label={t(section.label)} className={styles.columns} style={{gridTemplateColumns:"repeat(" + section.columns.length + ", minmax(0, 1fr))"}}>
       {panel === "section" && <NavigationColumns section={section} onNavigate={close} pathname={pathname}/>}
     </nav>
   </div>
 </div>
 <div id="site-mega-menu" className="mega-menu" hidden={panel!=="all"}>
   {panel==="all" && <div className={"container-lab "+styles.mobileMenu}>
     <div className={styles.menuHeading}><h2>{t("전체 메뉴")}</h2><LanguageSwitch/></div>
     <SectionTabs label={t.language==="en"?"Menu sections":"메뉴 분류"}>{navigation.map((group,i)=>
       <button type="button" key={group.href} aria-pressed={selected===i} aria-controls="mobile-section-links"
         onClick={()=>setSelected(i)}>{t(group.label)}</button>)}</SectionTabs>
     <nav id="mobile-section-links" aria-label={t(section.label)}><NavigationColumns section={section} onNavigate={close} pathname={pathname}/></nav>
   </div>}
   <nav className={"container-lab " + styles.sitemap} aria-label={t("전체 메뉴")}>
     {navigation.map((section,index) => <div key={section.href} id={"sitemap-col-"+index} tabIndex={-1} className={styles.sitemapSection} data-lit={panel==="all" && marked===index} onMouseEnter={()=>setPointed(index)} onMouseLeave={()=>setPointed(null)} onFocusCapture={()=>setPointed(index)}>
       <h2><MenuLink href={section.href} onClick={close}>{t(section.label)}</MenuLink></h2>
       {panel === "all" && <NavigationColumns section={section} onNavigate={close} pathname={pathname}/>}
     </div>)}
   </nav>
 </div>
 <div id="site-search-panel" className="site-search-panel" hidden={panel!=="search"}><div className="container-lab"><SiteSearchForm header open={panel==="search"} onNavigate={close}/></div></div>
 {panel&&<button className="menu-backdrop" type="button" tabIndex={-1} aria-label={t("펼친 메뉴 닫기")} onMouseEnter={()=>{if(panel==="section")close()}} onClick={close}/>}
 </header><MobileDock pathname={pathname} active={activeIndex} covered={Boolean(panel)}/></>;
}
