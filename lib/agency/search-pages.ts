import type { LandingConfig } from "@/components/agency-landing-page";

// Pages for what buyers search: weddings, corporate events, private parties,
// residencies, saxophonists and DJ costs. Rules for this copy:
// - Describe how we work. No client names, results, response times, artist
//   availability or guarantees that the rest of the site does not already state.
// - Prices only in APPROVED_PRICE_RANGES below, and only as the owner approved
//   them. No figures anywhere else in this copy.
// - Bright Ears is based in Bangkok and has one catalogue for Thailand.
// - artistIds are looked up in the public roster when the page renders, in this
//   order, and the first four that are visible are shown. The hero is left out.
// - The Thai text has not been read by a Thai speaker yet (25 Dec 2026).

export const DJ_COST_PATH = "/dj-cost-bangkok";
const PRICES_LINK = { href: DJ_COST_PATH, text: { en: "See our price ranges", th: "ดูช่วงราคาของเรา" } };
const CONFIRMED = {
  q: { en: "How is the booking confirmed?", th: "ยืนยันการจองอย่างไร?" },
  a: { en: "An enquiry starts the conversation and does not hold a date. The booking is confirmed after the artists, date, scope, fee and payment terms have been agreed with our team.", th: "การสอบถามเป็นจุดเริ่มต้นของการพูดคุย ยังไม่ใช่การล็อกคิว การจองจะยืนยันหลังจากตกลงศิลปิน วัน ขอบเขตงาน ค่าบริการ และเงื่อนไขชำระเงินกับทีมแล้ว" },
};
const EVENT_TRAVEL = {
  q: { en: "Do the artists travel?", th: "ศิลปินเดินทางไปเล่นต่างจังหวัดได้ไหม?" },
  a: { en: "Yes. Most of our artists live in Bangkok and some live elsewhere in Thailand. If the booking needs transport or an overnight stay, the quotation lists it.", th: "ได้ ศิลปินส่วนใหญ่ของเราอยู่ในกรุงเทพฯ และบางส่วนอยู่จังหวัดอื่น หากงานต้องมีค่าเดินทางหรือที่พัก เราจะระบุไว้ในใบเสนอราคา" },
};
const EVENT_COVER = {
  title: { en: "If a DJ falls ill", th: "ถ้าดีเจป่วย" },
  body: { en: "We look for a replacement from the roster whose music suits your event, and confirm the change with you or the contact you named.", th: "เราหาดีเจแทนจากรายชื่อศิลปินของเรา โดยเลือกคนที่แนวเพลงเข้ากับงาน แล้วยืนยันการเปลี่ยนตัวกับคุณหรือผู้ติดต่อที่คุณแจ้งไว้" },
};
const QUOTATION_STEP = {
  title: { en: "Confirm in writing", th: "ยืนยันเป็นลายลักษณ์อักษร" },
  body: { en: "Artists, set times, equipment, soundcheck, travel and fees go into the quotation. The booking is confirmed once you accept it and the payment terms are agreed.", th: "ศิลปิน เวลาแสดง อุปกรณ์ การซาวด์เช็ก การเดินทาง และค่าบริการระบุไว้ในใบเสนอราคา การจองจะยืนยันเมื่อคุณตอบรับและตกลงเงื่อนไขการชำระเงินแล้ว" },
};
const EVENTS_PARENT = [{ name: { en: "Events", th: "อีเวนต์" }, path: "/events" }];

export const WEDDINGS: LandingConfig = {
  page: {
    path: "/events/weddings", name: { en: "Wedding DJs and live music", th: "ดีเจและดนตรีสดสำหรับงานแต่งงาน" }, parents: EVENTS_PARENT, serviceType: "Wedding DJ and live music booking",
    metaTitle: { en: "Wedding DJs & live music in Thailand — Bright Ears", th: "ดีเจงานแต่งงานและดนตรีสดในประเทศไทย — Bright Ears" },
    metaDescription: { en: "Book a wedding DJ, saxophonist, violinist, singer or MC in Thailand. How it works, what to tell us, and artists to start with, from Bright Ears in Bangkok.", th: "จองดีเจงานแต่งงาน แซกโซโฟน ไวโอลิน นักร้อง หรือพิธีกรกับ Bright Ears ในกรุงเทพฯ ดูขั้นตอน ข้อมูลที่ควรแจ้ง และศิลปินที่น่าสนใจ" },
  },
  eyebrow: { en: "FOR COUPLES, PLANNERS & HOTELS", th: "สำหรับคู่บ่าวสาว แพลนเนอร์ และโรงแรม" },
  title: [{ en: "Wedding DJs", th: "ดีเจงานแต่งงาน" }, { en: "and live music.", th: "และดนตรีสด" }],
  intro: { en: "A DJ for the reception and the party, and live musicians for the ceremony or the cocktail hour if you want them. We are based in Bangkok and book artists for weddings in Thailand. Send us the date, the venue and rough timings to start.", th: "ดีเจสำหรับงานเลี้ยงและปาร์ตี้ พร้อมนักดนตรีสดสำหรับพิธีหรือช่วงค็อกเทลหากคุณต้องการ เราอยู่ในกรุงเทพฯ และจัดหาศิลปินสำหรับงานแต่งงานในประเทศไทย เริ่มได้ด้วยการแจ้งวัน สถานที่ และเวลาคร่าว ๆ" },
  action: { en: "Ask about your wedding date", th: "สอบถามสำหรับวันแต่งงาน" },
  heroArtistId: "dj-scotty-b", stamp: "CEREMONY / PARTY",
  heroFromRoster: [{ id: "yusa", position: "50% 4%" }, { id: "kozy-kui", position: "50% 40%" }, { id: "dj-sir-i-sax", position: "50% 40%" }],
  formats: {
    heading: { en: "Line-ups we can put together", th: "รูปแบบไลน์อัปที่เราจัดได้" },
    items: [
      { en: "One DJ from dinner to the last song", th: "ดีเจหนึ่งคนตั้งแต่มื้อค่ำจนถึงเพลงสุดท้าย" },
      { en: "Saxophone for the cocktail hour, then a DJ", th: "แซกโซโฟนช่วงค็อกเทล แล้วต่อด้วยดีเจ" },
      { en: "Violin, guitar or a singer for the ceremony", th: "ไวโอลิน กีตาร์ หรือนักร้องสำหรับช่วงพิธี" },
      { en: "An MC in Thai, English or both", th: "พิธีกรภาษาไทย อังกฤษ หรือทั้งสองภาษา" },
    ],
  },
  stepsHeading: [{ en: "FROM ENQUIRY TO THE LAST SONG", th: "ตั้งแต่สอบถามจนถึงเพลงสุดท้าย" }, { en: "How booking", th: "ขั้นตอน" }, { en: "works.", th: "การจอง" }],
  steps: [
    { title: { en: "Send the date and the venue", th: "แจ้งวันและสถานที่" }, body: { en: "Use the form on this page or message us on LINE. If the timetable is not fixed yet, a rough one is enough.", th: "ใช้แบบฟอร์มในหน้านี้หรือส่งข้อความทาง LINE หากกำหนดการยังไม่นิ่ง แจ้งเวลาคร่าว ๆ ก่อนได้" } },
    { title: { en: "Choose your artists", th: "เลือกศิลปิน" }, body: { en: "We check who is free on your date and suggest artists who play the music you like. You can read their profiles, and listen where they have mixes or videos online.", th: "เราตรวจสอบว่าใครว่างในวันของคุณ แล้วเสนอศิลปินที่เล่นแนวเพลงที่คุณชอบ คุณอ่านโปรไฟล์ได้ และฟังตัวอย่างได้หากศิลปินมีมิกซ์หรือวิดีโอออนไลน์" } },
    QUOTATION_STEP,
    { title: { en: "Settle the music", th: "ตกลงเรื่องเพลง" }, body: { en: "You give us the songs you want, the songs to leave out and the moments that need a cue, such as the entrance or the first dance. The DJ gets the list before the day.", th: "แจ้งเพลงที่อยากได้ เพลงที่ไม่ต้องการ และช่วงที่ต้องมีคิวเพลง เช่น ช่วงเข้างานหรือเต้นรำครั้งแรก ดีเจจะได้รับรายการนี้ก่อนวันงาน" } },
    { title: { en: "The wedding day", th: "วันแต่งงาน" }, body: { en: "The artists set up and soundcheck at the agreed time. During the evening they take their cues from the person you choose, usually the planner or the banquet manager.", th: "ศิลปินเตรียมอุปกรณ์และซาวด์เช็กตามเวลาที่ตกลงไว้ ระหว่างงานจะรับคิวจากคนที่คุณเลือก ซึ่งมักเป็นแพลนเนอร์หรือผู้จัดการฝ่ายจัดเลี้ยง" } },
  ],
  details: {
    heading: [{ en: "GOOD TO KNOW", th: "เรื่องที่ควรรู้" }, { en: "Hours, sound", th: "เวลา เครื่องเสียง" }, { en: "and a plan B.", th: "และแผนสำรอง" }],
    items: [
      { title: { en: "How long a DJ plays", th: "ดีเจเล่นนานแค่ไหน" }, body: { en: "Our DJs' evening sets at venues usually run between two and four hours. For a wedding we plan the hours around your timetable, and can put a live act first or bring in a second DJ if the party runs long.", th: "ปกติเซ็ตช่วงค่ำของดีเจเราที่ร้านและโรงแรมยาวราว 2–4 ชั่วโมง สำหรับงานแต่งงาน เราวางเวลาตามกำหนดการของคุณ และจัดดนตรีสดเล่นก่อนหรือเพิ่มดีเจคนที่สองได้หากปาร์ตี้ยาว" } },
      { title: { en: "Sound and DJ equipment", th: "เครื่องเสียงและอุปกรณ์ดีเจ" }, body: { en: "Some hotels have speakers and DJ decks in the room, others have neither. Tell us what is there. The quotation says what the artists, the venue and any production team each provide.", th: "บางโรงแรมมีลำโพงและเครื่องเล่นดีเจในห้องจัดงาน บางแห่งไม่มีเลย แจ้งให้เราทราบว่ามีอะไรบ้าง ใบเสนอราคาจะระบุว่าศิลปิน สถานที่ และทีมโปรดักชันจัดเตรียมอะไร" } },
      { title: { en: "Rules at the venue", th: "กฎของสถานที่" }, body: { en: "Ask the venue when music must stop, how loud it may be outdoors, and whether it charges a fee for bringing in your own artists.", th: "ถามสถานที่ว่าต้องหยุดดนตรีกี่โมง พื้นที่กลางแจ้งใช้เสียงได้ดังแค่ไหน และมีค่าธรรมเนียมการนำศิลปินจากภายนอกเข้ามาหรือไม่" } },
      EVENT_COVER,
    ],
  },
  checklist: {
    heading: [{ en: "WHAT TO TELL US", th: "ข้อมูลที่ควรแจ้ง" }, { en: "Eight things", th: "8 เรื่อง" }, { en: "that help.", th: "ที่ช่วยเราได้มาก" }],
    items: [
      { en: "The date, and whether it can still move", th: "วันแต่งงาน และยังเลื่อนได้หรือไม่" },
      { en: "The venue, and whether the party is indoors or outdoors", th: "สถานที่ และจัดในร่มหรือกลางแจ้ง" },
      { en: "When the ceremony, dinner and party start, and when it all ends", th: "เวลาเริ่มพิธี มื้อค่ำ ปาร์ตี้ และเวลาเลิกงาน" },
      { en: "How many guests, their ages and the languages they speak", th: "จำนวนแขก ช่วงอายุ และภาษาที่ใช้" },
      { en: "Music you love and music you do not want", th: "เพลงที่ชอบและเพลงที่ไม่อยากได้ยิน" },
      { en: "Sound equipment at the venue", th: "เครื่องเสียงที่สถานที่มี" },
      { en: "Your planner or venue contact, if you have one", th: "แพลนเนอร์หรือผู้ติดต่อของสถานที่ ถ้ามี" },
      { en: "Your budget for music", th: "งบประมาณสำหรับดนตรี" },
    ],
  },
  artistIds: ["dj-yui-truluv", "kozy-kui", "yusa", "marco-monti", "dj-sir-i-sax", "dj-vita", "dj-krit"],
  questions: [
    { q: { en: "What does a wedding DJ cost?", th: "ดีเจงานแต่งงานราคาเท่าไร?" }, a: { en: "It depends on the hours, the date, the artists, the equipment and the travel. Tell us those and we send a quotation that lists what is included.", th: "ขึ้นอยู่กับจำนวนชั่วโมง วันที่ ศิลปิน อุปกรณ์ และการเดินทาง แจ้งข้อมูลเหล่านี้มา แล้วเราจะส่งใบเสนอราคาที่ระบุว่ารวมอะไรบ้าง" } },
    { q: { en: "When should we ask about our date?", th: "ควรสอบถามล่วงหน้าเมื่อไร?" }, a: { en: "As soon as you have a date and a venue. We check who is free and name the artists in the quotation.", th: "ทันทีที่คุณมีวันและสถานที่ เราจะตรวจสอบคิวและระบุชื่อศิลปินในใบเสนอราคา" } },
    { q: { en: "Can we choose the songs?", th: "เลือกเพลงเองได้ไหม?" }, a: { en: "Yes. Send us a list of songs to play and songs to avoid. It helps to leave the DJ some room to follow what your guests dance to.", th: "ได้ ส่งรายการเพลงที่อยากให้เล่นและเพลงที่ไม่ต้องการมาให้เรา แนะนำให้เหลือที่ว่างไว้บ้าง เพื่อให้ดีเจเลือกเพลงตามที่แขกของคุณเต้น" } },
    { q: { en: "Can you work with our wedding planner?", th: "ทำงานร่วมกับแพลนเนอร์ของเราได้ไหม?" }, a: { en: "Yes. We agree timings and technical needs with the planner or venue contact you name. Your planner keeps the overall plan for the day.", th: "ได้ เราตกลงเวลาและความต้องการด้านเทคนิคกับแพลนเนอร์หรือผู้ติดต่อของสถานที่ที่คุณแจ้ง แพลนเนอร์ยังดูแลภาพรวมของงานตามเดิม" } },
    EVENT_TRAVEL,
    CONFIRMED,
  ],
  other: [
    { text: { en: "Want to see every live format?", th: "อยากดูรูปแบบดนตรีสดทั้งหมด?" }, href: "/acts", link: { en: "Live acts", th: "ดนตรีสด" } },
    { text: { en: "Thinking of a saxophonist?", th: "กำลังมองหานักแซกโซโฟน?" }, href: "/acts/saxophone", link: { en: "Saxophonists", th: "นักแซกโซโฟน" } },
    { text: { en: "Planning a company event instead?", th: "กำลังวางแผนงานบริษัทอยู่?" }, href: "/events/corporate", link: { en: "Corporate events", th: "งานบริษัท" } },
  ],
  brief: { occasion: { en: "A wedding", th: "งานแต่งงาน" }, source: "weddings", nightsPerWeek: "One-off event" },
};

