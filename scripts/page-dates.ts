// Keeps lib/agency/page-dates.json, the "last changed" dates in the sitemap.
//
//   npm run page-dates            pages whose content changed get today's date
//   npm run page-dates -- --keep  accept the change, keep the date (for edits a
//                                 reader or a search engine would not notice)
//
// tests/agency-page-dates.test.ts fails when content changed and nobody ran it.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { BUYER_ACTS } from "@/lib/agency/acts";
import { ACTS, NEW_YEARS_EVE } from "@/lib/agency/landing-pages";
import { bangkokDay } from "@/lib/agency/page-dates";
import { APPROVED_PRICE_RANGES, DJ_COST, DJ_COST_PATH, SEARCH_PAGES } from "@/lib/agency/search-pages";

export type PageDates = Record<string, { changed: string; content: string }>;
const ROOT = resolve(__dirname, "..");
const FILE = join(ROOT, "lib/agency/page-dates.json");
const file = (path: string) => readFileSync(join(ROOT, path), "utf8");
const page = (path: string) => file(`app/(marketing)${path}/page.tsx`);

/** Where each page keeps its own words. Shared layout and styling don't count as a change. */
function sources(): Record<string, unknown[]> {
  const service = file("components/agency-service-page.tsx");
  return {
    "/": [page("")],
    "/venues": [page("/venues"), service],
    "/events": [page("/events"), service],
    ...Object.fromEntries(SEARCH_PAGES.map(config => [config.page!.path, [config]])),
    [DJ_COST_PATH]: [DJ_COST, APPROVED_PRICE_RANGES],
    "/music-concept": [page("/music-concept"), file("lib/agency/concept/data/texts.en.js")],
    "/events/new-years-eve": [page("/events/new-years-eve"), NEW_YEARS_EVE],
    "/acts": [page("/acts"), ACTS, BUYER_ACTS],
    "/join": [page("/join")],
    "/refer": [page("/refer")],
  };
}

export function contentMarks(): Record<string, string> {
  return Object.fromEntries(Object.entries(sources()).map(([path, parts]) =>
    [path, createHash("sha256").update(JSON.stringify(parts)).digest("hex").slice(0, 12)]));
}

export function updateDates(current: PageDates, marks: Record<string, string>, today: string, keep = false): PageDates {
  return Object.fromEntries(Object.entries(marks).map(([path, content]) => {
    const before = current[path];
    if (before && (before.content === content || keep)) return [path, { changed: before.changed, content }];
    return [path, { changed: today, content }];
  }));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const before = JSON.parse(readFileSync(FILE, "utf8")) as PageDates;
  const after = updateDates(before, contentMarks(), bangkokDay(new Date()), process.argv.includes("--keep"));
  writeFileSync(FILE, JSON.stringify(after, null, 2) + "\n");
  const touched = Object.keys(after).filter(path => before[path]?.content !== after[path].content);
  console.log(touched.length ? touched.map(path => `${path}  ${after[path].changed}`).join("\n") : "No page content changed.");
}
