import type { MetadataRoute } from "next";
import { appUrlLenient } from "@/lib/app-url";
import { hasThaiBio } from "@/lib/agency/artist-search";
import { getPublicArtists } from "@/lib/agency/roster";
import { DJ_COST_PATH, djCostPageIsPublic, SEARCH_PAGES } from "@/lib/agency/search-pages";
import { hreflang } from "@/lib/i18n/routing";

export const revalidate = 300;

type Page = { path: string; changeFrequency: "weekly" | "monthly"; priority: number; translated?: boolean };

/**
 * Public agency services and visible artists only. No account, private
 * feedback, or retired assistant acquisition routes belong in this index.
 * Each page is listed once per language and both entries carry the same
 * hreflang links. An artist without a Thai biography is listed in English only.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = appUrlLenient();
  const artists = await getPublicArtists();
  const pages: Page[] = [
    { path: "/", changeFrequency: "monthly", priority: 1 },
    { path: "/venues", changeFrequency: "monthly", priority: 0.9 },
    { path: "/events", changeFrequency: "monthly", priority: 0.9 },
    ...SEARCH_PAGES.map(({ page }) => ({ path: page!.path, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...(djCostPageIsPublic() ? [{ path: DJ_COST_PATH, changeFrequency: "monthly" as const, priority: 0.8 }] : []),
    { path: "/events/new-years-eve", changeFrequency: "weekly", priority: 0.8 },
    { path: "/acts", changeFrequency: "monthly", priority: 0.8 },
    { path: "/artists", changeFrequency: "weekly", priority: 0.8 },
    ...artists.map(artist => ({
      path: `/artists/${encodeURIComponent(artist.id)}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      translated: hasThaiBio(artist),
    })),
    { path: "/join", changeFrequency: "monthly", priority: 0.5 },
    { path: "/refer", changeFrequency: "monthly", priority: 0.4 },
  ];
  // The English home page is the bare origin, as its canonical is.
  const absolute = (path: string) => (path === "/" ? origin : origin + path);
  return pages.flatMap(({ path, translated = true, ...entry }) => {
    if (!translated) return [{ url: absolute(path), ...entry }];
    const { en, th } = hreflang(path);
    const alternates = { languages: { en: absolute(en), th: absolute(th), "x-default": absolute(en) } };
    return [{ url: absolute(en), ...entry, alternates }, { url: absolute(th), ...entry, alternates }];
  });
}
