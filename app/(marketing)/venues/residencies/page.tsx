import type { Metadata } from "next";
import { AgencySearchPage, searchPageMetadata } from "@/components/agency-search-page";
import { RESIDENCIES } from "@/lib/agency/search-pages";

export async function generateMetadata(): Promise<Metadata> {
  return searchPageMetadata(RESIDENCIES);
}

export default function ResidenciesPage() {
  return <AgencySearchPage config={RESIDENCIES}/>;
}
