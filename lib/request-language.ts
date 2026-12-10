import "server-only";
import {translator,type Language} from "./language";
export async function requestLanguage():Promise<Language>{return process.env.LAB_STATIC_LANGUAGE==="en"?"en":"ko";}
export async function getTranslator(){return translator(await requestLanguage());}
