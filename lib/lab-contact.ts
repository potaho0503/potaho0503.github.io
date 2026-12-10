import { labNames } from "./lab-identity";

export const campusDirectionsURL = "https://map.kakao.com/link/to/" + encodeURIComponent("가천대학교 공과대학1") + ",37.45168264556687,127.1280960828716";

export const labContact = {
  email: "hominsong@gachon.ac.kr",
  telephone: "+82317505337",
  phoneLabel: "031-750-5337",
  address: "경기도 성남시 수정구 성남대로 1342 (13120)",
  labRoom: "공과대학1 317호",
  office: "공과대학1 505C",
} as const;

const defaults = {
  lab_name: labNames.en,
  department: "가천대학교 건설환경공학과",
  location: labContact.address,
  professor: "송호민 교수",
  email: labContact.email,
  phone: labContact.phoneLabel,
  description: "",
};

// The original contact form shipped with sample values. Keep later edits to individual fields.
const originalSample: Record<keyof typeof defaults, string> = {
  lab_name: "Songs Research Group", department: "Civil Engineering", location: "gachon university",
  professor: "송호민", email: "gachon@gmail.com", phone: "01012345678", description: "asdfdasfdasf",
};

export function contactFields(record?: Partial<Record<keyof typeof defaults, string | null>> | null) {
  const result: Record<keyof typeof defaults, string> = {...defaults};
  for (const key of Object.keys(defaults) as (keyof typeof defaults)[]) {
    const value = record?.[key]?.trim();
    if (key === "lab_name" && value === "Song Research Group") continue;
    if (value && value !== originalSample[key]) result[key] = value;
  }
  return result;
}
