import type { Hero } from "../../lib/site-types";
import styles from "./home-hero.module.css";

export function HomeHero({title, fields, image, portraitImage, alt}: Hero) {
  return <div className={styles.hero}>
    <picture>
      <source media="(max-aspect-ratio: 4/5)" srcSet={portraitImage}/>
      <img src={image} alt={alt} fetchPriority="high"/>
    </picture>
    <div className={`container-lab ${styles.message}`}><h1>{title}</h1><p>{fields}</p></div>
  </div>;
}
