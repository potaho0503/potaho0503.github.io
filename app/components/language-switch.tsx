"use client";
import {Globe2} from "lucide-react";
import {useTranslator} from "./language-context";
import styles from "./header-controls.module.css";
export function LanguageSwitch(){const en=useTranslator().language==="en";return <button className={styles.language} type="button" aria-label={en?"한국어로 전환":"Switch to English"} onClick={()=>{const path=location.pathname.replace(/^\/en(?=\/|$)/,"")||"/";location.assign((en?"":"/en")+path+location.search+location.hash);}}><Globe2 size={17}/><span>{en?"Kor":"Eng"}</span></button>;}
