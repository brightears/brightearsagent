import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MusicConcept } from "@/components/music-concept";
import OldPrivateLink from "@/app/(marketing)/music-concept/[code]/page";
import { metadata } from "@/app/(marketing)/music-concept/page";
import { ENQUIRY_ACT_OPTIONS, ENQUIRY_NIGHTS, ENQUIRY_VENUE_TYPES } from "@/lib/agency/acts";
import { inquirySchema } from "@/lib/agency/inquiry-contract";
import { conceptBrief } from "@/lib/agency/concept/enquiry";
import { answersFromHash, blankAnswers, conceptArtists, CONCEPT_SAMPLES, CONCEPT_TEXTS, describeConcept, encodeAnswers, makeConcept } from "@/lib/agency/concept";
import copiedArtists from "@/lib/agency/concept/data/artists.js";

const website = (copiedArtists as { id: string; name: string; genres: string[] }[]).map(a => ({ id: a.id, name: a.name, genres: a.genres, image: `/agency/roster/${a.id}.jpg` }));
const artists = conceptArtists(website);
const sample = (key: string) => answersFromHash(`#sample=${key}`)!;

describe("the public page", () => {
  it("is linked from the venue pages, the home page and the footer, and is open to search engines", () => {
    for (const file of ["app/sitemap.ts", "app/(marketing)/layout.tsx", "app/(marketing)/page.tsx", "components/agency-service-page.tsx", "lib/agency/search-pages.ts"]) expect(readFileSync(file, "utf8"), file).toContain("/music-concept");
    expect(metadata.robots).toBeUndefined();
    expect(metadata.alternates?.canonical).toBe("/music-concept");
  });
  it("still opens for an old private link", () => {
    expect(() => OldPrivateLink()).toThrow("NEXT_REDIRECT");
  });
});

describe("sending a concept", () => {
  const contact = { name: " Fixture Booker ", email: "fixture@example.invalid", venue: "FIXTURE Terrace, Bangkok", message: "" };
  const payload = (answers: ReturnType<typeof sample>, more = {}) => {
    const concept = makeConcept(answers, artists);
    return { submissionKey: "7b0f3f4e-3c1c-4a49-9a51-0f4f6f1c2d3e", locale: "en", source: "music-concept", website: "", brief: { ...conceptBrief(answers, concept, describeConcept(concept, CONCEPT_TEXTS), contact), ...more } };
  };
  it.each(Object.keys(CONCEPT_SAMPLES))("fits the enquiry form for the example %s", key => {
    const sent = inquirySchema.parse(payload(sample(key)));
    expect(ENQUIRY_VENUE_TYPES.map(x => x.en)).toContain(sent.brief.venueType);
    expect(ENQUIRY_NIGHTS.map(x => x.en)).toContain(sent.brief.nightsPerWeek);
    expect(ENQUIRY_ACT_OPTIONS.map(x => x.en)).toContain(sent.brief.actType);
    expect(sent.brief.conceptSummary).toContain("Never:");
    expect(answersFromHash(new URL(sent.brief.conceptLink!).hash)).toEqual(sample(key));
  });
  it("knows every kind of place and stays inside the size limit with the longest answers", () => {
    for (const type of Object.keys(CONCEPT_TEXTS.venues)) {
      const all = (labels: object) => Object.keys(labels);
      const long = { ...blankAnswers(), type, name: "ร".repeat(60), neverText: "ร".repeat(120), guests: all(CONCEPT_TEXTS.guests).slice(0, 3), sounds: all(CONCEPT_TEXTS.paths).slice(0, 2), never: all(CONCEPT_TEXTS.never), lateClose: "02:00", limit: "23:00" };
      const body = payload(long);
      expect(inquirySchema.safeParse(body).success, type).toBe(true);
      expect(body.brief.venueType).not.toBe("Other");
      expect(new TextEncoder().encode(JSON.stringify({ ...body, brief: { ...body.brief, name: "ร".repeat(80), venue: "ร".repeat(100), details: "ร".repeat(500) } })).length).toBeLessThan(8192);
    }
  });
  it("accepts only a link to our own page", () => {
    for (const conceptLink of ["https://example.invalid/music-concept#c=abc", "https://brightears.io/music-concept#c=a b", "https://brightears.io/music-concept#c=", "javascript:alert(1)", "https://brightears.io.example.invalid/music-concept#c=abc"])
      expect(inquirySchema.safeParse(payload(sample("1-rooftop"), { conceptLink })).success, conceptLink).toBe(false);
  });
});

