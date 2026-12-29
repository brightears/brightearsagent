import { describe, expect, it } from "vitest";
import recorded from "@/lib/agency/page-dates.json";
import { bangkokDay, pageChangedOn } from "@/lib/agency/page-dates";
import { contentMarks, updateDates } from "@/scripts/page-dates";

describe("last changed dates of the fixed pages", () => {
  it("are up to date with the page content", () => {
    const marks = Object.fromEntries(Object.entries(recorded).map(([path, page]) => [path, page.content]));
    expect(marks, "A page's content changed. Run: npm run page-dates (or npm run page-dates -- --keep if no reader would notice), then commit lib/agency/page-dates.json.").toEqual(contentMarks());
  });

  it("are real days, not in the future", () => {
    const today = bangkokDay(new Date());
    for (const { changed } of Object.values(recorded)) {
      expect(new Date(changed).toISOString().slice(0, 10)).toBe(changed);
      expect(changed <= today).toBe(true);
    }
    expect(pageChangedOn("/artists")).toBeUndefined();
  });

  it("move only for the page that changed", () => {
    const before = { "/a": { changed: "2026-12-01", content: "1" }, "/b": { changed: "2026-12-02", content: "2" }, "/gone": { changed: "2026-12-02", content: "3" } };
    const marks = { "/a": "1", "/b": "new", "/c": "4" };
    expect(updateDates(before, marks, "2026-12-29")).toEqual({
      "/a": { changed: "2026-12-01", content: "1" }, "/b": { changed: "2026-12-29", content: "new" }, "/c": { changed: "2026-12-29", content: "4" },
    });
    expect(updateDates(before, marks, "2026-12-29", true)["/b"]).toEqual({ changed: "2026-12-02", content: "new" });
  });

  it("use the day in Bangkok", () => {
    expect(bangkokDay(new Date("2026-12-28T18:30:00Z"))).toBe("2026-12-29");
  });
});
