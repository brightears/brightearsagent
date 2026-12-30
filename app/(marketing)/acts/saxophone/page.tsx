import type { Metadata } from "next";
import { AgencySearchPage, searchPageMetadata } from "@/components/agency-search-page";
import { SAXOPHONE } from "@/lib/agency/search-pages";

export async function generateMetadata(): Promise<Metadata> {
  return searchPageMetadata(SAXOPHONE);
}

export default function SaxophonePage() {
  return <AgencySearchPage config={SAXOPHONE}/>;
}
