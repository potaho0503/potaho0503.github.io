
import { getTranslator } from "../../../lib/request-language";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { isPublishedGalleryPost } from "../../../lib/gallery-visibility";
import { notFound, permanentRedirect } from "next/navigation";
import { supabase, isSupabaseConfigured } from "../../../lib/supabase";
import { getActivityAlbums } from "../../../lib/public-activity-albums";
import { activityCategories, newsURL, newsCategory, type ActivityCategory } from "../../../lib/activity-categories";
import styles from "../news.module.css";
import { AlbumStrip } from "../../components/album-strip";
import { PhotoCarousel } from "../../components/photo-carousel";

type WorkshopProgram = {date:string; talks:{time:string; speaker:string; title:string}[]};
type Post = {id:string;title:string;description:string|null;event_date:string|null;year:number|null;url:string|null;image_url:string|null;gallery_photos:{id:string;image_url:string;caption:string|null;sort_order:number}[]|null};
async function getPost(id:string):Promise<(Post & {albumDate?:string;category?:ActivityCategory;program?:WorkshopProgram;attachment?:{url:string;label:string}})|null>{
  if (id === "ultrasound-deck-talk") permanentRedirect("/news/ksmi-spring-2025");
  const t=await getTranslator();
  const album=(await getActivityAlbums(t.language==="en")).find(a=>a.id===id);
  if(album) return {id,program:"program" in album ? album.program : undefined,attachment:"attachment" in album ? album.attachment : undefined,title:album.title,description:album.description,albumDate:album.date,category:newsCategory(album.category),event_date:album.event_date,year:Number(album.date.slice(0,4)),url:null,image_url:null,
    gallery_photos:album.photos.map(([image_url,caption],i)=>({id:id+"-"+i,image_url,caption,sort_order:i}))};

  if(!isPublishedGalleryPost(id) || !isSupabaseConfigured || !/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(id)) return null;
  const {data,error}=await supabase.from("gallery").select("id,title,description,event_date,year,url,image_url,gallery_photos(id,image_url,caption,sort_order)").eq("id",id).maybeSingle();
  if(error){console.error("News detail query failed:",error.message);return null;}
  return data ? {...data,category:"events"} as Post & {category:ActivityCategory} : null;
}

export async function generateStaticParams(){return (await getActivityAlbums(false)).map(album=>({id:album.id}));}
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{
  const {id}=await params;const post=await getPost(id);
  return {title:post?.title ?? (await getTranslator())("뉴스")};
}
export default async function NewsDetailPage({params}:{params:Promise<{id:string}>}){
  const t = await getTranslator();

  const {id}=await params;const post=await getPost(id);if(!post)notFound();
  const photos=[...(post.gallery_photos??[])].sort((a,b)=>a.sort_order-b.sort_order);
  if(!photos.length&&post.image_url)photos.push({id:"legacy",image_url:post.image_url,caption:null,sort_order:0});
  const date=post.albumDate ?? post.event_date?.replaceAll("-", ".") ?? (post.year?String(post.year):"");
  const albums=(await getActivityAlbums(t.language==="en")).filter(a=>a.photos.length);
  const current=albums.findIndex(a=>a.id===id);
  const order=[...albums.slice(current+1),...albums.slice(0,Math.max(0,current))];
  const same=order.filter(a=>a.category===post.category), other=order.filter(a=>a.category!==post.category);
  const relatedAlbums=[...same.slice(0,2), ...other.slice(0,1), ...same.slice(2), ...other.slice(1)]
    .map(({id,title,date,photos})=>({id,title,date,image:photos[0][0]}));
  return <main className={styles.detail}>
    <div className={["container-lab", styles.albumShell].join(" ")}>
      <nav className={styles.albumBack} aria-label={t("현재 위치")}>
        <Link href={newsURL(post.category)}><ChevronLeft size={16} aria-hidden="true"/>{post.category ? (t.language === "en" ? "All " + t(activityCategories[post.category]).toLowerCase() : t(activityCategories[post.category]) + " 목록") : t("뉴스 목록")}</Link>
      </nav>
      <article className={styles.album} data-gallery={photos.length > 0}>
        <header className={styles.albumTitle}>
          <h1>{post.title}</h1>
          {date && <time dateTime={post.event_date ?? undefined}>{date}</time>}
          {post.description && <p>{post.description}</p>}
          {id === "yesan-demonstration" && <Link href="/projects#kalis-deck-y1">{t.language === "en" ? "Multimodal bridge deck research project" : "멀티모달 교량 바닥판 연구과제"}</Link>}
          {post.program && <section className={styles.program} aria-labelledby="workshop-talks">
            <h2 id="workshop-talks">{t.language === "en" ? "Gachon presentations" : "가천대학교 발표"}</h2>
            <time dateTime={post.program.date}>{post.program.date.replaceAll("-", ".")}</time>
            <ul>{post.program.talks.map(talk => <li key={talk.time}>
              <span className={styles.talkTime}>{talk.time}</span><strong>{talk.speaker}</strong>
              <p>{talk.title}</p>
            </li>)}</ul>
          </section>}
          {post.attachment && <a href={post.attachment.url} target="_blank" rel="noopener noreferrer">{post.attachment.label}</a>}
          {post.url && <a href={post.url} target="_blank" rel="noopener noreferrer">{t("Related Link")}</a>}
        </header>
        {photos.length > 0 && <PhotoCarousel key={post.id} photos={photos} title={post.title}/>}
      </article>
      {relatedAlbums.length>0 && <section className={styles.related} aria-labelledby="related-heading">
        <AlbumStrip key={id} albums={relatedAlbums} english={t.language==="en"}
          heading={t.language==="en"?"More from the lab":"다른 활동 보기"} headingId="related-heading"
          railId="related-albums" listHref={newsURL(post.category)}/>
      </section>}
    </div>
  </main>;
}
