import { beforeEach, describe, expect, it, vi } from "vitest";

const roster = vi.hoisted(() => vi.fn());
const changeDays = vi.hoisted(() => vi.fn());
vi.mock("@/lib/agency/roster", () => ({ getAgencyRoster: roster, getPublicArtists: roster }));
vi.mock("@/lib/agency/catalogue", () => ({ catalogueChangeDays: changeDays }));
vi.mock("@/lib/app-url", () => ({ appUrlLenient: () => "https://brightears.io" }));
import sitemap from "@/app/sitemap";

describe("agency sitemap", () => {
  beforeEach(() => { roster.mockReset(); changeDays.mockReset().mockResolvedValue(new Map()); });

  it("indexes the current public roster alongside the agency buying paths", async () => {
    roster.mockResolvedValue([{ id: "dj-benji" }, { id: "dj-ufo" }]);
    const urls = (await sitemap()).map(entry => entry.url);
    expect(urls).toEqual([
      "https://brightears.io",
      "https://brightears.io/venues",
      "https://brightears.io/events",
      "https://brightears.io/events/weddings",
      "https://brightears.io/events/corporate",
      "https://brightears.io/events/private-parties",
      "https://brightears.io/venues/residencies",
      "https://brightears.io/acts/saxophone",
      "https://brightears.io/dj-cost-bangkok",
      "https://brightears.io/events/new-years-eve",
      "https://brightears.io/acts",
      "https://brightears.io/artists",
      "https://brightears.io/artists/dj-benji",
      "https://brightears.io/artists/dj-ufo",
      "https://brightears.io/join",
      "https://brightears.io/refer",
    ]);
    expect(urls.some(url => /assistant|portal|feedback|dashboard/.test(url))).toBe(false);
    // Owner decision, 11 Nov 2026: one catalogue, no city pages.
    expect(urls.some(url => /\/venues\/(bangkok|pattaya)/.test(url))).toBe(false);
  });

  it("keeps public buying pages available when the roster is unavailable", async () => {
    roster.mockResolvedValue([]);
    const entries = await sitemap();
    expect(entries).toHaveLength(14);
  });

  it("dates the pages and artists we have a real date for, and no others", async () => {
    roster.mockResolvedValue([{ id: "dj-benji", source: "roster" }, { id: "fixture-sax", source: "catalogue" }, { id: "fixture-duo", source: "catalogue" }]);
    changeDays.mockResolvedValue(new Map([["fixture-sax", "2026-12-20"], ["dj-benji", "2026-12-21"]]));
    const entries = await sitemap();
    const undated = entries.filter(entry => !entry.lastModified).map(entry => entry.url.replace("https://brightears.io", ""));
    expect(undated).toEqual(["/artists", "/artists/dj-benji", "/artists/fixture-duo"]);
    expect(entries.find(entry => entry.url.endsWith("/fixture-sax"))?.lastModified).toBe("2026-12-20");
    expect(entries.every(entry => !entry.lastModified || /^20\d\d-\d\d-\d\d$/.test(String(entry.lastModified)))).toBe(true);
  });
});
