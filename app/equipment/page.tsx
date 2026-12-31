import {Suspense} from "react";
import {StaticCatalog} from "./static-catalog";

import { getTranslator } from "../../lib/request-language";
import type {Metadata} from "next";
import {getPublicSiteContent} from "../../lib/public-site-content";
import {equipmentCategories} from "../../lib/site-types";
import {PageHeading} from "../components/page-heading";
import {EquipmentCatalog} from "./equipment-catalog";
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("연구장비") };
}

export default async function EquipmentPage(){
  const t = await getTranslator();
const site=await getPublicSiteContent();return <main><PageHeading tag={t("Equipment")} title={t("연구장비")} image="/images/activities/gs9000-deck-pass.webp" position="center 63%" description={t("비파괴검사 장비, 로봇, 드론 및 실험·현장 지원 장비를 소개합니다.")}/><div className="container-lab catalog-content"><Suspense fallback={<EquipmentCatalog equipment={site.equipment}/>}><StaticCatalog equipment={site.equipment}/></Suspense></div></main>}