describe("the concept", () => {
  it.each(Object.keys(CONCEPT_SAMPLES))("is complete for the example %s", key => {
    const concept = makeConcept(sample(key), artists), words = describeConcept(concept, CONCEPT_TEXTS);
    expect(concept.errors).toEqual([]);
    expect(words.headline[0]).toBeTruthy();
    for (const day of concept.days) for (const part of words.phases(day)) expect(part.tracks.length).toBeGreaterThan(0);
    expect(words.artists.length + words.requests.length).toBeGreaterThan(0);
    expect(JSON.stringify(words)).not.toMatch(/undefined|NaN|\{\w+\}/);
  });
  it("says in the rooftop headline when the remixes start, and names every singer", () => {
    const concept = makeConcept(sample("1-rooftop"), artists), words = describeConcept(concept, CONCEPT_TEXTS);
    const parts = words.phases(concept.days.find(d => d.id === concept.main)!);
    expect(words.headline[1]).toBe("House remixes of classics after 21:00");
    expect(parts.find(p => p.styles[0] === "House remixes of classics")!.time).toMatch(/^21:00/);
    expect(parts.flatMap(p => p.tracks).map(t => t.artist)).toEqual(expect.arrayContaining(["Parra for Cuva feat. Anna Naklab", "Fred again.. & Obongjayar", "Maribou State & Holly Walker"]));
  });
  it("suggests only artists who are on the website now, under their current name", () => {
    const first = describeConcept(makeConcept(sample("1-rooftop"), artists), CONCEPT_TEXTS).artists[0];
    const changed = conceptArtists(website.map(a => a.id === first.id ? { ...a, name: "New Name" } : a));
    expect(describeConcept(makeConcept(sample("1-rooftop"), changed), CONCEPT_TEXTS).artists[0].name).toBe("New Name");
    const gone = conceptArtists(website.filter(a => a.id !== first.id));
    expect(describeConcept(makeConcept(sample("1-rooftop"), gone), CONCEPT_TEXTS).artists.map(a => a.id)).not.toContain(first.id);
    expect(makeConcept(sample("1-rooftop"), []).errors).toEqual([]);
  });
  it("keeps its promise to Thai guests: a Thai song on every evening with a DJ, and no such sentence without one", () => {
    const thai = ["Yonlapa", "Numcha", "Phum Viphurit", "Safeplanet", "The Paradise Bangkok Molam International Band", "Groove Riders", "Polycat", "T-Bone", "Palmy", "Jeff Satur", "4EVE", "Tilly Birds"];
    const bar = { ...blankAnswers(), type: "cocktail", guests: ["thai", "party"], sounds: ["popular", "rnb"], open: "19:00", close: "02:00", days: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"], busy: ["fri", "sat"] };
    const concept = makeConcept(bar, artists), words = describeConcept(concept, CONCEPT_TEXTS);
    expect(words.lead).toContain("Thai records");
    for (const day of concept.days.filter(d => d.act || d.id === concept.main)) expect(words.phases(day).flatMap(p => p.tracks).some(t => thai.some(name => t.artist === name || t.artist.startsWith(name + " feat. "))), day.id).toBe(true);
    expect(describeConcept(makeConcept({ ...bar, never: ["thaipop"] }, artists), CONCEPT_TEXTS).lead).not.toContain("Thai records");
  });
  it("opens every example from its short address", () => {
    for (const key of Object.keys(CONCEPT_SAMPLES)) expect(makeConcept(answersFromHash("#sample=" + key)!, artists).errors, key).toEqual([]);
  });
  it("calls its advice a recommendation and names no other business or price", () => {
    expect(CONCEPT_TEXTS.concept.tips).toBe("What we recommend");
    expect(JSON.stringify(CONCEPT_TEXTS)).not.toMatch(/insist|BMAsia|Beat Breeze|THB|฿/i);
  });
});

describe("the address of a concept", () => {
  it("brings the same answers back, in any script", () => {
    const answers = { ...blankAnswers(), type: "wine", name: "ร้านไวน์ & Söhne", never: ["house"] };
    expect(answersFromHash("#c=" + encodeAnswers(answers))).toEqual(answers);
  });
  it("ignores broken and foreign input", () => {
    for (const bad of ["", "#", "#c=", "#c=%%%", "#c=bnVsbA", "#sample=toString", "#brief"]) expect(answersFromHash(bad)).toBeNull();
    const odd = answersFromHash("#c=" + btoa(JSON.stringify({ type: "pool", days: [1], name: { x: 1 }, extra: "y" })))!;
    expect(odd).toEqual({ ...blankAnswers(), type: "pool" });
  });
});

it("starts with the first questions, readable without JavaScript", () => {
  const html = renderToStaticMarkup(<MusicConcept artists={artists}/>);
  expect(html).toContain("What kind of place is it?");
  expect(html).toContain("Rooftop bar");
  expect(html).not.toContain("How should it end?");
});
