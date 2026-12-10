import Link from "next/link";
import { ArrowRight, Mail, Plus } from "lucide-react";
import { PageHeading } from "../components/page-heading";
import { EmailLink } from "../components/email-link";
import { labContact } from "../../lib/lab-contact";
import { getTranslator } from "../../lib/request-language";
import { FaqList } from "./faq-list";
import styles from "./join.module.css";

const admissionsUrl = "https://www.gachon.ac.kr/korean/10125/subview.do";

const copy = {
  ko: {
    heading: "학부연구생 · 석사·박사과정",
    introduction: "드론과 로봇, 비파괴검사와 AI로 교량의 손상을 살피는 연구를 함께합니다.",
    contact: "먼저 송호민 교수님께 이메일을 드린 후, 면담 일정을 조율해 주세요.",
    caption: "OO교 일대 드론 촬영",
    faq: "자주 묻는 질문",
    questions: [
      {
        question: "건설환경공학과와 다른 전공인데, 어떤 연구에 참여할 수 있나요?",
        answer: "로봇에 관심이 있다면 주행 제어나 센서 장착을, 전자·소프트웨어를 공부했다면 초음파 신호 분석이나 AI를 이용한 손상 분류를 해 볼 수 있습니다. 관심 있는 분야부터 같이 이야기해 봐요.",
        link: "연구 분야", href: "/research",
      },
      {
        question: "연구실에서는 주로 어떤 활동을 하나요?",
        answer: "교량에서 드론과 비파괴검사 장비로 데이터를 모으고, 연구실에서 분석합니다. 학회에서는 구두 발표를 하고 워크숍에서는 여러 대학 연구실의 학생들과 만나 서로의 연구를 소개합니다. 관심사가 맞는 팀원끼리 경진대회에도 참가합니다.",
        link: "연구실 활동", href: "/news",
      },
      {question:"연구실에서 어떤 장비와 도구를 쓰나요?", answer:"초음파 장비와 지표투과레이더(GPR)로 콘크리트 내부를 조사합니다. MATLAB과 3D 소프트웨어로 계측 결과를 분석하고, 코드 작성과 자료 정리에는 ChatGPT, Claude, Gemini도 자유롭게 활용합니다.", link:"연구 환경", href:"/about#environment"},
      {question:"박사후연구원도 지원할 수 있나요?", answer:"박사후연구원 자리는 송호민 교수님께 이메일로 문의해 주세요."},
      {id:"meeting", question:"첫 면담에는 무엇을 준비하면 되나요?", answer:"간단한 이력서 한 장이면 충분합니다. 연구 주제는 천천히 정해도 괜찮아요. 재미있었던 수업이나 연구실에 궁금한 점부터 편하게 이야기해 주세요."},
      {question:"장학금, 학생인건비, 연구수당은 어떻게 다른가요?", answer:"장학금은 대학원 장학제도에 따라 지원합니다. 학생인건비는 연구과제에 참여하는 학생에게 지급하는 인건비이고, 연구수당은 과제 기여도를 평가해 지급하는 인센티브입니다. 과정과 과제에 따라 지원 내용이 달라서, 자세한 내용은 면담 때 안내합니다.", link:"가천대학교 일반대학원 장학금 안내", href:"https://www.gachon.ac.kr/korean/3084/subview.do"},
    ],
    admissions: "대학원 모집요강", admissionsLink: "가천대학교 일반대학원 입학안내",
  },
  en: {
    heading: "Undergraduate, M.S. and Ph.D. research",
    introduction: "We use drones, robots, nondestructive testing and AI to study damage in bridges.",
    contact: "To arrange a meeting, please email Professor Homin Song.",
    caption: "A drone view of the bridge and its surroundings",
    faq: "Frequently asked questions",
    questions: [
      {question:"What could I work on if I study something other than civil and environmental engineering?", answer:"If you enjoy mechanics or robotics, you could work on robot navigation or sensor mounts. Electronics and signal processing are useful for interpreting ultrasound and radar measurements. Programming and statistics come into play when we combine sensor data to classify concrete damage. Tell us about a course or project you enjoyed when we meet.", link:"Research areas", href:"/research"},
      {
        question: "What do lab members usually do?",
        answer: "We collect data on bridges with drones and nondestructive testing equipment, then analyse it in the lab. We give talks at conferences, share ideas with students from other universities at workshops, and team up for competitions.",
        link: "Lab activities", href: "/news",
      },
      {question:"What equipment and software does the lab use?", answer:"We inspect concrete with ultrasound instruments and ground-penetrating radar (GPR), and analyse the results with MATLAB and 3D software. Members can also use ChatGPT, Claude and Gemini for coding and organising research data.", link:"Research environment", href:"/about#environment"},
      {question:"Are there postdoctoral openings?", answer:"Please email Professor Song to ask about current openings."},
      {id:"meeting", question:"What should I bring to a first meeting?", answer:"A one-page CV is plenty. You can decide on a research topic later. Tell us about a class you enjoyed, or bring a question about life in the lab."},
      {question:"How do scholarships, research pay and research incentives differ?", answer:"Graduate scholarships follow university criteria. Student researchers can receive pay for work on funded projects and may qualify for an incentive based on their contribution. The funding available depends on the programme and project. We can talk through the details when we meet.", link:"Gachon graduate scholarships (in Korean)", href:"https://www.gachon.ac.kr/korean/3084/subview.do"},
    ],
    admissions: "Graduate admissions", admissionsLink: "Gachon Graduate School admissions",
  },
};

export async function generateMetadata() {
  const t = await getTranslator();
  return {title:t("지원 안내")};
}

export default async function JoinPage() {
  const t = await getTranslator();
  const content = copy[t.language];
  return <main>
    <PageHeading title={t("지원 안내")} image="/images/campus/gachon-campus-exterior.webp"/>
    <div className={`container-lab ${styles.body}`}>
      <section className={styles.intro} aria-labelledby="positions">
        <div>
          <h2 id="positions">{content.heading}</h2>
          <p>{content.introduction}</p>
          <div className={styles.contact}>
            <p>{content.contact}</p>
            <EmailLink email={labContact.email}><Mail size={18} aria-hidden="true"/><span lang="en">E-mail</span><strong>{labContact.email}</strong></EmailLink>
          </div>
        </div>
        <figure>
          <img src="/images/activities/bridge-aerial-overview.webp" alt={content.caption}/>
          <figcaption>{content.caption}</figcaption>
        </figure>
      </section>
      <section className={styles.row} aria-labelledby="faq">
        <h2 id="faq">{content.faq}</h2>
        <FaqList>
          {content.questions.map(item => <details key={item.question} id={item.id}>
            <summary>{item.question}<Plus size={18} aria-hidden="true"/></summary>
            <div className={styles.answer}>
              <p>{item.answer}</p>
              {item.href && <Link href={item.href}>{item.link}<ArrowRight size={14} aria-hidden="true"/></Link>}
            </div>
          </details>)}
        </FaqList>
      </section>
      <section className={styles.row} id="admissions">
        <h2>{content.admissions}</h2>
        <a className={styles.admissions} href={admissionsUrl} target="_blank" rel="noreferrer">{content.admissionsLink}</a>
      </section>
    </div>
  </main>;
}
