import type { Metadata } from "next";
import Link from "next/link";
import { localizedPath } from "@/lib/i18n/routing";
import { getRequestLocale } from "@/lib/i18n/server";
import { languageMeta } from "@/lib/marketing/site";
import landing from "../landing.module.css";
import join from "../join/join.module.css";
import styles from "../services.module.css";
import refer from "./refer.module.css";

// Venue referral terms v1, approved by Norbert on 3 December 2026 (records root
// team/sales/referrals/programme.md). Vinyl answers DJs from the same terms, so
// change them there first.
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const th = locale === "th";
  return languageMeta({
    title: th ? "แนะนำร้านให้ Bright Ears รับ 5%" : "Refer a venue to Bright Ears and earn 5%",
    description: th ? "สำหรับดีเจและศิลปิน: แนะนำบาร์ โรงแรม หรือร้านอาหารให้ Bright Ears หากมีการจ้างงาน คุณรับ 5% ของค่าศิลปินในช่วง 6 เดือนแรก" : "For DJs and artists: introduce a bar, hotel or restaurant to Bright Ears. If they book us, you earn 5% of the artist fees for the first 6 months.",
  }, "/refer", locale);
}

export default async function ReferPage() {
  const th = (await getRequestLocale()) === "th";
  const c = (en: string, thai: string) => th ? thai : en;
  return <div className={styles.page} lang={th ? "th" : "en"}>
    <section className={join.hero} aria-labelledby="refer-title">
      <div>
        <p className={styles.eyebrow}>{c("FOR DJS & ARTISTS", "สำหรับดีเจและศิลปิน")}</p>
        <h1 id="refer-title">{c("Refer a venue,", "แนะนำร้าน")}<br/><em>{c("earn 5%.", "รับ 5%")}</em></h1>
        <p className={styles.intro}>{c("Introduce us to a bar, hotel or restaurant that needs DJs or live music. If they book Bright Ears, you earn 5% of the artist fees they pay us in the first 6 months, even if you never play there.", "แนะนำบาร์ โรงแรม หรือร้านอาหารที่กำลังหาดีเจหรือดนตรีสดให้เรา หากทางร้านจ้าง Bright Ears คุณจะได้รับ 5% ของค่าศิลปินที่ร้านจ่ายให้เราในช่วง 6 เดือนแรก แม้คุณไม่ได้เล่นที่นั่นเอง")}</p>
        <section className={join.how} aria-labelledby="refer-how">
          <h2 id="refer-how">{c("How it works", "ขั้นตอน")}</h2>
          <ol className={refer.steps}>
            <li>{c("Tell the person who books music at the venue about us, and ask if you can share their contact.", "บอกคนที่ดูแลเรื่องดนตรีของร้านเกี่ยวกับเรา และขออนุญาตส่งช่องทางติดต่อของเขาให้เรา")}</li>
            <li>{c("Message us on LINE with the venue, that person’s name and contact, and your own name.", "ส่งข้อความหาเราทาง LINE พร้อมชื่อร้าน ชื่อและช่องทางติดต่อของคนนั้น และชื่อของคุณ")}</li>
            <li>{c("We talk to the venue and agree the programme and price with them.", "เราคุยกับทางร้าน และตกลงรูปแบบงานและราคากับร้านเอง")}</li>
            <li>{c("Each month, once the venue has paid us, we pay you.", "ทุกเดือน เมื่อร้านชำระเงินให้เราแล้ว เราจ่ายค่าแนะนำให้คุณ")}</li>
          </ol>
        </section>
      </div>
      <aside className={join.panel} aria-labelledby="refer-get">
        <h2 id="refer-get">{c("What you get", "คุณได้อะไร")}</h2>
        <p className={refer.example}>{c("Say a venue pays us 100,000 THB a month in artist fees.", "สมมติร้านจ่ายค่าศิลปินให้เราเดือนละ 100,000 บาท")}</p>
        <dl className={refer.amounts}>
          <div><dt>{c("You get each month", "คุณได้รับต่อเดือน")}</dt><dd>{c("5,000 THB", "5,000 บาท")}</dd></div>
          <div><dt>{c("Over the first 6 months", "รวม 6 เดือนแรก")}</dt><dd>{c("30,000 THB", "30,000 บาท")}</dd></div>
        </dl>
        <p>{c("This is an example. The 5% is counted on artist fees before VAT, without equipment or travel. We withhold tax as Thai law requires.", "ตัวเลขนี้เป็นเพียงตัวอย่าง 5% คิดจากค่าศิลปินก่อน VAT ไม่รวมค่าอุปกรณ์และค่าเดินทาง และเราหักภาษี ณ ที่จ่ายตามที่กฎหมายกำหนด")}</p>
      </aside>
    </section>
    <section className={refer.terms} aria-labelledby="refer-terms">
      <h2 id="refer-terms">{c("The terms", "เงื่อนไข")}</h2>
      <ul>
        <li>{c("The venue has to be new to us: not a current or past client, and not one we are already talking to. Ask us first if you are not sure.", "ต้องเป็นร้านใหม่สำหรับเรา ไม่ใช่ลูกค้าปัจจุบันหรือลูกค้าเก่า และไม่ใช่ร้านที่เรากำลังคุยอยู่ หากไม่แน่ใจ ถามเราก่อนได้")}</li>
        <li>{c("If two people introduce the same venue, the fee goes to the first introduction we logged.", "หากมีคนแนะนำร้านเดียวกันมากกว่าหนึ่งคน ค่าแนะนำเป็นของคนแรกที่เราบันทึกไว้")}</li>
        <li>{c("The venue has to book within 12 months of your introduction. The 6 months start on the first paid night. One-off events count too.", "ร้านต้องจ้างงานภายใน 12 เดือนหลังจากที่คุณแนะนำ ระยะเวลา 6 เดือนเริ่มนับจากคืนแรกที่มีค่าจ้าง งานอีเวนต์ครั้งเดียวก็นับด้วย")}</li>
        <li>{c("If the venue stops or does not pay us, the fee stops too.", "หากร้านหยุดจ้างหรือไม่ชำระเงินให้เรา ค่าแนะนำก็หยุดด้วย")}</li>
        <li>{c("If you work for the venue, or are paid to choose its DJs, we can only pay you if the venue agrees in writing.", "หากคุณทำงานให้ร้านนั้น หรือได้รับค่าจ้างให้เลือกดีเจของร้าน เราจ่ายค่าแนะนำให้ได้ต่อเมื่อร้านยินยอมเป็นลายลักษณ์อักษร")}</li>
        <li>{c("We suggest you for nights there if your style fits. The venue decides.", "หากสไตล์ของคุณเหมาะกับร้าน เราจะเสนอชื่อคุณ โดยร้านเป็นผู้ตัดสินใจ")}</li>
        <li>{c("Please leave prices and agreements with the venue to us.", "เรื่องราคาและข้อตกลงกับร้าน ให้ทางเราเป็นคนคุย")}</li>
        <li>{c("We may change these terms for future introductions. Yours keeps the terms from the day we logged it.", "เราอาจเปลี่ยนเงื่อนไขสำหรับการแนะนำครั้งต่อไป ส่วนร้านที่คุณแนะนำไว้แล้วใช้เงื่อนไข ณ วันที่เราบันทึก")}</li>
      </ul>
    </section>
    <aside className={landing.join} aria-labelledby="refer-cta">
      <div><h2 id="refer-cta">{c("Know a venue?", "มีร้านในใจไหม")}</h2><p>{c("Send us the venue and the contact on LINE, or email info@brightears.io.", "ส่งชื่อร้านและช่องทางติดต่อมาทาง LINE หรืออีเมล info@brightears.io")}</p></div>
      <a href="https://page.line.me/944grjuq">{c("Message us on LINE", "ติดต่อเราทาง LINE")} <span aria-hidden>↗︎</span></a>
    </aside>
    <p className={refer.alt}>{c("Not playing with us yet? ", "ยังไม่ได้ร่วมงานกับเรา? ")}<Link href={localizedPath("/join", th ? "th" : "en")}>{c("Join the catalogue", "สมัครเป็นศิลปิน")} ↗︎</Link></p>
  </div>;
}
