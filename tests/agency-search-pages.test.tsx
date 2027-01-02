import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const roster = vi.hoisted(() => vi.fn());
vi.mock("@/lib/i18n/server", () => ({ getRequestLocale: vi.fn(async () => "en") }));
vi.mock("@/lib/agency/roster", async original => ({ ...await original<typeof import("@/lib/agency/roster")>(), getPublicArtists: roster }));

import type { Copy, LandingConfig } from "@/components/agency-landing-page";
import { AgencyLandingPage } from "@/components/agency-landing-page";
import { AgencyPriceRanges } from "@/components/agency-price-ranges";
import { AgencyServicePage } from "@/components/agency-service-page";
import { ACTS, NEW_YEARS_EVE } from "@/lib/agency/landing-pages";
import { AgencySearchPage, searchPageMetadata } from "@/components/agency-search-page";
import { generateMetadata as costMetadata } from "@/app/(marketing)/dj-cost-bangkok/page";
import { OCCASIONS } from "@/lib/agency/brief-memory";
import { inquirySchema } from "@/lib/agency/inquiry-contract";
import { BUYER_ACTS, CARDS_HEADING, ENQUIRY_ACT_OPTIONS, ENQUIRY_NIGHTS } from "@/lib/agency/acts";
import { APPROVED_PRICE_RANGES, CORPORATE, DJ_COST, djCostPageIsPublic, PRIVATE_PARTIES, RESIDENCIES, SAXOPHONE, SEARCH_PAGES, WEDDINGS } from "@/lib/agency/search-pages";
import presentation from "@/lib/agency/roster-presentation.json";
import { getRequestLocale } from "@/lib/i18n/server";

const pages: [string, LandingConfig][] = [["weddings", WEDDINGS], ["corporate", CORPORATE], ["private parties", PRIVATE_PARTIES], ["residencies", RESIDENCIES], ["saxophone", SAXOPHONE], ["acts", ACTS], ["cost", DJ_COST]];
const locales = ["en", "th"] as const;
const artist = (id: string) => ({ id, name: `Name of ${id}`, genres: ["House", "Disco", "Funk"], image: "/agency/roster/x.jpg", links: [], gallery: [] });
const copies = (value: unknown): Copy[] => !value || typeof value !== "object" ? []
  : "en" in value && "th" in value ? [value as Copy] : Object.values(value).flatMap(copies);
