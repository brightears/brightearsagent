// Typed door to the music concept tool. engine.js, compose.js and data/ are exact
// copies of the tool folder ("music-concept-tool", tools/copy_to_website.py);
// change them there, where their own tests run, and copy again.
import engine from "./engine.js";
import composer from "./compose.js";
import copiedArtists from "./data/artists.js";
import samples from "./data/samples.js";
import texts from "./data/texts.en.js";

export type ConceptAnswers = {
  name: string; type: string; guests: string[]; size: string; setup: string; dancing: string;
  open: string; close: string; lateClose: string; limit: string; days: string[]; busy: string[];
  early: string; late: string; ending: string; sounds: string[]; familiar: string; never: string[]; neverText: string;
};
export type ConceptArtist = { id: string; name: string; acts: string[]; genres: string[]; photo: string | null };
type Track = { artist: string; title: string };
export type ConceptDay = {
  id: string; role: string; open: number; close: number;
  phases: { start: number; end: number; energy: number }[];
  act: { start: number; end: number } | null;
};
export type Concept = {
  errors: string[]; answers: { type: string }; days: ConceptDay[]; main: string;
};
export type ConceptWords = {
  name: string; type: string; hours: string; headline: [string, string | null]; lead: string; act: string; start: string;
  buildTitle: string | null; plan: [string, string][] | null; changes: string[]; tips: string[]; never: string[]; neverOurs: string;
  requests: string[]; mail: { subject: string; body: string };
  week: { id: string; ids: string[]; day: string; role: string; roleId: string; sound: string; colour: string; act: string; time: string; window: string; peak: number }[];
  artists: { id: string; name: string; photo: string | null; role: string; need: string; why: string; slot: string }[];
  phases: (day: ConceptDay) => { id: string; time: string; name: string; job: string; styles: string[]; sound: string; energy: number; tempo: string; level: string; tracks: Track[] }[];
};
type Labels = Record<string, string>;
type Question = { q: string; hint?: string; ph?: string; o?: Record<string, string> };
export type ConceptTexts = {
  page: Labels; steps: Labels; questions: Record<string, Question>; endings: Record<string, [string, string]>; moods: Record<string, [string, string]>;
  venues: Record<string, { name: string }>; guests: Labels; paths: Record<string, { name: string; hint: string }>; never: Labels;
  days: Labels; dayShort: Labels; errors: Labels; samples: Labels; concept: Labels;
};

const raw = texts as unknown as ConceptTexts & { questions: { ending: { o: Record<string, [string, string]> } } };
export const CONCEPT_TEXTS: ConceptTexts = { ...raw, endings: raw.questions.ending.o };
export const CONCEPT_SAMPLES = samples as unknown as Record<string, Partial<ConceptAnswers>>;
export const CONCEPT_DAYS = engine.DAYS as string[];
export const clock = engine.clock as (minutes: number) => string;
export const fill = composer.fill as (text: string, values: Record<string, string | number>) => string;
export const makeConcept = engine.buildConcept as unknown as (answers: ConceptAnswers, artists: ConceptArtist[]) => Concept;
export const describeConcept = composer.compose as unknown as (concept: Concept, texts: unknown) => ConceptWords;

export const blankAnswers = (): ConceptAnswers => ({
  name: "", type: "", guests: [], size: "medium", setup: "booth", dancing: "sometimes", open: "17:00", close: "00:00", lateClose: "", limit: "",
  days: [...CONCEPT_DAYS], busy: ["fri", "sat"], early: "easy", late: "lively", ending: "us", sounds: [], familiar: "mix", never: [], neverText: "",
});

/** The answers travel in the part of the address after #, which browsers never send to a server. */
export const encodeAnswers = (answers: ConceptAnswers): string =>
  btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(answers)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export function answersFromHash(hash: string): ConceptAnswers | null {
  const [, kind, value] = /^#(sample|c)=(.+)$/.exec(hash) ?? [];
  if (kind === "sample") return Object.hasOwn(CONCEPT_SAMPLES, value) ? { ...blankAnswers(), ...CONCEPT_SAMPLES[value] } : null;
  if (kind !== "c") return null;
  try {
    const parsed: unknown = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(value.replace(/-/g, "+").replace(/_/g, "/")), ch => ch.charCodeAt(0))));
    if (!parsed || typeof parsed !== "object") return null;
    // Keep only known answers of the right kind; the engine checks the values.
    const answers = blankAnswers() as Record<string, unknown>;
    for (const [key, own] of Object.entries(parsed)) {
      if (!Object.hasOwn(answers, key)) continue;
      if (Array.isArray(answers[key]) ? Array.isArray(own) && own.every(x => typeof x === "string") : typeof own === "string") answers[key] = own;
    }
    return answers as ConceptAnswers;
  } catch { return null; }
}

/**
 * Suggest only artists who are on the website right now, with their current name
 * and photo. What each one plays comes from the tool's own list, which knows acts
 * such as saxophone or violin; an artist missing there is not suggested yet.
 */
export function conceptArtists(current: { id: string; name: string; genres: string[]; image: string | null }[]): ConceptArtist[] {
  const live = new Map(current.map(artist => [artist.id, artist]));
  return (copiedArtists as { id: string; acts: string[]; genres: string[]; hold?: boolean }[]).flatMap(({ id, acts, genres, hold }) => {
    const artist = live.get(id);
    return artist && !hold ? [{ id, name: artist.name, acts, genres: artist.genres.length ? artist.genres : genres, photo: artist.image }] : [];
  });
}
