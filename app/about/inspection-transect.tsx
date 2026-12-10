
import { getTranslator } from "../../lib/request-language";
import styles from "./about.module.css";

export async function InspectionTransect() {
  const t = await getTranslator();

  return <figure className={styles.transect} data-arrival>
    <svg viewBox="0 0 800 180" role="img" aria-labelledby="survey-title" preserveAspectRatio="xMidYMid meet">
      <title id="survey-title">{t("교량 점검 구상. 드론이 조사한 범위 안에서 선별한 지점으로 카멜레온이 이동한다.")}</title>
      <defs><pattern id="survey-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#dce9ec" strokeWidth=".8"/></pattern></defs>
      <rect width="800" height="180" fill="#f2f7f8"/><rect width="800" height="180" fill="url(#survey-grid)"/>
      <path d="M17 125H783V132H17Z M111 132H125V176H111Z M397 132H411V176H397Z M683 132H697V176H683Z" fill="#d1dde0" stroke="#8199a3" strokeWidth="1.5"/>
      <path d="M17 121H783" stroke="#778f9a" strokeWidth="2"/>
      <g><path d="M234 52L139 119H331Z" fill="#77c8c2" opacity=".25"/><path d="M139 119L234 52L331 119 M234 52V119" stroke="#439593" strokeDasharray="3 4" fill="none"/></g>
      <g transform="translate(234 38)" stroke="#214f65" strokeWidth="3" fill="#eff6f7" strokeLinejoin="round">
        <path d="M-11 2L-30 -6 M11 2L30 -6 M-9 6L-27 11 M9 6L27 11"/><ellipse cx="-30" cy="-7" rx="16" ry="3"/><ellipse cx="30" cy="-7" rx="16" ry="3"/><ellipse cx="-28" cy="11" rx="13" ry="2"/><ellipse cx="28" cy="11" rx="13" ry="2"/><rect x="-12" y="-2" width="24" height="12" rx="4" fill="#7395a3"/><rect x="-5" y="10" width="10" height="7" rx="2" fill="#214f65"/>
      </g>
      <g className={styles.target} stroke="#c27244" fill="none"><ellipse cx="281" cy="119" rx="23" ry="5"/><ellipse cx="281" cy="119" rx="9" ry="2.1"/><path d="M281 113V79H318" strokeDasharray="3 3"/></g>
      <path d="M606 115H312" stroke="#317d80" fill="none" strokeDasharray="6 5" strokeWidth="2"/><path d="M322 110L312 115L322 120" fill="none" stroke="#317d80" strokeWidth="2"/>
      <g className={styles.traveller}><g transform="translate(642 109)" stroke="#294d61" strokeWidth="2" strokeLinejoin="round">
        <path d="M-29 -11H12L22 -6V3H-29Z" fill="#90aeb7"/><path d="M-15 -11V-28H2V-11 M-7 -28V-36 M-13 -36H-1" fill="none"/><circle cx="-19" cy="4" r="8" fill="#375367"/><circle cx="13" cy="4" r="8" fill="#375367"/><path d="M-28 -3L-43 3H-52" fill="none"/><rect x="-54" y="1" width="12" height="5" fill="#83a2ab"/>
      </g></g>
      <g fill="#21465b" fontSize="14" fontWeight="600"><text x="294" y="38">{t("드론")}</text><text x="325" y="83">{t("정밀 계측 지점")}</text><text className={styles.movingName} x="672" y="106">{t("카멜레온")}</text></g>
    </svg>
    <figcaption>{t("드론과 카멜레온을 연계한 교량 바닥판 점검 구상")}</figcaption>
  </figure>;
}
