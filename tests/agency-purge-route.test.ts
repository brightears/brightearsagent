import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ authorized: vi.fn(), applications: vi.fn(), clips: vi.fn() }));
vi.mock("@/lib/agency/applications", () => ({ applicationExportAuthorized: mocks.authorized, purgeExportedApplications: mocks.applications }));
vi.mock("@/lib/agency/clips", () => ({ purgeClipsSoon: mocks.clips }));

import { POST } from "@/app/api/agency/applications/purge/route";

const call = () => POST(new Request("https://brightears.io/api/agency/applications/purge", { method: "POST" }));

describe("the desk's daily purge call", () => {
  afterEach(() => vi.resetAllMocks());

  it("sweeps the DJs' clips together with the applications", async () => {
    mocks.authorized.mockReturnValue(true);
    mocks.applications.mockResolvedValue({ removed: 1, unexportedRemoved: 0 });
    const response = await call();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ removed: 1, unexportedRemoved: 0 });
    expect(mocks.clips).toHaveBeenCalledTimes(1);
  });

  it("does nothing without the desk's credential", async () => {
    mocks.authorized.mockReturnValue(false);
    expect((await call()).status).toBe(401);
    expect(mocks.applications).not.toHaveBeenCalled();
    expect(mocks.clips).not.toHaveBeenCalled();
  });
});
