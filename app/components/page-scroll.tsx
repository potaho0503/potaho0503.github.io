"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, type ComponentProps } from "react";

function pageTop() {
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
}

export function usePageScroll(pathname: string) {
  const destination = useRef<string | null>(null);

  useLayoutEffect(() => {
    const hash = location.hash;
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const paper = pathname === "/people/professor" && /^#papers?-/.test(hash);
    const member = (pathname === "/people/students" || pathname === "/people/alumni") && hash.startsWith("#member-");
    if ((!paper && !member) || location.pathname !== pathname || navigation?.type !== "navigate") return;
    let targetId: string;
    try { targetId = decodeURIComponent(hash.slice(1)); }
    catch { return; }
    const listeners = new AbortController();
    const cancel = () => listeners.abort();
    const options = { passive: true, signal: listeners.signal };
    for (const name of ["pointerdown", "touchstart", "wheel", "keydown", "popstate", "pagehide"]) {
      window.addEventListener(name, cancel, options);
    }
    // WebKit can position a fragment before profile cards or long paper titles finish layout.
    function align() {
      void document.fonts.ready.then(() => requestAnimationFrame(() => {
        if (!listeners.signal.aborted && location.hash === hash && location.pathname === pathname) {
          document.getElementById(targetId)?.scrollIntoView({ block: "start", behavior: "instant" });
        }
        cancel();
      }));
    }
    if (document.readyState === "complete") align();
    else window.addEventListener("load", align, { once: true, signal: listeners.signal });
    return cancel;
  }, [pathname]);

  useLayoutEffect(() => {
    function remember(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      destination.current = link && link.origin === location.origin && !link.hash &&
        (!link.target || link.target === "_self") && !link.hasAttribute("download") &&
        link.pathname !== location.pathname ? link.pathname : null;
    }
    function forget() { destination.current = null; }

    // Record ordinary page visits before the router consumes the link click.
    document.addEventListener("click", remember, true);
    window.addEventListener("popstate", forget);
    return () => {
      document.removeEventListener("click", remember, true);
      window.removeEventListener("popstate", forget);
    };
  }, []);

  useLayoutEffect(() => {
    if (destination.current === pathname) pageTop();
    destination.current = null;
  }, [pathname]);
}

export function MenuLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href" | "scroll" | "onNavigate"> & {href: string}) {
  return <Link {...props} href={href} scroll={href.includes("#")} onNavigate={event => {
    if (!href.includes("#") && href === location.pathname + location.search) {
      if (!location.hash) event.preventDefault();
      pageTop();
    }
  }}/>;
}
