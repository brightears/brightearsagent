import MarketingLayout from "./(marketing)/layout";
import { AgencyNotFound, notFoundMetadata } from "@/components/agency-not-found";

export { notFoundMetadata as generateMetadata };

/** Addresses outside the agency pages have no menu or footer of their own. */
export default function NotFound() {
  return <MarketingLayout><AgencyNotFound /></MarketingLayout>;
}