const render = async (config: LandingConfig, locale: "en" | "th") => {
  vi.mocked(getRequestLocale).mockResolvedValue(locale);
  const { props } = await AgencySearchPage({ config });
  const [script, landing] = props.children;
  return {
    jsonLd: JSON.parse(script.props.dangerouslySetInnerHTML.__html),
    html: renderToStaticMarkup(<AgencyLandingPage {...landing.props}/>).replace(/&#x27;/g, "'").replace(/&amp;/g, "&"),
  };
};

beforeEach(() => roster.mockReset().mockResolvedValue([]));

describe.each(pages)("buyer page: %s", (_name, config) => {
  it("has both languages for every line", () => {
    for (const copy of copies(config)) expect(!!copy.en, JSON.stringify(copy)).toBe(!!copy.th);
  });

  it("states no price, response time or guarantee, and names no client or excluded company", () => {
    const text = copies(config).map(copy => `${copy.en}\n${copy.th}`).join("\n");
    expect(text).not.toMatch(/THB|฿|\bbaht\b|บาท|\d,\d{3}|\d\s?%/i);
    expect(text).not.toMatch(/guarantee|รับประกัน|within \d+|24 hours|award-winning|\bbest\b/i);
    expect(text).not.toMatch(/y[aà]o|nobu|le du kaan|hilton|marriott|horizon|\babar\b|pattaya|พัทยา/i);
    expect(text).not.toMatch(/beat\s?breeze|bm\s?asia|background music|เพลงพื้นหลัง|ดนตรีพื้นหลัง/i);
  });

  it.each(locales)("describes only what the page shows in its structured data (%s)", async locale => {
    const { jsonLd, html } = await render(config, locale);
    const faq = jsonLd["@graph"].find((node: { "@type": string }) => node["@type"] === "FAQPage");
    expect(faq.mainEntity).toHaveLength(config.questions.length);
    for (const item of faq.mainEntity) { expect(html).toContain(item.name); expect(html).toContain(item.acceptedAnswer.text); }
    const service = jsonLd["@graph"].find((node: { "@type": string }) => node["@type"] === "Service");
    expect(!!service).toBe(!!config.page!.serviceType);
    if (service) expect(html).toContain(service.description);
    const crumbs = jsonLd["@graph"].find((node: { "@type": string }) => node["@type"] === "BreadcrumbList").itemListElement;
    const prefix = locale === "th" ? "/th" : "";
    expect(new URL(crumbs.at(-1).item).pathname).toBe(prefix + config.page!.path);
    for (const parent of config.page!.parents) expect(html).toContain(`href="${prefix}${parent.path}"`);
    expect(JSON.stringify(jsonLd)).not.toMatch(/aggregateRating|review|priceRange|offers/i);
  });

  it("preselects values the enquiry form offers and the contract accepts", () => {
    const { source, actType = "", nightsPerWeek = "", occasion } = config.brief;
    if (actType) expect(ENQUIRY_ACT_OPTIONS.map(option => option.en)).toContain(actType);
    if (nightsPerWeek) expect(ENQUIRY_NIGHTS.map(option => option.en)).toContain(nightsPerWeek);
    if (occasion.en) expect(OCCASIONS).toContainEqual([occasion.en, occasion.th]);
    const brief = { occasion: occasion.en || "Something else", venue: "Fixture", date: "", time: "", guests: "", sound: "Warm & relaxed", details: "", name: "Fixture", email: "fixture@example.invalid", actType, nightsPerWeek };
    expect(inquirySchema.safeParse({ submissionKey: crypto.randomUUID(), locale: "en", source, brief }).success).toBe(true);
  });

  it("has a title and description that fit a search result, and its own canonical", async () => {
    vi.mocked(getRequestLocale).mockResolvedValue("en");
    const metadata = await searchPageMetadata(config);
    expect(String(metadata.title).length).toBeLessThanOrEqual(65);
    expect(metadata.description!.length).toBeLessThanOrEqual(170);
    expect(metadata.alternates?.canonical).toBe(config.page!.path);
    expect(metadata.openGraph?.title).toBe(metadata.title);
  });
});

describe("artists on buyer pages", () => {
  it("come from the public roster, four at most, and never include hidden profiles", async () => {
    for (const config of SEARCH_PAGES) {
      expect(config.artistIds!.some(id => presentation.hiddenArtistIds.includes(id))).toBe(false);
      expect(config.artistIds).not.toContain(config.heroArtistId);
      roster.mockResolvedValue(config.artistIds!.slice(1).map(artist));
      const { html } = await render(config, "en");
      expect(html).not.toContain(`Name of ${config.artistIds![0]}`);
      expect(html.match(/<h3>Name of [\w-]+ <span/g)).toHaveLength(4);
    }
  });

  it("give the wedding page a live musician as hero, who is then left out of the row", async () => {
    roster.mockResolvedValue(WEDDINGS.artistIds!.map(artist));
    expect(WEDDINGS.heroFromRoster!.map(entry => entry.id)).toEqual(["yusa", "kozy-kui", "dj-sir-i-sax"]);
    const { html } = await render(WEDDINGS, "en");
    expect(html).toMatch(/<figcaption>.*?Name of yusa/);
    expect(html).not.toContain("<h3>Name of yusa");
    roster.mockResolvedValue(WEDDINGS.artistIds!.filter(id => id !== "yusa").map(artist));
    expect((await render(WEDDINGS, "en")).html).toMatch(/<figcaption>.*?Name of kozy-kui/);
  });

  it("give the saxophone page a saxophonist as hero, and show the other one with DJs", async () => {
    roster.mockResolvedValue(SAXOPHONE.artistIds!.map(artist));
    const { html } = await render(SAXOPHONE, "en");
    expect(html).toMatch(/<figcaption>.*?Name of kozy-kui/);
    expect(html).not.toContain("<h3>Name of kozy-kui");
    expect(html).toContain("<h3>Name of dj-sir-i-sax");
  });

  it("give the acts page a live musician as hero, and show the other live acts", async () => {
    roster.mockResolvedValue(ACTS.artistIds!.map(artist));
    const { html } = await render(ACTS, "en");
    expect(html).toMatch(/<figcaption>.*?Name of marco-monti/);
    expect(html).not.toContain("<h3>Name of marco-monti");
    for (const id of ["dj-sir-i-sax", "kozy-kui", "yusa"]) expect(html).toContain(`<h3>Name of ${id}`);
    expect(ACTS.artistIds!.some(id => presentation.hiddenArtistIds.includes(id))).toBe(false);
  });

  it("state the brunch on the acts page as it was played: a DJ and bongos, no saxophone", () => {
    const [brunch] = ACTS.evidence!.items;
    expect(brunch.place.en).toBe("DJ and live bongos for the first-Sunday brunch, March to July 2026");
    expect(brunch.place.th).toContain("บองโก");
    expect(`${brunch.place.en} ${brunch.place.th}`).not.toMatch(/saxophone|แซกโซโฟน/i);
  });

  it("disappear as a section when the roster is unavailable", async () => {
    expect((await render(WEDDINGS, "en")).html).not.toContain("artists-title");
  });
});

describe("/dj-cost-bangkok before prices are approved", () => {
  it("is noindex, shows no price block and is linked from nowhere", async () => {
    expect(APPROVED_PRICE_RANGES).toEqual([]);
    expect(djCostPageIsPublic()).toBe(false);
    expect((await costMetadata()).robots).toEqual({ index: false, follow: true });
    expect(await AgencyPriceRanges({ ranges: APPROVED_PRICE_RANGES })).toBeNull();
    for (const file of ["public/llms.txt", "app/(marketing)/layout.tsx", "app/(marketing)/page.tsx", "components/agency-service-page.tsx"]) {
      expect(readFileSync(file, "utf8"), file).not.toContain("dj-cost");
    }
    expect(JSON.stringify(SEARCH_PAGES)).not.toContain("/dj-cost");
  });

  it("shows approved ranges when there are some", async () => {
    vi.mocked(getRequestLocale).mockResolvedValue("en");
    const ranges = [{ booking: { en: "FIXTURE BOOKING", th: "x" }, range: { en: "FIXTURE RANGE", th: "x" }, includes: { en: "FIXTURE SCOPE", th: "x" } }];
    expect(renderToStaticMarkup(await AgencyPriceRanges({ ranges }))).toContain("FIXTURE RANGE");
    expect(djCostPageIsPublic(ranges)).toBe(true);
  });
});

describe("New Year's Eve and MC wording", () => {
  it("does not preset a year that passes", () => {
    expect(NEW_YEARS_EVE.brief.date).toBeUndefined();
  });

  it("offers an MC only on request while the catalogue has none", async () => {
    vi.mocked(getRequestLocale).mockResolvedValue("en");
    const nye = await (await import("@/app/(marketing)/events/new-years-eve/page")).generateMetadata();
    expect(`${nye.title} ${nye.description}`).not.toMatch(/\bMCs?\b/);
    const lineUps = [NEW_YEARS_EVE, ...Object.values(SEARCH_PAGES)].flatMap(page => page.formats?.items ?? []);
    for (const { en, th } of lineUps.filter(item => /\bMCs?\b|trio/.test(item.en))) {
      expect(en).toContain("on request");
      expect(th).toContain("สอบถามได้");
    }
  });
});

describe("the pages that existed before", () => {
  const load = async () => Object.entries({
    "/": await import("@/app/(marketing)/page"), "/venues": await import("@/app/(marketing)/venues/page"), "/events": await import("@/app/(marketing)/events/page"),
    "/events/new-years-eve": await import("@/app/(marketing)/events/new-years-eve/page"), "/acts": await import("@/app/(marketing)/acts/page"), "/artists": await import("@/app/(marketing)/artists/page"),
  });

  it.each(locales)("say what we sell and where, and never Bangkok and Pattaya (%s)", async locale => {
    vi.mocked(getRequestLocale).mockResolvedValue(locale);
    const titles = [];
    for (const [path, page] of await load()) {
      const metadata = await page.generateMetadata();
      titles.push(metadata.title);
      expect(metadata.alternates?.canonical).toBe(locale === "en" ? path : path === "/" ? "/th" : `/th${path}`);
      expect(String(metadata.title), path).toMatch(locale === "th" ? /(ดีเจ).*(ไทย|กรุงเทพฯ)/ : /DJ.*(Thailand|Bangkok)/);
      expect(`${metadata.title} ${metadata.description}`, path).not.toMatch(/pattaya|พัทยา/i);
      if (locale === "en") { expect(String(metadata.title).length).toBeLessThanOrEqual(66); expect(metadata.description!.length).toBeLessThanOrEqual(170); }
    }
    expect(new Set(titles).size).toBe(titles.length);
  });

  it.each(locales)("carry structured data that matches the visible text on /venues and /events (%s)", locale => {
    for (const kind of ["venues", "events"] as const) {
      const html = renderToStaticMarkup(<AgencyServicePage kind={kind} th={locale === "th"}/>);
      const [, json] = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)!;
      const visible = html.replace(json, "").replace(/&#x27;/g, "'").replace(/&amp;/g, "&");
      const [service, , faq] = JSON.parse(json)["@graph"];
      expect(visible).toContain(service.description);
      expect(faq.mainEntity.length).toBeGreaterThan(2);
      for (const item of faq.mainEntity) { expect(visible).toContain(item.name); expect(visible).toContain(item.acceptedAnswer.text); }
      expect(visible).not.toMatch(/pattaya|พัทยา/i);
    }
  });

  it.each(locales)("say on /acts that bands and MCs are on request, with no price on any card (%s)", locale => {
    expect(BUYER_ACTS.map(act => act.id)).toEqual(["dj_live", "solo", "vocal", "dj", "small_band", "mc"]);
    for (const act of BUYER_ACTS.slice(4)) expect(act.name[locale]).toMatch(/on request|สอบถามได้/);
    const text = copies([BUYER_ACTS, CARDS_HEADING]).map(copy => copy[locale]).join("\n");
    expect(text).not.toMatch(/THB|฿|\bbaht\b|บาท|\d,\d{3}|\d\s?%|guarantee|รับประกัน|beat\s?breeze|bm\s?asia|background music|เพลงพื้นหลัง/i);
  });

  it("do the same on /acts", async () => {
    const { jsonLd, html } = await render(ACTS, "en");
    expect(html).toContain(jsonLd["@graph"][0].description);
    for (const item of jsonLd["@graph"][2].mainEntity) expect(html).toContain(item.acceptedAnswer.text);
    expect(JSON.stringify([ACTS, NEW_YEARS_EVE])).not.toMatch(/pattaya|พัทยา/i);
  });
});

describe("links to the buyer pages", () => {
  it("exist in the home page, footer, service pages and llms.txt", () => {
    // An act page hangs under /acts, so the home and service pages link to /acts instead.
    const has = (file: string, paths: string[]) => { for (const p of paths) expect(readFileSync(file, "utf8"), `${file} -> ${p}`).toContain(p); };
    const all = SEARCH_PAGES.map(config => config.page!.path);
    const main = all.filter(path => !path.startsWith("/acts/"));
    has("app/(marketing)/page.tsx", main);
    has("app/(marketing)/layout.tsx", all);
    has("components/agency-service-page.tsx", main);
    has("public/llms.txt", all);
    for (const config of [ACTS, WEDDINGS]) expect(config.other.map(item => item.href)).toContain("/acts/saxophone");
  });
});
