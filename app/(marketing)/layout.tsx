import Link from "next/link";
import { BrightEarsLogo } from "@/components/ui";
import { LanguageSwitcher } from "@/components/language-switcher";
import { localizedPath } from "@/lib/i18n/routing";
import { getRequestLocale } from "@/lib/i18n/server";
import { AgencyMenu } from "@/components/agency-menu";
import { AddressLanguage } from "@/components/address-language";
import { AnchorHistory } from "@/components/anchor-history";
import styles from "./agency.module.css";
import { Manrope, Playfair_Display } from "next/font/google";
const sans = Manrope({ subsets: ["latin"], variable: "--agency-sans", display: "swap" });
const serif = Playfair_Display({ subsets: ["latin"], style: ["normal", "italic"], variable: "--agency-serif", display: "swap" });

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const locale = await getRequestLocale();
  const th = locale === "th";
  const l = (href: string) => localizedPath(href, locale);
  const links = [{ href: l("/venues"), label: th ? "สำหรับสถานที่" : "For venues" }, { href: l("/events"), label: th ? "สำหรับอีเวนต์" : "For events" }, { href: l("/artists"), label: th ? "ดีเจ" : "The roster" }, { href: l("/acts"), label: th ? "ดนตรีสด" : "Live acts" }, { href: l("/#your-space"), label: th ? "พื้นที่ของคุณ" : "Your space" }];
  return <div className={`${styles.shell} ${sans.variable} ${serif.variable}`}>
    <AnchorHistory />
    <AddressLanguage />
    <a className={styles.skip} href="#main-content">{th ? "ข้ามไปเนื้อหา" : "Skip to content"}</a>
    <header className={styles.header}><div className={styles.headerInner}>
      <Link href={l("/")} className={styles.wordmark} aria-label="Bright Ears home"><BrightEarsLogo size={44} /><span>bright ears<span className={styles.brandDot}>.</span></span></Link>
      <nav className={styles.desktopNav} aria-label={th ? "เมนูหลัก" : "Main navigation"}>{links.map(link => <Link key={link.href} href={link.href}>{link.label}</Link>)}<LanguageSwitcher compact /><Link href={l("/#brief")} className={styles.navCta}>{th ? "คุยกับเรา" : "Let’s talk"}<span aria-hidden>↗︎</span></Link></nav>
      <AgencyMenu links={links} th={th} />
    </div></header>
    <main id="main-content" className={styles.main}>{children}</main>
    <footer className={styles.footer}>
      <div className={styles.footerTop}><Link href={l("/")} className={styles.wordmark}><BrightEarsLogo size={32} /><span>bright ears.</span></Link><p>{th ? "ดนตรีที่ใช่ สำหรับสถานที่ของคุณ" : "Good company. Better music."}</p><a href="mailto:info@brightears.io">info@brightears.io <span aria-hidden>↗︎</span></a></div>
      <div className={styles.footerBig} aria-hidden="true">ALL EARS<span>↗︎</span></div>
      <div className={styles.footerBottom}><span>© {new Date().getFullYear()} Bright Ears Co., Ltd. · Bangkok</span><nav aria-label={th ? "ลิงก์เพิ่มเติม" : "Additional links"}><a href="https://instagram.com/brightearsgroup">Instagram ↗︎</a><Link href={l("/events/weddings")}>{th ? "งานแต่งงาน" : "Weddings"}</Link><Link href={l("/events/corporate")}>{th ? "งานบริษัท" : "Corporate events"}</Link><Link href={l("/events/private-parties")}>{th ? "ปาร์ตี้ส่วนตัว" : "Private parties"}</Link><Link href={l("/venues/residencies")}>{th ? "ดีเจประจำ" : "DJ residencies"}</Link><Link href={l("/music-concept")}>{th ? "แนวดนตรีสำหรับสถานที่" : "Music concept"}</Link><Link href={l("/acts/saxophone")}>{th ? "นักแซกโซโฟน" : "Saxophonists"}</Link><Link href={l("/events/new-years-eve")}>{th ? "คืนส่งท้ายปีเก่า" : "New Year’s Eve"}</Link><Link href={l("/join")}>{th ? "สมัครเป็นศิลปิน" : "Play with us"}</Link><Link href={l("/refer")}>{th ? "แนะนำร้าน รับ 5%" : "Refer a venue, earn 5%"}</Link><a href={`https://agency.brightears.io/${th?"th":"en"}/venue-portal`}>{th ? "เข้าสู่ระบบสถานที่" : "Venue access"}</a><a href={`https://agency.brightears.io/${th?"th":"en"}/dj-portal`}>{th?"เข้าสู่ระบบดีเจ":"DJ access"}</a><Link href={l("/discover")}>{th ? "ค้นหางานสำหรับดีเจ" : "Discovery for DJs"}</Link><Link href={l("/assistant")}>{th ? "บัญชีผู้ช่วยเดิม" : "Assistant accounts"}</Link><Link href={l("/privacy")}>{th ? "ความเป็นส่วนตัว" : "Privacy"}</Link><Link href={l("/terms")}>{th ? "ข้อกำหนด" : "Terms"}</Link></nav></div>
    </footer>
  </div>;
}
