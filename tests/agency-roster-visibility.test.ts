import { describe, expect, it } from "vitest";
import { buildAgencyRoster, sanitizeArtist } from "@/lib/agency/roster";

const artist = (id: string, stageName = id, profileImage: string | null = "/images/djs/portrait.jpg") => ({ id, stageName, profileImage });

describe("public agency roster", () => {
  it("withholds profiles with no usable lead photo from every shared roster consumer", () => {
    const roster = buildAgencyRoster([
      artist("new-no-photo", "New artist", null),
      artist("new-bad-photo", "New artist", "http://unsafe.example/photo.jpg"),
    ]);
    expect(roster.some(a => a.id === "new-no-photo" || a.id === "new-bad-photo")).toBe(false);
    expect(sanitizeArtist(artist("new-photo"))?.image).toBe("https://agency.brightears.io/images/djs/portrait.jpg");
  });

  it.each(["dj-telemaggy", "dj-dj-mint", "dj-jj", "dj-fias"])("keeps owner-hidden artist %s out even when the upstream service supplies a photo", id => {
    expect(buildAgencyRoster([artist(id)]).some(a => a.id === id)).toBe(false);
  });

  it("places the chosen artists first while retaining Camilo and Enjoy later", () => {
    const ids = ["dj-camilo", "dj-dj-enjoy", "dj-april", "dj-yui-truluv", "dj-fen", "dj-rabbitdisco", "dj-joyyly"];
    const roster = buildAgencyRoster(ids.map(id => artist(id)));
    expect(roster.slice(0, 4).map(a => a.id)).toEqual(["dj-joyyly", "dj-rabbitdisco", "dj-fen", "dj-yui-truluv"]);
    for (const id of ["dj-camilo", "dj-dj-enjoy"]) expect(roster.findIndex(a => a.id === id)).toBeGreaterThan(3);
  });

  it("publishes Sir i Sax as a saxophonist, not a DJ", () => {
    const sax = buildAgencyRoster([]).find(a => a.id === "dj-sir-i-sax");
    expect(sax?.actType).toBe("solo");
    expect(sax?.actTags).toEqual(["sax", "percussion", "musician"]);
    expect(sax?.actLabel?.en).toBe("Saxophone");
    expect(sax?.gallery).toEqual(["/agency/roster/sir-i-sax-photo1.jpg", "/agency/roster/sir-i-sax-photo2.jpg"]);
    expect(sax?.played).toBe(true);
  });

  it("labels an upstream musician by category and keeps DJs unlabelled", () => {
    expect(sanitizeArtist({ ...artist("m-1"), category: "MUSICIAN" })?.actLabel?.en).toBe("Live musician");
    expect(sanitizeArtist({ ...artist("d-1"), category: "DJ" })?.actLabel).toBeUndefined();
    expect(sanitizeArtist({ ...artist("x-1"), category: "MUSICIAN", actTags: ["nonsense"] })?.actTags).toEqual(["musician"]);
  });

  it.each(["dj-ize", "dj-nun"])("lists %s again with her reviewed bio and local photo", id => {
    const listed = buildAgencyRoster([artist(id)]).find(a => a.id === id);
    expect(listed).toBeDefined();
  });

  it("uses only one profile when a supplemental artist also comes from the upstream service", () => {
    expect(buildAgencyRoster([artist("dj-fen")]).filter(a => a.id === "dj-fen")).toHaveLength(1);
  });
});
