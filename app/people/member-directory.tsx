import {janProfile} from "./jan-profile";
import paperStyle from "./papers.module.css";
import { MemberPublications } from "./member-publications";
import { UserRound } from "lucide-react";
import type { getLabMembers } from "../../lib/current-members";
import type { getTranslator } from "../../lib/request-language";
import { EmailLink } from "../components/email-link";
import styles from "./students/members.module.css";

type DirectoryProps = {
  grouped?: boolean;
  members: Awaited<ReturnType<typeof getLabMembers>>;
  label: string;
  t: Awaited<ReturnType<typeof getTranslator>>;
};

export function MemberDirectory({members, label, t, grouped = false}: DirectoryProps) {
  const english = t.language === "en";
  const Name = grouped ? "h3" : "h2";
  return <ul className={styles.members} aria-label={label}>
    {members.map(entry => {
      const member = entry.name === "Jan" ? {...entry,...janProfile} : entry;
      const primaryName = english && member.englishName ? member.englishName : member.name;
      const secondName = english && member.englishName ? member.name : member.englishName;
      const undergraduate = member.role === "학부연구생" && !member.alumni;
      const program = undergraduate ? "학부" : member.role;
      const year = member.year && (english ? `Year ${member.year}` : `${program} ${member.year}${undergraduate ? "학년" : "년차"}`);
      const role = (!grouped || member.alumni) ? t(member.academicRole) : "";
      return <li key={member.id} id={"member-" + member.id}>
        <div className={styles.portrait} aria-hidden="true">
          {member.photo
            ? <img src={member.photo} alt="" width="150" height="200" loading="lazy"/>
            : <UserRound size={40} strokeWidth={1.2}/>}
        </div>
        <div className={styles.details}>
          <Name>{primaryName}
            {secondName && <span lang={english ? "ko" : "en"}>{secondName}</span>}
          </Name>
          {(role || year) && !member.outcome && <p className={styles.role}>{[role, year].filter(Boolean).join(" · ")}</p>}
          {member.department && <p>{t(member.department)}</p>}
          {member.outcome && <p className={styles.role}>{t(member.outcome)}</p>}
          {member.lastActiveYear && <p>{english ? "Active through " + member.lastActiveYear : "활동 기간 · ~" + member.lastActiveYear}</p>}
          {(member.alumni || member.employer) && <p>{t("현재 소속")}{member.employer ? " · " + t(member.employer) : ""}</p>}
          {member.graduationYear && <p>{english ? "Class of " + member.graduationYear : member.graduationYear + "년 졸업"}</p>}
          {member.education && <p className={styles.multiline}>{member.education}</p>}
          {member.topic && <p>{t(member.topic)}</p>}
          {member.bio && <p className={styles.multiline}>{t(member.bio)}</p>}
          {entry.name==="Jan" && <a href={janProfile.scholar} target="_blank" rel="noopener noreferrer" className={paperStyle.scholar}>Google Scholar ↗</a>}
          {member.email && <div className={styles.email}><EmailLink email={member.email}/></div>}
        </div>
        <MemberPublications name={member.name} english={english}/>
      </li>;
    })}
  </ul>;
}

