"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./join.module.css";

export function FaqList({children}: {children: ReactNode}) {
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // A page restored from the back/forward cache keeps its previous DOM.
    function onPageShow(event: PageTransitionEvent) {
      if (!event.persisted) return;
      list.current?.querySelectorAll<HTMLDetailsElement>("details[open]").forEach(question => {
        question.open = false;
      });
    }
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  return <div ref={list} className={styles.questions}>{children}</div>;
}
