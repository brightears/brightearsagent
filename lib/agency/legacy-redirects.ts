import presentation from "./roster-presentation.json";

// Addresses of the earlier agency site, which still names them in its sitemap,
// canonicals and hreflang tags (agency.brightears.io, read 25 Dec 2026). Its
// English pages used /en/<page>, and also answered without the prefix.
// Each one goes to the page that answers the same question today. Pages with
// no successor (/services/agents, /ai-tools) stay 404: sending them to an
// unrelated page is what search engines treat as a soft 404.

export type LegacyRedirect = { source: string; destination: string; permanent: boolean };

const SUCCESSORS: [oldPath: string, current: string][] = [
  ["/apply", "/join"],
  ["/gigs", "/join"],
  ["/faq", "/venues"],
  ["/services", "/venues"],
  ["/services/managed", "/venues"],
  ["/services/bookings", "/events"],
  ["/entertainment", "/artists"],
  ["/entertainment/:slug", "/artists/:slug"],
];

/** Profiles we do not show now go to the catalogue, and only for as long as they are hidden. */
const hiddenProfiles = (prefix: string): LegacyRedirect[] =>
  presentation.hiddenArtistIds.map(id => ({ source: `${prefix}/entertainment/${id}`, destination: "/artists", permanent: false }));

/** English and unprefixed old addresses. Permanent (308). */
export const LEGACY_ENGLISH_REDIRECTS: LegacyRedirect[] = [
  ...["/en", ""].flatMap(prefix => [
    ...hiddenProfiles(prefix),
    ...SUCCESSORS.map(([from, to]) => ({ source: prefix + from, destination: to, permanent: true })),
  ]),
  { source: "/en/events", destination: "/events", permanent: true },
  { source: "/en", destination: "/", permanent: true },
];

/**
 * Old Thai addresses. Temporary (307) on purpose: Thai has no addresses of its
 * own yet, and draft PR #32 will serve /th/<page>. A browser that had stored a
 * permanent /th -> / redirect would then bounce between the two for a Thai
 * visitor. When /th pages go live, point these at /th/<page> and make them
 * permanent.
 */
export const LEGACY_THAI_REDIRECTS: LegacyRedirect[] = [
  ...hiddenProfiles("/th"),
  ...SUCCESSORS.map(([from, to]) => ({ source: `/th${from}`, destination: to, permanent: false })),
];

/**
 * DELETE WITH PR #32. These two addresses become real Thai pages there, and
 * next.config redirects run before proxy.ts, so leaving them in would hide the
 * pages. tests/agency-legacy-redirects.test.ts fails if both exist.
 */
export const THAI_PLACEHOLDER_REDIRECTS: LegacyRedirect[] = [
  { source: "/th", destination: "/", permanent: false },
  { source: "/th/events", destination: "/events", permanent: false },
];

export const LEGACY_REDIRECTS: LegacyRedirect[] = [
  ...LEGACY_ENGLISH_REDIRECTS,
  ...LEGACY_THAI_REDIRECTS,
  ...THAI_PLACEHOLDER_REDIRECTS,
];
