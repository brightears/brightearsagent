import { existsSync } from "node:fs";
import path from "node:path";
// @ts-expect-error The copy bundled with Next.js ships without types.
import { compile, match } from "next/dist/compiled/path-to-regexp";
import { describe, expect, it } from "vitest";
import nextConfig from "@/next.config";
import presentation from "@/lib/agency/roster-presentation.json";
import { LEGACY_ENGLISH_REDIRECTS, LEGACY_THAI_REDIRECTS, THAI_PLACEHOLDER_REDIRECTS } from "@/lib/agency/legacy-redirects";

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

  it("keeps every /th redirect temporary, because /th will hold real pages", () => {
    for (const from of ["/th", "/th/events", "/th/faq", "/th/entertainment/dj-linze"]) expect(resolve(from)?.permanent, from).toBe(false);
    const thai = redirects.filter(rule => /^\/th(\/|$)/.test(rule.source));
    expect(thai.length).toBe(LEGACY_THAI_REDIRECTS.length + THAI_PLACEHOLDER_REDIRECTS.length);
    expect(thai.some(rule => "permanent" in rule && rule.permanent)).toBe(false);
  });

  it("drops the /th placeholders once Thai pages have their own addresses (PR #32)", () => {
    // lib/i18n/routing.ts arrives with that work. Config redirects run before
    // proxy.ts, so a leftover placeholder would hide the Thai home page.
    const thaiPagesExist = existsSync(path.resolve(__dirname, "../lib/i18n/routing.ts"));
    expect(thaiPagesExist && THAI_PLACEHOLDER_REDIRECTS.length > 0).toBe(false);
  });

  it("sends profiles we hide to the catalogue, temporarily", () => {
    for (const id of presentation.hiddenArtistIds) {
      for (const prefix of ["", "/en", "/th"]) expect(resolve(`${prefix}/entertainment/${id}`)).toEqual({ destination: "/artists", permanent: false });
    }
  });

  it("leaves the portals on the agency host and pages without a successor on 404", () => {
    expect(resolve("/en/venue-portal/schedule")).toEqual({ destination: "https://agency.brightears.io/en/venue-portal/schedule", permanent: false });
    expect(resolve("/th/dj-portal")).toEqual({ destination: "https://agency.brightears.io/th/dj-portal", permanent: false });
    for (const from of ["/en/ai-tools", "/en/services/agents", "/venues", "/events", "/artists/dj-linze", "/entertainers"]) expect(resolve(from), from).toBeNull();
  });

  it("never chains or loops", () => {
    for (const rule of [...LEGACY_ENGLISH_REDIRECTS, ...LEGACY_THAI_REDIRECTS, ...THAI_PLACEHOLDER_REDIRECTS]) {
      expect(resolve(rule.destination.replace(":slug", "dj-linze")), rule.source).toBeNull();
    }
  });
});
