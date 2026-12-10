"use client";
import { useTranslator } from "../components/language-context";

import { useEffect, useRef } from "react";

export function ChameleonFilm() {
  const t = useTranslator();

  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const update = () => {
      if (visible && !document.hidden && !preference.matches) void video.play().catch(() => {});
      else video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }, {threshold:.25});
    observer.observe(video); preference.addEventListener("change",update); document.addEventListener("visibilitychange",update);
    return () => { observer.disconnect(); video.pause(); preference.removeEventListener("change",update); document.removeEventListener("visibilitychange",update); };
  }, []);
  return <video ref={ref} muted loop playsInline preload="none" poster="/images/research/chameleon-field.webp" width="960" height="540" aria-label={t("야외 시험에서 카멜레온이 포장면을 따라 주행하는 장면")}>
    <source src="/images/research/chameleon-run.mp4" type="video/mp4"/>
  </video>;
}
