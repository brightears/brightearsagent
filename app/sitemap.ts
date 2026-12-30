import type { MetadataRoute } from "next";
import { appUrlLenient } from "@/lib/app-url";
import { catalogueChangeDays } from "@/lib/agency/catalogue";
import { pageChangedOn } from "@/lib/agency/page-dates";
import { getPublicArtists } from "@/lib/agency/roster";
import { DJ_COST_PATH, djCostPageIsPublic, SEARCH_PAGES } from "@/lib/agency/search-pages";

export const revalidate = 300;

/** Public agency services and visible artists only. No account, private
 * feedback, or retired assistant acquisition routes belong in this index.
 * lastModified is given only where the real date is known. Vinyl's artist
 * records carry none, so those profiles and the /artists list have no date. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = appUrlLenient();
  const [artists, artistDays] = await Promise.all([getPublicArtists(), catalogueChangeDays()]);
  const pages: MetadataRoute.Sitemap = [
    { url: origin, changeFrequency: "monthly", priority: 1 },
    { url: `${origin}/venues`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${origin}/events`, changeFrequency: "monthly", priority: 0.9 },
    ...SEARCH_PAGES.map(({ page }) => ({ url: `${origin}${page!.path}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...(djCostPageIsPublic() ? [{ url: `${origin}${DJ_COST_PATH}`, changeFrequency: "monthly" as const, priority: 0.8 }] : []),
    { url: `${origin}/music-concept`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${origin}/events/new-years-eve`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${origin}/acts`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${origin}/artists`, changeFrequency: "weekly", priority: 0.8 },
    ...artists.map(artist => ({
      url: `${origin}/artists/${encodeURIComponent(artist.id)}`,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      ...(artist.source === "catalogue" && artistDays.has(artist.id) ? { lastModified: artistDays.get(artist.id) } : {}),
    })),
    { url: `${origin}/join`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${origin}/refer`, changeFrequency: "monthly", priority: 0.4 },
  ];
  return pages.map(entry => {
    const changed = pageChangedOn(entry.url.slice(origin.length) || "/");
    return changed ? { ...entry, lastModified: changed } : entry;
  });
}
