"use client";
import { createContext, useContext, type ReactNode } from "react";
import { translator, type Language } from "../../lib/language";

const CurrentLanguage = createContext<Language>("ko");

export function LanguageProvider({value, children}: {value: Language; children: ReactNode}) {
  return <CurrentLanguage.Provider value={value}>{children}</CurrentLanguage.Provider>;
}

export function useTranslator() {
  return translator(useContext(CurrentLanguage));
}
