import type { Metadata } from "next";
import { AgencyPriceRanges } from "@/components/agency-price-ranges";
import { AgencySearchPage, searchPageMetadata } from "@/components/agency-search-page";
import { APPROVED_PRICE_RANGES, DJ_COST, djCostPageIsPublic } from "@/lib/agency/search-pages";

// Unlisted until the owner approves public prices: noindex, not in the sitemap,
// not linked and not in llms.txt. It is not blocked in robots.txt, because a
// crawler has to fetch the page to see the noindex.
export async function generateMetadata(): Promise<Metadata> {
  const metadata = await searchPageMetadata(DJ_COST);
  return djCostPageIsPublic() ? metadata : { ...metadata, robots: { index: false, follow: true } };
}

export default function DjCostPage() {
  return <AgencySearchPage config={DJ_COST}><AgencyPriceRanges ranges={APPROVED_PRICE_RANGES}/></AgencySearchPage>;
}
