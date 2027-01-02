import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import MarketingError from "@/app/(marketing)/error";
import RootError from "@/app/error";
import GlobalError from "@/app/global-error";
import { CRASH_COPY } from "@/components/crash-copy";

const root = path.resolve(__dirname, "..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");
const screens = { "app/(marketing)/error.tsx": MarketingError, "app/error.tsx": RootError, "app/global-error.tsx": GlobalError };

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

describe("screens after a crash", () => {
  it.each(Object.entries(screens))("%s says what happened, offers another try and a way to reach us", (_, Screen) => {
    const html = renderToStaticMarkup(<Screen />);
    expect(html.replace(/<[^>]+>/g, "")).toContain("Something went wrong.");
    expect(html).toMatch(/<button[^>]*>Try again<\/button>/);
    for (const href of ["/", "mailto:info@brightears.io", "https://page.line.me/944grjuq"]) expect(html).toContain(`href="${href}"`);
  });

  it("have nothing left of the former assistant product, no prices and no other company", () => {
    const all = Object.values(screens).map(Screen => renderToStaticMarkup(<Screen />)).join() + JSON.stringify(CRASH_COPY);
    expect(all).not.toMatch(/\bagent\b|pipeline|dashboard|your account|skipped beat|wrong note|ผู้ช่วย|ไปป์ไลน์|แดชบอร์ด/i);
    expect(all).not.toMatch(/THB|฿|\bprice|BMAsia|Beat Breeze|background music/i);
    expect(read("app/dashboard/settings/error.tsx")).not.toMatch(/error\.message|account is unchanged|snag/);
  });

  it("have Thai for every line", () => {
    for (const [key, copy] of Object.entries(CRASH_COPY)) expect(String(copy.th), key).toMatch(/[\u0e00-\u0e7f]/);
  });

  // Whatever the stand-alone screen needs can be the part that failed.
  it("the stand-alone screen needs no layout, style file, translation, database or router", () => {
    const seen = new Set<string>();
    const follow = (file: string) => {
      if (seen.has(file)) return;
      seen.add(file);
      for (const [, from] of read(file).matchAll(/from "([^"]+)"/g)) {
        if (from === "react") continue;
        const base = from.startsWith("@/") ? from.slice(2) : path.join(path.dirname(file), from);
        const next = [".ts", ".tsx", ""].map(end => base + end).find(f => existsSync(path.join(root, f)));
        expect(next, `${file} needs ${from}`).toBeTruthy();
        follow(next!);
      }
    };
    follow("app/error.tsx");
    follow("app/global-error.tsx");
    expect([...seen].sort()).toEqual(["app/error.tsx", "app/global-error.tsx", "components/crash-copy.ts", "components/crash-screen.tsx", "lib/i18n/config.ts"]);
  });

  it("try again loads the page again from the server", async () => {
    const reload = vi.fn();
    vi.stubGlobal("window", { location: { reload } });
    (await import("@/components/crash-copy")).reloadPage();
    expect(reload).toHaveBeenCalledOnce();
  });

  it("use the language of the page that crashed, else the browser's", async () => {
    const { crashLocale } = await import("@/components/crash-copy");
    const show = (lang: string, dataset: object, languages: string[]) => { vi.stubGlobal("document", { documentElement: { lang, dataset } }); vi.stubGlobal("navigator", { languages }); return crashLocale(); };
    expect(show("en", { crash: "" }, ["th-TH", "en"])).toBe("th");
    expect(show("", {}, ["de", "en"])).toBe("en");
    expect(show("th", {}, ["en-GB"])).toBe("th");
    expect(show("en", { crash: "" }, ["en-GB"])).toBe("th");
  });
});
