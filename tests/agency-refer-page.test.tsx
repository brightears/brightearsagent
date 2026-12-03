import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@/lib/i18n/server", () => ({ getRequestLocale: vi.fn(async () => "en") }));
import ReferPage from "@/app/(marketing)/refer/page";
import { getRequestLocale } from "@/lib/i18n/server";

// Terms v1, approved by the owner on 3 December 2026. A change here needs the
// same change in Vinyl's records, because DJs ask her about the same terms.
describe("/refer page", () => {
  const page = async (locale: "en" | "th") => {
    vi.mocked(getRequestLocale).mockResolvedValue(locale);
    return renderToStaticMarkup(await ReferPage()).replace(/<[^>]+>/g, " ").replace(/&#x27;|’/g, "'");
  };

  it("states the approved rate, period and limits in both languages", async () => {
    const en = await page("en");
    expect(en).toContain("5% of the artist fees they pay us in the first 6 months");
    expect(en).toContain("within 12 months");
    expect(en).toContain("only pay you if the venue agrees in writing");
    expect(en).toContain("The venue decides");
    const th = await page("th");
    expect(th).toContain("5% ของค่าศิลปิน");
    expect(th).toContain("6 เดือนแรก");
    expect(th).toContain("ภายใน 12 เดือน");
    expect(th).toContain("เป็นลายลักษณ์อักษร");
  });

  it("quotes no withholding rate, hourly price or other company", async () => {
    const all = await page("en") + await page("th");
    expect(all).not.toMatch(/3%|1,150|1,250|1,000 THB/);
    expect(all).not.toMatch(/BMAsia|Beat Breeze|background music/i);
  });

  it("keeps the same list items in English and Thai", async () => {
    const items = async (locale: "en" | "th") => {
      vi.mocked(getRequestLocale).mockResolvedValue(locale);
      return (renderToStaticMarkup(await ReferPage()).match(/<li>/g) ?? []).length;
    };
    expect(await items("th")).toBe(await items("en"));
  });
});
