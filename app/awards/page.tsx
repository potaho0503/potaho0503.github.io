import type { Metadata } from "next";
import { PageHeading } from "../components/page-heading";
import { getTranslator } from "../../lib/request-language";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import styles from "./awards.module.css";
import records from "../../content/award-records.json";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslator())("수상 실적") };
}


type Item = { id:string; title:string; description:string|null; year:number|null; url:string|null; image_url:string|null };

export default async function Page() {
  const t = await getTranslator();
  const en = t.language === "en";
  const lang = en ? 1 : 0;
  let otherAwards: Item[] = [];
  let failed = false;
  if (isSupabaseConfigured) {
    const result = await supabase.from("awards").select("id,title,description,year,url,image_url")
      .order("sort_order",{ascending:true}).order("year",{ascending:false});
    failed = Boolean(result.error);
    otherAwards = (result.data ?? []).filter(item => !(item.title === "asdf" && item.description === "adsf"));
  }
  return <main>
    <PageHeading title={t("수상 실적")}/>
    <section className="container-lab section-pad grid gap-5" aria-label={t("수상 실적")}>
      {records.map(record => <article id={record.id} key={record.id} className="card-lab p-6 sm:p-8">
        <div className={styles.record}>
          <div>
            <p className="text-sm text-[var(--muted)]">{record.event[lang]}</p>
            <h2 className="mt-2 text-xl font-semibold">{record.award[lang]}</h2>
            <p className="mt-3 font-medium">{record.paper[lang]}</p>
            <p className="mt-1 text-[var(--muted)]">{record.authors}</p>
            <p className={styles.date}>{en ? "Awarded" : "수여일"} <time dateTime={record.date}>{record.date.replaceAll("-", ".")}</time></p>
          </div>
          <a className={styles.certificate} aria-label={[record.event[lang], record.award[lang], en ? "View certificate" : "상장 보기", record.file.endsWith(".pdf") ? "PDF" : (en ? "image" : "이미지")].join(" · ")} href={record.file} target="_blank" rel="noopener noreferrer">
            <img src={record.thumbnail} width="140" height="185" alt="" loading="lazy"/>
            <span>{en ? "View certificate" : "상장 원본 보기"}{record.file.endsWith(".pdf") ? " (PDF)" : (en ? " (image)" : " (이미지)")}</span>
          </a>
        </div>
      </article>)}
      {otherAwards.map(item => <article key={item.id} className="card-lab p-7">
        {item.image_url && <img src={item.image_url} alt={item.title} className="mb-5 max-h-80 max-w-full object-contain"/>}
        {item.year && <p className="eyebrow">{item.year}</p>}
        <h2 className="mt-2 text-xl font-semibold">{item.title}</h2>
        {item.description && <p className="prose-lab mt-3 whitespace-pre-line">{item.description}</p>}
        {item.url && <a className="mt-4 inline-block underline" href={item.url} target="_blank" rel="noopener noreferrer">{t("More information")}</a>}
      </article>)}
      {failed && <p role="status" className="text-sm text-[var(--muted)]">{en ? "Additional award records could not be loaded." : "추가 수상 기록을 불러오지 못했습니다."}</p>}
    </section>
  </main>;
}
