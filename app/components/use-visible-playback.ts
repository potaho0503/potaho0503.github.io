"use client";
import { useEffect, useState, type RefObject } from "react";

export function useOnScreen(ref: RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    let onScreen = false;
    const update = () => setVisible(onScreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    observer.observe(ref.current);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [ref]);

  return visible;
}

export function useVisiblePlayback(ref: RefObject<HTMLElement | null>) {
  const visible = useOnScreen(ref);
  const [enabled, setEnabled] = useState(true);
  return {enabled, running: enabled && visible, toggle: () => setEnabled(value => !value)};
}
