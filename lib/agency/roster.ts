import { cache } from "react";
import { createHash } from "node:crypto";
import curated from "./roster-assets.json";
import presentation from "./roster-presentation.json";
import { PUBLIC_ROSTER_CATEGORIES, type BuyerAct } from "./acts";
import { ACT_TAGS, type ActTag } from "./catalogue-tags";
const hiddenArtistIds = new Set<string>(presentation.hiddenArtistIds);
export const heroArtists = curated.heroes.filter(artist => !hiddenArtistIds.has(artist.id) && artist.image);

export type AgencyArtist = {
  id: string; name: string; bio: string; bioTh: string; city: string; genres: string[];
  image: string | null; gallery: string[];
  links: {label: string; url: string}[];
  actType: BuyerAct["id"];
  /** "roster": Vinyl's artist records. "catalogue": a consented /join applicant (lib/agency/catalogue.ts). */
  source?: "roster" | "catalogue";
  /** Filter tags from ACT_TAGS (dj, sax, piano, vocals and so on). */
  actTags?: string[];
  /** Where the artist is based, a CITIES key. Belongs to the artist, not the company. */
  basedIn?: string;
  /** Has played at least one set for Bright Ears (see roster-presentation.json playedArtistIds). */
  played?: boolean;
  actLabel?: {en: string; th: string};
  photoCredit?: string;
};
const playedArtistIds = new Set<string>(presentation.playedArtistIds);
const CATEGORY_TAGS: Record<string,string> = { DJ: "dj", MUSICIAN: "musician", SINGER: "vocals", BAND: "band", MC: "mc" };
/** "Bangkok" -> "bangkok", "Hua Hin" -> "hua_hin", matching the application CITIES keys. */
export function cityKey(value: string): string { return value.trim().toLowerCase().replace(/[^a-z]+/g, "_").replace(/^_|_$/g, "") || "bangkok"; }
const ORIGIN = "https://agency.brightears.io";
function publicImage(value: unknown): string | null {
  if (typeof value !== "string" || !value) return null;
  if (value.startsWith("/agency/roster/")) return value;
  if (value.startsWith("/images/djs/")) return ORIGIN + value;
  try { const url=new URL(value); return url.protocol==="https:" && ["res.cloudinary.com","images.unsplash.com", "agency.brightears.io"].includes(url.hostname) ? url.href : null; } catch { return null; }
}
function publicLink(value: unknown, domain: string): string | null {
  if(typeof value!=="string" || !value.trim()) return null;
  let input=value.trim();
  const allowed=(host:string)=>host===domain||host.endsWith("."+domain)||(domain==="youtube.com"&&host==="youtu.be");
  if(input.startsWith("//")) input="https:"+input;
  if(!/^https?:\/\//i.test(input)) {
    try {const candidate=new URL("https://"+input);input=allowed(candidate.hostname)?candidate.href:"https://"+domain+"/"+input.replace(/^@/,"");} catch{return null;}
  }
  try {const url=new URL(input); if(url.protocol!=="https:"||url.username||url.password||!allowed(url.hostname))return null; return url.href;} catch{return null;}
}
export function sanitizeArtist(value: Record<string,unknown>): AgencyArtist | null {
  if(!value || typeof value!=="object" || typeof value.id!=="string" || typeof value.stageName!=="string") return null;
  if(hiddenArtistIds.has(value.id)) return null;
  // Only categories with a buyer-facing act group are public; a profile without
  // a category is a curated supplemental DJ.
  const actType=value.category===undefined?"dj":typeof value.category==="string"?PUBLIC_ROSTER_CATEGORIES[value.category]:undefined;
  if(!actType) return null;
  const genres=Array.isArray(value.genres)?[...new Set(value.genres.filter((v):v is string=>typeof v==="string").map(v=>{const key=v.toLowerCase().replace(/[\s-]/g,"");return key==="hiphop"?"Hip-Hop":key==="kpop"?"K-Pop":v.trim();}).filter(Boolean))].slice(0,12):[];
  const rawBio=typeof value.bio==="string"?value.bio:"";
  const staffingNote=/schedule|rotation|not available|unavailable|replacement|per shift|off every|replaces|every (monday|tuesday|wednesday|thursday|friday|saturday|sunday)|THB|฿|ค่าตัว|ค่าจ้าง|ต่อกะ|บาท(?:\s*\/|\s*ต่อ)|ไม่ว่าง|ตาราง(?:งาน|เวร)|แทน(?:กะ|งาน)/i;
  const internal=staffingNote.test(rawBio);
  const rawBioTh=typeof value.bioTh==="string"?value.bioTh:"";
  const note=(curated.bios as Record<string,{hash:string;en:string;th:string}>)[value.id];
  const unchanged=note?.hash===createHash("sha256").update(rawBio).digest("hex");
  const bio=unchanged?note.en:internal?"":rawBio;
  const photo=(curated.photos as Record<string,{source:string;local:string}>)[value.id];
  const image=photo && photo.source===value.profileImage?photo.local:publicImage(value.profileImage);
  const links=[["instagram","Instagram","instagram.com"],["soundcloud","SoundCloud","soundcloud.com"],["mixcloud","Mixcloud","mixcloud.com"],["spotify","Spotify","open.spotify.com"],["youtube","YouTube","youtube.com"]].flatMap(([field,label,domain])=>{
    const url=publicLink(value[field],domain); return url?[{label,url}]:[];
  });
  const city=typeof value.baseCity==="string"?value.baseCity:"Bangkok";
  // A curated supplemental entry may list its own filter tags (a sax player:
  // sax, percussion, musician); otherwise the category decides. Any act other
  // than a DJ is labelled by its first tag instead of the default "DJ".
  const curatedTags=Array.isArray(value.actTags)?value.actTags.filter((t):t is ActTag=>typeof t==="string"&&Object.hasOwn(ACT_TAGS,t)):[];
  const actTags=curatedTags.length?[...new Set(curatedTags)]:[typeof value.category==="string"?CATEGORY_TAGS[value.category]??"dj":"dj"];
  const actLabel=actTags[0]==="dj"?undefined:{...ACT_TAGS[actTags[0] as ActTag]};
  return {source:"roster",actTags,actLabel,basedIn:cityKey(city),played:playedArtistIds.has(value.id),id:value.id,name:value.stageName,bio,bioTh:unchanged?note.th:internal||staffingNote.test(rawBioTh)?"":rawBioTh,city,genres,image,gallery:[...new Set([image,...(Array.isArray(value.images)?value.images.map(publicImage):[])].filter((p):p is string=>!!p))],links,actType};
}
export function withSupplementalArtists(values: Record<string,unknown>[]):Record<string,unknown>[] {
  const existing=new Set(values.flatMap(value=>typeof value.id==="string"?[value.id]:[]));
  const supplemental=(curated.supplementalArtists as Record<string,unknown>[]|undefined)??[];
  return [...values,...supplemental.filter(value=>typeof value.id==="string"&&!existing.has(value.id))];
}
export function buildAgencyRoster(values: Record<string,unknown>[]):AgencyArtist[] {
  const order=new Map(presentation.firstArtistIds.map((id,index)=>[id,index]));
  return withSupplementalArtists(values).map(sanitizeArtist)
    // Public profiles, kits, search and the sitemap share this photo requirement.
    .filter((artist):artist is AgencyArtist=>artist!==null && !!artist.image)
    .sort((a,b)=>(order.get(a.id)??Number.MAX_SAFE_INTEGER)-(order.get(b.id)??Number.MAX_SAFE_INTEGER)||a.name.localeCompare(b.name));
}
export const getAgencyRoster=cache(async ():Promise<AgencyArtist[]>=>{
  try {
    const response=await fetch(ORIGIN+"/api/artists?categories="+Object.keys(PUBLIC_ROSTER_CATEGORIES).join(",")+"&limit=100",{next:{revalidate:300},signal:AbortSignal.timeout(12000)});
    if(!response.ok) throw new Error("Roster unavailable");
    const data=await response.json();
    if(!Array.isArray(data.artists)) return [];
    return buildAgencyRoster(data.artists);
  } catch {return [];}
});

/**
 * Everyone a buyer can choose on /artists: Vinyl's roster first, then published
 * catalogue profiles. A catalogue profile never replaces a roster artist with
 * the same id. Either source failing leaves the other visible.
 */
export const getPublicArtists=cache(async ():Promise<AgencyArtist[]>=>{
  const [roster,catalogue]=await Promise.all([
    getAgencyRoster(),
    import("./catalogue").then(m=>m.publishedCatalogueArtists()).catch(()=>[] as AgencyArtist[]),
  ]);
  const ids=new Set(roster.map(artist=>artist.id));
  return [...roster,...catalogue.filter(artist=>!ids.has(artist.id))];
});