export const CORPORATE: LandingConfig = {
  page: {
    path: "/events/corporate", name: { en: "Corporate event DJs, live acts and MCs", th: "ดีเจ ดนตรีสด และพิธีกรสำหรับงานบริษัท" }, parents: EVENTS_PARENT, serviceType: "Corporate event entertainment booking",
    metaTitle: { en: "Corporate event DJs, live acts & MCs in Thailand — Bright Ears", th: "ดีเจ ดนตรีสด และพิธีกรสำหรับงานบริษัทในประเทศไทย — Bright Ears" },
    metaDescription: { en: "DJs, live musicians and MCs for company parties, launches, conferences and gala dinners in Thailand. What to put in the brief and how booking works.", th: "ดีเจ นักดนตรีสด และพิธีกรสำหรับงานเลี้ยงบริษัท งานเปิดตัว งานประชุม และกาลาดินเนอร์ในประเทศไทย พร้อมข้อมูลที่ควรใส่ในบรีฟและขั้นตอนการจอง" },
  },
  eyebrow: { en: "COMPANY PARTIES, LAUNCHES & GALA DINNERS", th: "งานเลี้ยงบริษัท งานเปิดตัว และกาลาดินเนอร์" },
  title: [{ en: "Corporate event DJs,", th: "ดีเจงานบริษัท" }, { en: "live acts and MCs.", th: "ดนตรีสด และพิธีกร" }],
  intro: { en: "Artists for staff parties, product launches, conferences, award nights and client dinners. Your team or agency runs the event; we supply the artists and coordinate them with your producer. We are based in Bangkok and book artists for events in Thailand.", th: "ศิลปินสำหรับงานเลี้ยงพนักงาน งานเปิดตัวสินค้า งานประชุม งานประกาศรางวัล และมื้อค่ำรับรองลูกค้า ทีมหรือเอเจนซีของคุณดูแลงาน ส่วนเราจัดหาศิลปินและประสานงานกับโปรดิวเซอร์ของคุณ เราอยู่ในกรุงเทพฯ และจัดหาศิลปินสำหรับงานในประเทศไทย" },
  action: { en: "Send us your event brief", th: "ส่งบรีฟงานของคุณ" },
  heroArtistId: "dj-scotty-b", stamp: "ARRIVAL / AWARDS / PARTY",
  formats: {
    heading: { en: "Line-ups we can put together", th: "รูปแบบไลน์อัปที่เราจัดได้" },
    items: [
      { en: "A DJ for arrival, dinner and the party", th: "ดีเจสำหรับช่วงต้อนรับ มื้อค่ำ และปาร์ตี้" },
      { en: "An MC running the programme, with a DJ between the parts", th: "พิธีกรดำเนินรายการ พร้อมดีเจคั่นแต่ละช่วง" },
      { en: "A DJ with saxophone or percussion for a launch", th: "ดีเจร่วมกับแซกโซโฟนหรือเพอร์คัชชันสำหรับงานเปิดตัว" },
      { en: "An acoustic or jazz trio at dinner, then a DJ", th: "วงอะคูสติกหรือแจ๊สช่วงมื้อค่ำ แล้วต่อด้วยดีเจ" },
    ],
  },
  stepsHeading: [{ en: "FROM BRIEF TO EVENT NIGHT", th: "ตั้งแต่บรีฟจนถึงคืนงาน" }, { en: "How booking", th: "ขั้นตอน" }, { en: "works.", th: "การจอง" }],
  steps: [
    { title: { en: "Send the brief you have", th: "ส่งบรีฟที่มีอยู่" }, body: { en: "The date, the venue, the type of event and the running order are enough for a first answer. A draft is fine.", th: "วัน สถานที่ ประเภทงาน และลำดับรายการ เพียงพอสำหรับคำตอบแรก ยังเป็นฉบับร่างก็ส่งมาได้" } },
    { title: { en: "See names and formats", th: "ดูรายชื่อและรูปแบบ" }, body: { en: "We check who is free and propose artists for each part of the event, with profiles you can pass on to your client or your management.", th: "เราตรวจสอบคิวและเสนอศิลปินสำหรับแต่ละช่วงของงาน พร้อมโปรไฟล์ที่คุณส่งต่อให้ลูกค้าหรือผู้บริหารได้" } },
    QUOTATION_STEP,
    { title: { en: "Agree the technical plan", th: "ตกลงแผนด้านเทคนิค" }, body: { en: "We go through sound, power, stage position, set-up access and soundcheck with your production contact or the venue.", th: "เราคุยเรื่องเครื่องเสียง ไฟฟ้า ตำแหน่งเวที เวลาเข้าเตรียมงาน และการซาวด์เช็กกับทีมโปรดักชันของคุณหรือสถานที่" } },
    { title: { en: "The event", th: "วันงาน" }, body: { en: "The artists arrive for the agreed soundcheck and follow the running order. They take cues from the show caller or the person you name.", th: "ศิลปินมาถึงตามเวลาซาวด์เช็กที่ตกลงไว้และทำตามลำดับรายการ โดยรับคิวจากผู้คุมคิวงานหรือคนที่คุณแจ้งไว้" } },
  ],
  details: {
    heading: [{ en: "GOOD TO KNOW", th: "เรื่องที่ควรรู้" }, { en: "Before you", th: "ก่อน" }, { en: "sign off the plan.", th: "สรุปแผนงาน" }],
    items: [
      { title: { en: "How long a DJ plays", th: "ดีเจเล่นนานแค่ไหน" }, body: { en: "Our DJs' evening sets at venues usually run between two and four hours. An event with arrivals, speeches and a party can be longer, so we agree the hours, the pauses and any second DJ in advance.", th: "ปกติเซ็ตช่วงค่ำของดีเจเราที่ร้านและโรงแรมยาวราว 2–4 ชั่วโมง งานที่มีช่วงต้อนรับ กล่าวเปิดงาน และปาร์ตี้อาจยาวกว่านั้น เราจึงตกลงจำนวนชั่วโมง ช่วงพัก และดีเจคนที่สอง (ถ้ามี) ไว้ล่วงหน้า" } },
      { title: { en: "Sound and DJ equipment", th: "เครื่องเสียงและอุปกรณ์ดีเจ" }, body: { en: "Tell us what the venue or your production company supplies. The quotation says who brings the decks, mixer, speakers, monitors and microphones.", th: "แจ้งอุปกรณ์ที่สถานที่หรือบริษัทโปรดักชันจัดเตรียม ใบเสนอราคาจะระบุว่าใครนำเครื่องเล่น มิกเซอร์ ลำโพง มอนิเตอร์ และไมโครโฟนมา" } },
      { title: { en: "The music brief", th: "บรีฟดนตรี" }, body: { en: "Say if you need clean lyrics, songs in certain languages, a walk-on track for each speaker, or artists and songs your brand wants to avoid.", th: "แจ้งเราหากต้องการเพลงที่ไม่มีคำหยาบ เพลงในภาษาใดเป็นพิเศษ เพลงเปิดตัวผู้พูดแต่ละคน หรือมีศิลปินและเพลงที่แบรนด์ต้องการเลี่ยง" } },
      EVENT_COVER,
    ],
  },
  checklist: {
    heading: [{ en: "WHAT TO TELL US", th: "ข้อมูลที่ควรแจ้ง" }, { en: "What a good brief", th: "บรีฟที่ดี" }, { en: "includes.", th: "ควรมีอะไรบ้าง" }],
    items: [
      { en: "The date, start and finish, and when we can set up", th: "วัน เวลาเริ่มและจบงาน และเวลาที่เข้าเตรียมงานได้" },
      { en: "The venue and the room", th: "สถานที่และห้องจัดงาน" },
      { en: "The type of event and who is coming", th: "ประเภทงานและกลุ่มผู้ร่วมงาน" },
      { en: "The running order: speeches, awards, dinner, party", th: "ลำดับรายการ: กล่าวเปิดงาน มอบรางวัล มื้อค่ำ ปาร์ตี้" },
      { en: "Languages for the MC", th: "ภาษาที่พิธีกรต้องใช้" },
      { en: "Sound, stage and lighting already booked", th: "เครื่องเสียง เวที และไฟที่จองไว้แล้ว" },
      { en: "The company that pays, and the documents it needs", th: "บริษัทผู้ชำระเงินและเอกสารที่ต้องใช้" },
      { en: "Your budget for artists", th: "งบประมาณสำหรับศิลปิน" },
    ],
  },
  artistIds: ["dj-eskay-da-real", "kozy-kui", "dj-krit", "dj-sir-i-sax", "dj-funktastic", "dj-vita"],
  questions: [
    { q: { en: "What does a DJ for a corporate event cost?", th: "ดีเจสำหรับงานบริษัทราคาเท่าไร?" }, a: { en: "It depends on the hours, the date, the artists, the equipment and the travel. Send us the brief and we quote for that scope.", th: "ขึ้นอยู่กับจำนวนชั่วโมง วันที่ ศิลปิน อุปกรณ์ และการเดินทาง ส่งบรีฟมา แล้วเราจะเสนอราคาตามขอบเขตงานนั้น" }, link: PRICES_LINK },
    { q: { en: "We are an event agency. Can you supply only the artists?", th: "เราเป็นเอเจนซีจัดงาน ให้ Bright Ears จัดหาเฉพาะศิลปินได้ไหม?" }, a: { en: "Yes. You keep the client relationship and the production. We agree the artist scope and coordinate timings and technical needs with your producer.", th: "ได้ คุณยังดูแลลูกค้าและโปรดักชันตามเดิม เราตกลงขอบเขตของศิลปิน แล้วประสานเวลาและความต้องการด้านเทคนิคกับโปรดิวเซอร์ของคุณ" } },
    { q: { en: "Can you provide a bilingual MC?", th: "มีพิธีกรสองภาษาไหม?" }, a: { en: "We can propose an MC who works in Thai, English or both. Tell us the languages and send the draft script, and we name the person in the quotation.", th: "เราเสนอพิธีกรที่ใช้ภาษาไทย อังกฤษ หรือทั้งสองภาษาได้ แจ้งภาษาที่ต้องการและส่งร่างสคริปต์มา แล้วเราจะระบุชื่อพิธีกรในใบเสนอราคา" } },
    { q: { en: "We need supplier documents before we can pay. Can you provide them?", th: "ต้องมีเอกสารผู้ขายก่อนจึงจะชำระเงินได้ จัดเตรียมให้ได้ไหม?" }, a: { en: "Yes. Tell us which company documents and forms your finance team needs, and we prepare them.", th: "ได้ แจ้งให้เราทราบว่าฝ่ายการเงินของคุณต้องการเอกสารบริษัทและแบบฟอร์มใด แล้วเราจะจัดเตรียมให้" } },
    EVENT_TRAVEL,
    CONFIRMED,
  ],
  other: [
    { text: { en: "Planning a party on 31 December?", th: "กำลังวางแผนปาร์ตี้คืนวันที่ 31 ธันวาคม?" }, href: "/events/new-years-eve", link: { en: "New Year’s Eve", th: "คืนส่งท้ายปีเก่า" } },
    { text: { en: "Planning a wedding?", th: "กำลังวางแผนงานแต่งงาน?" }, href: "/events/weddings", link: { en: "Weddings", th: "งานแต่งงาน" } },
  ],
  brief: { occasion: { en: "A brand or corporate event", th: "งานแบรนด์หรือองค์กร" }, source: "corporate", nightsPerWeek: "One-off event" },
};

