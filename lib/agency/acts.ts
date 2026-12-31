// Act types Bright Ears presents to buyers and accepts applications for.
// The /acts cards name artists from the public catalogue: if one of them is hidden or leaves, change that card.
// No photo, client or result belongs in this file.
// Application ids follow team/talent/application-form-spec.md (v1, 10 Nov 2026).

export type ActType = "dj" | "dj_with_live" | "solo_instrumentalist" | "singer" | "vocal_duo" | "acoustic_duo_trio" | "jazz_band" | "band" | "percussionist" | "mc_host" | "other";

export const ACT_TYPE_LABELS: Record<ActType, { en: string; th: string }> = {
  dj: { en: "DJ", th: "ดีเจ" },
  dj_with_live: { en: "DJ with live musician (sax, percussion, violin or vocals)", th: "ดีเจร่วมกับนักดนตรีสด (แซกโซโฟน เพอร์คัชชัน ไวโอลิน หรือนักร้อง)" },
  solo_instrumentalist: { en: "Solo instrumentalist", th: "นักดนตรีเดี่ยว" },
  singer: { en: "Singer", th: "นักร้อง" },
  vocal_duo: { en: "Vocal duo", th: "นักร้องคู่" },
  acoustic_duo_trio: { en: "Acoustic duo or trio", th: "วงอะคูสติก 2–3 คน" },
  jazz_band: { en: "Jazz trio or band", th: "วงแจ๊ส (3 ชิ้นหรือวงเต็ม)" },
  band: { en: "Band", th: "วงดนตรี" },
  percussionist: { en: "Percussionist", th: "นักเพอร์คัชชัน" },
  mc_host: { en: "MC or host", th: "พิธีกร / MC" },
  other: { en: "Other", th: "อื่น ๆ" },
};

/** Buyer-facing groups on /acts, in page order: what the catalogue holds first, then what we look for on request. */
export type BuyerAct = {
  id: "dj" | "dj_live" | "solo" | "vocal" | "small_band" | "mc";
  applicationTypes: ActType[];
  name: { en: string; th: string };
  body: { en: string; th: string };
  settings: { en: string; th: string };
  /** Matching ENQUIRY_ACT_OPTIONS value, preselected from the /acts card. */
  enquiry: string;
};

export const BUYER_ACTS: BuyerAct[] = [
  {
    id: "dj_live", enquiry: "DJ with a live musician", applicationTypes: ["dj_with_live", "percussionist"],
    name: { en: "DJ with a live musician", th: "ดีเจร่วมกับนักดนตรีสด" },
    body: { en: "The DJ plays the whole session and the musician joins for the parts you choose. Sir i Sax plays saxophone, flute or bongos alongside a DJ. Kozy Kui plays saxophone over his own DJ sets.", th: "ดีเจเล่นตลอดช่วงงาน และนักดนตรีเข้ามาเล่นในช่วงที่คุณเลือก Sir i Sax เล่นแซกโซโฟน ฟลุต หรือบองโกคู่กับดีเจ ส่วน Kozy Kui เล่นแซกโซโฟนสดบนเซ็ตดีเจของตัวเอง" },
    settings: { en: "Brunches · sunset sessions · receptions · launches", th: "บรันช์ · ช่วงพระอาทิตย์ตก · งานเลี้ยงรับรอง · งานเปิดตัว" },
  },
  {
    id: "solo", enquiry: "Solo instrumentalist", applicationTypes: ["solo_instrumentalist"],
    name: { en: "Solo violin or saxophone", th: "ไวโอลินหรือแซกโซโฟนเดี่ยว" },
    body: { en: "For a ceremony, a cocktail hour or a dinner where guests want to talk. Yusa is a classically trained violinist who also plays European pop, Thai pop and Isaan music.", th: "สำหรับช่วงพิธี ค็อกเทล หรือมื้อค่ำที่แขกอยากคุยกัน Yusa เป็นนักไวโอลินที่เรียนมาทางดนตรีคลาสสิก และเล่นเพลงป๊อปยุโรป เพลงป๊อปไทย และดนตรีอีสานด้วย" },
    settings: { en: "Ceremonies · dinners · cocktail hours", th: "พิธี · มื้อค่ำ · ช่วงค็อกเทล" },
  },
  {
    id: "vocal", enquiry: "Singer or vocal duo", applicationTypes: ["singer", "vocal_duo"],
    name: { en: "Singer with guitar", th: "นักร้องพร้อมกีตาร์" },
    body: { en: "Marco Monti sings and plays acoustic guitar, from relaxed sets to livelier ones: pop, rock, Latin and reggae. He sings mainly in English, with songs in Italian, Spanish, Portuguese and Thai. He is based in Phuket.", th: "Marco Monti ร้องเพลงและเล่นกีตาร์อะคูสติก ตั้งแต่เซ็ตสบาย ๆ ไปจนถึงเซ็ตที่สนุกขึ้น ทั้งป๊อป ร็อก ละติน และเร็กเก้ ร้องภาษาอังกฤษเป็นหลัก และมีเพลงภาษาอิตาลี สเปน โปรตุเกส และไทย เขาอยู่ที่ภูเก็ต" },
    settings: { en: "Resorts · restaurants · private events", th: "รีสอร์ต · ร้านอาหาร · งานส่วนตัว" },
  },
  {
    id: "dj", enquiry: "DJ", applicationTypes: ["dj"],
    name: { en: "Resident and guest DJs", th: "ดีเจประจำและดีเจรับเชิญ" },
    body: { en: "The core of our venue programmes. One DJ for a lounge evening, or two DJs splitting a night into an early and a late set.", th: "หัวใจของโปรแกรมดนตรีประจำสถานที่ ดีเจหนึ่งคนสำหรับค่ำคืนในเลานจ์ หรือดีเจสองคนแบ่งเป็นเซ็ตหัวค่ำและเซ็ตดึก" },
    settings: { en: "Hotel bars · rooftops · restaurants · events", th: "บาร์ในโรงแรม · รูฟท็อป · ร้านอาหาร · อีเวนต์" },
  },
  {
    id: "small_band", enquiry: "Acoustic or jazz trio", applicationTypes: ["acoustic_duo_trio", "jazz_band", "band"],
    name: { en: "Trios and bands, on request", th: "วงทรีโอและวงดนตรี (สอบถามได้)" },
    body: { en: "Our catalogue has no band yet. Tell us the style, the number of musicians and your budget, and we look for one for your date.", th: "ตอนนี้ยังไม่มีวงดนตรีในแคตตาล็อกของเรา บอกแนวเพลง จำนวนนักดนตรี และงบประมาณ แล้วเราจะหาวงสำหรับวันของคุณ" },
    settings: { en: "Dinners · weddings · company parties", th: "มื้อค่ำ · งานแต่งงาน · งานเลี้ยงบริษัท" },
  },
  {
    id: "mc", enquiry: "MC or host", applicationTypes: ["mc_host"],
    name: { en: "MCs, on request", th: "พิธีกร (สอบถามได้)" },
    body: { en: "Our catalogue has no MC yet. Tell us the languages and the programme, and we look for a host for your date.", th: "ตอนนี้ยังไม่มีพิธีกรในแคตตาล็อกของเรา บอกภาษาที่ต้องใช้และกำหนดการ แล้วเราจะหาพิธีกรสำหรับวันของคุณ" },
    settings: { en: "Company events · galas · countdowns", th: "งานบริษัท · งานกาลา · งานเคาต์ดาวน์" },
  },
];

