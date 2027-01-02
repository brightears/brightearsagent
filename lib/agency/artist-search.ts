import type { AgencyArtist } from "@/lib/agency/roster";
import type { ActTag } from "@/lib/agency/catalogue-tags";
import { localizedPath } from "@/lib/i18n/routing";
import { siteOrigin } from "@/lib/marketing/site";

type Locale = "en" | "th";

/**
 * Whether we hold a biography written in Thai. Only then is /th/artists/<id> a
 * Thai version of the profile. A catalogue profile without one repeats its
 * English text in `bioTh`, so the letters decide, not the field.
 */
export function hasThaiBio(artist: Pick<AgencyArtist, "bioTh">): boolean {
  return /[\u0E01-\u0E59]/.test(artist.bioTh);
}

/** What to call someone whose record holds only a filter tag, such as "Saxophone". */
const ROLES: Record<ActTag, { en: string; th: string }> = {
  dj: { en: "DJ", th: "ดีเจ" },
  sax: { en: "saxophonist", th: "นักแซกโซโฟน" },
  piano: { en: "pianist", th: "นักเปียโน" },
  guitar: { en: "guitarist", th: "นักกีตาร์" },
  violin: { en: "violinist", th: "นักไวโอลิน" },
  percussion: { en: "percussionist", th: "นักเพอร์คัชชัน" },
  vocals: { en: "singer", th: "นักร้อง" },
  band: { en: "band", th: "วงดนตรี" },
  mc: { en: "MC", th: "พิธีกร" },
  musician: { en: "live musician", th: "นักดนตรีสด" },
};

/** Catalogue artists approved their own label; roster artists get the noun for their first tag. */
function artistRole(artist: AgencyArtist, locale: Locale): string {
  if (artist.source === "catalogue" && artist.actLabel) return artist.actLabel[locale];
  return (ROLES[artist.actTags?.[0] as ActTag] ?? ROLES.dj)[locale];
}

/** "Mizuyo, DJ", but "DJ Enjoy" and "YASUKE_DJ" as they are. */
function nameAndRole(artist: AgencyArtist, locale: Locale): string {
  const role = artistRole(artist, locale);
  if ((role === ROLES.dj.en || role === ROLES.dj.th) && /(^|[^a-z])dj([^a-z]|$)/i.test(artist.name)) return artist.name;
  return locale === "th" ? `${artist.name} ${role}` : `${artist.name}, ${role}`;
}

/** Title and description from the artist's record. Never says where the artist is or when they are free. */
export function artistSearchCopy(artist: AgencyArtist, locale: Locale): { title: string; description: string } {
  const who = nameAndRole(artist, locale);
  const styles = artist.genres.slice(0, 4).join(", ");
  const lead = styles ? `${who}: ${styles}${locale === "th" ? "" : "."}` : `${who}${locale === "th" ? "" : "."}`;
  return locale === "th"
    ? { title: `${who} — จองผ่าน Bright Ears`, description: `${lead} จองผ่าน Bright Ears สำหรับสถานที่และงานอีเวนต์ในประเทศไทย` }
    : { title: `${who} — book through Bright Ears`, description: `${lead} Book through Bright Ears for venues and events in Thailand.` };
}

/**
 * The profile as printed on the page. MusicGroup covers solo musicians as well
 * as bands, so it stays true for every act; an MC is a Person. `photo` is the
 * picture the page shows.
 */
export function artistJsonLd(artist: AgencyArtist, locale: Locale, photo: string | null) {
  const origin = siteOrigin();
  const path = `/artists/${encodeURIComponent(artist.id)}`;
  // Without a Thai biography the page names the English one as canonical, so its markup does too.
  const addressLocale = locale === "th" && hasThaiBio(artist) ? "th" : "en";
  const address = (href: string) => origin + localizedPath(href, addressLocale);
  const url = address(path);
  const bio = locale === "th" ? artist.bioTh : artist.bio;
  const isMc = artist.actTags?.[0] === "mc";
  // Roster musicians list instruments in this field, which are not genres.
  const genres = artist.source === "catalogue" || !artist.actLabel ? artist.genres : [];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": url,
        url,
        name: artist.name,
        ...(addressLocale === "th" ? { inLanguage: "th" } : {}),
        publisher: { "@type": "Organization", "@id": `${origin}/#organization`, name: "Bright Ears", url: origin },
        mainEntity: {
          "@type": isMc ? "Person" : "MusicGroup",
          // One artist, whichever language describes them.
          "@id": `${origin}${path}#artist`,
          name: artist.name,
          url,
          disambiguatingDescription: artist.actLabel?.[locale] ?? ROLES.dj[locale],
          ...(bio ? { description: bio } : {}),
          ...(photo ? { image: photo.startsWith("https:") ? photo : `${origin}${photo}` } : {}),
          ...(!isMc && genres.length ? { genre: genres } : {}),
          ...(artist.links.length ? { sameAs: artist.links.map(link => link.url) } : {}),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Bright Ears", item: addressLocale === "th" ? address("/") : origin },
          { name: locale === "th" ? "ศิลปินทั้งหมด" : "All artists", item: address("/artists") },
          { name: artist.name, item: url },
        ].map((entry, i) => ({ "@type": "ListItem", position: i + 1, ...entry })),
      },
    ],
  };
}
