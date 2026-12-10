import { EmailLink } from "../components/email-link";

import { SectionTabs } from "../components/section-tabs";
import { getTranslator } from "../../lib/request-language";
import Link from "next/link";
import type { Person } from "../../lib/content";

export function peopleCategory(person: Person): "professor" | "student" | "alumni" {
  if (person.person_type === "alumni" || person.member_status === "alumni") return "alumni";
  if (person.person_type === "professor" || /professor|교수/i.test(person.role ?? "")) return "professor";
  return "student";
}

const tabs = [
  { href: "/people/professor", label: "교수" },
  { href: "/people/students", label: "연구원·재학생" },
  { href: "/people/alumni", label: "졸업" },
] as const;
export async function PeopleTabs({ active }: { active: "professor" | "students" | "alumni" }) {
  const t = await getTranslator();

  return <SectionTabs links label={t("구성원 분류")}>
    {tabs.map(tab => <Link key={tab.href} href={tab.href} aria-current={tab.href.endsWith(active) ? "page" : undefined}>{t(tab.label)}</Link>)}
  </SectionTabs>;
}

function Photo({person,large=false}:{person:Person;large?:boolean}) {
  return <div className={`aspect-[7/9] w-full shrink-0 overflow-hidden rounded-[var(--radius-control)] bg-slate-100 ${large ? "sm:w-[240px] lg:w-[280px]" : "sm:w-[165px]"}`}>
    {person.photo_url ? <img src={person.photo_url} alt={person.name} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-4xl text-[var(--muted)]">{person.name?.[0] || "?"}</div>}
  </div>;
}

export async function PersonCard({person}:{person:Person}) {
  const t = await getTranslator();

  return <article className="rounded-[var(--radius-card)] border border-slate-200 bg-white p-6 sm:p-8">
    <div className="flex flex-col gap-7 sm:flex-row sm:items-center sm:gap-8">
      <Photo person={person}/>
      <div className="min-w-0 flex-1">
        <h2 className="text-2xl font-semibold text-[var(--ink)]">{person.name}</h2>
        <p className="mt-2 text-[var(--muted)]">{person.role}{person.department ? ` · ${person.department}` : ""}</p>
        {person.graduation_year && <p className="mt-2 text-sm text-[var(--muted)]">{t("Graduation Year:")} {person.graduation_year}</p>}
        {person.research_topic && <p className="mt-5 text-sm leading-7 text-[var(--muted)]"><span className="font-semibold">{t("Research:")} </span>{person.research_topic}</p>}
        {person.email && <p className="mt-3 text-sm"><EmailLink email={person.email}/></p>}
        {person.bio && <p className="mt-5 whitespace-pre-line text-[12pt] leading-7 text-[var(--muted)]">{person.bio}</p>}
      </div>
    </div>
  </article>;
}

function Section({title,body}:{title:string;body?:string|null}) {
  if(!body?.trim()) return null;
  return <section className="border-t border-slate-200 pt-7">
    <h3 className="text-lg font-semibold text-[var(--ink)]">{title}</h3>
    <p className="mt-3 whitespace-pre-line text-[12pt] leading-8 text-[var(--muted)]">{body}</p>
  </section>;
}

export async function ProfessorProfile({person}:{person:Person}) {
  const t = await getTranslator();

  return <article className="overflow-hidden rounded-[var(--radius-card)] border border-slate-200 bg-white">
    <div className="bg-[#F3F5F7] p-6 sm:p-9 lg:p-10">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-center lg:gap-12">
        <Photo person={person} large/>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--ink)]">{t("Professor · Principal Investigator")}</p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl">{person.name}</h2>
          <p className="mt-4 text-base text-[var(--muted)]">{person.role}{person.department ? ` · ${person.department}` : ""}</p>
          {person.email && <p className="mt-5 text-sm"><span className="font-semibold text-[var(--muted)]">{t("Email")} </span><EmailLink email={person.email}/></p>}
          {person.office && <p className="mt-3 text-sm text-[var(--muted)]"><span className="font-semibold">{t("Office")} </span>{person.office}</p>}
          {person.website && /^https?:\/\//i.test(person.website) && <p className="mt-3 text-sm"><a href={person.website} target="_blank" rel="noopener noreferrer" className="text-[var(--ink)] underline underline-offset-4">{t("Personal Website")}</a></p>}
          {person.bio && <p className="mt-6 whitespace-pre-line text-[12pt] leading-8 text-[var(--muted)]">{person.bio}</p>}
        </div>
      </div>
    </div>
   <div className="flex flex-col gap-9 p-6 sm:p-9 lg:gap-12 lg:p-10">
      <Section title={t("Education")} body={person.education}/>
      <Section title={t("Academic & Professional Experience")} body={person.experience}/>
      <Section title={t("Research Interests")} body={person.research_interests || person.research_topic}/>
      <Section title={t("Selected Publications")} body={person.selected_publications}/>
      <Section title={t("Honors & Awards")} body={person.honors}/>
    </div>
  </article>;
}
