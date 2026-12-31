// Addresses of the Thai marketing pages.
//
// Thai copy used to be served on the English addresses, chosen by cookie or
// Accept-Language. Search engines send neither, so they never saw it. Every
// marketing page with Thai copy now also lives at /th/<page>: proxy.ts rewrites
// that address to the existing route and tells the render, through
// LOCALE_HEADER, which language the address asked for.
//
// Pure functions without Next imports, so the proxy, pages, sitemap and tests
// share one list of the pages that have a Thai version.

import { DEFAULT_LOCALE, isLocale, localeFromAcceptLanguage, type Locale } from "@/lib/i18n/config";

/** Set by proxy.ts on localized pages only. getRequestLocale trusts it first. */
export const LOCALE_HEADER = "x-be-url-locale";

const THAI_PREFIX = "/th";

/** Fixed pages written in both languages. A new Thai marketing page is added here and in app/sitemap.ts. */
export const LOCALIZED_PAGES: readonly string[] = [
  "/",
  "/venues",
  "/venues/residencies",
  "/events",
  "/events/weddings",
  "/events/corporate",
  "/events/private-parties",
  "/events/new-years-eve",
  "/acts",
  "/acts/saxophone",
  "/artists",
  "/dj-cost-bangkok",
  "/join",
  "/refer",
];

/** An artist profile or its promotion kit. The id is one segment, so /artists/preview/<token> is not matched. */
const ARTIST_PAGE = /^\/artists\/[^/]+(?:\/kit)?$/;

/** Marketing pages that answer at /th/<page>. */
export function isLocalizedPath(pathname: string): boolean {
  return LOCALIZED_PAGES.includes(pathname) || ARTIST_PAGE.test(pathname);
}

/** Split a browser path into the language its address names and the route path. */
export function splitLocalePath(pathname: string): { locale: Locale; path: string } {
  if (pathname === THAI_PREFIX) return { locale: "th", path: "/" };
  if (pathname.startsWith(`${THAI_PREFIX}/`)) return { locale: "th", path: pathname.slice(THAI_PREFIX.length) };
  return { locale: DEFAULT_LOCALE, path: pathname };
}

/** Whether a browser path, with or without /th, is a page that has both addresses. */
export function hasThaiAddress(pathname: string): boolean {
  return isLocalizedPath(splitLocalePath(pathname).path);
}

/**
 * The address of `href` in `locale`. Only same-site pages with a Thai version
 * change; anchors, external links and English-only pages pass through. Query
 * and fragment are kept: "/?artists=x#brief" becomes "/th?artists=x#brief".
 */
export function localizedPath(href: string, locale: Locale): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const cut = href.search(/[?#]/);
  const pathname = cut === -1 ? href : href.slice(0, cut);
  const rest = cut === -1 ? "" : href.slice(cut);
  const { path } = splitLocalePath(pathname);
  if (!isLocalizedPath(path)) return href;
  if (locale === DEFAULT_LOCALE) return path + rest;
  return (path === "/" ? THAI_PREFIX : THAI_PREFIX + path) + rest;
}

/** The hreflang set both versions of a page carry. English is also the default for every other language. */
export function hreflang(path: string): { en: string; th: string; "x-default": string } {
  const en = localizedPath(path, "en");
  return { en, th: localizedPath(path, "th"), "x-default": en };
}

export type LocaleRoute =
  /** Serve `pathname` and render it in Thai. */
  | { action: "rewrite"; pathname: string }
  /** Serve the request as it is, in English. */
  | { action: "english" }
  /** Send a visitor who reads Thai to the Thai address. */
  | { action: "redirect"; pathname: string }
  /** Not a localized page: cookie and Accept-Language decide, as before. */
  | { action: "pass" };

/**
 * How proxy.ts treats a request.
 *
 * - /th/<localized page> is Thai whatever the visitor's cookie says, so shared
 *   links and crawlers always get the same page.
 * - The address without /th is English. A visitor who chose Thai (be_locale
 *   cookie), or who has not chosen and whose browser asks for Thai, already saw
 *   Thai there; that visitor now goes to the Thai address instead.
 * - POST is never redirected: that would drop the body.
 * - /th/<anything else> is left alone and answers 404.
 */
export function resolveLocaleRoute(input: {
  method: string;
  pathname: string;
  cookieLocale: string | undefined;
  acceptLanguage: string | null;
}): LocaleRoute {
  const { locale, path } = splitLocalePath(input.pathname);
  if (!isLocalizedPath(path)) return { action: "pass" };
  if (locale === "th") return { action: "rewrite", pathname: path };

  const navigation = input.method === "GET" || input.method === "HEAD";
  const preferred = isLocale(input.cookieLocale) ? input.cookieLocale : localeFromAcceptLanguage(input.acceptLanguage);
  return navigation && preferred === "th"
    ? { action: "redirect", pathname: localizedPath(path, "th") }
    : { action: "english" };
}
