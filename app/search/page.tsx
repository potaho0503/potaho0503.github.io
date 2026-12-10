import {Suspense} from "react";
import {getTranslator} from "../../lib/request-language";
import {getSearchIndex} from "../../lib/search-content";
import {PageHeading} from "../components/page-heading";
import {StaticSearch} from "./static-search";
export default async function Page(){const t=await getTranslator();return <main><PageHeading title={t("통합검색")}/><Suspense><StaticSearch index={await getSearchIndex()}/></Suspense></main>;}
