import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AgencyPromotionKit } from "@/components/agency-promotion-kit";
import { hasThaiBio } from "@/lib/agency/artist-search";
import { getAgencyRoster } from "@/lib/agency/roster";
import { localizedPath } from "@/lib/i18n/routing";
import { getRequestLocale } from "@/lib/i18n/server";
import { languageMeta } from "@/lib/marketing/site";
import styles from "@/components/agency-promotion-kit.module.css";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const [roster, locale] = await Promise.all([getAgencyRoster(), getRequestLocale()]);
  const artist = roster.find(item => item.id === id);
  const th = locale === "th";
  return languageMeta({
    title: artist ? `${artist.name} — ${th ? "ภาพและประวัติสำหรับประชาสัมพันธ์" : "Photo & bio kit"} — Bright Ears` : "Artist promotion kit — Bright Ears",
    description: th ? "ภาพ ประวัติ และลิงก์ดนตรีจากโปรไฟล์สาธารณะของศิลปินบน Bright Ears" : "Photo, biography and music links from this artist’s public Bright Ears profile.",
    ...(!artist ? { robots: { index: false, follow: true } } : {}),
  }, `/artists/${encodeURIComponent(id)}/kit`, locale, { translated: !!artist && hasThaiBio(artist) });
}

export default async function ArtistKitPage({ params }: Props) {
  const { id } = await params;
  const [roster, locale] = await Promise.all([getAgencyRoster(), getRequestLocale()]);
  const artist = roster.find(item => item.id === id);
  const th = locale === "th";
  if (!artist) {
    if (!roster.length) return <div className={styles.page}><h1 className={styles.unavailable}>{th ? "ข้อมูลศิลปินไม่พร้อมใช้งานชั่วคราว" : "Artist materials are temporarily unavailable."}</h1><p>{th ? "ลองอีกครั้ง หรือติดต่อทีม Bright Ears เพื่อขอข้อมูล" : "Please try again, or contact Bright Ears for the material you need."}</p><div className={styles.actions}><Link href={localizedPath("/artists", locale)}>{th ? "กลับไปดูดีเจ" : "Back to the roster"}</Link><a href="https://page.line.me/944grjuq">LINE ↗︎</a></div></div>;
    notFound();
  }
  return <AgencyPromotionKit key={`${artist.id}:${locale}`} artist={artist} th={th}/>;
}
