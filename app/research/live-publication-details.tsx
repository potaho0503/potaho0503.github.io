"use client";
import {publications,type Publication} from "../../lib/publications";
import {usePublications} from "./use-publications";
import {PublicationDetails} from "./publication-details";

export function LivePublicationDetails({paper,english=false}:{paper:Publication;english?:boolean}) {
  const current=usePublications(publications).find(item=>item.id===paper.id)??paper;
  return <PublicationDetails paper={current} english={english}/>;
}
