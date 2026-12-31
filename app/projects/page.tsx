import {Suspense} from "react";
import {StaticCatalog} from "./static-catalog";

import { getTranslator } from "../../lib/request-language";
import type {Metadata} from "next";
import {getPublicSiteContent} from "../../lib/public-site-content";
import { SectionBanner } from "../components/section-banner";
import { projectSectors, type ProjectSector } from "../../lib/site-types";
import {ProjectCatalog} from "./project-catalog";
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("연구과제") };
}

export default async function ProjectsPage(){
  const site=await getPublicSiteContent();
  return <main><SectionBanner wide title="연구과제" image="/images/research/survey-panorama-survey-panorama.webp" credit={{
    ko:"OO교 · 드론 현장조사",en:"Bridge deck · Drone survey"
  }}/><div className="container-lab"><Suspense fallback={<ProjectCatalog projects={site.projects} initialSector="all"/>}><StaticCatalog projects={site.projects}/></Suspense></div></main>;
}
