import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

// iPhones draw these signs as coloured emoji boxes, unless the invisible mark U+FE0E ("show as text") follows.
// To add a missing mark: perl -CSD -Mutf8 -i -pe 's/([↗✳])(?!\x{FE0E})/$1\x{FE0E}/g' <file>
it("shows arrows and stars as plain signs, not as emoji", () => {
  const files = ["app", "components", "lib"].flatMap(folder => readdirSync(folder, { recursive: true, encoding: "utf8" }).map(name => `${folder}/${name}`))
    .filter(name => /\.(tsx?|js|css)$/.test(name) && !name.startsWith("app/generated"));
  const found = files.flatMap(name => readFileSync(name, "utf8").split("\n").flatMap((line, i) => /[↗↘↖↙↔↕✳▶◀](?!\uFE0E)/.test(line) ? [`${name}:${i + 1}`] : []));
  expect(files.length).toBeGreaterThan(200);
  expect(found).toEqual([]);
});
