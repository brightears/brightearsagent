import { getRequestLocale } from "@/lib/i18n/server";
import { PRICE_NOTE, type PriceRange } from "@/lib/agency/search-pages";
import landing from "@/app/(marketing)/landing.module.css";

/** Price table on /dj-cost-bangkok. Shows nothing without approved ranges in lib/agency/search-pages.ts. */
export async function AgencyPriceRanges({ ranges }: { ranges: readonly PriceRange[] }) {
  if (!ranges.length) return null;
  const locale = await getRequestLocale();
  return <section className={landing.prices} aria-labelledby="prices-title">
    <h2 id="prices-title">{locale === "th" ? "ช่วงราคาของเรา" : "Our price ranges"}</h2>
    <dl>{ranges.map(item => <div key={item.booking.en}><dt>{item.booking[locale]}</dt><dd>{item.range[locale]}</dd><dd>{item.includes[locale]}</dd></div>)}</dl>
    <p>{PRICE_NOTE[locale]}</p>
  </section>;
}
