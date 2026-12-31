"use client";

import { useLayoutEffect, useRef, type PointerEvent, type ReactNode } from "react";
import styles from "./section-tabs.module.css";

type Props = { label: string; children: ReactNode; links?: boolean; compact?: boolean; anchors?: boolean; followActiveOnTouch?: boolean };
const selection = ':scope > [aria-pressed="true"], :scope > [aria-current]';
type Point = { x: number; y: number };
type Slot = { left: number; top: number; width: number; height: number; center: number };

export function SectionTabs({ label, children, links = false, compact = false, anchors = false, followActiveOnTouch = false }: Props) {
  const bar = useRef<HTMLElement>(null);
  const pointer = useRef<Point | null>(null);
  const pressed = useRef<HTMLElement | null>(null);
  const slots = useRef<Slot[]>([]);
  const holding = useRef(false);

  function positionIndicator() {
    const root = bar.current;
    if (!root) return;
    const point = pointer.current;
    const mobileFollow = followActiveOnTouch && window.matchMedia("(max-width: 960px)").matches;
    if (point && slots.current.length && (!mobileFollow || holding.current)) {
      const bounds = root.getBoundingClientRect();
      const scale = bounds.width / root.offsetWidth || 1;
      const x = (point.x - bounds.left) / scale + root.scrollLeft;
      const y = (point.y - bounds.top) / scale + root.scrollTop;
      const rowTop = slots.current.reduce((near, slot) =>
        Math.abs(y - slot.top - slot.height / 2) < Math.abs(y - near.top - near.height / 2) ? slot : near
      ).top;
      const row = slots.current.filter(slot => slot.top === rowTop);
      const i = row.findIndex(slot => slot.center >= x);
      const right = row[i < 0 ? row.length - 1 : i];
      const left = row[i < 0 ? row.length - 1 : Math.max(0, i - 1)];
      const fraction = left === right ? 0 : (x - left.center) / (right.center - left.center);
      if (holding.current) {
        const closest = Math.abs(x - left.center) <= Math.abs(x - right.center) ? left : right;
        const target = root.children[slots.current.indexOf(closest)];
        const previous = root.querySelector("[data-touch-preview]");
        if (target !== previous) {
          previous?.removeAttribute("data-touch-preview");
          target?.setAttribute("data-touch-preview", "");
        }
      }
      show(left.left + (right.left - left.left) * fraction, rowTop,
        left.width + (right.width - left.width) * fraction, left.height + (right.height - left.height) * fraction);
      return;
    }
    const target = mobileFollow && !holding.current ? root.querySelector<HTMLElement>(selection) : pressed.current?.parentElement === root ? pressed.current :
      root.querySelector<HTMLElement>(":scope > :focus-visible") ?? root.querySelector<HTMLElement>(selection);
    if (target) show(target.offsetLeft, target.offsetTop, target.offsetWidth, target.offsetHeight);
    else root.removeAttribute("data-marked");

    function show(x: number, y: number, width: number, height: number) {
      const style = root!.style;
      style.setProperty("--tab-x", x + "px");
      style.setProperty("--tab-y", y + "px");
      style.setProperty("--tab-width", width + "px");
      style.setProperty("--tab-height", height + "px");
      root!.setAttribute("data-marked", "");
    }
  }

  useLayoutEffect(() => {
    const root = bar.current;
    if (!root) return;
    function measure() {
      slots.current = Array.from(root!.children, child => {
        const {offsetLeft:left, offsetTop:top, offsetWidth:width, offsetHeight:height} = child as HTMLElement;
        return {left, top, width, height, center:left + width / 2};
      });
      positionIndicator();
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    for (const child of root.children) observer.observe(child);
    return () => observer.disconnect();
  }, [children]);

  useLayoutEffect(() => {
    const root = bar.current;
    if (!anchors || !root) return;
    const pairs = Array.from(root.querySelectorAll<HTMLAnchorElement>("a[href^='#']"))
      .map(link => ({link, section:document.getElementById(decodeURIComponent(link.hash.slice(1))), landing:0}));
    const touchLayout = followActiveOnTouch ? window.matchMedia("(max-width: 960px)") : null;
    let lastFollowed: HTMLAnchorElement | null = null;
    let chosen: typeof pairs[number] | undefined;
    let frame = 0;
    // Sections near the end of the page may be unable to scroll up to the bar. Over the last
    // stretch of scrolling, lower the line they have to cross until the last one reaches it.
    function endOffset(edge: number) {
      const last = pairs.at(-1);
      if (!last?.section) return 0;
      const page = document.documentElement;
      const range = page.scrollHeight - window.innerHeight;
      const remaining = Math.max(0, range - window.scrollY);
      const short = last.section.getBoundingClientRect().top - remaining - Math.max(edge, last.landing + 2);
      if (short <= 0) return 0;
      return Math.ceil(short) * Math.max(0, 1 - Math.max(0, remaining - 1) / Math.min(short, Math.max(1, range)));
    }
    function sync() {
      frame = 0;
      const edge = root!.getBoundingClientRect().bottom + 24;
      const offset = endOffset(edge);
      const visible = pairs.filter(({section, landing}) => section && section.getBoundingClientRect().top <= Math.max(edge, landing + 2) + offset);
      const active = chosen ?? visible.at(-1) ?? pairs[0];
      for (const pair of pairs) {
        if (pair === active) pair.link.setAttribute("aria-current", "location");
        else pair.link.removeAttribute("aria-current");
      }
      if (touchLayout?.matches && active && active.link !== lastFollowed && !holding.current) {
        lastFollowed = active.link;
        if (root!.scrollWidth > root!.clientWidth) {
          root!.scrollLeft = active.link.offsetLeft + (active.link.offsetWidth - root!.clientWidth) / 2;
        }
      }
      positionIndicator();
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(sync); }
    // A clicked section stays marked until the reader scrolls, even if the page ends before it reaches the bar.
    function choose(event: Event) {
      const link = (event.target as Element).closest("a");
      chosen = pairs.find(pair => pair.link === link && pair.section);
      schedule();
    }
    function followHash() {
      chosen = pairs.find(pair => pair.section && pair.link.hash === window.location.hash);
      schedule();
    }
    function release() { if (chosen) { chosen = undefined; schedule(); } }
    const scrollInputs = ["wheel","touchmove","keydown","pointerdown"] as const;
    function measureLanding() {
      lastFollowed = null;
      const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      for (const pair of pairs) if (pair.section) {
        pair.landing = padding + (parseFloat(getComputedStyle(pair.section).scrollMarginTop) || 0);
      }
      schedule();
    }
    const resize = new ResizeObserver(measureLanding);
    resize.observe(root);
    measureLanding();
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("hashchange",followHash);
    root.addEventListener("click",choose);
    for (const type of scrollInputs) window.addEventListener(type,release,{passive:true});
    return () => {
      resize.disconnect();cancelAnimationFrame(frame);
      window.removeEventListener("scroll",schedule);window.removeEventListener("hashchange",followHash);
      root.removeEventListener("click",choose);
      for (const type of scrollInputs) window.removeEventListener(type,release);
    };
  }, [anchors,children,followActiveOnTouch]);

  useLayoutEffect(() => {
    const root = bar.current;
    if (!root) return;
    const element = root;
    let start: Point | null = null;
    let finger = -1;
    let delay = 0;
    let frame = 0;
    let lastFrame = 0;

    function clear() {
      window.clearTimeout(delay);
      cancelAnimationFrame(frame);
      start = null;
      holding.current = false;
      delete element.dataset.dragging;
      element.querySelector("[data-touch-preview]")?.removeAttribute("data-touch-preview");
      reset();
    }
    function edgeScroll(time: number) {
      const point = pointer.current;
      if (!holding.current || !point) return;
      const rect = element.getBoundingClientRect();
      const edge = Math.min(30, rect.width / 6);
      const step = Math.max(-1, Math.min(1,
        Math.min(0, point.x - rect.left - edge) / edge + Math.max(0, point.x - rect.right + edge) / edge));
      if (step && Math.abs(point.y - (rect.top + rect.height / 2)) <= rect.height / 2 + 12) {
        element.scrollLeft += step * Math.min(32, time - lastFrame) * .35;
        positionIndicator();
      }
      lastFrame = time;
      frame = requestAnimationFrame(edgeScroll);
    }
    function begin(event: TouchEvent) {
      clear();
      if (event.touches.length !== 1 || !(event.target instanceof Element)) return;
      const tab = event.target.closest("a,button");
      if (tab?.parentElement !== element) return;
      const touch = event.touches[0];
      finger = touch.identifier;
      start = {x:touch.clientX,y:touch.clientY};
      delay = window.setTimeout(() => {
        holding.current = true;
        pointer.current = start;
        element.dataset.dragging = "";
        positionIndicator();
        if (element.scrollWidth > element.clientWidth) {
          lastFrame = performance.now();
          frame = requestAnimationFrame(edgeScroll);
        }
      }, 260);
    }
    function move(event: TouchEvent) {
      const touch = event.touches[0];
      if (!start || event.touches.length !== 1 || touch.identifier !== finger) { clear(); return; }
      if (!holding.current) {
        if (Math.hypot(touch.clientX - start.x, touch.clientY - start.y) > 8) clear();
        return;
      }
      if (!event.cancelable) { clear(); return; }
      event.preventDefault();
      pointer.current = {x:touch.clientX,y:touch.clientY};
      positionIndicator();
    }
    function end(event: TouchEvent) {
      const touch = event.changedTouches[0];
      if (!holding.current || touch?.identifier !== finger) { clear(); return; }
      if (event.cancelable) event.preventDefault();
      const rect = element.getBoundingClientRect();
      const inside = touch.clientX >= rect.left && touch.clientX <= rect.right &&
        touch.clientY >= rect.top - 10 && touch.clientY <= rect.bottom + 10;
      const tabs = Array.from(element.querySelectorAll<HTMLElement>(":scope > a, :scope > button"));
      const distance = (tab: HTMLElement) => {
        const bounds = tab.getBoundingClientRect();
        return Math.hypot(touch.clientX - bounds.left - bounds.width / 2,
          touch.clientY - bounds.top - bounds.height / 2);
      };
      const target = inside && tabs.length ? tabs.reduce((near,tab) => distance(tab) < distance(near) ? tab : near) : null;
      clear();
      if (target && !target.matches(":disabled,[aria-disabled=true]")) {
        target.click();
      }
    }
    const context = (event: Event) => { if (start) event.preventDefault(); };
    element.addEventListener("touchstart", begin, {passive:true});
    element.addEventListener("touchmove", move, {passive:false});
    element.addEventListener("touchend", end, {passive:false});
    element.addEventListener("touchcancel", clear);
    element.addEventListener("contextmenu", context);
    window.addEventListener("blur", clear);
    return () => {
      clear();
      element.removeEventListener("touchstart", begin);
      element.removeEventListener("touchmove", move);
      element.removeEventListener("touchend", end);
      element.removeEventListener("touchcancel", clear);
      element.removeEventListener("contextmenu", context);
      window.removeEventListener("blur", clear);
    };
  }, []);

  function follow(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch" || event.buttons) return;
    pressed.current = null;
    pointer.current = {x:event.clientX, y:event.clientY};
    event.currentTarget.removeAttribute("data-returning");
    event.currentTarget.setAttribute("data-tracking", "");
    positionIndicator();
  }

  function reset() {
    pointer.current = null;
    pressed.current = null;
    bar.current?.removeAttribute("data-tracking");
    bar.current?.removeAttribute("data-returning");
    positionIndicator();
  }

  return (
    <nav ref={bar} role={links ? undefined : "group"} aria-label={label}
      className={[styles.bar, compact && styles.compact, anchors && styles.anchored, followActiveOnTouch && styles.followActive].filter(Boolean).join(" ")}
      onPointerEnter={follow} onPointerMove={follow} onPointerLeave={event => {
        if (event.pointerType === "touch") return;
        const wasTracking = pointer.current !== null;
        reset();
        if (wasTracking) event.currentTarget.setAttribute("data-returning", "");
      }} onPointerCancel={event => { if (event.pointerType !== "touch") reset(); }}
      onScroll={positionIndicator}
      onPointerDown={event => {
        if (event.button !== 0 || event.pointerType === "touch") return;
        const tab = (event.target as Element).closest<HTMLElement>("button,a");
        if (tab?.parentElement !== bar.current) return;
        pointer.current = null;
        pressed.current = tab;
        event.currentTarget.removeAttribute("data-returning");
        event.currentTarget.removeAttribute("data-tracking");
        positionIndicator();
      }}
      onKeyDownCapture={reset}
      onFocusCapture={event => { if (event.target.matches(":focus-visible")) reset(); }}
      onBlurCapture={() => requestAnimationFrame(positionIndicator)}
    >{children}</nav>
  );
}
