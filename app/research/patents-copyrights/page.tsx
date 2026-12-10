import { getTranslator } from "../../../lib/request-language";
import type { Metadata } from "next";
import { ResearchList } from "../research-list";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("특허 및 저작권") };
}


export default function PatentsCopyrightsPage() {
  return <ResearchList category="ip" heading="Patents & Copyrights" />;
}
