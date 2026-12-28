import type { Metadata } from "next";
import { AgencySearchPage, searchPageMetadata } from "@/components/agency-search-page";
import { WEDDINGS } from "@/lib/agency/search-pages";

export async function generateMetadata(): Promise<Metadata> {
  return searchPageMetadata(WEDDINGS);
}

export default function WeddingsPage() {
  return <AgencySearchPage config={WEDDINGS}/>;
}
