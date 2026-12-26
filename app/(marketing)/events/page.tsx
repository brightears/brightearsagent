import type { Metadata } from "next";
import { AgencyServicePage } from "@/components/agency-service-page";
import { getRequestLocale } from "@/lib/i18n/server";
import { languageMeta, pageMeta } from "@/lib/marketing/site";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const th = locale === "th";
  return languageMeta(
    pageMeta(
      th ? "ดีเจสำหรับงานอีเวนต์ ปาร์ตี้ และงานเปิดตัวในประเทศไทย — Bright Ears" : "DJs for events, parties & launches in Thailand — Bright Ears",
      th ? "จองดีเจสำหรับงานบริษัท งานเลี้ยงรับรอง งานเปิดตัว และปาร์ตี้ส่วนตัวในประเทศไทย เราตกลงศิลปิน เวลาแสดง และอุปกรณ์กับคุณหรือแพลนเนอร์ ทีมของเราอยู่ในกรุงเทพฯ" : "Book DJs for company events, receptions, launches and private parties in Thailand. We agree artists, set times and equipment with you or your planner. Based in Bangkok.",
    ),
    "/events",
    locale,
  );
}

export default async function EventsPage() {
  return <AgencyServicePage kind="events" th={(await getRequestLocale()) === "th"}/>;
}
