import type {Metadata} from "next";
import {getPublicArtists} from "@/lib/agency/roster";
import {getRequestLocale} from "@/lib/i18n/server";
import {languageMeta,pageMeta} from "@/lib/marketing/site";
import {ArtistCatalogue} from "@/components/artist-catalogue";
import styles from "../agency.module.css";
export async function generateMetadata():Promise<Metadata>{const locale=await getRequestLocale();const th=locale==="th";return languageMeta(pageMeta(
 th?"จองดีเจและศิลปินดนตรีสดในประเทศไทย — Bright Ears":"DJs & live acts to book in Thailand — Bright Ears",
 th?"ดูโปรไฟล์ดีเจ นักดนตรี และนักร้องที่จองผ่าน Bright Ears ได้ในประเทศไทย เลือกตามแนวเพลงหรือรูปแบบการแสดง แล้วส่งรายชื่อที่สนใจให้เรา":"See the DJs, musicians and singers you can book through Bright Ears in Thailand. Filter by music style or act, read their profiles and send us your shortlist.",
),"/artists",locale);}
export default async function ArtistsPage(){
 const artists=await getPublicArtists();const th=(await getRequestLocale())==="th";
 return <div className={styles.cataloguePage}><header className={styles.directoryIntro}><p className={styles.kicker}>{th?"ดีเจของ Bright Ears":"THE BRIGHT EARS ROSTER"} / {th?"กรุงเทพฯ และพื้นที่อื่น ๆ":"BANGKOK & BEYOND"}</p><h1>{th?"คนที่ทำให้":"Good people."}<br/><em>{th?"ทุกคืนมีสีสัน":"Great selectors."}</em></h1><div><p>{th?"ทุกคนมีเสียงที่เป็นเอกลักษณ์ สำรวจโปรไฟล์ เลือกแนวเพลง และจัดรายชื่อดีเจสำหรับงานของคุณ":"Different personalities. Different records. Find a sound that feels like you, explore the artist behind it, and build your lineup."}</p><span>{artists.length?String(artists.length).padStart(2,"0"):"—"}<small>{th?"ศิลปินในรายชื่อ":"artists in the roster"}</small></span></div></header>{artists.length?<ArtistCatalogue artists={artists} th={th}/>:<div className={styles.emptyRoster}><h2>{th?"กำลังโหลดรายชื่อดีเจ":"The roster is temporarily unavailable."}</h2><a href="mailto:info@brightears.io">{th?"ติดต่อเราเพื่อรับโปรไฟล์ดีเจ":"Contact us for artist profiles"} ↗︎</a></div>}</div>;
}
