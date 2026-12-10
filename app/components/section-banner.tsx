import Link from "next/link";
import { ChevronRight, House } from "lucide-react";
import { getTranslator } from "../../lib/request-language";
import styles from "./section-banner.module.css";

type Props = {
  title: string;
  description?: string;
  image?: string;
  wide?: boolean;
  position?: string;
  credit?: {ko: string; en: string};
};

export async function SectionBanner({ title, description, image, position = "50% 50%", credit, wide }: Props) {
  const t = await getTranslator();
  return (
    <header className={styles.banner} data-wide={wide} data-photo={image ? "true" : undefined}>
      {image && <div className={styles.photo} aria-hidden="true">
        <img src={image} alt="" style={{objectPosition: position}} decoding="async"/>
      </div>}
      <div className={`container-lab ${styles.inner}`}>
        <div className={styles.content}>
          <div className={styles.title}>
            <Link href="/" aria-label={t("홈")}><House size={17}/></Link>
            <ChevronRight size={13} aria-hidden="true"/>
            <h1>{t(title)}</h1>
          </div>
          {description && <p>{t(description)}</p>}
        </div>
      </div>
      {credit && <small className={styles.credit}>{t.language === "en" ? credit.en : credit.ko}</small>}
    </header>
  );
}
