import type { Metadata } from "next";
import { AgencyLandingPage } from "@/components/agency-landing-page";
import { NEW_YEARS_EVE } from "@/lib/agency/landing-pages";
import { getRequestLocale } from "@/lib/i18n/server";
import { pageMeta } from "@/lib/marketing/site";

export async function generateMetadata(): Promise<Metadata> {
  const th = (await getRequestLocale()) === "th";
  return {
    ...pageMeta(
      th ? "ดีเจ ดนตรีสด และพิธีกรคืนส่งท้ายปีเก่าในประเทศไทย — Bright Ears" : "New Year’s Eve DJs, live music & MCs in Thailand — Bright Ears",
      th ? "ดีเจ นักดนตรีสด และพิธีกรสำหรับงานเคาต์ดาวน์คืนส่งท้ายปีเก่าในโรงแรม รูฟท็อป และงานส่วนตัวในประเทศไทย พร้อมวิธีวางแผนค่ำคืนและข้อมูลที่ควรส่งให้เรา" : "DJs, live musicians and MCs for New Year’s Eve countdown parties at hotels, rooftops and private events in Thailand. How to plan the night and what to send us.",
    ),
    alternates: { canonical: "/events/new-years-eve" },
  };
}

export default async function NewYearsEvePage() {
  return <AgencyLandingPage config={NEW_YEARS_EVE} th={(await getRequestLocale()) === "th"}/>;
}
