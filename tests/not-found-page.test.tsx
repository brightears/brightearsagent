import { existsSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@/lib/i18n/server", () => ({ getRequestLocale: vi.fn(async () => "en") }));
vi.mock("next/font/google", () => ({ Manrope: () => ({ variable: "" }), Playfair_Display: () => ({ variable: "" }) }));
import MarketingLayout from "@/app/(marketing)/layout";
import MarketingNotFound from "@/app/(marketing)/not-found";
import NotFound, { generateMetadata } from "@/app/not-found";
import { AgencyNotFound } from "@/components/agency-not-found";
import { getRequestLocale } from "@/lib/i18n/server";

const html = async (locale: "en" | "th") => {
  vi.mocked(getRequestLocale).mockResolvedValue(locale);
  return renderToStaticMarkup(await AgencyNotFound());
};
const hrefs = (source: string) => [...source.matchAll(/href="([^"]+)"/g)].map(m => m[1]);

describe("page not found", () => {
  beforeEach(() => vi.mocked(getRequestLocale).mockResolvedValue("en"));

  it("says so in plain words", async () => {
    expect((await html("en")).replace(/<[^>]+>/g, "")).toContain("This page isn’t here.");
    expect((await generateMetadata()).title).toBe("Page not found — Bright Ears");
  });

  // Next.js shows the first one inside the agency layout. With only the root
  // file, a wrong artist address had the menu and the footer twice.
  it("brings the agency layout only where there is none yet", () => {
    expect(MarketingNotFound().type).toBe(AgencyNotFound);
    const root = NotFound();
    expect(root.type).toBe(MarketingLayout);
    expect(root.props.children.type).toBe(AgencyNotFound);
  });

  it("has nothing left of the former assistant product, no prices and no other company", async () => {
    const all = await html("en") + await html("th");
    expect(all).not.toMatch(/\bagent\b|hunting|dashboard|pipeline|soundcheck|ผู้ช่วย|แดชบอร์ด/i);
    expect(all).not.toMatch(/THB|฿|\bprice|BMAsia|Beat Breeze|background music/i);
  });

  it("leads to the venue, event, roster and live act pages, and home, in both languages", async () => {
    const en = hrefs(await html("en"));
    expect(en).toEqual(["/venues", "/events", "/artists", "/acts", "/", "/#brief"]);
    expect(hrefs(await html("th"))).toEqual(["/th/venues", "/th/events", "/th/artists", "/th/acts", "/th", "/th#brief"]);
    for (const href of en) {
      const page = path.join(__dirname, "../app/(marketing)", href.split("#")[0], "page.tsx");
      expect(existsSync(page), href).toBe(true);
    }
  });

  it("is in Thai for a Thai visitor", async () => {
    const text = (await html("th")).replace(/<[^>]+>/g, " ").replace(/404|↗/g, "");
    expect(text).toMatch(/[\u0e00-\u0e7f]/);
    expect(text).not.toMatch(/[A-Za-z]/);
  });
});
