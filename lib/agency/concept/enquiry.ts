import type { MusicBrief } from "@/lib/agency/brief";
import { CONCEPT_ORIGIN } from "@/lib/agency/inquiry-contract";
import { encodeAnswers, type Concept, type ConceptAnswers, type ConceptWords } from "./index";

export type ConceptContact = { name: string; email: string; venue: string; message: string };

// The enquiry form's own values (lib/agency/acts.ts), so the team reads the same words as in other enquiries.
const VENUE_TYPE: Record<string, string> = {
  rooftop: "Rooftop bar", beach: "Pool or beach club", pool: "Pool or beach club", lobby: "Hotel bar or lounge", cocktail: "Club or bar", wine: "Club or bar",
  restaurant: "Restaurant", brunch: "Restaurant", members: "Club or bar", ballroom: "Event space or ballroom", club: "Club or bar",
};
const nights = (count: number, event: boolean) => event && count === 1 ? "One-off event" : count === 1 ? "1 night a week" : count < 4 ? "2–3 nights a week" : count < 7 ? "4–6 nights a week" : "Every night";
const cut = (text: string, max: number) => text.length <= max ? text : text.slice(0, max - 1).trimEnd() + "…";

/** A concept as an enquiry: the usual fields, a summary the team can read at once, and a link that opens the same concept. */
export function conceptBrief(answers: ConceptAnswers, concept: Concept, words: ConceptWords, contact: ConceptContact): MusicBrief {
  const event = answers.type === "ballroom";
  const summary = [
    [words.headline[0], words.headline[1]].filter(Boolean).join(". ") + ".",
    ...words.week.map(day => `${day.day}: ${day.sound}${day.colour ? ` with ${day.colour}` : ""}, ${day.act}${day.window ? ` ${day.window}` : ""}`),
    `Never: ${words.never.join(", ")}`,
    ...(words.artists.length ? [`Artists shown: ${words.artists.map(artist => artist.name).join(", ")}`] : []),
  ].join("\n");
  return {
    occasion: event ? "A brand or corporate event" : "A regular venue programme",
    venue: contact.venue.trim(), date: "", time: cut(words.hours, 100), guests: "",
    sound: cut([words.headline[0], words.headline[1]].filter(Boolean).join(", "), 100),
    details: contact.message.trim(), name: contact.name.trim(), email: contact.email.trim(),
    venueType: VENUE_TYPE[answers.type] ?? "Other", nightsPerWeek: nights(concept.days.length, event), actType: "Not sure yet",
    conceptSummary: cut(summary, 1500), conceptLink: `${CONCEPT_ORIGIN}/music-concept#c=${encodeAnswers(answers)}`,
  };
}
