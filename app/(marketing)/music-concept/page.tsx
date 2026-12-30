import type { Metadata } from "next";
import { MusicConcept } from "@/components/music-concept";
import { conceptArtists } from "@/lib/agency/concept";
import { getPublicArtists } from "@/lib/agency/roster";
import { pageMeta } from "@/lib/marketing/site";

// English for every visitor until a Thai reader has checked a Thai version.
export const metadata: Metadata = {
  ...pageMeta(
    "Music concept for your bar, hotel or restaurant — Bright Ears",
    "Answer a few questions about your venue and get a one-page music concept for the week: what to play when, example songs, and DJs who fit. Save it as a PDF.",
  ),
  alternates: { canonical: "/music-concept" },
};

export default async function MusicConceptPage() {
  return <MusicConcept artists={conceptArtists(await getPublicArtists())}/>;
}
