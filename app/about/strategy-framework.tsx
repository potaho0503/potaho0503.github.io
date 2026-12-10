import Link from "next/link";
import {ScanLine, Repeat2, MapPinned} from "lucide-react";
import {strategyContent} from "../../lib/strategy-content";
import styles from "./strategy-framework.module.css";

const icons=[ScanLine,Repeat2,MapPinned];
export function StrategyFramework({english}:{english:boolean}) {
  const {labels,purpose,vision,principles,goals}=strategyContent[english ? "en" : "ko"];
  return <div className={styles.framework}>
    <h3>{labels[0]}</h3><p className={styles.purpose}>{purpose}</p>
    <h3>{labels[1]}</h3><p className={styles.vision}>{vision}</p>
    <h3>{labels[2]}</h3><ul className={styles.principles}>{principles.map(({name,detail},i)=>{
      const Icon=icons[i];return <li key={name}><span><Icon size={26} strokeWidth={1.5} aria-hidden="true"/></span><div><strong>{name}</strong><p>{detail}</p></div></li>;
    })}</ul>
    <h3>{labels[3]}</h3>
    <div className={styles.goals}>{goals.map(goal=><section key={goal.name}><h4>{goal.name}</h4>
      <ul>{goal.tasks.map(task=><li key={task}>{task}</li>)}</ul><Link href={goal.href}>{goal.link}</Link></section>)}</div>
  </div>;
}
