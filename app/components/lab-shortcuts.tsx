
import { getTranslator } from "../../lib/request-language";
import Link from "next/link";
import styles from "./lab-shortcuts.module.css";

const shortcuts = [
  { label: "연구 분야", href: "/research", art: <>
    <path d="m4.5 15 15.5-8 15.5 8L20 23z"/>
    <path d="m5 21 15 8 15-8m-30 6 15 8 15-8"/>
  </> },
  { label: "연구과제", href: "/projects", art: <>
    <path d="M5 27V11.5A2.5 2.5 0 0 1 7.5 9h8l4 4h12a2.5 2.5 0 0 1 2.5 2.5V17"/>
    <path d="M5 29V18h30l-2 11a3 3 0 0 1-3 2.5H8A3 3 0 0 1 5 29Z"/>
  </> },
  { label: "연구장비", href: "/equipment", art: <>
    <path d="M5 27v-3l4-2h20l5 2v3m-21 3h12"/>
    <circle cx="9" cy="29.5" r="3.6"/><circle cx="29.5" cy="29.5" r="3.6"/>
    <path d="m16 22 8-12 6-1.5m-7 3-4-2.5m-3-1.5 6-2 2 3-6 2z"/>
    <path d="M12 21V9m-2 0h4" strokeWidth="1.5"/>
  </> },
  { label: "논문", href: "/research/publications", art: <>
    <path d="M10 6.5h14l7 7v19H10a2 2 0 0 1-2-2v-22a2 2 0 0 1 2-2Zm13 1V15h7"/>
    <path d="M14 20.5h10m-10 5h8"/>
  </> },
  { label: "구성원", href: "/people/students", art: <>
    <circle cx="16" cy="13.5" r="5.5"/>
    <path d="M5 31v-2c0-4.5 4.6-8 11-8s11 3.5 11 8v2m-1.5-22a5.3 5.3 0 0 1 0 10.3M29 22c4 1.4 6 4 6 7.5V31"/>
  </> },
  { label: "오시는 길", href: "/contact", art: <>
    <path d="M30.5 16.5C30.5 23.5 20 33 20 33S9.5 23.5 9.5 16.5a10.5 10.5 0 1 1 21 0Z"/>
    <circle cx="20" cy="16.4" r="3.6"/>
  </> },
];

export async function LabShortcuts() {
  const t = await getTranslator();

  return (
    <nav className={`container-lab ${styles.section}`} id="lab-shortcuts-heading" aria-label={t("주요 메뉴")}>
      <ul className={styles.links}>
        {shortcuts.map(({ label, href, art }, index) => (
          <li key={href}>
            <Link className={styles.link} href={href}>
              <span className={styles.face}>
                <svg className={styles.tile} viewBox="0 0 80 80" aria-hidden="true" focusable="false">
                  <path d="M40 .75C55.7 .75 63.6 .75 69.3 4.2a19 19 0 0 1 6.5 6.5c3.45 5.7 3.45 13.6 3.45 29.3s0 23.6-3.45 29.3a19 19 0 0 1-6.5 6.5c-5.7 3.45-13.6 3.45-29.3 3.45s-23.6 0-29.3-3.45a19 19 0 0 1-6.5-6.5C.75 63.6.75 55.7.75 40s0-23.6 3.45-29.3a19 19 0 0 1 6.5-6.5C16.4.75 24.3.75 40 .75Z" vectorEffect="non-scaling-stroke"/>
                </svg>
                <svg className={styles.symbol} viewBox="0 0 40 40" width="36" height="36" fill="none" stroke={`url(#shortcut-ink-${index}) currentColor`} strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true" focusable="false">
                  <defs>
                    <linearGradient id={`shortcut-ink-${index}`} gradientUnits="userSpaceOnUse" x1="8" y1="32" x2="32" y2="8">
                      <stop stopColor="var(--line-gold, currentColor)"/>
                      <stop offset=".34" stopColor="var(--line-coral, currentColor)"/>
                      <stop offset=".66" stopColor="var(--line-pink, currentColor)"/>
                      <stop offset="1" stopColor="var(--line-violet, currentColor)"/>
                    </linearGradient>
                  </defs>
                  {art}
                </svg>
              </span>
              <span className={styles.label}>{t(label)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
