import Image from "next/image";
import styles from "@/app/(marketing)/services.module.css";

/** Client logos the owner has cleared for the public site. */
export function AgencyClientStrip({ th }: { th: boolean }) {
  const c = (en: string, thai: string) => th ? thai : en;
  return <section className={styles.experience} aria-label={c("Our venue experience", "ประสบการณ์กับสถานที่")}>
    <p>{c("GOOD COMPANY TO KEEP", "ผู้คนและสถานที่ที่เราได้ร่วมงาน")}</p>
    <div><Image src="/agency/clients/nobu.png" alt="Nobu" width={150} height={58}/><Image src="/agency/clients/ledukaan.svg" alt="Le Du Kaan" width={110} height={58}/><Image src="/agency/clients/hilton.png" alt="Hilton" width={90} height={58}/><Image src="/agency/clients/abar.png" alt="ABar" width={130} height={58}/></div>
  </section>;
}
