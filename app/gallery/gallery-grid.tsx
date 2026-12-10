"use client";

import { useEffect, useRef, useState } from "react";
import { X, ZoomIn } from "lucide-react";

type GalleryItem = {
  id: string;
  title: string;
  description: string | null;
  year: number | null;
  event_date: string | null;
  url: string | null;
  image_url: string | null;
};

function displayDate(item: GalleryItem) {
  if (item.event_date) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(item.event_date);
    if (match) return `${match[1]}.${match[2]}.${match[3]}`;
  }
  return item.year ? String(item.year) : "";
}

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [selected]);

  if (!items.length) return <div className="card-lab p-8 text-[var(--muted)]">아직 Add된 항목이 없습니다.</div>;

  return <>
    <div className="grid gap-5 md:grid-cols-2">
      {items.map(item => <article key={item.id} className="card-lab overflow-hidden p-7">
        {item.image_url && <button type="button" onClick={() => setSelected(item)} className="group relative mb-5 block w-full cursor-zoom-in overflow-hidden rounded-[var(--radius-control)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-800" aria-label={`${item.title} Photo 크게 View`}>
          <img src={item.image_url} alt={item.title} loading="lazy" className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
          <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-[var(--radius-control)] bg-slate-950/75 px-3 py-2 text-xs font-medium text-white"><ZoomIn size={16} /> 확대</span>
        </button>}
        {displayDate(item) && <p className="eyebrow"><time dateTime={item.event_date ?? String(item.year)}>{displayDate(item)}</time></p>}
        <h2 className="mt-2 text-xl font-semibold">{item.title}</h2>
        {item.description && <p className="prose-lab mt-3 whitespace-pre-line">{item.description}</p>}
        {item.url && <a href={item.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-medium text-[var(--ink)] hover:underline">More information</a>}
      </article>)}
    </div>
    {selected?.image_url && <div role="presentation" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 sm:p-8" onMouseDown={e => { if (e.target === e.currentTarget) setSelected(null); }}>
      <div role="dialog" aria-modal="true" aria-label={`${selected.title} Photo 확대`} className="relative flex max-h-full w-full max-w-6xl flex-col items-center">
        <button ref={closeButton} type="button" onClick={() => setSelected(null)} className="absolute right-1 top-1 z-10 rounded-full bg-black/75 p-3 text-white hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-white" aria-label="확대 View 닫기"><X size={22}/></button>
        <img src={selected.image_url} alt={selected.title} className="max-h-[78vh] max-w-full rounded-[var(--radius-control)] object-contain" />
        <div className="mt-4 max-w-3xl text-center text-white"><p className="font-semibold">{selected.title}</p>{displayDate(selected) && <p className="mt-1 text-sm text-slate-300">{displayDate(selected)}</p>}<p className="mt-2 text-xs text-slate-300">ESC 키 또는 배경을 클릭하면 닫힙니다.</p></div>
      </div>
    </div>}
  </>;
}
