import "server-only";
import data from "../content/site-content.json";
import type {SiteContent} from "./site-types";
export async function getSiteContent():Promise<SiteContent>{return data as SiteContent;}
