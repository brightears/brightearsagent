import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";

const started: (() => void | (() => void))[] = [];
vi.mock("react", async original => ({ ...(await original<typeof import("react")>()), useEffect: (effect: () => void | (() => void)) => { started.push(effect); } }));
import { AnchorHistory } from "@/components/anchor-history";

function page(state: unknown) {
  const listeners = new Map<string, () => void>(), replaceState = vi.fn();
  vi.stubGlobal("window", {
    history: { state, replaceState }, location: { href: "https://brightears.io/events/weddings#brief" },
    addEventListener: (name: string, run: () => void) => listeners.set(name, run), removeEventListener: (name: string) => listeners.delete(name),
  });
  AnchorHistory();
  return { listeners, replaceState, stop: started.pop()!() as () => void };
}
afterEach(() => vi.unstubAllGlobals());

describe("Back after a jump within a page", () => {
  it("has the router note the entry that the browser made", () => {
    const { listeners, replaceState } = page(null);
    listeners.get("hashchange")!();
    expect(replaceState).toHaveBeenCalledExactlyOnceWith(null, "", "https://brightears.io/events/weddings#brief");
  });
  it("leaves an entry alone that already has its note", () => {
    const { listeners, replaceState } = page({ __NA: true });
    listeners.get("hashchange")!();
    expect(replaceState).not.toHaveBeenCalled();
  });
  it("stops listening when the page frame goes away", () => {
    const { listeners, stop } = page(null);
    stop();
    expect(listeners.size).toBe(0);
  });
  it("is part of every public page", () => {
    expect(readFileSync("app/(marketing)/layout.tsx", "utf8")).toContain("<AnchorHistory />");
  });
});
