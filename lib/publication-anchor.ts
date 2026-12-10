export function publicationAnchor(title: string) {
  return "paper-" + title.trim().normalize("NFC").toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
}
