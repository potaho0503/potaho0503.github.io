import messages from "../content/interface-languages.json";

export type Language = "ko" | "en";
export function translator(language: Language) {
  const entries: Record<string, string> = messages[language];
  return Object.assign((text: string) => Object.hasOwn(entries, text) ? entries[text] : text, {language});
}
