import type { Metadata } from "next";
import { appUrlLenient } from "@/lib/app-url";
import type { Locale } from "@/lib/i18n/config";
import { hreflang, localizedPath } from "@/lib/i18n/routing";

export const SOCIAL_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Bright Ears — DJs and music for venues and events",
} as const;

/**
 * Marketing-site metadata plumbing (P6.12, audit 2026-07: zero OG/Twitter
 * tags on all 19 public pages — every link shared into a DJ community
 * unfurled as a bare URL; /story's Organization schema pointed at the
 * agency's domain with a 404 logo).
 *
 * siteOrigin is env-driven: the onrender.com staging host today, the real
 * domain at cutover — schema and canonicals correct themselves when APP_URL
 * flips. (Staging is noindexed anyway; see app/robots.ts.)
 */
export function siteOrigin(): string {
  return appUrlLenient();
}

/**
 * Per-page metadata with explicit OG/Twitter titles. Next.js inheritance
 * REPLACES nothing when a page omits openGraph — it inherits the ROOT's
 * og:title verbatim — so key pages set their own (docs: generate-metadata
 * "Inheriting fields"). Supplying openGraph here also replaces the root
 * openGraph object, so the shared image must be repeated explicitly.
 */
export function pageMeta(title: string, description: string): Metadata {
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      // Route-relative so metadataBase resolves the canonical URL for each
      // marketing page instead of silently omitting og:url.
      url: "./",
      siteName: "Bright Ears",
      type: "website",
      images: [SOCIAL_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [SOCIAL_IMAGE],
    },
  };
}

/**
 * Canonical, hreflang and og:url for one marketing page in the language being
 * rendered. The rewrite behind /th/<page> hides the prefix from Next, so a
 * route-relative "./" would point the Thai page at the English address; both
 * are written out instead. English metadata passes through untouched except
 * for the hreflang links.
 *
 * `translated: false` is for an artist whose biography we only hold in
 * English. The /th address still answers, because Thai visitors follow links to
 * it, but it names the English page as canonical and claims no Thai version.
 */
export function languageMeta(metadata: Metadata, path: string, locale: Locale, { translated = true } = {}): Metadata {
  const alternates = {
    canonical: localizedPath(path, translated ? locale : "en"),
    ...(translated ? { languages: hreflang(path) } : {}),
  };
  if (locale !== "th") return { ...metadata, alternates };
  return {
    ...metadata,
    alternates,
    // Replaces the root object, which is English, so the shared fields repeat.
    openGraph: {
      title: metadata.title ?? undefined,
      description: metadata.description ?? undefined,
      siteName: "Bright Ears",
      type: "website",
      images: [SOCIAL_IMAGE],
      locale: "th_TH",
      ...metadata.openGraph,
      url: alternates.canonical,
    } as Metadata["openGraph"],
  };
}

/** Organization schema — one true shape for every JSON-LD emitter. */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteOrigin()}/#organization`,
    name: "Bright Ears",
    legalName: "Bright Ears Co., Ltd.",
    url: siteOrigin(),
    logo: `${siteOrigin()}/brand/logo.png`,
    email: "info@brightears.io",
    areaServed: { "@type": "Country", name: "Thailand" },
    sameAs: ["https://instagram.com/brightearsgroup"],
  };
}

/** Escaped for an inline <script type="application/ld+json">. */
export function jsonLdHtml(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/**
 * One buyer page as search engines and assistants should read it: the service,
 * where the page sits, and the questions printed on it. Callers pass the same
 * strings the page renders, so the markup cannot say more than the page does.
 * Organization is used rather than LocalBusiness or EntertainmentBusiness:
 * those describe premises customers visit, and we have none. The Thai page
 * describes itself at its own /th address.
 */
export function servicePageJsonLd(input: {
  locale?: Locale;
  path: string;
  name: string;
  /** Omit on a page that explains something instead of selling it. */
  service?: { type: string; description: string };
  parents: { name: string; path: string }[];
  questions: { q: string; a: string }[];
}) {
  const origin = siteOrigin();
  const locale = input.locale ?? "en";
  const th = locale === "th";
  const absolute = (path: string) => {
    const address = localizedPath(path, locale);
    return address === "/" ? origin : `${origin}${address}`;
  };
  const url = absolute(input.path);
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...(input.service ? [{
        "@type": "Service",
        "@id": `${url}#service`,
        name: input.name,
        serviceType: th ? input.name : input.service.type,
        description: input.service.description,
        url,
        areaServed: { "@type": "Country", name: th ? "ประเทศไทย" : "Thailand" },
        provider: { "@type": "Organization", "@id": `${origin}/#organization`, name: "Bright Ears", url: origin },
      }] : []),
      {
        "@type": "BreadcrumbList",
        itemListElement: [{ name: "Bright Ears", path: "/" }, ...input.parents, { name: input.name, path: input.path }]
          .map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: absolute(item.path) })),
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#questions`,
        ...(th ? { inLanguage: "th" } : {}),
        mainEntity: input.questions.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };
}

/** SoftwareApplication schema with the three real offers (price rich results). */
export function softwareApplicationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Bright Ears",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: siteOrigin(),
    description:
      "The AI booking agent for performers of every kind — finds venues, drafts outreach and replies in your voice; you approve.",
    offers: [
      { "@type": "Offer", name: "Starter", price: "25", priceCurrency: "USD" },
      { "@type": "Offer", name: "Pro", price: "79", priceCurrency: "USD" },
      { "@type": "Offer", name: "Studio", price: "149", priceCurrency: "USD" },
    ],
  };
}
