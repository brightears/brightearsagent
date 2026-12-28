import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MusicConcept } from "@/components/music-concept";
import robots from "@/app/robots";
import { answersFromHash, blankAnswers, conceptArtists, CONCEPT_SAMPLES, CONCEPT_TEXTS, describeConcept, encodeAnswers, makeConcept } from "@/lib/agency/concept";
import { conceptCodeValid } from "@/lib/agency/concept/access";
import copiedArtists from "@/lib/agency/concept/data/artists.js";

const website = (copiedArtists as { id: string; name: string; genres: string[] }[]).map(a => ({ id: a.id, name: a.name, genres: a.genres, image: `/agency/roster/${a.id}.jpg` }));
const artists = conceptArtists(website);
const sample = (key: string) => answersFromHash(`#sample=${key}`)!;
afterEach(() => vi.unstubAllEnvs());

describe("who can open the page", () => {
  it("nobody without a code in the settings", () => {
    vi.stubEnv("MUSIC_CONCEPT_CODE", undefined);
    expect(conceptCodeValid("")).toBe(false);
    vi.stubEnv("MUSIC_CONCEPT_CODE", "short");
    expect(conceptCodeValid("short")).toBe(false);
  });
  it("only the exact code", () => {
    vi.stubEnv("MUSIC_CONCEPT_CODE", "test-code-0001");
    expect(conceptCodeValid("test-code-0001")).toBe(true);
    for (const wrong of ["", "test-code-0002", "TEST-CODE-0001", "test-code-0001x"]) expect(conceptCodeValid(wrong)).toBe(false);
  });
  it("is not announced anywhere and asks search engines to stay out", () => {
    expect(JSON.stringify(robots())).not.toContain("music-concept");
    for (const file of ["app/sitemap.ts", "app/(marketing)/layout.tsx", "app/(marketing)/page.tsx", "app/(marketing)/venues/page.tsx"]) expect(readFileSync(file, "utf8")).not.toContain("music-concept");
    expect(readFileSync("app/(marketing)/music-concept/[code]/page.tsx", "utf8")).toContain("index: false, follow: false");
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
  it("suggests only artists who are on the website now, under their current name", () => {
    const first = describeConcept(makeConcept(sample("1-rooftop"), artists), CONCEPT_TEXTS).artists[0];
    const changed = conceptArtists(website.map(a => a.id === first.id ? { ...a, name: "New Name" } : a));
    expect(describeConcept(makeConcept(sample("1-rooftop"), changed), CONCEPT_TEXTS).artists[0].name).toBe("New Name");
    const gone = conceptArtists(website.filter(a => a.id !== first.id));
    expect(describeConcept(makeConcept(sample("1-rooftop"), gone), CONCEPT_TEXTS).artists.map(a => a.id)).not.toContain(first.id);
    expect(makeConcept(sample("1-rooftop"), []).errors).toEqual([]);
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
