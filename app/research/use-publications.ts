"use client";
import {useEffect,useState} from "react";
import {mergePublications,readPublicationUpdates,type Publication} from "../../lib/publications";

let updatesRequest:Promise<Publication[]>|undefined;
function getUpdates() {
  if(!updatesRequest){
    const local=process.env.NEXT_PUBLIC_GITHUB_PAGES==="true";
    const url=local ? "/publication-updates.json" : "https://raw.githubusercontent.com/potaho0503/potaho0503.github.io/main/publication-updates.json";
    updatesRequest=fetch(url,{cache:"no-store"}).then(async response=>response.ok ? readPublicationUpdates(await response.json()).records : []).catch(()=>[]);
  }
  return updatesRequest;
}
export function usePublications(initial:Publication[]) {
  const [records,setRecords]=useState(initial);
  useEffect(()=>{
    let active=true;
    void getUpdates().then(changes=>{if(active && changes.length)setRecords(mergePublications(initial,changes));});
    return ()=>{active=false;};
  },[initial]);
  return records;
}

