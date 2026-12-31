import { getPeople, type Person } from "./content";

const academicRoles: Record<string, string> = {
  "박사후연구원": "Postdoc", "박사과정": "Ph.D. Student", "석·박사통합과정": "M.S./Ph.D. Student",
  "석사과정": "M.S. Student", "대학원생": "Graduate Student", "학부연구생": "B.S. Student",
};
const programLabels: Record<string, string> = {
  "B.S. Student": "학부연구생", "BS Student": "학부연구생",
  "Undergraduate Researcher": "학부연구생", "Undergraduate Student": "학부연구생",
  "Graduate Student": "대학원생", "M.S. Student": "석사과정", "Ph.D. Student": "박사과정",
  "Postdoctoral Researcher": "박사후연구원",
};
const civil = "건설환경공학과";
type RosterEntry = {name: string; englishName?: string; email?: string; role: string; year?: number; department?: string; photo?: string; employer?: string; graduationYear?: number; lastActiveYear?: number; outcome?: string; alumni?: boolean};
const undergraduateEmails: Record<string, string> = {
  "정근영":"jky006133@gachon.ac.kr", "신재인":"podongi0118@gmail.com", "박석훈":"shpark1712@gachon.ac.kr", "성민석":"sms2181@gachon.ac.kr",
};
const roster: RosterEntry[] = [
  {name:"Jan",email:"abdullahjan12373@gachon.ac.kr",role:"박사후연구원"},
  {name:"강준구",englishName:"Jungu Kang",email:"heyjun333@gachon.ac.kr",role:"석사과정",year:2,photo:"/images/people/jungu-kang.webp"},
  {name:"김현수",englishName:"Hyeonsu Kim",role:"석사과정",year:2,photo:"/images/people/hyeonsu-kim.png"},
  {name:"홍승호",email:"tmdgh0321@gachon.ac.kr",role:"학부연구생",year:4,photo:"/images/people/hong-seungho.png"},
  ...["정근영","신재인","박석훈","성민석","박은성"].map(name => ({
    name, email:undergraduateEmails[name], role:"학부연구생", year:3,
    photo:name === "신재인" ? "/images/people/shin-jaein.png" : undefined,
    department:name === "박은성" ? "소프트웨어학과" : civil,
  })),
  {name:"한기표", englishName:"Gipyo Han", employer:"대한이앤씨", graduationYear:2025, role:"학사·석사 졸업", department:"가천대학교 건설환경공학과", alumni:true, photo:"/images/people/kim-gipyo.png"},
  {name:"김영진", englishName:"Yeongjin Kim", role:"", department:"", alumni:true, outcome:"연구실 활동 후 취업", lastActiveYear:2025},
  {name:"김민겸", role:"", department:"", alumni:true, outcome:"연구실 활동 후 취업", lastActiveYear:2025},
  {name:"신희민", role:"", department:"", alumni:true, outcome:"연구실 활동 후 취업", lastActiveYear:2026},
  {name:"이삭", role:"학부연구생", department:"", alumni:true, outcome:"학부연구생 활동 후 취업", employer:"Raion Robotics"},
];

function profileNames(name: string) {
  const pair = /^([^()]*[가-힣][^()]*)\s*\(([\p{Script=Latin}][\p{Script=Latin}\p{M}\s.'’-]+)\)$/u.exec(name.trim());
  return pair ? {name:pair[1].trim(), englishName:pair[2].trim()} : {name:name.trim()};
}

function profile(entry: RosterEntry, person?: Person) {
  const saved = person?.role?.trim();
  const alumni = person ? (person.person_type === "alumni" || person.member_status === "alumni") : Boolean(entry.alumni);
  const rosterRole = alumni === Boolean(entry.alumni) ? entry.role : "";
  const role = saved && !/^(student|재학생|학생)$/i.test(saved) ? (programLabels[saved] ?? saved) : rosterRole;
  const names = profileNames(person?.name || entry.name);
  return {...entry, name:names.name, englishName:names.englishName || entry.englishName,
    id:person?.id ?? entry.name, alumni, graduationYear:alumni ? entry.graduationYear ?? person?.graduation_year : undefined, role, academicRole:academicRoles[role] ?? role, education:person?.education?.trim(),
    department:entry.department ?? civil,
    year:!alumni && role === entry.role ? entry.year : undefined,
    photo:entry.name === "강준구" ? entry.photo : person?.photo_url?.trim() || entry.photo, topic:person?.research_topic, email:person?.email?.trim() || entry.email, bio:person?.bio,
  };
}

export async function getLabMembers() {
  const people = (await getPeople()).map(person =>
    profileNames(person.name).name === "김기표" ? {...person, name:"한기표"} : person
  );
  const members = [];
  const used = new Set<string>();
  for (const entry of roster) {
    const person = people.find(p => !used.has(p.id) && profileNames(p.name).name.toLowerCase() === entry.name.toLowerCase());
    if (person) used.add(person.id);
    if (person?.person_type === "professor" && person.member_status !== "alumni") continue;
    members.push(profile(entry,person));
  }
  for (const person of people) {
    if (!used.has(person.id) && (person.person_type === "student" || person.person_type === "alumni" || person.member_status === "alumni")) {
      members.push(profile({name:person.name,role:"",department:person.department},person));
    }
  }
  return members;
}
