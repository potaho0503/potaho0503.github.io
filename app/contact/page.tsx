import { EmailLink } from "../components/email-link";
import type { Metadata } from "next";
import { PageHeading } from "../components/page-heading";
import { CampusDirections } from "./campus-directions";
import { getTranslator } from "../../lib/request-language";
import { campusDirectionsURL, contactFields, labContact } from "../../lib/lab-contact";
import { isSupabaseConfigured, supabase } from "../../lib/supabase";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslator();
  return { title: t("오시는 길") };
}


export default async function ContactPage() {
  const t = await getTranslator();
  const record = isSupabaseConfigured
    ? (await supabase.from("lab_contact").select("lab_name,department,location,professor,email,phone,description").eq("id",1).maybeSingle()).data
    : null;
  const contact = contactFields(record);
  const telephone = contact.phone === labContact.phoneLabel ? labContact.telephone : contact.phone.replace(/[^+\d]/g,"");
  return <main>
    <PageHeading tag={contact.lab_name} title={t("오시는 길")}/>
    <div className="container-lab lab-contact">
      <section>
        <h2>{t(contact.department)}</h2><address><a href={contact.location === labContact.address ? campusDirectionsURL : "https://map.kakao.com/link/search/"+encodeURIComponent(contact.location)} target="_blank" rel="noreferrer">{t(contact.location)}</a></address>
        <p>{t("연구실")} · {t(labContact.labRoom)}</p>
        <p>{t("교수실")} · {t(labContact.office)}</p>
      </section>
      <section>
        <h2>{t("연락처")}</h2><p>{t(contact.professor)}</p>
        <EmailLink email={contact.email}/>
        <a href={"tel:"+telephone}>{t(contact.phone)}</a>
        {contact.description && <p>{t(contact.description)}</p>}
      </section>
    </div>
    <CampusDirections/>
  </main>;
}
