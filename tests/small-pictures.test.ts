import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { expect, it } from "vitest";
import nextConfig from "../next.config";
import imageLoader from "../lib/image-loader";
import pictures from "../lib/small-pictures.json";

const entries = Object.entries(pictures);

it("has current small copies of every picture (if this fails: npm run small-pictures)", () => {
  const files = ["agency", "brand"].flatMap(dir => readdirSync(`public/${dir}`, { recursive: true, encoding: "utf8" }).map(name => `/${dir}/${name}`))
    .filter(name => /\.(png|jpe?g|webp)$/i.test(name)).sort();
  expect(files.length).toBeGreaterThan(50);
  expect(entries.map(([file]) => file)).toEqual(files);
  const used = new Set<string>();
  for (const [file, { name, widths }] of entries) {
    expect(name.endsWith(createHash("sha256").update(readFileSync(`public${file}`)).digest("hex").slice(0, 10)), file).toBe(true);
    for (const width of widths) { used.add(`${name}-${width}.webp`); expect(existsSync(`public/small/${name}-${width}.webp`), `${file} ${width}`).toBe(true); }
  }
  expect(readdirSync("public/small").filter(name => name.endsWith(".webp")).sort()).toEqual([...used].sort());
});

it("gives a page a copy that is wide enough, and never a heavy one on a phone", () => {
  const src = "/agency/hero/dj-rabbitdisco.png", { name, widths } = pictures[src];
  expect(imageLoader({ src, width: 640 })).toBe(`/small/${name}-640.webp`);
  expect(imageLoader({ src, width: 3840 })).toBe(`/small/${name}-${widths.at(-1)}.webp`);
  for (const [file] of entries) for (const [width, limit] of [[256, 40_000], [640, 130_000], [1080, 400_000]])
    expect(statSync(`public${imageLoader({ src: file, width })}`).size, `${file} ${width}`).toBeLessThan(limit);
});

it("shows SVG logos, uploaded photos and unknown files as they are stored", () => {
  for (const src of ["/agency/clients/ledukaan.svg", "/api/agency/catalogue/photo/fixture?v=1", "https://example.com/a.jpg", "/agency/new.png", "constructor"])
    expect(imageLoader({ src, width: 640 })).toBe(src);
});

it("asks only for widths the copies are made in", () => {
  const { imageSizes = [], deviceSizes = [] } = nextConfig.images ?? {};
  const made = readFileSync("scripts/make-small-pictures.mjs", "utf8").match(/const WIDTHS = (\[[^\]]+\])/)?.[1];
  expect([...imageSizes, ...deviceSizes]).toEqual(JSON.parse(made ?? "[]"));
});