export const PRIVATE_PARTIES: LandingConfig = {
  page: {
    path: "/events/private-parties", name: { en: "Private party DJs", th: "ดีเจงานปาร์ตี้ส่วนตัว" }, parents: EVENTS_PARENT, serviceType: "Private party DJ booking",
    metaTitle: { en: "Private party DJs in Bangkok & Thailand — Bright Ears", th: "จ้างดีเจงานปาร์ตี้ส่วนตัวและงานวันเกิด กรุงเทพฯ — Bright Ears" },
    metaDescription: { en: "Hire a DJ for a birthday, house party, villa weekend or anniversary dinner in Bangkok or elsewhere in Thailand. What to check at home and how booking works.", th: "จ้างดีเจสำหรับงานวันเกิด ปาร์ตี้ที่บ้าน วิลล่า หรืองานครบรอบ ในกรุงเทพฯ และทั่วประเทศไทย ดูสิ่งที่ควรเช็กก่อนจัดงานที่บ้านและขั้นตอนการจอง" },
  },
  eyebrow: { en: "BIRTHDAYS, HOUSE PARTIES & VILLAS", th: "งานวันเกิด ปาร์ตี้ที่บ้าน และวิลล่า" },
  title: [{ en: "A DJ for your", th: "ดีเจสำหรับ" }, { en: "private party.", th: "ปาร์ตี้ส่วนตัวของคุณ" }],
  intro: { en: "Book a DJ for a birthday, an anniversary, an engagement or a party at home. We are based in Bangkok and book artists across Thailand. Tell us who is coming and what they dance to, and we suggest DJs who play it.", th: "จองดีเจสำหรับงานวันเกิด งานครบรอบ งานหมั้น หรือปาร์ตี้ที่บ้าน เราอยู่ในกรุงเทพฯ และจัดหาศิลปินทั่วประเทศไทย บอกเราว่าแขกเป็นใครและชอบเต้นเพลงแบบไหน เราจะเสนอดีเจที่เล่นแนวนั้น" },
  action: { en: "Ask about your date", th: "สอบถามสำหรับวันของคุณ" },
  heroArtistId: "dj-mizuyo", stamp: "DINNER / CAKE / DANCING",
  formats: {
    heading: { en: "Line-ups for a private party", th: "รูปแบบสำหรับปาร์ตี้ส่วนตัว" },
    items: [
      { en: "One DJ from the first drinks to the last song", th: "ดีเจหนึ่งคนตั้งแต่เครื่องดื่มแก้วแรกจนถึงเพลงสุดท้าย" },
      { en: "A singer with guitar at dinner, then a DJ", th: "นักร้องพร้อมกีตาร์ช่วงมื้อค่ำ แล้วต่อด้วยดีเจ" },
      { en: "A DJ with a saxophonist by the pool", th: "ดีเจคู่กับนักแซกโซโฟนริมสระ" },
      { en: "Two DJs when the party runs long", th: "ดีเจสองคนเมื่อปาร์ตี้ยาว" },
    ],
  },
  stepsHeading: [{ en: "FROM ENQUIRY TO THE PARTY", th: "ตั้งแต่สอบถามจนถึงวันปาร์ตี้" }, { en: "How booking", th: "ขั้นตอน" }, { en: "works.", th: "การจอง" }],
  steps: [
    { title: { en: "Tell us about the party", th: "เล่าเรื่องปาร์ตี้ให้เราฟัง" }, body: { en: "Send the date, the place, the hours and the number of guests. Use the form on this page or message us on LINE.", th: "แจ้งวัน สถานที่ เวลา และจำนวนแขก ใช้แบบฟอร์มในหน้านี้หรือส่งข้อความทาง LINE" } },
    { title: { en: "Choose your DJ", th: "เลือกดีเจ" }, body: { en: "We check who is free and suggest DJs for your guests. You can read their profiles, and listen where they have mixes or videos online.", th: "เราตรวจสอบว่าใครว่าง แล้วเสนอดีเจที่เหมาะกับแขกของคุณ คุณอ่านโปรไฟล์ได้ และฟังตัวอย่างได้หากดีเจมีมิกซ์หรือวิดีโอออนไลน์" } },
    QUOTATION_STEP,
    { title: { en: "Pass on the songs", th: "ส่งรายการเพลง" }, body: { en: "Send the songs you want, the ones to leave out, and any moment that needs its own track, such as the cake or a surprise. The DJ gets the list before the day.", th: "แจ้งเพลงที่อยากได้ เพลงที่ไม่ต้องการ และช่วงที่ต้องมีเพลงเฉพาะ เช่น ช่วงตัดเค้กหรือเซอร์ไพรส์ ดีเจจะได้รับรายการนี้ก่อนวันงาน" } },
    { title: { en: "Party day", th: "วันปาร์ตี้" }, body: { en: "The DJ sets up and checks the sound at the agreed time, before your guests arrive. Name one person for the DJ to ask, so you can stay with your guests.", th: "ดีเจเตรียมอุปกรณ์และเช็กเสียงตามเวลาที่ตกลงไว้ก่อนแขกมาถึง เลือกคนหนึ่งให้ดีเจติดต่อหน้างาน เพื่อให้คุณได้อยู่กับแขก" } },
  ],
  details: {
    heading: [{ en: "GOOD TO KNOW", th: "เรื่องที่ควรรู้" }, { en: "Check these", th: "เช็กก่อน" }, { en: "before a party at home.", th: "จัดปาร์ตี้ที่บ้าน" }],
    items: [
      { title: { en: "Neighbours and house rules", th: "เพื่อนบ้านและกฎของที่พัก" }, body: { en: "Ask the condo office, the housing estate or the villa owner whether a DJ is allowed, how loud it may be and when music must stop. Tell us the finishing time, and we plan the set to end by then.", th: "ถามนิติบุคคลคอนโด หมู่บ้าน หรือเจ้าของวิลล่าว่าให้มีดีเจได้ไหม ใช้เสียงได้ดังแค่ไหน และต้องหยุดดนตรีกี่โมง แจ้งเวลาเลิกให้เราทราบ เราจะวางเซ็ตให้จบตามเวลานั้น" } },
      { title: { en: "Speakers and DJ equipment", th: "ลำโพงและอุปกรณ์ดีเจ" }, body: { en: "Most homes have no DJ decks, and home speakers may be too small for a party. Send us photos of what you have. The quotation says what the DJ brings and what has to be rented.", th: "บ้านส่วนใหญ่ไม่มีเครื่องเล่นดีเจ และลำโพงบ้านอาจเล็กเกินไปสำหรับปาร์ตี้ ส่งรูปอุปกรณ์ที่มีมาให้เราดู ใบเสนอราคาจะระบุว่าดีเจนำอะไรมาและต้องเช่าอะไรเพิ่ม" } },
      { title: { en: "Space, power and rain", th: "พื้นที่ ไฟฟ้า และฝน" }, body: { en: "The DJ needs a steady table, a power socket nearby and shade during the day. For a garden or a pool party, choose a covered spot or decide where everything moves if it rains.", th: "ดีเจต้องมีโต๊ะที่มั่นคง ปลั๊กไฟใกล้ ๆ และร่มเงาในช่วงกลางวัน หากจัดในสวนหรือริมสระ ควรเลือกจุดที่มีหลังคา หรือตกลงไว้ก่อนว่าจะย้ายไปที่ไหนเมื่อฝนตก" } },
      EVENT_COVER,
    ],
  },
  checklist: {
    heading: [{ en: "WHAT TO TELL US", th: "ข้อมูลที่ควรแจ้ง" }, { en: "Eight things", th: "8 เรื่อง" }, { en: "for a clear quote.", th: "เพื่อใบเสนอราคาที่ชัดเจน" }],
    items: [
      { en: "The date, and when the music starts and stops", th: "วันที่ และเวลาเริ่มและหยุดดนตรี" },
      { en: "The place: home, condo, villa, restaurant or hotel function room", th: "สถานที่: บ้าน คอนโด วิลล่า ร้านอาหาร หรือห้องจัดเลี้ยงในโรงแรม" },
      { en: "Indoors or outdoors", th: "ในร่มหรือกลางแจ้ง" },
      { en: "How many guests, and their ages", th: "จำนวนแขกและช่วงอายุ" },
      { en: "Three or four songs that always work with your friends", th: "เพลง 3–4 เพลงที่เพื่อน ๆ ของคุณชอบเสมอ" },
      { en: "Music you do not want", th: "เพลงที่ไม่อยากได้ยิน" },
      { en: "Speakers and equipment already there", th: "ลำโพงและอุปกรณ์ที่มีอยู่แล้ว" },
      { en: "Your budget for music", th: "งบประมาณสำหรับดนตรี" },
    ],
  },
  artistIds: ["dj-linze", "dj-camilo", "dj-ize", "marco-monti", "dj-vita", "dj-krit", "dj-dj-furry"],
  questions: [
    { q: { en: "What does a DJ for a private party cost?", th: "จ้างดีเจงานปาร์ตี้ส่วนตัวราคาเท่าไร?" }, a: { en: "It depends on the hours, the date, the DJ, the equipment and the travel. Send us those and we send a quotation that lists what is included.", th: "ขึ้นอยู่กับจำนวนชั่วโมง วันที่ ดีเจ อุปกรณ์ และการเดินทาง แจ้งข้อมูลเหล่านี้มา แล้วเราจะส่งใบเสนอราคาที่ระบุว่ารวมอะไรบ้าง" }, link: PRICES_LINK },
    { q: { en: "Which DJ suits a mixed group of friends and family?", th: "แขกมีทั้งเพื่อนและครอบครัว ควรเลือกดีเจแบบไหน?" }, a: { en: "Look for open format, which means a DJ who mixes many styles. Linze plays pop, Thai pop and K-pop and takes requests. For one clear style, DJ Ize plays R&B, soul and hip-hop with music from the ’80s and ’90s, and Camilo plays salsa and Latin.", th: "มองหาดีเจแบบ Open Format คือดีเจที่เล่นได้หลายแนว Linze เล่นป๊อป ไทยป๊อป และเคป๊อป และรับคำขอเพลง หากอยากได้แนวที่ชัดเจน DJ Ize เล่น R&B โซล และฮิปฮอป พร้อมเพลงยุค 80s และ 90s ส่วน Camilo เล่นซัลซ่าและเพลงละติน" } },
    { q: { en: "How long does the DJ play?", th: "ดีเจเล่นนานแค่ไหน?" }, a: { en: "Our DJs' evening sets at venues usually run between two and four hours. If you want music for longer, we can add a live act at the start or a second DJ. Agree any extra time before the party.", th: "ปกติเซ็ตช่วงค่ำของดีเจเราที่ร้านและโรงแรมยาวราว 2–4 ชั่วโมง หากอยากให้มีดนตรีนานกว่านั้น เราเพิ่มดนตรีสดช่วงต้นงานหรือดีเจคนที่สองได้ ควรตกลงเรื่องเวลาเพิ่มก่อนวันงาน" } },
    { q: { en: "Can guests ask for songs?", th: "แขกขอเพลงได้ไหม?" }, a: { en: "Tell us beforehand if you would like that. Some DJs take requests and others keep to one style, so it helps us choose.", th: "แจ้งเราล่วงหน้าหากอยากให้แขกขอเพลงได้ ดีเจบางคนรับคำขอเพลง บางคนเล่นแนวเดียว ข้อมูลนี้ช่วยให้เราเลือกดีเจได้ตรงขึ้น" } },
    EVENT_TRAVEL,
    CONFIRMED,
  ],
  other: [
    { text: { en: "Planning a wedding?", th: "กำลังวางแผนงานแต่งงาน?" }, href: "/events/weddings", link: { en: "Weddings", th: "งานแต่งงาน" } },
    { text: { en: "Is it a company party?", th: "เป็นงานเลี้ยงบริษัทใช่ไหม?" }, href: "/events/corporate", link: { en: "Corporate events", th: "งานบริษัท" } },
  ],
  brief: { occasion: { en: "A private celebration", th: "งานฉลองส่วนตัว" }, source: "events", nightsPerWeek: "One-off event" },
};

