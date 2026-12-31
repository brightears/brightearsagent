import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { hasThaiAddress, hreflang, isLocalizedPath, LOCALE_HEADER, LOCALIZED_PAGES, localizedPath, resolveLocaleRoute } from "@/lib/i18n/routing";
import sitemap from "@/app/sitemap";

const store = vi.hoisted(() => ({ headers: new Map<string, string>(), cookie: undefined as string | undefined }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => ({ get: (name: string) => store.headers.get(name.toLowerCase()) ?? null }),
  cookies: async () => ({ get: () => (store.cookie ? { value: store.cookie } : undefined) }),
}));
vi.mock("@/lib/agency/roster", () => ({ getPublicArtists: async () => [] }));
vi.mock("@/lib/app-url", () => ({ appUrlLenient: () => "https://brightears.io" }));

describe("addresses of the Thai pages", () => {
  it("cover every fixed page in the sitemap, and list nothing the sitemap leaves out but the unapproved cost page", async () => {
    const paths = (await sitemap()).map(entry => new URL(entry.url).pathname).filter(path => !/^\/th(\/|$)/.test(path))
      // English for everyone until a Thai version exists.
      .filter(path => path !== "/music-concept");
    expect([...LOCALIZED_PAGES].filter(path => path !== "/dj-cost-bangkok").sort()).toEqual(paths.sort());
  });

  it("include artist profiles and kits", () => {
    for (const path of ["/artists/dj-ufo", "/artists/dj-ufo/kit"]) expect(isLocalizedPath(path)).toBe(true);
  });

  it.each(["/privacy", "/terms", "/discover", "/assistant", "/pricing", "/dashboard", "/onboarding", "/epk/someone", "/api/agency/inquiries", "/artists/preview/token", "/venues/bangkok", "/music-concept"])(
    "do not include %s",
    path => {
      expect(isLocalizedPath(path)).toBe(false);
      expect(localizedPath(`${path}#x`, "th")).toBe(`${path}#x`);
    },
  );

  it("keep the query and fragment", () => {
    expect(localizedPath("/", "th")).toBe("/th");
    expect(localizedPath("/#your-space", "th")).toBe("/th#your-space");
    expect(localizedPath("/?artists=dj-ufo#brief", "th")).toBe("/th?artists=dj-ufo#brief");
    expect(localizedPath("/acts?act=sax#brief", "th")).toBe("/th/acts?act=sax#brief");
  });

  it("read a path with or without /th", () => {
    expect(localizedPath("/th/venues", "th")).toBe("/th/venues");
    expect(localizedPath("/th/venues", "en")).toBe("/venues");
    expect(localizedPath("/th", "en")).toBe("/");
    expect(hasThaiAddress("/th/venues") && hasThaiAddress("/venues")).toBe(true);
    expect(hasThaiAddress("/thailand") || hasThaiAddress("/dashboard")).toBe(false);
  });

  it("leave anchors and other sites alone", () => {
    for (const href of ["#brief", "https://agency.brightears.io/th/dj-portal", "//evil.example/venues", "mailto:info@brightears.io"]) expect(localizedPath(href, "th")).toBe(href);
  });

  it("pair each page with its other language", () => {
    expect(hreflang("/venues")).toEqual({ en: "/venues", th: "/th/venues", "x-default": "/venues" });
    expect(hreflang("/")).toEqual({ en: "/", th: "/th", "x-default": "/" });
  });
});

describe("which language an address gets", () => {
  const route = (over: Partial<Parameters<typeof resolveLocaleRoute>[0]> = {}) =>
    resolveLocaleRoute({ method: "GET", pathname: "/venues", cookieLocale: undefined, acceptLanguage: null, ...over });

  it("English on the plain address for crawlers, which send no cookie or language", () => {
    expect(route()).toEqual({ action: "english" });
  });

  it("Thai on /th, whatever the cookie says and for posts too", () => {
    expect(route({ pathname: "/th/venues" })).toEqual({ action: "rewrite", pathname: "/venues" });
    expect(route({ pathname: "/th", cookieLocale: "en" })).toEqual({ action: "rewrite", pathname: "/" });
    expect(route({ pathname: "/th/join", method: "POST" })).toEqual({ action: "rewrite", pathname: "/join" });
  });

  it("sends a visitor who reads Thai to the Thai address", () => {
    expect(route({ cookieLocale: "th" })).toEqual({ action: "redirect", pathname: "/th/venues" });
    expect(route({ acceptLanguage: "th-TH,th;q=0.9" })).toEqual({ action: "redirect", pathname: "/th/venues" });
  });

  it("lets a chosen English win over a Thai browser", () => {
    expect(route({ cookieLocale: "en", acceptLanguage: "th-TH" })).toEqual({ action: "english" });
  });

  it("never redirects a post, which would drop the body", () => {
    expect(route({ method: "POST", cookieLocale: "th" })).toEqual({ action: "english" });
  });
});

describe("proxy", () => {
  const send = async (path: string, init: { method?: string; headers?: Record<string, string> } = {}) => {
    vi.stubEnv("NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "");
    const proxy = (await import("@/proxy")).default as unknown as (req: NextRequest) => Response;
    return proxy(new NextRequest(`https://brightears.io${path}`, init));
  };
  const passedOn = (response: Response) => response.headers.get(`x-middleware-request-${LOCALE_HEADER}`);

  it("serves the Thai page from the existing route and keeps the query", async () => {
    const response = await send("/th/acts?act=sax");
    expect(response.headers.get("x-middleware-rewrite")).toBe("https://brightears.io/acts?act=sax");
    expect(passedOn(response)).toBe("th");
  });

  it("redirects a Thai reader once, uncached, with the query", async () => {
    const response = await send("/?artists=dj-ufo", { headers: { cookie: "be_locale=th" } });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toMatch(/\/th\?artists=dj-ufo$/);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });

  it.each(["/api/line/webhook", "/api/stripe/webhook", "/api/agency/inquiries", "/dashboard", "/privacy", "/epk/someone", "/th/privacy", "/th/api/agency/inquiries"])(
    "does nothing to %s, even for a Thai reader",
    async path => {
      const response = await send(path, { method: "POST", headers: { cookie: "be_locale=th", "accept-language": "th" } });
      expect([...response.headers.keys()]).toEqual(["x-middleware-next"]);
    },
  );

  it("drops a language header sent from outside", async () => {
    const response = await send("/privacy", { headers: { [LOCALE_HEADER]: "th" } });
    expect(passedOn(response)).toBeNull();
    expect(response.headers.get("x-middleware-override-headers")).not.toContain(LOCALE_HEADER);
    expect(passedOn(await send("/venues", { headers: { [LOCALE_HEADER]: "th" } }))).toBe("en");
  });
});

describe("getRequestLocale", () => {
  const locale = async () => (await import("@/lib/i18n/server")).getRequestLocale();
  beforeEach(() => { store.headers = new Map(); store.cookie = undefined; });

  it("follows the address before the cookie or browser", async () => {
    store.headers.set(LOCALE_HEADER, "th"); store.cookie = "en";
    expect(await locale()).toBe("th");
    store.headers.set(LOCALE_HEADER, "en"); store.cookie = "th";
    expect(await locale()).toBe("en");
  });

  it("keeps cookie, then browser, everywhere else", async () => {
    store.cookie = "th";
    expect(await locale()).toBe("th");
    store.cookie = undefined;
    store.headers.set("accept-language", "th-TH,th;q=0.9");
    expect(await locale()).toBe("th");
    store.headers.set("accept-language", "en-GB");
    expect(await locale()).toBe("en");
  });
});
