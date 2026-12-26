import type { Metadata } from "next";
import { AgencyServicePage } from "@/components/agency-service-page";
import { getRequestLocale } from "@/lib/i18n/server";
import { pageMeta } from "@/lib/marketing/site";

export async function generateMetadata(): Promise<Metadata> {
  const th = (await getRequestLocale()) === "th";
  return {
    ...pageMeta(
      th ? "ดีเจประจำสำหรับโรงแรม รูฟท็อป และบาร์ในกรุงเทพฯ — Bright Ears" : "Resident DJs for hotels, rooftops & bars in Bangkok — Bright Ears",
      th ? "ดีเจประจำและดีเจรับเชิญสำหรับโรงแรม รูฟท็อป บาร์ และร้านอาหารในประเทศไทย เราวางแนวดนตรีร่วมกับคุณ ดูแลตาราง และจัดหาดีเจแทน ทีมของเราอยู่ในกรุงเทพฯ" : "Resident and guest DJs for hotels, rooftops, bars and restaurants in Thailand. We set the music direction with you, run the schedule and arrange cover. Based in Bangkok.",
    ),
    alternates: { canonical: "/venues" },
  };
}

export default async function VenuesPage() {
  return <AgencyServicePage kind="venues" th={(await getRequestLocale()) === "th"}/>;
}