export const RESIDENCIES: LandingConfig = {
  page: {
    path: "/venues/residencies", name: { en: "DJ residencies for hotels, rooftops and restaurants", th: "ดีเจประจำสำหรับโรงแรม รูฟท็อป และร้านอาหาร" }, parents: [{ name: { en: "Venues", th: "สถานที่" }, path: "/venues" }], serviceType: "Resident DJ programme",
    metaTitle: { en: "DJ residencies for hotels & rooftops in Thailand — Bright Ears", th: "ดีเจประจำสำหรับโรงแรมและรูฟท็อปในประเทศไทย — Bright Ears" },
    metaDescription: { en: "How a DJ residency works for a hotel bar, rooftop or restaurant: choosing DJs, set lengths, the music brief, equipment, cover and feedback. From Bright Ears in Bangkok.", th: "ดีเจประจำสำหรับบาร์โรงแรม รูฟท็อป และร้านอาหารทำงานอย่างไร ตั้งแต่เลือกดีเจ ความยาวเซ็ต บรีฟดนตรี อุปกรณ์ ดีเจแทน ไปจนถึงความคิดเห็น โดย Bright Ears กรุงเทพฯ" },
  },
  eyebrow: { en: "FOR HOTEL BARS, ROOFTOPS & RESTAURANTS", th: "สำหรับบาร์โรงแรม รูฟท็อป และร้านอาหาร" },
  title: [{ en: "DJ residencies", th: "ดีเจประจำ" }, { en: "for hotels and rooftops.", th: "สำหรับโรงแรมและรูฟท็อป" }],
  intro: { en: "A residency puts DJs in your venue on fixed nights, playing to a music brief written for that room. We choose the DJs with you, run the schedule and arrange cover. It can be one night a week or every night.", th: "ดีเจประจำคือการมีดีเจเล่นที่ร้านของคุณในคืนที่กำหนดไว้แน่นอน ตามบรีฟดนตรีที่เขียนขึ้นสำหรับสถานที่นั้น เราเลือกดีเจร่วมกับคุณ ดูแลตาราง และจัดหาดีเจแทน จะเป็นสัปดาห์ละคืนหรือทุกคืนก็ได้" },
  action: { en: "Tell us about your venue", th: "เล่าเรื่องสถานที่ของคุณ" },
  heroArtistId: "dj-benji", stamp: "WEEK / AFTER / WEEK", showClients: true,
  formats: {
    heading: { en: "Ways to fill the week", th: "รูปแบบการจัดดีเจในสัปดาห์" },
    items: [
      { en: "One DJ for the whole evening", th: "ดีเจหนึ่งคนตลอดค่ำคืน" },
      { en: "Two DJs: an early set and a late set", th: "ดีเจสองคน เซ็ตหัวค่ำและเซ็ตดึก" },
      { en: "Weekends only, or a different DJ each night", th: "เฉพาะสุดสัปดาห์ หรือดีเจคนละคนในแต่ละคืน" },
      { en: "A DJ with saxophone or percussion for brunch or sunset", th: "ดีเจร่วมกับแซกโซโฟนหรือเพอร์คัชชันสำหรับบรันช์หรือช่วงพระอาทิตย์ตก" },
    ],
  },
  stepsHeading: [{ en: "FROM FIRST CALL TO A REGULAR PROGRAMME", th: "ตั้งแต่เริ่มคุยจนเป็นโปรแกรมประจำ" }, { en: "How a residency", th: "ดีเจประจำ" }, { en: "takes shape.", th: "เริ่มต้นอย่างไร" }],
  steps: [
    { title: { en: "Start with the room", th: "เริ่มจากสถานที่" }, body: { en: "Tell us who your guests are, how the evening changes from dinner to late, and which nights need help.", th: "บอกเราว่าแขกของคุณเป็นใคร บรรยากาศเปลี่ยนไปอย่างไรตั้งแต่มื้อค่ำจนถึงช่วงดึก และคืนไหนที่ต้องการดนตรีมากขึ้น" } },
    { title: { en: "Write the music brief", th: "เขียนบรีฟดนตรี" }, body: { en: "Together we set the styles, the energy for each part of the evening, the volume and what should never be played.", th: "เรากำหนดร่วมกันว่าใช้แนวเพลงใด แต่ละช่วงของค่ำคืนควรสนุกหรือผ่อนคลายแค่ไหน ระดับเสียงเท่าไร และเพลงแบบไหนที่ไม่ควรเล่น" } },
    { title: { en: "Choose the DJs", th: "เลือกดีเจ" }, body: { en: "Pick from the roster or ask us for a selection. We check who is free for the nights you want before we propose anyone.", th: "เลือกจากรายชื่อดีเจหรือให้เราเสนอ เราตรวจสอบก่อนว่าใครว่างในคืนที่คุณต้องการ แล้วจึงเสนอชื่อ" } },
    { title: { en: "Agree the terms", th: "ตกลงเงื่อนไข" }, body: { en: "The quotation sets out the nights, set times, DJs, equipment, cover arrangements and fees. A four-week paid series is one way to begin.", th: "ใบเสนอราคาระบุคืนที่เล่น เวลาแสดง ดีเจ อุปกรณ์ แนวทางจัดหาดีเจแทน และค่าบริการ จะเริ่มจากโปรแกรมแบบมีค่าบริการ 4 สัปดาห์ก่อนก็ได้" } },
    { title: { en: "Review as it runs", th: "ปรับไประหว่างทาง" }, body: { en: "After a set, your manager can rate it from 1 to 5 stars on LINE and add a comment. We use that when we talk about the next schedule with you.", th: "หลังจบเซ็ต ผู้จัดการของคุณให้คะแนน 1–5 ดาวและเพิ่มความคิดเห็นผ่าน LINE ได้ เรานำข้อมูลนี้มาคุยกับคุณเมื่อวางตารางถัดไป" } },
  ],
  details: {
    heading: [{ en: "GOOD TO KNOW", th: "เรื่องที่ควรรู้" }, { en: "What to settle", th: "สิ่งที่ควรตกลง" }, { en: "before the first night.", th: "ก่อนคืนแรก" }],
    items: [
      { title: { en: "Set lengths", th: "ความยาวของเซ็ต" }, body: { en: "Residency sets usually run between two and four hours. One DJ can cover a shorter evening. For a longer one we usually split the night between two DJs.", th: "เซ็ตของดีเจประจำมักยาวราว 2–4 ชั่วโมง ค่ำคืนที่สั้นกว่าใช้ดีเจคนเดียวได้ ถ้ายาวกว่านั้นเรามักแบ่งเป็นสองเซ็ตให้ดีเจสองคน" } },
      { title: { en: "Equipment", th: "อุปกรณ์" }, body: { en: "A residency normally uses the venue's own DJ equipment and sound system. Tell us what you have. If something is missing, we agree who supplies it before the first night.", th: "โดยทั่วไปดีเจประจำใช้อุปกรณ์ดีเจและเครื่องเสียงของสถานที่ แจ้งให้เราทราบว่ามีอะไรบ้าง หากขาดสิ่งใด เราตกลงกันก่อนคืนแรกว่าใครเป็นผู้จัดเตรียม" } },
      { title: { en: "Cover", th: "ดีเจแทน" }, body: { en: "If a DJ cannot play, we find a replacement from the roster, pass on the music brief and confirm the change with your team.", th: "หากดีเจมาเล่นไม่ได้ เราหาดีเจแทนจากรายชื่อของเรา ส่งต่อบรีฟดนตรี และยืนยันการเปลี่ยนตัวกับทีมของคุณ" } },
      { title: { en: "Rain on an open rooftop", th: "ฝนตกบนรูฟท็อปกลางแจ้ง" }, body: { en: "Decide in advance who calls off a set, by what time, and whether the DJ can move indoors. We put what you agree in the terms.", th: "ตกลงล่วงหน้าว่าใครเป็นผู้ตัดสินใจยกเลิกเซ็ต ภายในเวลาใด และย้ายดีเจเข้าในร่มได้หรือไม่ เราจะระบุสิ่งที่ตกลงกันไว้ในเงื่อนไข" } },
    ],
  },
  checklist: {
    heading: [{ en: "WHAT TO TELL US", th: "ข้อมูลที่ควรแจ้ง" }, { en: "What we ask", th: "สิ่งที่เราถาม" }, { en: "about your venue.", th: "เกี่ยวกับสถานที่" }],
    items: [
      { en: "The type of venue and how many guests it holds", th: "ประเภทสถานที่และจำนวนแขกที่รองรับ" },
      { en: "Opening hours, and the nights and hours you want a DJ", th: "เวลาเปิดปิด คืนและช่วงเวลาที่ต้องการดีเจ" },
      { en: "Who comes, and how that changes through the week", th: "กลุ่มลูกค้า และเปลี่ยนไปอย่างไรในแต่ละวัน" },
      { en: "Music that works for you, and music that does not", th: "แนวเพลงที่เข้ากับร้านและแนวที่ไม่เข้า" },
      { en: "DJ equipment, speakers and any sound limit", th: "อุปกรณ์ดีเจ ลำโพง และข้อจำกัดเรื่องเสียง" },
      { en: "Whether the DJ plays indoors or outdoors", th: "ดีเจเล่นในร่มหรือกลางแจ้ง" },
      { en: "When you want to start", th: "วันที่อยากเริ่ม" },
      { en: "Your monthly budget", th: "งบประมาณต่อเดือน" },
    ],
  },
  artistIds: ["dj-joyyly", "dj-rabbitdisco", "dj-fen", "dj-ize", "dj-ufo", "dj-scotty-b"],
  questions: [
    { q: { en: "What does a resident DJ cost?", th: "ดีเจประจำราคาเท่าไร?" }, a: { en: "It depends on the number of nights, the hours, the DJs and the equipment. Send us the nights you have in mind and we quote for the programme.", th: "ขึ้นอยู่กับจำนวนคืน จำนวนชั่วโมง ดีเจ และอุปกรณ์ แจ้งคืนที่คุณต้องการ แล้วเราจะเสนอราคาสำหรับทั้งโปรแกรม" }, link: PRICES_LINK },
    { q: { en: "Can we start with a few evenings?", th: "เริ่มจากบางคืนก่อนได้ไหม?" }, a: { en: "Yes. Tell us which evenings and hours you have in mind. We can scope a four-week paid programme around them, and going on after that is a separate decision.", th: "ได้ บอกวันและเวลาที่ต้องการ เราวางขอบเขตโปรแกรมแบบมีค่าบริการ 4 สัปดาห์ตามนั้นได้ ส่วนการทำต่อหลังจากนั้นค่อยตัดสินใจกันอีกครั้ง" } },
    { q: { en: "Is it the same DJ every night?", th: "เป็นดีเจคนเดิมทุกคืนไหม?" }, a: { en: "That is your choice. Some venues like one familiar face on a fixed night, others prefer several DJs across the week. The schedule shows who plays when.", th: "คุณเลือกได้ บางแห่งชอบให้ดีเจคนเดิมเล่นคืนเดิม บางแห่งชอบให้มีดีเจหลายคนตลอดสัปดาห์ ตารางจะแสดงว่าใครเล่นเมื่อไร" } },
    { q: { en: "What if a DJ does not suit the room?", th: "ถ้าดีเจไม่เข้ากับร้านจะทำอย่างไร?" }, a: { en: "Tell us what is not working. We go back to the brief with the DJ, or propose someone else for that night.", th: "บอกเราว่าส่วนไหนยังไม่ลงตัว เราจะกลับไปคุยเรื่องบรีฟกับดีเจ หรือเสนอดีเจคนอื่นสำหรับคืนนั้น" } },
    { q: { en: "Where do we see the schedule?", th: "ดูตารางได้ที่ไหน?" }, a: { en: "In the venue portal, where your team can view and download it. Day-to-day messages and feedback can stay on LINE.", th: "ดูและดาวน์โหลดได้ในพอร์ทัลสำหรับสถานที่ ส่วนการติดต่อประจำวันและความคิดเห็นใช้ LINE ได้ตามปกติ" } },
    CONFIRMED,
  ],
  other: [
    { text: { en: "Want the overview of what we do for venues?", th: "อยากดูภาพรวมบริการสำหรับสถานที่?" }, href: "/venues", link: { en: "Venue programmes", th: "โปรแกรมดนตรีสำหรับสถานที่" } },
    { text: { en: "Planning one special night?", th: "กำลังวางแผนคืนพิเศษหนึ่งคืน?" }, href: "/events", link: { en: "Event music", th: "ดนตรีสำหรับอีเวนต์" } },
  ],
  brief: { occasion: { en: "A regular venue programme", th: "โปรแกรมดนตรีประจำสถานที่" }, source: "residencies", actType: "DJ" },
};

