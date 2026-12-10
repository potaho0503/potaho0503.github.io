
import { getTranslator } from "../../../lib/request-language";
import type { Metadata } from "next";
import { getLabMembers } from "../../../lib/current-members";
import { FormerResearchersLink } from "../former-researchers-link";
import { MemberDirectory } from "../member-directory";
import styles from "../students/members.module.css";
import { PageHeading } from "../../components/page-heading";
import { PeopleTabs } from "../people-components";
export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("졸업") };
}

export default async function Page() {
  const [t, members] = await Promise.all([getTranslator(), getLabMembers()]);
  const people = members.filter(member => member.alumni);
  const graduates = people.filter(member => member.graduationYear);
  const formerResearchers = people.filter(member => !member.graduationYear);
  return <main>
    <PageHeading title={t("졸업")} />
    <div className={`container-lab section-pad ${styles.directory}`}>
      <PeopleTabs active="alumni" />
      {graduates.length > 0 && <MemberDirectory members={graduates} label={t("졸업생")} t={t}/>}
      {formerResearchers.length > 0 && t.language === "en" && <FormerResearchersLink memberIds={formerResearchers.map(member => member.id)}/>}
      {formerResearchers.length > 0 && t.language === "ko" && <section className={styles.formerGroup}>
        <h2>{t("이전 연구원")}</h2>
        <MemberDirectory members={formerResearchers} label={t("이전 연구원")} t={t} grouped/>
      </section>}
      {(t.language === "en" ? graduates : people).length === 0 && <p className="member-empty">{t("등록된 졸업 정보가 없습니다.")}</p>}
    </div>
  </main>;
}
