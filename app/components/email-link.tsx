"use client";

import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { useTranslator } from "./language-context";
import styles from "./email-link.module.css";

const ComposeContext = createContext<((email:string)=>void) | null>(null);

export function EmailLink({email, children}: {email:string; children?:ReactNode}) {
  const compose = useContext(ComposeContext);
  return <a href={"mailto:"+email} aria-haspopup="dialog" onClick={event=>{
    if (!compose || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || typeof HTMLDialogElement === "undefined") return;
    event.preventDefault(); compose(email);
  }}>{children ?? email}</a>;
}

export function EmailProvider({children}: {children:ReactNode}) {
  const [email,setEmail] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(()=>{ if(email) dialog.current?.showModal(); },[email]);
  const titleId = useId();
  const english = useTranslator().language === "en";
  const recipient = encodeURIComponent(email);
  const options = [
    [english ? "Default mail app" : "기본 메일 앱", "mailto:" + email],
    ["Gmail", "https://mail.google.com/mail/?view=cm&fs=1&to=" + recipient],
    [english ? "Naver Mail" : "네이버 메일", "https://mail.naver.com/write/popup?to=" + recipient],
  ];
  return <>
    <ComposeContext.Provider value={setEmail}>{children}</ComposeContext.Provider>
    <dialog ref={dialog} onClose={()=>setEmail("")} aria-labelledby={titleId} className={styles.dialog} onClick={event => {
      if (event.target === dialog.current) dialog.current.close();
    }}>
      <div className={styles.inner}>
        <div className={styles.head}><strong id={titleId}>{english ? "Compose email" : "메일 쓰기"}</strong>
          <button type="button" aria-label={english ? "Close" : "닫기"} onClick={()=>dialog.current?.close()}><X size={19}/></button></div>
        <span className={styles.recipient}>{email}</span>
        {options.map(([label,href],i)=><a key={label} href={href} target={i ? "_blank" : undefined} rel={i ? "noopener noreferrer" : undefined} onClick={()=>dialog.current?.close()}>
          {label}</a>)}
      </div>
    </dialog>
  </>;
}