/* ------------------------------------------------------------------ prices */

export type PriceRange = { booking: { en: string; th: string }; range: { en: string; th: string }; includes: { en: string; th: string } };

/**
 * Approved by the owner on 30 December 2026. Change a figure only with a new
 * approval. While the list has entries, /dj-cost-bangkok shows them, is indexed
 * and is in the sitemap. The page is linked from /, /venues, /events, the cost
 * answers above that these ranges cover, and public/llms.txt.
 */
export const APPROVED_PRICE_RANGES: PriceRange[] = [
  {
    booking: { en: "Resident DJ for a bar, restaurant or hotel", th: "ดีเจประจำสำหรับบาร์ ร้านอาหาร หรือโรงแรม" },
    range: { en: "THB 1,250 to 2,500 an hour, before VAT", th: "ชั่วโมงละ 1,250 ถึง 2,500 บาท ไม่รวมภาษีมูลค่าเพิ่ม" },
    includes: {
      en: "One DJ on regular nights in Bangkok, using the venue's equipment. Four hours cost THB 5,000 to 10,000 a night. Friday and Saturday late sets are at the upper end.",
      th: "ดีเจ 1 คนสำหรับงานประจำในกรุงเทพฯ โดยใช้อุปกรณ์ของสถานที่ 4 ชั่วโมงราคา 5,000 ถึง 10,000 บาทต่อคืน ช่วงดึกวันศุกร์และเสาร์อยู่ในช่วงราคาสูง",
    },
  },
  {
    booking: { en: "DJ for a private party or company event", th: "ดีเจสำหรับปาร์ตี้ส่วนตัวหรืองานบริษัท" },
    range: { en: "THB 8,000 to 20,000, before VAT", th: "8,000 ถึง 20,000 บาท ไม่รวมภาษีมูลค่าเพิ่ม" },
    includes: {
      en: "One DJ for up to four hours in Bangkok. Equipment and travel outside Bangkok are extra.",
      th: "ดีเจ 1 คน ไม่เกิน 4 ชั่วโมงในกรุงเทพฯ อุปกรณ์และการเดินทางนอกกรุงเทพฯ คิดเพิ่ม",
    },
  },
];

