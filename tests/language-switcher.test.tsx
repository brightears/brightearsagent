import { readFileSync } from "node:fs";
import path from "node:path";
import { isValidElement, type ReactElement, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const page = vi.hoisted(() => ({ pathname: "/", locale: "en", field: { current: { value: "" } } }));
vi.mock("react", async original => ({ ...(await original<typeof import("react")>()), useRef: () => page.field, useLayoutEffect: () => {} }));
vi.mock("next/navigation", () => ({ usePathname: () => page.pathname }));
vi.mock("@/app/actions/locale", () => ({ setLocale: vi.fn() }));
vi.mock("@/components/locale-provider", () => ({ useI18n: () => ({ locale: page.locale, t: (key: string) => key }) }));

import { LanguageSwitcher } from "@/components/language-switcher";

type Props = { children?: ReactNode; onClick?: () => void; type?: string };
const button = (node: ReactNode): ReactElement<Props> | undefined => {
  if (Array.isArray(node)) return node.map(button).find(Boolean);
  if (!isValidElement<Props>(node)) return undefined;
  return node.type === "button" ? node : button(node.props.children);
};

/** The address the language button sends to the server. */
function returnsTo(address: string, locale = "en") {
  const { pathname, search, hash } = new URL(address, "https://example.test");
  page.pathname = pathname;
  page.locale = locale;
  page.field.current.value = pathname;
  vi.stubGlobal("window", { location: { pathname, search, hash } });
  button(LanguageSwitcher({}))?.props.onClick?.();
  return page.field.current.value;
}

afterEach(() => { vi.unstubAllGlobals(); });

describe("the language button", () => {
  it.each([
    ["/acts?act=dj_live", "/th/acts?act=dj_live"],
    ["/venues#brief", "/th/venues"],
    ["/privacy", "/privacy"],
  ])("goes from %s to %s and back", (english, thai) => {
    expect(returnsTo(english)).toBe(thai);
    expect(returnsTo(thai, "th")).toBe(english.split("#")[0]);
  });

  // The page says: "Your answers stay in your browser until you send them to us."
  it("never sends the answers of a music concept to the server", () => {
    expect(returnsTo("/music-concept#c=eyJuYW1lIjoiQmFyIn0")).toBe("/music-concept");
  });

  it("drops one-time messages in the dashboard address", () => {
    expect(returnsTo("/dashboard/settings?connected=1#mail")).toBe("/dashboard/settings");
  });

  it("does not store unfinished concept questions while the server draws the page", () => {
    const source = readFileSync(path.resolve(__dirname, "../components/music-concept.tsx"), "utf8");
    expect(source.match(/\bunfinished = /g)).toHaveLength(1);
    expect(source).toContain("useEffect(() => { unfinished = { answers, step }; }, [answers, step]);");
  });
});
