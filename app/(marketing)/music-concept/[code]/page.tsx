import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MusicConcept } from "@/components/music-concept";
import { conceptArtists } from "@/lib/agency/concept";
import { conceptCodeValid } from "@/lib/agency/concept/access";
import { getPublicArtists } from "@/lib/agency/roster";

// Private until the owner releases it. Nothing on the site links here and it is not
// in the sitemap. robots.txt does not name it: that file is public, and a crawler
// has to be able to read the noindex below.
export const metadata: Metadata = {
  title: { absolute: "Music concept for your venue — Bright Ears" },
  robots: { index: false, follow: false, noarchive: true }, referrer: "no-referrer",
};

export default async function MusicConceptPage({ params }: { params: Promise<{ code: string }> }) {
  if (!conceptCodeValid((await params).code)) notFound();
  return <MusicConcept artists={conceptArtists(await getPublicArtists())}/>;
}