/** Shown under the table. Older copies of our site still quote hourly rates. */
export const PRICE_NOTE = {
  en: "Weddings, live musicians, guest DJs and New Year's Eve are quoted individually. Your quotation gives the exact price. Hourly rates in older copies of our website no longer apply.",
  th: "งานแต่งงาน นักดนตรีสด ดีเจรับเชิญ และคืนส่งท้ายปีเก่าเสนอราคาเป็นรายงาน ราคาที่แน่นอนอยู่ในใบเสนอราคาของคุณ ราคาต่อชั่วโมงในเว็บไซต์ฉบับเก่าของเราไม่ใช้แล้ว",
};

export const djCostPageIsPublic = (ranges: readonly PriceRange[] = APPROVED_PRICE_RANGES) => ranges.length > 0;

export const DJ_COST: LandingConfig = {
  page: {
    path: DJ_COST_PATH, name: { en: "What a DJ costs in Bangkok", th: "ค่าจ้างดีเจในกรุงเทพฯ" }, parents: [],
    metaTitle: { en: "What does a DJ cost in Bangkok? — Bright Ears", th: "จ้างดีเจในกรุงเทพฯ ราคาเท่าไร? — Bright Ears" },
    metaDescription: { en: "What changes the price of a DJ in Bangkok: hours, night, equipment, experience, travel, and one event or a residency. Plus what a good quotation should list.", th: "อะไรทำให้ค่าจ้างดีเจในกรุงเทพฯ ต่างกัน: จำนวนชั่วโมง คืนที่จัด อุปกรณ์ ประสบการณ์ การเดินทาง และงานครั้งเดียวหรืองานประจำ พร้อมสิ่งที่ใบเสนอราคาควรระบุ" },
  },
  eyebrow: { en: "DJ PRICES, EXPLAINED", th: "อธิบายเรื่องราคาดีเจ" },
  title: [{ en: "What does a DJ cost", th: "จ้างดีเจ" }, { en: "in Bangkok?", th: "ในกรุงเทพฯ ราคาเท่าไร?" }],
  intro: { en: "The price depends on the hours, the night, the DJ, the equipment and the travel, and on whether you book one event or a regular programme. Here is what each of those changes, so you can compare quotations fairly.", th: "ราคาขึ้นอยู่กับจำนวนชั่วโมง คืนที่จัด ตัวดีเจ อุปกรณ์ และการเดินทาง รวมถึงว่าเป็นงานครั้งเดียวหรือโปรแกรมประจำ หน้านี้อธิบายว่าแต่ละเรื่องมีผลอย่างไร เพื่อให้คุณเปรียบเทียบใบเสนอราคาได้อย่างเป็นธรรม" },
  action: { en: "Ask for a quotation", th: "ขอใบเสนอราคา" },
  heroArtistId: "dj-mizuyo", stamp: "HOURS / NIGHT / SOUND",
  detailsFirst: true,
  details: {
    heading: [{ en: "WHAT CHANGES THE PRICE", th: "สิ่งที่มีผลต่อราคา" }, { en: "Six things", th: "6 เรื่อง" }, { en: "you are paying for.", th: "ที่คุณจ่าย" }],
    items: [
      { title: { en: "Hours", th: "จำนวนชั่วโมง" }, body: { en: "Most DJ fees are worked out from the playing time. A long evening may need two DJs. If the party might run over, agree the price of an extra hour before the night.", th: "ค่าดีเจส่วนใหญ่คิดจากเวลาเล่น ค่ำคืนที่ยาวอาจต้องใช้ดีเจสองคน หากงานอาจเลยเวลา ควรตกลงราคาชั่วโมงเพิ่มไว้ก่อนวันงาน" } },
      { title: { en: "The night", th: "คืนที่จัดงาน" }, body: { en: "Friday and Saturday are busier than the start of the week and usually cost more. New Year's Eve is priced on its own.", th: "คืนวันศุกร์และเสาร์มีงานมากกว่าช่วงต้นสัปดาห์และมักราคาสูงกว่า ส่วนคืนส่งท้ายปีเก่าคิดราคาแยกต่างหาก" } },
      { title: { en: "The DJ", th: "ตัวดีเจ" }, body: { en: "Experience and demand count. A guest DJ people come to hear usually costs more than a resident. A saxophonist, a singer or an MC is a separate fee.", th: "ประสบการณ์และความนิยมมีผล ดีเจรับเชิญที่คนตั้งใจมาฟังมักราคาสูงกว่าดีเจประจำ ส่วนนักแซกโซโฟน นักร้อง หรือพิธีกรเป็นค่าบริการแยก" } },
      { title: { en: "Equipment", th: "อุปกรณ์" }, body: { en: "If the venue has working decks and speakers, you pay for the DJ. If not, rental, delivery, set-up and a technician may come on top.", th: "หากสถานที่มีเครื่องเล่นและลำโพงที่ใช้งานได้ คุณจ่ายเฉพาะค่าดีเจ หากไม่มี อาจมีค่าเช่า ค่าขนส่ง ค่าติดตั้ง และค่าช่างเทคนิคเพิ่ม" } },
      { title: { en: "Travel", th: "การเดินทาง" }, body: { en: "A venue far from where the DJ lives can add transport, and a room if the night ends late.", th: "สถานที่ที่ไกลจากที่พักของดีเจอาจมีค่าเดินทางเพิ่ม และค่าที่พักหากงานเลิกดึก" } },
      { title: { en: "One event or a residency", th: "งานครั้งเดียวหรืองานประจำ" }, body: { en: "One event carries its own planning, set-up and soundcheck. A residency spreads that work over many nights, so an hour usually costs less.", th: "งานครั้งเดียวต้องวางแผน ติดตั้ง และซาวด์เช็กเฉพาะงานนั้น ส่วนงานประจำกระจายงานเหล่านี้ไปหลายคืน ราคาต่อชั่วโมงจึงมักต่ำกว่า" } },
    ],
  },
  formats: {
    heading: { en: "A quotation should list", th: "ใบเสนอราคาควรระบุ" },
    items: [
      { en: "The names of the artists", th: "ชื่อศิลปิน" },
      { en: "Set times and the price of extra time", th: "เวลาแสดงและราคาเมื่อเพิ่มเวลา" },
      { en: "Who provides each piece of equipment", th: "ใครจัดเตรียมอุปกรณ์แต่ละชิ้น" },
      { en: "Travel and overnight stays", th: "ค่าเดินทางและที่พัก" },
      { en: "Whether VAT is included", th: "รวมภาษีมูลค่าเพิ่มแล้วหรือยัง" },
      { en: "Payment and cancellation terms", th: "เงื่อนไขการชำระเงินและการยกเลิก" },
      { en: "What happens if an artist cannot play", th: "จะทำอย่างไรหากศิลปินมาไม่ได้" },
    ],
  },
  stepsHeading: [{ en: "FROM QUESTION TO QUOTATION", th: "จากคำถามถึงใบเสนอราคา" }, { en: "How to get", th: "ขอราคา" }, { en: "a firm price.", th: "ที่ชัดเจนได้อย่างไร" }],
  steps: [
    { title: { en: "Send five details", th: "ส่งข้อมูล 5 อย่าง" }, body: { en: "The date, the venue, the hours, the number of guests and the kind of music. Add your budget if you have one.", th: "วัน สถานที่ จำนวนชั่วโมง จำนวนแขก และแนวดนตรี หากมีงบประมาณแล้วแจ้งมาด้วย" } },
    { title: { en: "Say what is in the room", th: "บอกว่าสถานที่มีอะไร" }, body: { en: "Decks, mixer, speakers, microphones. A photo of the DJ booth on LINE answers most questions.", th: "เครื่องเล่น มิกเซอร์ ลำโพง ไมโครโฟน รูปถ่ายบูธดีเจทาง LINE ช่วยตอบคำถามได้เกือบทั้งหมด" } },
    { title: { en: "Compare like with like", th: "เปรียบเทียบบนเงื่อนไขเดียวกัน" }, body: { en: "We check who is free and send a quotation for the full scope. If another one is cheaper, look at the hours, the equipment and what it says about cover.", th: "เราตรวจสอบคิวศิลปินและส่งใบเสนอราคาสำหรับขอบเขตงานทั้งหมด หากมีเจ้าอื่นถูกกว่า ลองดูจำนวนชั่วโมง อุปกรณ์ และเงื่อนไขเรื่องดีเจแทน" } },
  ],
  questions: [
    { q: { en: "Is sound equipment included in the price of a DJ?", th: "ราคาดีเจรวมเครื่องเสียงหรือไม่?" }, a: { en: "Only if the quotation says so. Tell us what is on site, and ours will say what the DJ, the venue and any production team each provide.", th: "รวมก็ต่อเมื่อระบุไว้ในใบเสนอราคา แจ้งอุปกรณ์ที่มีในสถานที่ แล้วใบเสนอราคาของเราจะระบุว่าดีเจ สถานที่ และทีมโปรดักชันจัดเตรียมอะไร" } },
    { q: { en: "Is it cheaper to book a DJ for several nights?", th: "จองดีเจหลายคืนถูกกว่าไหม?" }, a: { en: "An hour usually costs less in a regular programme than at a single event, because the planning and set-up are shared across the nights.", th: "โดยทั่วไปราคาต่อชั่วโมงของโปรแกรมประจำต่ำกว่างานครั้งเดียว เพราะการวางแผนและการเตรียมงานกระจายไปหลายคืน" } },
    { q: { en: "Can you work to a budget?", th: "ทำงานตามงบประมาณได้ไหม?" }, a: { en: "Tell us the figure and we say what it covers. Fewer hours, a weekday or the venue's own equipment are the usual ways to bring a price down.", th: "แจ้งตัวเลขมา แล้วเราจะบอกว่าทำอะไรได้บ้าง วิธีลดราคาที่ใช้กันบ่อยคือลดชั่วโมง เลือกวันธรรมดา หรือใช้อุปกรณ์ของสถานที่" } },
    CONFIRMED,
  ],
  other: [
    { text: { en: "Need music on regular nights?", th: "ต้องการดนตรีเป็นประจำ?" }, href: "/venues/residencies", link: { en: "DJ residencies", th: "ดีเจประจำ" } },
    { text: { en: "Planning an event?", th: "กำลังวางแผนงานอีเวนต์?" }, href: "/events", link: { en: "Event music", th: "ดนตรีสำหรับอีเวนต์" } },
  ],
  brief: { occasion: { en: "", th: "" }, source: "dj-cost" },
};

