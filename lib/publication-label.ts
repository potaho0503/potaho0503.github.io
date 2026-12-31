import type {PublicationStatus} from "./publications";

/** Every listed paper is published unless marked otherwise, so only an accepted paper gets a label. */
export function publicationLabel(status:PublicationStatus,english:boolean) {
  return status==="accepted" ? (english?"Forthcoming":"게재 예정") : "";
}
