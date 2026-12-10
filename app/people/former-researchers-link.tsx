"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import styles from "./students/members.module.css";

export function FormerResearchersLink({memberIds}: {memberIds: string[]}) {
  const router = useRouter();
  useEffect(() => {
    // Old English and Korean profile links shared this route.
    function followProfile() {
      const hash = location.hash;
      if (memberIds.some(id => hash === "#member-" + encodeURIComponent(id))) {
        router.replace("/people/students" + hash);
      }
    }
    followProfile();
    window.addEventListener("hashchange", followProfile);
    return () => window.removeEventListener("hashchange", followProfile);
  }, [memberIds, router]);

  return <Link className={styles.formerLink} href="/people/students#former-researchers">Former researchers <span aria-hidden="true">→</span></Link>;
}