/** Listed in the sitemap, in this order. The cost page is added in app/sitemap.ts. */
// Two saxophonists, then DJs to pair with them. The copy does not say that they
// have played together. What it says about each saxophonist is on their profile.
export const SAXOPHONE: LandingConfig = {
  page: {
    path: "/acts/saxophone", name: { en: "Saxophonists for hire", th: "นักแซกโซโฟนสำหรับงานและโรงแรม" },
    parents: [{ name: { en: "Live acts", th: "ดนตรีสด" }, path: "/acts" }], serviceType: "Saxophonist and DJ booking",
    metaTitle: { en: "Saxophonist for hire in Bangkok, solo or with a DJ — Bright Ears", th: "จ้างนักแซกโซโฟน กรุงเทพฯ เล่นเดี่ยวหรือคู่กับดีเจ — Bright Ears" },
    metaDescription: { en: "Book a saxophonist in Bangkok or elsewhere in Thailand for a wedding, hotel brunch or company event: solo, with a DJ, or one performer who does both.", th: "จองนักแซกโซโฟนในกรุงเทพฯ และทั่วประเทศไทย สำหรับงานแต่งงาน บรันช์ในโรงแรม และงานบริษัท เล่นเดี่ยว เล่นกับดีเจ หรือคนเดียวที่ทำทั้งสองอย่าง" },
  },
  eyebrow: { en: "FOR WEDDINGS, HOTELS & EVENTS", th: "สำหรับงานแต่งงาน โรงแรม และอีเวนต์" },
  title: [{ en: "A saxophonist,", th: "นักแซกโซโฟน" }, { en: "with or without a DJ.", th: "เล่นเดี่ยวหรือคู่กับดีเจ" }],
  intro: { en: "Book a saxophonist on their own, a saxophonist playing over a DJ, or one performer who does both. We are based in Bangkok and book artists across Thailand. The saxophonist and the DJ come in the same quotation.", th: "จองนักแซกโซโฟนเล่นเดี่ยว เล่นสดคู่กับดีเจ หรือศิลปินคนเดียวที่ทำทั้งสองอย่าง เราอยู่ในกรุงเทพฯ และจัดหาศิลปินทั่วประเทศไทย ทั้งนักแซกโซโฟนและดีเจอยู่ในใบเสนอราคาเดียวกัน" },
  action: { en: "Ask about your date", th: "สอบถามสำหรับวันของคุณ" },
  heroArtistId: "dj-scotty-b", stamp: "BRUNCH / COCKTAILS / PARTY",
  heroFromRoster: [{ id: "kozy-kui", position: "50% 40%" }, { id: "dj-sir-i-sax", position: "50% 40%" }],
  detailsFirst: true,
  details: {
    heading: [{ en: "THREE WAYS TO BOOK", th: "จองได้ 3 แบบ" }, { en: "Solo, with a DJ,", th: "เล่นเดี่ยว คู่กับดีเจ" }, { en: "or both in one.", th: "หรือครบในคนเดียว" }],
    items: [
      { title: { en: "Saxophone on its own", th: "แซกโซโฟนเดี่ยว" }, body: { en: "For a ceremony, a cocktail hour or dinner in a lounge, where people want to talk. If you would like accompaniment, tell us and we agree with the player what they perform to.", th: "เหมาะกับช่วงพิธี ค็อกเทล หรือมื้อค่ำในเลานจ์ที่แขกอยากคุยกัน หากต้องการดนตรีประกอบ แจ้งเราได้ เราจะตกลงกับนักดนตรีว่าจะเล่นคู่กับอะไร" } },
      { title: { en: "Saxophone over a DJ", th: "แซกโซโฟนคู่กับดีเจ" }, body: { en: "The DJ plays the whole session and the saxophonist joins for the parts you choose. Sir i Sax works this way. He also plays flute, and bongos when a brunch needs more rhythm.", th: "ดีเจเล่นตลอดช่วงงาน และนักแซกโซโฟนเข้ามาเล่นในช่วงที่คุณเลือก Sir i Sax เล่นในรูปแบบนี้ เขาเล่นฟลุตด้วย และเล่นบองโกเมื่อบรันช์ต้องการจังหวะมากขึ้น" } },
      { title: { en: "One performer, sax and DJ", th: "คนเดียว ทั้งแซกโซโฟนและดีเจ" }, body: { en: "Kozy Kui plays saxophone over his own DJ sets and brings a controller, microphones and a PA. That helps when the stage is small or the venue has no DJ equipment.", th: "Kozy Kui เล่นแซกโซโฟนสดบนเซ็ตดีเจของตัวเอง และนำคอนโทรลเลอร์ ไมโครโฟน และเครื่องเสียงมาเอง เหมาะเมื่อเวทีเล็กหรือสถานที่ไม่มีอุปกรณ์ดีเจ" } },
    ],
  },
  formats: {
    heading: { en: "Where it fits in the day", th: "ใช้ช่วงไหนของงานได้บ้าง" },
    items: [
      { en: "Wedding cocktails, then a DJ for the party", th: "ช่วงค็อกเทลงานแต่งงาน แล้วต่อด้วยดีเจในปาร์ตี้" },
      { en: "Hotel brunch with a DJ", th: "บรันช์ในโรงแรมคู่กับดีเจ" },
      { en: "Sunset on a rooftop", th: "ช่วงพระอาทิตย์ตกบนรูฟท็อป" },
      { en: "Guest arrival at a launch or gala dinner", th: "ช่วงต้อนรับแขกในงานเปิดตัวหรือกาล่าดินเนอร์" },
    ],
  },
  stepsHeading: [{ en: "FROM ENQUIRY TO SOUNDCHECK", th: "ตั้งแต่สอบถามจนถึงซาวด์เช็ก" }, { en: "How booking", th: "ขั้นตอน" }, { en: "works.", th: "การจอง" }],
  steps: [
    { title: { en: "Send the date, place and hours", th: "แจ้งวัน สถานที่ และเวลา" }, body: { en: "Say which part of the event the saxophone is for. If you already have a DJ, tell us who it is and what they play.", th: "บอกว่าอยากให้แซกโซโฟนเล่นช่วงไหนของงาน หากมีดีเจอยู่แล้ว แจ้งชื่อและแนวเพลงที่เล่น" } },
    { title: { en: "We check who is free", th: "เราตรวจสอบคิว" }, body: { en: "We have fewer saxophonists than DJs, so ask early if the date is fixed. We name the performer in the quotation.", th: "เรามีนักแซกโซโฟนน้อยกว่าดีเจ หากกำหนดวันแล้วควรสอบถามแต่เนิ่น ๆ เราจะระบุชื่อศิลปินในใบเสนอราคา" } },
    { title: { en: "Agree the set and the sound", th: "ตกลงช่วงเล่นและเครื่องเสียง" }, body: { en: "Playing times, breaks, volume, power and microphones are settled with you or the venue. The quotation says who brings what.", th: "เราตกลงเวลาเล่น ช่วงพัก ระดับเสียง ไฟฟ้า และไมโครโฟนกับคุณหรือสถานที่ ใบเสนอราคาจะระบุว่าใครเตรียมอะไร" } },
    { title: { en: "Soundcheck before guests arrive", th: "ซาวด์เช็กก่อนแขกมาถึง" }, body: { en: "The saxophonist and the DJ check their levels together. On the day they take cues from the person you name.", th: "นักแซกโซโฟนและดีเจปรับระดับเสียงด้วยกัน ในวันงานจะรับคิวจากคนที่คุณแจ้งชื่อไว้" } },
  ],
  checklist: {
    heading: [{ en: "WHAT TO TELL US", th: "ข้อมูลที่ควรแจ้ง" }, { en: "Seven things", th: "7 เรื่อง" }, { en: "for a clear quote.", th: "เพื่อใบเสนอราคาที่ชัดเจน" }],
    items: [
      { en: "The date and the venue", th: "วันและสถานที่" },
      { en: "Indoors or outdoors, and whether the stage is covered", th: "ในร่มหรือกลางแจ้ง และเวทีมีหลังคาหรือไม่" },
      { en: "When the saxophone should start and stop", th: "เวลาที่อยากให้แซกโซโฟนเริ่มและจบ" },
      { en: "Whether you need a DJ too", th: "ต้องการดีเจด้วยหรือไม่" },
      { en: "Speakers, mixer and microphones at the venue", th: "ลำโพง มิกเซอร์ และไมโครโฟนที่สถานที่มี" },
      { en: "Whether the player should walk among the guests", th: "อยากให้นักดนตรีเดินเล่นท่ามกลางแขกหรือไม่" },
      { en: "Songs you would like, and your budget", th: "เพลงที่อยากได้ และงบประมาณ" },
    ],
  },
  artistIds: ["kozy-kui", "dj-sir-i-sax", "dj-benji", "dj-yui-truluv", "dj-mizuyo", "dj-krit"],
  questions: [
    { q: { en: "What does a saxophonist cost?", th: "จ้างนักแซกโซโฟนราคาเท่าไร?" }, a: { en: "It depends on the date, the playing time, the travel, the sound equipment and whether you book a DJ as well. Send us those and we quote for that scope.", th: "ขึ้นอยู่กับวันที่ เวลาเล่น การเดินทาง เครื่องเสียง และการจองดีเจร่วมด้วยหรือไม่ แจ้งข้อมูลเหล่านี้มา แล้วเราจะเสนอราคาตามขอบเขตงาน" } },
    { q: { en: "Can a saxophonist join a DJ we have already booked?", th: "ให้นักแซกโซโฟนเล่นกับดีเจที่เราจองไว้แล้วได้ไหม?" }, a: { en: "Yes, if the DJ agrees. We need the DJ's contact, the style of music and the mixer they use, so both can plan the set and connect to the same sound system.", th: "ได้ หากดีเจตกลง เราต้องขอข้อมูลติดต่อของดีเจ แนวเพลง และมิกเซอร์ที่ใช้ เพื่อให้ทั้งสองคนวางแผนการเล่นและต่อเข้ากับเครื่องเสียงชุดเดียวกัน" } },
    { q: { en: "Can the saxophonist walk around the room?", th: "นักแซกโซโฟนเดินเล่นรอบห้องได้ไหม?" }, a: { en: "Ask us before you book. It takes a wireless microphone that works with the venue's sound system, and enough space between the tables. We check both and tell you if it can be done.", th: "สอบถามเราก่อนจอง เพราะต้องมีไมโครโฟนไร้สายที่ใช้กับเครื่องเสียงของสถานที่ได้ และมีที่ว่างระหว่างโต๊ะพอ เราจะตรวจสอบทั้งสองเรื่องและแจ้งว่าทำได้หรือไม่" } },
    { q: { en: "Can we ask for a particular song?", th: "ขอเพลงที่ต้องการได้ไหม?" }, a: { en: "Yes. Send the titles with your enquiry. The player confirms which ones they can perform and whether a new song needs time to prepare.", th: "ได้ ส่งชื่อเพลงมาพร้อมกับการสอบถาม นักดนตรีจะยืนยันว่าเล่นเพลงไหนได้ และเพลงใหม่ต้องใช้เวลาเตรียมหรือไม่" } },
    EVENT_TRAVEL,
    CONFIRMED,
  ],
  other: [
    { text: { en: "Want percussion, violin or a singer?", th: "อยากได้เพอร์คัสชัน ไวโอลิน หรือนักร้อง?" }, href: "/acts", link: { en: "Live acts", th: "ดนตรีสด" } },
    { text: { en: "Planning a wedding?", th: "กำลังวางแผนงานแต่งงาน?" }, href: "/events/weddings", link: { en: "Weddings", th: "งานแต่งงาน" } },
  ],
  brief: { occasion: { en: "", th: "" }, source: "acts", actType: "DJ with a live musician" },
};

export const SEARCH_PAGES = [WEDDINGS, CORPORATE, PRIVATE_PARTIES, RESIDENCIES, SAXOPHONE];
