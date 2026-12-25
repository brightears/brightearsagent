import type { Metadata } from "next";
import { AgencySearchPage, searchPageMetadata } from "@/components/agency-search-page";
import { CORPORATE } from "@/lib/agency/search-pages";

export async function generateMetadata(): Promise<Metadata> {
  return searchPageMetadata(CORPORATE);
}

export default function CorporateEventsPage() {
  return <AgencySearchPage config={CORPORATE}/>;
}
