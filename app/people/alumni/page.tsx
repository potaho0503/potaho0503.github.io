
import { getTranslator } from "../../../lib/request-language";
import type { Metadata } from "next";
import { getLabMembers } from "../../../lib/current-members";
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
  const graduates = members.filter(member => member.alumni);
  return <main>
    <PageHeading title={t("졸업")} />
    <div className={`container-lab section-pad ${styles.directory}`}>
      <PeopleTabs active="alumni" />
      {graduates.length > 0 && <MemberDirectory members={graduates} label={t("졸업생")} t={t}/>}
      {graduates.length === 0 && <p className="member-empty">{t("등록된 졸업 정보가 없습니다.")}</p>}
    </div>
  </main>;
}
