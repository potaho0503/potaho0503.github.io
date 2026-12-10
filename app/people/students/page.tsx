import type { Metadata } from "next";
import { MemberDirectory } from "../member-directory";
import { getTranslator } from "../../../lib/request-language";
import { getLabMembers } from "../../../lib/current-members";
import { PageHeading } from "../../components/page-heading";
import { PeopleTabs } from "../people-components";
import styles from "./members.module.css";

const groups = [
  {role:"박사후연구원", en:"Postdoctoral researchers"},
  {role:"박사과정", en:"Ph.D. Course"},
  {role:"석·박사통합과정", en:"Integrated M.S./Ph.D. Course"},
  {role:"석사과정", en:"M.S. Course"},
  {role:"대학원생", en:"Graduate researchers"},
  {role:"학부연구생", en:"Undergraduate Course"},
];

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return {title:t("연구원·재학생")};
}


export default async function Page() {
  const [t, members] = await Promise.all([getTranslator(), getLabMembers()]);

  const english = t.language === "en";
  const active = members.filter(member => !member.alumni);
  const former = members.filter(member => member.alumni && !member.graduationYear);
  const sections = groups.map(({role, en}) => ({
    title:english ? en : role, records:active.filter(member => member.role === role),
  }));
  const other = active.filter(member => !groups.some(group => group.role === member.role));
  if (other.length) sections.push({title:english ? "Research staff" : "연구원", records:other});

  return <main>
    <PageHeading title={t("연구원·재학생")}/>
    <div className={`container-lab section-pad ${styles.directory}`}>
      <PeopleTabs active="students"/>
      <p className={styles.academicYear}>{t("2026학년도")}</p>
      {sections.filter(section => section.records.length).map(section => <section className={styles.courseGroup} key={section.title}>
        <h2>{section.title}</h2>
        <MemberDirectory members={section.records} label={section.title} t={t} grouped/>
      </section>)}
      {english && former.length > 0 && <section id="former-researchers" className={styles.courseGroup}>
        <h2>Former researchers</h2>
        <MemberDirectory members={former} label="Former researchers" t={t} grouped/>
      </section>}
    </div>
  </main>;
}