/** Heading above the cards on /acts. */
export const CARDS_HEADING = {
  eyebrow: { en: "WHAT YOU CAN BOOK", th: "รูปแบบที่จองได้" },
  title: [{ en: "Live acts and DJs", th: "ดนตรีสดและดีเจ" }, { en: "in our catalogue.", th: "ในแคตตาล็อกของเรา" }],
  body: { en: "Artists in our catalogue play the first four formats. Bands and MCs are on request. Who is free depends on your date.", th: "ศิลปินในแคตตาล็อกของเราเล่นใน 4 รูปแบบแรก ส่วนวงดนตรีและพิธีกรสอบถามได้ ศิลปินที่ว่างขึ้นอยู่กับวันที่ของคุณ" },
};

/** Agency-app public categories we display, mapped to the buyer group. */
export const PUBLIC_ROSTER_CATEGORIES: Record<string, BuyerAct["id"]> = {
  DJ: "dj", MUSICIAN: "solo", SINGER: "vocal", BAND: "small_band", MC: "mc",
};

/** Enquiry choices. Values are stored as English labels so Vinyl reads them as written. */
export const ENQUIRY_ACT_OPTIONS = [
  { en: "DJ", th: "ดีเจ" },
  { en: "DJ with a live musician", th: "ดีเจร่วมกับนักดนตรีสด" },
  { en: "Solo instrumentalist", th: "นักดนตรีเดี่ยว" },
  { en: "Singer or vocal duo", th: "นักร้องหรือนักร้องคู่" },
  { en: "Acoustic or jazz trio", th: "วงอะคูสติกหรือวงแจ๊ส" },
  { en: "MC or host", th: "พิธีกร / MC" },
  { en: "Not sure yet", th: "ยังไม่แน่ใจ" },
] as const;

export const ENQUIRY_VENUE_TYPES = [
  { en: "Hotel bar or lounge", th: "บาร์หรือเลานจ์ในโรงแรม" },
  { en: "Rooftop bar", th: "รูฟท็อปบาร์" },
  { en: "Restaurant", th: "ร้านอาหาร" },
  { en: "Pool or beach club", th: "พูลคลับหรือบีชคลับ" },
  { en: "Club or bar", th: "คลับหรือบาร์" },
  { en: "Event space or ballroom", th: "สถานที่จัดงานหรือห้องบอลรูม" },
  { en: "Private home or villa", th: "บ้านหรือวิลล่าส่วนตัว" },
  { en: "Other", th: "อื่น ๆ" },
] as const;

export const ENQUIRY_NIGHTS = [
  { en: "One-off event", th: "งานครั้งเดียว" },
  { en: "1 night a week", th: "สัปดาห์ละ 1 คืน" },
  { en: "2–3 nights a week", th: "สัปดาห์ละ 2–3 คืน" },
  { en: "4–6 nights a week", th: "สัปดาห์ละ 4–6 คืน" },
  { en: "Every night", th: "ทุกคืน" },
  { en: "Not sure yet", th: "ยังไม่แน่ใจ" },
] as const;
