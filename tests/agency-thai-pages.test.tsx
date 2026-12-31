import type { Metadata } from "next";
import { prerender } from "react-dom/static";
import { beforeEach, describe, expect, it, vi } from "vitest";

const locale = vi.hoisted(() => ({ current: "en" as "en" | "th" }));
const roster = vi.hoisted(() => vi.fn());
vi.mock("@/lib/i18n/server", () => ({ getRequestLocale: async () => locale.current }));
vi.mock("@/lib/app-url", () => ({ appUrlLenient: () => "https://brightears.io" }));
vi.mock("@/lib/agency/roster", async original => ({ ...await original<typeof import("@/lib/agency/roster")>(), getPublicArtists: roster, getAgencyRoster: roster }));
vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("not found"); }, usePathname: () => "/" }));

import { isLocalizedPath, LOCALIZED_PAGES } from "@/lib/i18n/routing";

type Page = { default: (props: never) => Promise<React.ReactElement> | React.ReactElement; generateMetadata: (props: never) => Promise<Metadata> };
const artist = (id: string, bioTh: string) => ({ id, name: `Name ${id}`, bio: "English biography", bioTh, city: "Bangkok", genres: ["House"], image: "/agency/roster/x.jpg", gallery: [], links: [], actType: "dj", source: "roster", actTags: ["dj"] });
const props = (id = "with-thai") => ({ params: Promise.resolve({ id }), searchParams: Promise.resolve({}) }) as never;
const pages: Record<string, () => Promise<unknown>> = {
  "/": () => import("@/app/(marketing)/page"),
  "/venues": () => import("@/app/(marketing)/venues/page"),
  "/venues/residencies": () => import("@/app/(marketing)/venues/residencies/page"),
  "/events": () => import("@/app/(marketing)/events/page"),
  "/events/weddings": () => import("@/app/(marketing)/events/weddings/page"),
  "/events/corporate": () => import("@/app/(marketing)/events/corporate/page"),
  "/events/private-parties": () => import("@/app/(marketing)/events/private-parties/page"),
  "/events/new-years-eve": () => import("@/app/(marketing)/events/new-years-eve/page"),
  "/acts": () => import("@/app/(marketing)/acts/page"),
  "/acts/saxophone": () => import("@/app/(marketing)/acts/saxophone/page"),
  "/artists": () => import("@/app/(marketing)/artists/page"),
  "/dj-cost-bangkok": () => import("@/app/(marketing)/dj-cost-bangkok/page"),
  "/join": () => import("@/app/(marketing)/join/page"),
  "/refer": () => import("@/app/(marketing)/refer/page"),
  "/artists/with-thai": () => import("@/app/(marketing)/artists/[id]/page"),
  "/artists/with-thai/kit": () => import("@/app/(marketing)/artists/[id]/kit/page"),
};
/** Unlike renderToStaticMarkup, this renders async components inside the page. */
const render = async (path: string, id?: string) => new Response((await prerender(await (await load(path)).default(props(id)))).prelude).text();
const load = async (path: string) => await pages[path]() as Page;

beforeEach(() => {
  locale.current = "en";
  roster.mockReset().mockResolvedValue([artist("with-thai", "ประวัติภาษาไทย"), artist("english-only", ""), artist("english-copy", "English biography")]);
});

it("the pages below are all the localized ones", () => {
  expect(Object.keys(pages).filter(path => !path.startsWith("/artists/")).sort()).toEqual([...LOCALIZED_PAGES].sort());
});

describe.each(Object.keys(pages))("%s", path => {
  const thaiPath = path === "/" ? "/th" : `/th${path}`;

  it("names itself as canonical in each language and pairs both", async () => {
    const { generateMetadata } = await load(path);
    const languages = { en: path, th: thaiPath, "x-default": path };
    const english = await generateMetadata(props());
    expect(english.alternates).toEqual({ canonical: path, languages });
    locale.current = "th";
    const thai = await generateMetadata(props());
    expect(thai.alternates).toEqual({ canonical: thaiPath, languages });
    expect(thai.openGraph).toMatchObject({ url: thaiPath, locale: "th_TH" });
    for (const value of [thai.title, thai.description, thai.openGraph?.title, thai.openGraph?.description]) expect(String(value)).toMatch(/[ก-๙]/);
    expect(thai.title).not.toBe(english.title);
  });

  it("keeps Thai visitors on Thai pages", async () => {
    locale.current = "th";
    const html = await render(path);
    const links = [...html.matchAll(/href="(\/[^"#?]*)/g)].map(match => match[1]);
    expect(links.filter(href => isLocalizedPath(href))).toEqual([]);
    expect(links.some(href => href.startsWith("/th"))).toBe(true);
    locale.current = "en";
    const english = await render(path);
    expect(english).not.toMatch(/href="\/th(\/|"|#|\?)/);
  });
});

describe("an artist without a Thai biography", () => {
  it.each(["english-only", "english-copy"])("%s keeps the English page as canonical and claims no Thai version", async id => {
    locale.current = "th";
    for (const [path, suffix] of [["/artists/with-thai", ""], ["/artists/with-thai/kit", "/kit"]]) {
      const metadata = await (await load(path)).generateMetadata(props(id));
      expect(metadata.alternates).toEqual({ canonical: `/artists/${id}${suffix}` });
    }
    const html = await render("/artists/with-thai", id);
    expect(html).toMatch(/<p[^>]*lang="en"[^>]*>English biography/);
    expect(html).not.toContain(`brightears.io/th/artists/${id}`);
  });

  it("has a Thai page of its own once the biography exists", async () => {
    locale.current = "th";
    const html = await render("/artists/with-thai");
    const [profile, crumbs] = JSON.parse(html.match(/ld\+json">(.*?)<\/script>/)![1])["@graph"];
    expect(profile).toMatchObject({ url: "https://brightears.io/th/artists/with-thai", inLanguage: "th", mainEntity: { "@id": "https://brightears.io/artists/with-thai#artist", description: "ประวัติภาษาไทย", disambiguatingDescription: "ดีเจ" } });
    expect(crumbs.itemListElement.map((entry: { item: string }) => entry.item)).toEqual(["https://brightears.io/th", "https://brightears.io/th/artists", "https://brightears.io/th/artists/with-thai"]);
  });
});
