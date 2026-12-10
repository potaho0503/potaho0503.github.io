import type { Project } from "./site-types";

export function projectHistory(projects: Project[]) {
  const latest = (period: string) => {
    const dates = Array.from(period.matchAll(/(\d{4})(?:[.-](\d{1,2}))?/g));
    const date = dates.at(-1);
    return date ? Number(date[1]) * 100 + Number(date[2] || 0) : 0;
  };
  return projects.filter(project => project.status !== "planned")
    .sort((a, b) => latest(b.year) - latest(a.year));
}

export function projectYearSpan(period:string) {
  const years=period.match(/\b\d{4}\b/g);
  if (!years?.length) return period;
  const start=years[0], end=years[years.length-1];
  return start===end ? start : start+"–"+end;
}
