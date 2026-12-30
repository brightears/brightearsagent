import dates from "./page-dates.json";

/** The day in Bangkok, as YYYY-MM-DD. */
export const bangkokDay = (at: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok" }).format(at);

/**
 * The day a fixed page last changed for a reader, or nothing when we don't know.
 * Never fall back to today or to the build date: search engines ignore the
 * dates of a site that gets them wrong. `npm run page-dates` keeps the list.
 */
export function pageChangedOn(path: string): string | undefined {
  return (dates as Record<string, { changed: string }>)[path]?.changed;
}
