// @ts-expect-error The copy bundled with Next.js ships without types.
import { compile, match } from "next/dist/compiled/path-to-regexp";
import { describe, expect, it } from "vitest";
import nextConfig from "@/next.config";
import { isLocalizedPath, splitLocalePath } from "@/lib/i18n/routing";
import presentation from "@/lib/agency/roster-presentation.json";
import { LEGACY_ENGLISH_REDIRECTS, LEGACY_THAI_REDIRECTS } from "@/lib/agency/legacy-redirects";

const redirects = await nextConfig.redirects!();
/** First match wins, with the path matcher Next.js itself uses. */
const resolve = (url: string) => {
  for (const rule of redirects) {
    if (rule.has) continue;
    const found = match(rule.source)(url);
    if (!found) continue;
    const host = rule.destination.match(/^https:\/\/[^/]+/)?.[0] ?? "";
    return { destination: host + compile(rule.destination.slice(host.length))(found.params), permanent: "permanent" in rule && rule.permanent };
  }
  return null;
};

describe("addresses of the earlier agency site", () => {
  it.each([
    ["/en", "/"], ["/en/events", "/events"], ["/en/apply", "/join"], ["/en/faq", "/venues"], ["/en/entertainment", "/artists"],
    ["/en/entertainment/dj-linze", "/artists/dj-linze"], ["/en/services/bookings", "/events"], ["/en/services/managed", "/venues"],
    ["/faq", "/venues"], ["/entertainment/dj-ufo", "/artists/dj-ufo"],
  ])("sends %s to %s for good", (from, to) => {
    expect(resolve(from)).toEqual({ destination: to, permanent: true });
  });

  it.each([
    ["/th/apply", "/th/join"], ["/th/faq", "/th/venues"], ["/th/entertainment", "/th/artists"],
    ["/th/entertainment/dj-linze", "/th/artists/dj-linze"], ["/th/services/bookings", "/th/events"],
  ])("sends the old Thai address %s to the Thai page %s for good", (from, to) => {
    expect(resolve(from)).toEqual({ destination: to, permanent: true });
  });

  it("hides no Thai page: config redirects run before proxy.ts", () => {
    for (const page of ["/th", "/th/events", "/th/venues", "/th/artists", "/th/artists/dj-linze", "/th/join"]) expect(resolve(page), page).toBeNull();
    for (const rule of LEGACY_THAI_REDIRECTS) {
      const { locale, path } = splitLocalePath(rule.destination);
      expect(locale, rule.source).toBe("th");
      expect(isLocalizedPath(path), rule.destination).toBe(true);
    }
  });

  it("sends profiles we hide to the catalogue, temporarily", () => {
    for (const id of presentation.hiddenArtistIds) {
      for (const prefix of ["", "/en"]) expect(resolve(`${prefix}/entertainment/${id}`)).toEqual({ destination: "/artists", permanent: false });
      expect(resolve(`/th/entertainment/${id}`)).toEqual({ destination: "/th/artists", permanent: false });
    }
  });

  it("leaves the portals on the agency host and pages without a successor on 404", () => {
    expect(resolve("/en/venue-portal/schedule")).toEqual({ destination: "https://agency.brightears.io/en/venue-portal/schedule", permanent: false });
    expect(resolve("/th/dj-portal")).toEqual({ destination: "https://agency.brightears.io/th/dj-portal", permanent: false });
    for (const from of ["/en/ai-tools", "/en/services/agents", "/venues", "/events", "/artists/dj-linze", "/entertainers"]) expect(resolve(from), from).toBeNull();
  });

  it("never chains or loops", () => {
    for (const rule of [...LEGACY_ENGLISH_REDIRECTS, ...LEGACY_THAI_REDIRECTS]) {
      expect(resolve(rule.destination.replace(":slug", "dj-linze")), rule.source).toBeNull();
    }
  });
});
