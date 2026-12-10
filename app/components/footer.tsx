"use client";

import { campusDirectionsURL, labContact } from "../../lib/lab-contact";
import { SiteZoom } from "./site-zoom";
import { EmailLink } from "./email-link";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { useSelectedLayoutSegment } from "next/navigation";
import { useTranslator } from "./language-context";
import styles from "./footer.module.css";

export function Footer() {
  const t = useTranslator();
  const isContactPage = useSelectedLayoutSegment() === "contact";

  return (
    <footer id="site-footer" className={styles.footer}>
      <div className="container-lab">
        <div className={styles.main}>
          <div className={styles.affiliation}>
            <img className={styles.symbol} src="/images/institutions/gachon-symbol-reverse.png"
              alt={isContactPage ? t("가천대학교") : ""} width="101" height="80"/>
            {!isContactPage && <div>
              <p>{t("가천대학교 건설환경공학과")}</p>
              <address><a href={campusDirectionsURL} target="_blank" rel="noreferrer">{t(labContact.address)}</a></address>
              <div className={styles.contact}>
                <EmailLink email={labContact.email}/>
                <a href={`tel:${labContact.telephone}`}>{t(labContact.phoneLabel)}</a>
              </div>
            </div>}
          </div>
          <nav className={styles.external} aria-label={t("학교 및 학과")}>
            <a href="https://www.gachon.ac.kr/kor/index.do">{t("가천대학교")}</a>
            <a href="https://www.gachon.ac.kr/sites/kwcivil/index.do">{t("학과 홈페이지")}</a>
          </nav>
        </div>
        <div className={styles.bottom}>
          {!isContactPage && <nav aria-label={t("하단 메뉴")}>
            <Link href="/contact">{t("오시는 길")}</Link>
            <Link href="/research/resources">{t("연구 자료")}</Link>
            <Link href="/admin/publications">{t.language==="en"?"Publication admin":"논문 관리"}</Link>
          </nav>}
          <SiteZoom english={t.language==="en"}/>
          <a className={styles.top} href="#site-top" aria-label={t("맨 위로")}>
            <ArrowUp size={17} aria-hidden="true"/>
          </a>
        </div>
      </div>
    </footer>
  );
}
