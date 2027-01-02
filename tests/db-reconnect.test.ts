import { beforeEach, describe, expect, it, vi } from "vitest";

const mockDb = vi.hoisted(() => ({ $transaction: vi.fn() }));
vi.mock("@/lib/db", () => ({ db: mockDb }));

import { withReconnect } from "@/lib/db-reconnect";

const closed = () => Object.assign(new Error("Server has closed the connection."), { code: "P1017" });

beforeEach(() => { vi.clearAllMocks(); mockDb.$transaction.mockResolvedValue(undefined); });

describe("database work on a closed connection", () => {
  it("does nothing extra when the connection is fine", async () => {
    expect(await withReconnect(async () => "saved")).toBe("saved");
    expect(mockDb.$transaction).not.toHaveBeenCalled();
  });

  it("opens an empty transaction and tries again, once per closed connection", async () => {
    const work = vi.fn().mockRejectedValueOnce(closed()).mockRejectedValueOnce(closed()).mockResolvedValue("read");
    mockDb.$transaction.mockRejectedValueOnce(closed());
    expect(await withReconnect(work)).toBe("read");
    expect(work).toHaveBeenCalledTimes(3);
    expect(mockDb.$transaction).toHaveBeenCalledTimes(2);
  });

  it("knows a connection that was ended in the middle of a raw statement", async () => {
    const work = vi.fn().mockRejectedValueOnce(Object.assign(new Error("ended"), { code: "P2010", meta: { code: "57P01" } })).mockResolvedValue("saved");
    expect(await withReconnect(work)).toBe("saved");
  });

  it("passes every other error on at once, so nothing else runs twice", async () => {
    for (const error of [Object.assign(new Error("down"), { code: "P1001" }), Object.assign(new Error("twice"), { code: "P2002" }), Object.assign(new Error("sql"), { code: "P2010", meta: { code: "42601" } }), new Error("form refused")]) {
      const work = vi.fn().mockRejectedValue(error);
      await expect(withReconnect(work)).rejects.toBe(error);
      expect(work).toHaveBeenCalledTimes(1);
    }
    expect(mockDb.$transaction).not.toHaveBeenCalled();
  });

  it("gives up when the connection keeps closing", async () => {
    const work = vi.fn().mockImplementation(async () => { throw closed(); });
    await expect(withReconnect(work)).rejects.toMatchObject({ code: "P1017" });
    expect(work).toHaveBeenCalledTimes(41);
  });
});
