import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ClipUploadForm } from "@/components/clip-upload-form";
import { clipCodeValid } from "@/lib/agency/clips";
import { getRequestLocale } from "@/lib/i18n/server";
import styles from "./clips.module.css";

// Private page for our DJs. Vinyl sends the link; nothing on the site links here,
// and it is not in the sitemap. robots.txt does not name it either: that file is
// public, and a crawler has to be able to read the noindex below.
export async function generateMetadata(): Promise<Metadata> {
  const th = (await getRequestLocale()) === "th";
  return {
    title: { absolute: th ? "ส่งคลิปและรูปภาพ — Bright Ears" : "Send your clips and photos — Bright Ears" },
    robots: { index: false, follow: false, noarchive: true }, referrer: "no-referrer",
  };
}

export default async function ClipsPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!clipCodeValid(code)) notFound();
  const locale = await getRequestLocale(), th = locale === "th";
  const c = (en: string, thai: string) => th ? thai : en;
  const iphone = /iPhone|iPad/.test((await headers()).get("user-agent") ?? "");
  const shots = [
    [c("You talking, 15 to 20 seconds.", "คุณพูดหน้ากล้อง 15 ถึง 20 วินาที"), c("Before the set, somewhere quiet, phone at eye level, in the language you like. Answer the question we sent you.", "ก่อนเริ่มเล่น ในที่เงียบ ๆ ถือโทรศัพท์ระดับสายตา พูดภาษาที่คุณถนัด ตอบคำถามที่เราส่งให้")],
    [c("You playing, one minute.", "คุณกำลังเล่น หนึ่งนาที"), c("Lean the phone against something beside the decks. Start before a mix and stop after it.", "วางโทรศัพท์พิงไว้ข้างเครื่องเล่น เริ่มถ่ายก่อนมิกซ์ และหยุดหลังมิกซ์เสร็จ")],
    [c("Your hands, 20 seconds.", "มือของคุณ 20 วินาที"), c("Close, on the mixer or the decks.", "ถ่ายใกล้ ๆ ที่มิกเซอร์หรือเครื่องเล่น")],
    [c("The place, 10 seconds.", "บรรยากาศสถานที่ 10 วินาที"), c("The view from the booth before it fills up, held still.", "มุมมองจากบูธก่อนคนเข้าเต็มร้าน ถือกล้องให้นิ่ง")],
  ];
  return <div className={styles.page} lang={locale}>
    <h1>{c("Send your clips and photos", "ส่งคลิปและรูปภาพของคุณ")}</h1>
    <p className={styles.intro}>{c("From your night, straight from your phone. We edit them, and you see the post before it goes online.", "จากคืนที่คุณเล่น ส่งตรงจากโทรศัพท์ได้เลย เราจะตัดต่อให้ และคุณจะได้เห็นโพสต์ก่อนเผยแพร่")}</p>
    <ClipUploadForm code={code} locale={locale} iphone={iphone}/>
    <p className={styles.browser}>{c("Your videos don’t show up here?", "ไม่เห็นวิดีโอของคุณใช่ไหม")} <a href="?openExternalBrowser=1">{c("Open this page in your phone’s browser", "เปิดหน้านี้ในเบราว์เซอร์ของโทรศัพท์")}</a></p>
    <section className={styles.film} aria-labelledby="film">
      <h2 id="film">{c("What to film", "ถ่ายอะไรดี")}</h2>
      <p>{c("Four clips, about five minutes. Wipe the lens and hold the phone upright. No zoom, no filters, no added music.", "สี่คลิป ใช้เวลาประมาณห้านาที เช็ดเลนส์และถือโทรศัพท์แนวตั้ง ไม่ซูม ไม่ใส่ฟิลเตอร์ ไม่ใส่เพลง")}</p>
      <ol>{shots.map(([title, text]) => <li key={title}><strong>{title}</strong> {text}</li>)}</ol>
      <p>{c("Photos are welcome too: the booth, your hands, the equipment, you before the set.", "รูปภาพก็ส่งได้เช่นกัน ทั้งบูธ มือของคุณ อุปกรณ์ หรือตัวคุณก่อนเริ่มเล่น")}</p>
      <p>{c("Please leave out staff, drinks in your hand and screens with messages. Guests’ faces will be blurred. The set comes first; on a busy night, skip it.", "โปรดเลี่ยงการถ่ายพนักงาน เครื่องดื่มในมือ และหน้าจอที่มีข้อความ เราจะเบลอใบหน้าของแขก การเล่นสำคัญที่สุด คืนไหนยุ่งไม่ต้องถ่ายก็ได้")}</p>
    </section>
  </div>;
}
