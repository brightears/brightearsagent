import { readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";

// The live server has 512 MB. Without this setting, resizing photos on Linux
// (glibc) keeps memory it no longer needs until the server freezes or Render kills it: 28
// November, 1 December and twice on 3 December 2026. In a 512 MB container the
// same traffic was killed without it and levelled off near 220 MB with it.
it("starts the production server with the glibc arena limit", () => {
  const { scripts } = JSON.parse(readFileSync(path.resolve(__dirname, "../package.json"), "utf8"));
  expect(scripts.start).toMatch(/^MALLOC_ARENA_MAX=2 next start$/);
});
