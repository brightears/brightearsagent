import type { Metadata } from "next";
import { AgencySearchPage, searchPageMetadata } from "@/components/agency-search-page";
import { PRIVATE_PARTIES } from "@/lib/agency/search-pages";

export async function generateMetadata(): Promise<Metadata> {
  return searchPageMetadata(PRIVATE_PARTIES);
}

export default function PrivatePartiesPage() {
  return <AgencySearchPage config={PRIVATE_PARTIES}/>;
}
