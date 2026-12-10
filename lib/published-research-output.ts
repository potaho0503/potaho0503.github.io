export function isPublishedResearchOutput(item: {id:string;title:string}) {
  return item.id !== "f4fb6c67-f991-443f-a832-f3feee9d7d9b" || item.title.trim() !== "3241324";
}
