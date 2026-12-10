import "server-only";
import {labActivities} from "./lab-activities";
export async function getActivityAlbums(english:boolean){return labActivities(english).sort((a,b)=>b.date.localeCompare(a.date));}
