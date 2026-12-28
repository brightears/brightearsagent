import { describe, expect, it } from "vitest";
import { artistJsonLd, artistSearchCopy } from "@/lib/agency/artist-search";
import { buildAgencyRoster, sanitizeArtist, type AgencyArtist } from "@/lib/agency/roster";

const dj = (stageName: string, genres: string[] = ["Funk", "Disco"]) =>
  sanitizeArtist({ id: "fixture", stageName, category: "DJ", genres, bio: "Fixture bio.", profileImage: "/images/djs/x.jpg", baseCity: "Bangkok", startingRate: 1, averageRating: 5, instagram: "fixture" })!;
const catalogue: AgencyArtist = { ...dj("Fixture Duo"), id: "fixture-duo", source: "catalogue", actTags: ["sax", "dj"], actLabel: { en: "Sax & DJ, one-man act", th: "แซกโซโฟนและดีเจ" }, city: "Phuket", basedIn: "phuket", bioTh: "", image: "/api/agency/catalogue/photo/fixture-duo" };

describe("artist search titles", () => {
  it("say what the artist is, from the record", () => {
    expect(artistSearchCopy(dj("Mizuyo"), "en").title).toBe("Mizuyo, DJ — book through Bright Ears");
    expect(artistSearchCopy(dj("Mizuyo"), "th").title).toBe("Mizuyo ดีเจ — จองผ่าน Bright Ears");
    expect(artistSearchCopy(catalogue, "en").title).toBe("Fixture Duo, Sax & DJ, one-man act — book through Bright Ears");
    const sax = buildAgencyRoster([]).find(artist => artist.id === "dj-sir-i-sax")!;
    expect(artistSearchCopy(sax, "en").title).toBe("Sir i Sax, saxophonist — book through Bright Ears");
  });

  it.each(["DJ Enjoy", "YASUKE_DJ"])("do not repeat DJ after %s", name => {
    expect(artistSearchCopy(dj(name), "en").title).toBe(`${name} — book through Bright Ears`);
  });

  it("make no claim about where the artist is, price or availability", () => {
    for (const artist of [dj("Mizuyo"), dj("No Genres", []), catalogue]) for (const locale of ["en", "th"] as const) {
      const { title, description } = artistSearchCopy(artist, locale);
      expect(title + description).not.toMatch(/bangkok|phuket|กรุงเทพ|ภูเก็ต|available|THB|฿/i);
      expect(description.length).toBeLessThanOrEqual(170);
    }
  });
});

describe("artist structured data", () => {
  const entity = (artist: AgencyArtist, locale: "en" | "th" = "en") => {
    const page = artistJsonLd(artist, locale, artist.image)["@graph"][0];
    return ("mainEntity" in page ? page.mainEntity : {}) as Record<string, unknown>;
  };

  it("repeats the visible profile and nothing else", () => {
    expect(entity(dj("Mizuyo"))).toMatchObject({ "@type": "MusicGroup", name: "Mizuyo", disambiguatingDescription: "DJ", description: "Fixture bio.", genre: ["Funk", "Disco"], sameAs: ["https://instagram.com/fixture"] });
    expect(JSON.stringify(artistJsonLd(dj("Mizuyo"), "en", null))).not.toMatch(/rating|review|price|offer|availability|address|location|Bangkok/i);
    expect(entity(catalogue, "th").description).toBeUndefined();
  });

  it("does not call a saxophonist's instruments genres, and calls an MC a person", () => {
    expect(entity(buildAgencyRoster([]).find(artist => artist.id === "dj-sir-i-sax")!).genre).toBeUndefined();
    expect(entity({ ...catalogue, actTags: ["mc"] })["@type"]).toBe("Person");
  });
});
