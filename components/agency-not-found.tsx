import type { Metadata } from "next";
import Link from "next/link";
import { localizedPath } from "@/lib/i18n/routing";
import { getRequestLocale } from "@/lib/i18n/server";
import services from "@/app/(marketing)/services.module.css";
import styles from "./agency-not-found.module.css";

const COPY = {
  title: { en: "Page not found", th: "ไม่พบหน้านี้" },
  heading: { en: ["This page", "isn’t here."], th: ["ไม่พบ", "หน้านี้"] },
  body: {
    en: "The link may be old, or there may be a typo in the address. Try one of these pages.",
    th: "ลิงก์อาจเก่าแล้ว หรือที่อยู่เว็บอาจพิมพ์ผิด ลองดูหน้าเหล่านี้",
  },
  links: [
    { href: "/venues", label: { en: "For venues", th: "สำหรับสถานที่" }, text: { en: "Resident and guest DJs for hotels, bars and restaurants", th: "ดีเจประจำและดีเจรับเชิญสำหรับโรงแรม บาร์ และร้านอาหาร" } },
    { href: "/events", label: { en: "For events", th: "สำหรับอีเวนต์" }, text: { en: "Music for weddings, company events and private parties", th: "ดนตรีสำหรับงานแต่งงาน งานบริษัท และปาร์ตี้ส่วนตัว" } },
    { href: "/artists", label: { en: "The roster", th: "ดีเจ" }, text: { en: "Our DJs, with photos and the music they play", th: "ดีเจของเรา พร้อมรูปภาพและแนวเพลงที่เล่น" } },
    { href: "/acts", label: { en: "Live acts", th: "ดนตรีสด" }, text: { en: "Live musicians, alone or alongside a DJ", th: "นักดนตรีสด แสดงเดี่ยวหรือเล่นร่วมกับดีเจ" } },
  ],
  home: { en: "Go to the front page", th: "กลับหน้าหลัก" },
  contact: { en: "Tell us what you are looking for", th: "บอกเราว่าคุณกำลังมองหาอะไร" },
} as const;

export async function notFoundMetadata(): Promise<Metadata> {
  return { title: `${COPY.title[await getRequestLocale()]} — Bright Ears` };
}

/**
 * Shown for every address the site does not know, and for artists, press kits
 * and upload links that are gone. The agency layout goes around it, so the menu
 * and the footer (venue access, DJ access, assistant accounts) are there too.
 */
export async function AgencyNotFound() {
  const locale = await getRequestLocale();
  const [first, second] = COPY.heading[locale];
  return (
    <div className={`${services.page} ${styles.page}`}>
      <div className={styles.intro}>
        <p className={services.eyebrow}>404</p>
        <h1>{first} <em>{second}</em></h1>
        <p className={services.intro}>{COPY.body[locale]}</p>
      </div>
      <ul className={styles.links}>
        {COPY.links.map(link => (
          <li key={link.href}>
            <Link href={localizedPath(link.href, locale)}>
              <strong>{link.label[locale]}</strong>
              <span>{link.text[locale]}</span>
              <i aria-hidden="true">↗︎</i>
            </Link>
          </li>
        ))}
      </ul>
      <p className={styles.exits}>
        <Link href={localizedPath("/", locale)}>{COPY.home[locale]} <span aria-hidden="true">↗︎</span></Link>
        <Link href={localizedPath("/#brief", locale)}>{COPY.contact[locale]} <span aria-hidden="true">↗︎</span></Link>
      </p>
    </div>
  );
}
