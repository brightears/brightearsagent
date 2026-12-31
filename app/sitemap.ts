import type { MetadataRoute } from "next";
import { appUrlLenient } from "@/lib/app-url";
import { catalogueChangeDays } from "@/lib/agency/catalogue";
import { hasThaiBio } from "@/lib/agency/artist-search";
import { pageChangedOn } from "@/lib/agency/page-dates";
import { getPublicArtists } from "@/lib/agency/roster";
import { DJ_COST_PATH, djCostPageIsPublic, SEARCH_PAGES } from "@/lib/agency/search-pages";
import { hreflang } from "@/lib/i18n/routing";

export const revalidate = 300;

type Page = { path: string; changeFrequency: "weekly" | "monthly"; priority: number; lastModified?: string; translated?: boolean };

/**
 * Public agency services and visible artists only. No account, private
 * feedback, or retired assistant acquisition routes belong in this index.
 * Each page is listed once per language and both entries carry the same
 * hreflang links. The music concept page and artists without a Thai biography
 * are listed in English only.
 * lastModified is given only where the real date is known. Vinyl's artist
 * records carry none, so those profiles and the /artists list have no date.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = appUrlLenient();
  const [artists, artistDays] = await Promise.all([getPublicArtists(), catalogueChangeDays()]);
  const pages: Page[] = [
    { path: "/", changeFrequency: "monthly", priority: 1 },
    { path: "/venues", changeFrequency: "monthly", priority: 0.9 },
    { path: "/events", changeFrequency: "monthly", priority: 0.9 },
    ...SEARCH_PAGES.map(({ page }) => ({ path: page!.path, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...(djCostPageIsPublic() ? [{ path: DJ_COST_PATH, changeFrequency: "monthly" as const, priority: 0.8 }] : []),
    { path: "/music-concept", changeFrequency: "monthly", priority: 0.8, translated: false },
    { path: "/events/new-years-eve", changeFrequency: "weekly", priority: 0.8 },
    { path: "/acts", changeFrequency: "monthly", priority: 0.8 },
    { path: "/artists", changeFrequency: "weekly", priority: 0.8 },
    ...artists.map(artist => ({
      path: `/artists/${encodeURIComponent(artist.id)}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      ...(artist.source === "catalogue" && artistDays.has(artist.id) ? { lastModified: artistDays.get(artist.id) } : {}),
      translated: hasThaiBio(artist),
    })),
    { path: "/join", changeFrequency: "monthly", priority: 0.5 },
    { path: "/refer", changeFrequency: "monthly", priority: 0.4 },
  ];
  // The English home page is the bare origin, as its canonical is.
  const absolute = (path: string) => (path === "/" ? origin : origin + path);
  return pages.flatMap(({ path, translated = true, ...page }) => {
    const changed = pageChangedOn(path);
    const entry = changed ? { ...page, lastModified: changed } : page;
    if (!translated) return [{ url: absolute(path), ...entry }];
    const { en, th } = hreflang(path);
    const alternates = { languages: { en: absolute(en), th: absolute(th), "x-default": absolute(en) } };
    return [{ url: absolute(en), ...entry, alternates }, { url: absolute(th), ...entry, alternates }];
  });
}
