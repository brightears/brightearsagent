import { describe, expect, it } from "vitest";
import { EMPTY_BRIEF, type MusicBrief } from "@/lib/agency/brief";
import { remember, withTyped } from "@/lib/agency/brief-memory";

const preset = (more: Partial<MusicBrief> = {}): MusicBrief => ({ ...EMPTY_BRIEF, ...more });
const wedding = preset({ occasion: "A wedding", nightsPerWeek: "One-off event" });
const typedAtWedding = (change: Partial<MusicBrief>) => remember(null, "wedding", false, wedding, change);

describe("what a visitor typed in the enquiry form", () => {
  it("is there again in the same form, with their own choice instead of the preset", () => {
    const brief = withTyped(wedding, typedAtWedding({ name: "Fixture", occasion: "A private celebration", details: "Eighty guests" }), "wedding", false);
    expect(brief).toMatchObject({ name: "Fixture", occasion: "A private celebration", details: "Eighty guests", nightsPerWeek: "One-off event" });
  });
  it("leaves a form alone when nothing was typed", () => { expect(withTyped(wedding, null, "wedding", false)).toBe(wedding); });
  it("moves to another form, where the page's own answers win", () => {
    const brief = withTyped(preset({ occasion: "New Year’s Eve" }), typedAtWedding({ email: "fixture@example.invalid", occasion: "A private celebration" }), "new-year", false);
    expect(brief).toMatchObject({ email: "fixture@example.invalid", occasion: "New Year’s Eve" });
  });
  it("does not bring an overruled choice back later", () => {
    const first = remember(null, "home", false, preset(), { occasion: "A private celebration" });
    const shown = withTyped(wedding, first, "wedding", false);
    expect(withTyped(wedding, remember(first, "wedding", false, shown, { name: "Fixture" }), "wedding", false)).toMatchObject({ name: "Fixture", occasion: "A wedding" });
  });
  it("gets the preferred DJ added once, and never again after the visitor removed it", () => {
    const linze = preset({ details: "Preferred DJ: Linze" }), first = typedAtWedding({ details: "Eighty guests " });
    const shown = withTyped(linze, first, "linze", false);
    expect(shown.details).toBe("Eighty guests\nPreferred DJ: Linze");
    expect(withTyped(linze, remember(first, "linze", false, shown, { details: "Eighty guests" }), "linze", false).details).toBe("Eighty guests");
    expect(withTyped(linze, typedAtWedding({ details: "x".repeat(500) }), "linze", false).details).toHaveLength(500);
  });
  it("is translated where the form offers a list in the visitor's language", () => {
    const typed = typedAtWedding({ occasion: "A private celebration", sound: "Social & upbeat", name: "Fixture" });
    expect(withTyped(preset({ occasion: "งานแต่งงาน" }), typed, "wedding", true)).toMatchObject({ occasion: "งานฉลองส่วนตัว", sound: "สดใสและเป็นกันเอง", name: "Fixture" });
  });
});
