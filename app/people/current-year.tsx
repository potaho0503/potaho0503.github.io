"use client";

import { useEffect, useState } from "react";
import { koreaYear } from "../../lib/korea-year";
import { useTranslator } from "../components/language-context";

/** The page is static, so the year is corrected in the browser without a rebuild. */
export function CurrentYear({builtYear}: {builtYear: number}) {
  const [year, setYear] = useState(builtYear);
  useEffect(() => setYear(koreaYear()), []);
  return <>{useTranslator().language === "en" ? String(year) : `${year}년`}</>;
}
