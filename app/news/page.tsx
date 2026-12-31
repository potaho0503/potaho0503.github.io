import {Suspense} from "react";
import {StaticCatalog} from "./static-catalog";
import { NewsFeed, type NewsItem } from "./news-feed";
import {isPublishedGalleryPost} from "../../lib/gallery-visibility";
import { PageHeading } from "../components/page-heading";
import { getTranslator } from "../../lib/request-language";
import { getActivityAlbums } from "../../lib/public-activity-albums";
import { newsCategory } from "../../lib/activity-categories";
import { supabase, isSupabaseConfigured } from "../../lib/supabase";
import styles from "./news.module.css";

export async function generateMetadata() {
  const t = await getTranslator();
  return {title:t("뉴스")};
}


async function previousPosts() {
  if (!isSupabaseConfigured) return {items:[], error:false};
  const {data,error} = await supabase.from("gallery")
    .select("id,title,description,event_date,year,image_url,gallery_photos(image_url,sort_order)").order("sort_order");
  const items:NewsItem[] = (data ?? []).filter(post=>isPublishedGalleryPost(post.id)).map(post => {
    const photos = [...(post.gallery_photos ?? [])].sort((a,b)=>a.sort_order-b.sort_order);
    return {category:"events", id:post.id, title:post.title, description:post.description, date:post.event_date?.replaceAll("-",".") || String(post.year ?? ""),
      cover:photos[0]?.image_url || post.image_url};
  });
  return {items,error:Boolean(error)};
}

export default async function NewsPage() {
  const t=await getTranslator();
  const [albums, older] = await Promise.all([getActivityAlbums(t.language==="en"),previousPosts()]);
  const items:NewsItem[] = albums.map(album=>({
    id:album.id, title:album.title, description:album.description, date:album.date,
    category:album.category ?? "events", cover:album.photos[0]?.[0],
    attachment:"attachment" in album ? album.attachment : undefined,
  }));
  items.push(...older.items);
  items.sort((a,b)=>b.date.localeCompare(a.date));
  return <main>
    <PageHeading title={t("뉴스")} image="/images/activities/workshop-session.webp" position="center 45%"/>
    <section className={`container-lab section-pad ${styles.index}`}>
      <Suspense fallback={<NewsFeed items={items} initialCategory="conferences" legacyError={older.error}/>}><StaticCatalog items={items} legacyError={older.error}/></Suspense>
    </section>
  </main>;
}
