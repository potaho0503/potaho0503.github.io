import "server-only";
import {publications,type Publication} from "./publications";
import {isSupabaseConfigured,supabase} from "./supabase";
import {isPublishedResearchOutput} from "./published-research-output";

export async function getPublications():Promise<Publication[]> {
  if (!isSupabaseConfigured) return publications;
  const {data,error}=await supabase.from("research_outputs").select("id,title,description,year,url,category").eq("category","paper").order("year",{ascending:false});
  if(error)return publications;
  const merged=new Map(publications.map(p=>[p.title.trim().toLowerCase(),p]));
  for (const row of (data??[]).filter(isPublishedResearchOutput)) {
    const key=row.title.trim().toLowerCase();
    if(!merged.has(key))merged.set(key,{id:row.id,title:row.title,journal:row.description??"",year:row.year,status:"unconfirmed",authors:[],doi:row.url?.includes("doi.org/")?row.url:""});
  }
  return [...merged.values()].sort((a,b)=>(b.year??0)-(a.year??0));
}

