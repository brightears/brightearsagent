import { beforeEach, describe, expect, it, vi } from "vitest";

const roster = vi.hoisted(() => vi.fn());
vi.mock("@/lib/agency/roster", () => ({ getAgencyRoster: roster, getPublicArtists: roster }));
vi.mock("@/lib/app-url", () => ({ appUrlLenient: () => "https://brightears.io" }));
import sitemap from "@/app/sitemap";

describe("agency sitemap", () => {
  beforeEach(() => roster.mockReset());

  it("lists the public roster and the buying paths in English and Thai", async () => {
    roster.mockResolvedValue([{ id: "dj-benji", bioTh: "ประวัติ" }, { id: "dj-ufo", bioTh: "ประวัติ" }]);
    const urls = (await sitemap()).map(entry => entry.url);
    const english = [
      "", "/venues", "/events", "/events/weddings", "/events/corporate", "/venues/residencies", "/events/new-years-eve",
      "/acts", "/artists", "/artists/dj-benji", "/artists/dj-ufo", "/join", "/refer",
    ];
    expect(urls).toEqual(english.flatMap(path => [`https://brightears.io${path}`, `https://brightears.io/th${path}`]));
    expect(urls.some(url => /assistant|portal|feedback|dashboard/.test(url))).toBe(false);
    // Owner decision, 11 Nov 2026: one catalogue, no city pages.
    expect(urls.some(url => /\/venues\/(bangkok|pattaya)/.test(url))).toBe(false);
    // Unlisted until the owner approves public prices, in both languages.
    expect(urls.some(url => url.includes("dj-cost"))).toBe(false);
  });

  it("gives both languages of a page the same hreflang links", async () => {
    roster.mockResolvedValue([]);
    const byUrl = new Map((await sitemap()).map(entry => [entry.url, entry.alternates?.languages]));
    for (const languages of byUrl.values()) {
      expect(Object.keys(languages!)).toEqual(["en", "th", "x-default"]);
      expect(byUrl.get(languages!.en!)).toEqual(languages);
      expect(byUrl.get(languages!.th!)).toEqual(languages);
    }
    expect(byUrl.get("https://brightears.io/th")).toEqual({ en: "https://brightears.io", th: "https://brightears.io/th", "x-default": "https://brightears.io" });
  });

  it("lists an artist without a Thai biography in English only", async () => {
    roster.mockResolvedValue([{ id: "dj-hvngyvk", bioTh: "" }, { id: "marco", bioTh: "Marco plays guitar." }]);
    const entries = (await sitemap()).filter(entry => /artists\//.test(entry.url));
    expect(entries.map(entry => entry.url)).toEqual(["https://brightears.io/artists/dj-hvngyvk", "https://brightears.io/artists/marco"]);
    expect(entries.every(entry => !entry.alternates)).toBe(true);
  });

  it("keeps public buying pages available when the roster is unavailable", async () => {
    roster.mockResolvedValue([]);
    const entries = await sitemap();
    expect(entries).toHaveLength(22);
    expect(entries.every(entry => !entry.lastModified)).toBe(true);
  });
});
