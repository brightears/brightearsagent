import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AgencyLandingPage, type LandingConfig } from "@/components/agency-landing-page";
import { getPublicArtists } from "@/lib/agency/roster";
import { getRequestLocale } from "@/lib/i18n/server";
import { jsonLdHtml, languageMeta, pageMeta, servicePageJsonLd } from "@/lib/marketing/site";

type SearchPage = LandingConfig & { page: NonNullable<LandingConfig["page"]> };
const required = (config: LandingConfig): SearchPage => {
  if (!config.page) throw new Error("A search page needs its page details");
  return config as SearchPage;
};

/** Title, description, canonical and hreflang for one buyer page. */
export async function searchPageMetadata(config: LandingConfig): Promise<Metadata> {
  const { page } = required(config);
  const locale = await getRequestLocale();
  return languageMeta(pageMeta(page.metaTitle[locale], page.metaDescription[locale]), page.path, locale);
}

/** Artists named in the config that the public roster still shows, four at most. */
export async function AgencySearchPage({ config, children }: { config: LandingConfig; children?: ReactNode }) {
  const { page, artistIds = [], heroFromRoster = [], questions, intro } = required(config);
  const [locale, roster] = await Promise.all([getRequestLocale(), artistIds.length || heroFromRoster.length ? getPublicArtists() : []]);
  const [rosterHero] = heroFromRoster.flatMap(({ id, position }) => {
    const artist = roster.find(entry => entry.id === id);
    return artist?.image ? [{ id, name: artist.name, image: artist.image, position }] : [];
  });
  const artists = artistIds.filter(id => id !== rosterHero?.id).flatMap(id => roster.find(artist => artist.id === id) ?? []).slice(0, 4);
  const jsonLd = servicePageJsonLd({
    locale,
    path: page.path,
    name: page.name[locale],
    service: page.serviceType ? { type: page.serviceType, description: intro[locale] } : undefined,
    parents: page.parents.map(parent => ({ name: parent.name[locale], path: parent.path })),
    questions: questions.map(({ q, a }) => ({ q: q[locale], a: a[locale] })),
  });
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdHtml(jsonLd) }}/>
    <AgencyLandingPage config={config} th={locale === "th"} artists={artists} rosterHero={rosterHero}>{children}</AgencyLandingPage>
  </>;
}
