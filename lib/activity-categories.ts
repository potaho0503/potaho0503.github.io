export const activityCategories = {
  conferences: "학술대회",
  workshops: "워크숍",
  fieldwork: "현장조사",
  events: "행사",
} as const;
export type ActivityCategory = keyof typeof activityCategories;
export function newsCategory(value: unknown): ActivityCategory | undefined {
  if (value === "gatherings") return "events";
  return typeof value === "string" && Object.hasOwn(activityCategories, value) ? value as ActivityCategory : undefined;
}
export function newsURL(category?: ActivityCategory) {
  return category ? "/news?category=" + category : "/news";
}
export const albumLimits = {files:40, photoBytes:20*1024*1024, batchBytes:100*1024*1024};
