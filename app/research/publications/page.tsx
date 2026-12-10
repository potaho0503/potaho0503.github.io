import { getTranslator } from "../../../lib/request-language";
import type { Metadata } from "next";
import { ResearchList } from "../research-list";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("논문") };
}


export default function PublicationsPage() {
  return <ResearchList category="paper" heading="Publications" />;
}
