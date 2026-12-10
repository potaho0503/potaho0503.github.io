import "server-only";
import translations from "../content/research-english.json";
import { requestLanguage } from "./request-language";
import { getSiteContent } from "./site-content";
import type { SiteContent } from "./site-types";

const english: Record<string,string> = translations;
function translate(text: string) { return Object.hasOwn(english,text) ? english[text] : text; }

export function englishSiteContent(site: SiteContent): SiteContent {
  const { overview } = site;
  return {...site,
    overview: {headline:translate(overview.headline), summary:translate(overview.summary), mission:translate(overview.mission), approach:translate(overview.approach)},
    history: site.history.map(item => ({...item,title:translate(item.title),description:translate(item.description)})),
    plans: site.plans.map(item => ({...item,title:translate(item.title),description:translate(item.description)})),
    areas: site.areas.map(item => ({...item,title:translate(item.title),description:translate(item.description),topics:item.topics.map(translate)})),
    slides: site.slides.map(item => ({
      ...item,
      caption: translate(item.caption),
      description: item.description && translate(item.description),
      alt: translate(item.alt),
    })),
    projects: site.projects.map(item => ({...item,title:translate(item.title),summary:translate(item.summary),organization:translate(item.organization),role:translate(item.role)})),
    equipment: site.equipment.map(item => ({...item,name:translate(item.name),kind:translate(item.kind),description:translate(item.description),specs:item.specs.map(s=>({label:translate(s.label),value:translate(s.value)}))})),
  };
}
export async function getPublicSiteContent() {
  const [site, language] = await Promise.all([getSiteContent(),requestLanguage()]);
  return language === "en" ? englishSiteContent(site) : site;
}
