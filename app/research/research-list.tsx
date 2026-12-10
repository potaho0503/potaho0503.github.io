import { isPublishedResearchOutput } from "../../lib/published-research-output";
import {getPublications} from "../../lib/publication-data";
import {PublicationCatalog} from "./publication-catalog";
import { getTranslator } from "../../lib/request-language";
import { PageHeading } from "../components/page-heading";
import { SectionTabs } from "../components/section-tabs";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";
import styles from "./research-list.module.css";

type ResearchOutput = {
  id: string; title: string; description: string | null; year: number | null;
  url: string | null; category: "paper" | "ip"; language?: "en";
};

export async function ResearchList({ category, heading }: { category: "paper" | "ip"; heading: string }) {
  const t = await getTranslator();
  const en = t.language === "en";
  const papers = category === "paper";
  let items: ResearchOutput[] = [];
  let failed = false;

  if (isSupabaseConfigured) {
    const { data, error } = await supabase.from("research_outputs")
      .select("id,title,description,year,url,category").eq("category",category)
      .order("year",{ascending:false,nullsFirst:false}).order("sort_order",{ascending:true});
    failed = Boolean(error);
    if (!failed) items = ((data ?? []) as ResearchOutput[]).filter(isPublishedResearchOutput);
  }
  if (papers) return <main>
    <PageHeading title={heading} description={en ? "Browse publications by author, year and publication status." : "저자, 발표 연도와 진행 상태별로 논문을 확인할 수 있습니다."}/>
    <div className={"container-lab section-pad "+styles.archive}><PublicationCatalog initial={await getPublications()}/></div>
  </main>;
  const groups = new Map<number | null, ResearchOutput[]>();
  for (const item of items) {
    const group = groups.get(item.year);
    if (group) group.push(item);
    else groups.set(item.year,[item]);
  }
  const years = [...groups.keys()].sort((a,b)=>(b ?? -1)-(a ?? -1));
  const label = (year:number|null) => year ?? (en ? "Undated" : "연도 미상");
  const count = (n:number) => en ? n + (n===1 ? " publication" : " publications") : n+"편";
  const itemView = (item:ResearchOutput) => {
    const Heading = papers ? "h3" : "h2";
    return <article key={item.id} id={"output-"+item.id} className={styles.item}>
      <Heading lang={item.language}>{item.title}</Heading>
      {!papers && item.year != null && <p>{item.year}</p>}
      {item.description && <p lang={item.language}>{item.description}</p>}
      {item.url && <a href={item.url} target="_blank" rel="noopener noreferrer" aria-label={item.title+" · "+t("View publication details")}>{t("View publication details")}</a>}
    </article>;
  };
  return <main>
    <PageHeading title={heading} description={papers ? (en ? "Publications by year, with titles and publication venues." : "발표 연도별로 논문 제목과 게재지를 확인할 수 있습니다.") : undefined}/>
    <div className={"container-lab section-pad "+styles.archive}>
      {failed && <p role="status">{en ? "Additional research records could not be loaded. Please try again later." : "추가 연구 성과를 불러오지 못했습니다. 잠시 후 다시 확인해 주세요."}</p>}
      {!failed && items.length===0 && <p>{papers ? t("No items have been published yet.") : (en ? "Details will be added when available." : "정보 받으면 추가 예정")}</p>}
      {papers && years.length>0 && <>
        <SectionTabs links anchors followActiveOnTouch compact label={en ? "Publication years" : "논문 연도"}>
          {years.map(year => <a key={String(year)} href={"#papers-"+(year ?? "undated")}>{label(year)}</a>)}
        </SectionTabs>
        {years.map(year => <section className={styles.year} key={String(year)} id={"papers-"+(year ?? "undated")}>
          <header><h2>{label(year)}</h2><span>{count(groups.get(year)!.length)}</span></header>
          {groups.get(year)!.map(itemView)}
        </section>)}
      </>}
      {!papers && items.map(itemView)}
    </div>
  </main>;
}
