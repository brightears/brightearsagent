import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";

const page = vi.hoisted(() => ({ locale: "en", replace: vi.fn(), refresh: vi.fn() }));
vi.mock("react", async original => ({ ...(await original<typeof import("react")>()), useEffect: (effect: () => void) => effect() }));
vi.mock("next/navigation", () => ({ usePathname: () => window.location.pathname, useRouter: () => ({ replace: page.replace, refresh: page.refresh }) }));
vi.mock("@/components/locale-provider", () => ({ useI18n: () => ({ locale: page.locale }) }));
import { AddressLanguage } from "@/components/address-language";

function show(address: string, locale: "en" | "th") {
  const { pathname, search, hash } = new URL(address, "https://brightears.io");
  vi.stubGlobal("window", { location: { pathname, search, hash } });
  page.locale = locale;
  AddressLanguage();
  return page.replace.mock.calls;
}
afterEach(() => { vi.unstubAllGlobals(); page.replace.mockClear(); page.refresh.mockClear(); });

describe("Back after the language button", () => {
  it.each([
    ["/venues", "th", "/th/venues"],
    ["/th/venues", "en", "/venues"],
    ["/th/acts?act=dj_live#brief", "en", "/acts?act=dj_live#brief"],
    ["/", "th", "/th"],
  ] as const)("%s shown in %s becomes %s", (address, locale, wanted) => {
    expect(show(address, locale)).toEqual([[wanted, { scroll: false }]]);
    expect(page.refresh).toHaveBeenCalledOnce();
  });

  it.each([["/venues", "en"], ["/th/venues", "th"], ["/music-concept", "th"], ["/privacy", "th"], ["/th/nothing", "en"]] as const)("%s in %s stays", (address, locale) => {
    expect(show(address, locale)).toEqual([]);
    expect(page.refresh).not.toHaveBeenCalled();
  });

  it("is part of every public page, and the button itself adds no step to the history", () => {
    expect(readFileSync("app/(marketing)/layout.tsx", "utf8")).toContain("<AddressLanguage />");
    expect(readFileSync("app/actions/locale.ts", "utf8")).toContain("redirect(returnTo, RedirectType.replace)");
  });
});
