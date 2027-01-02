// Makes the small copies that pages show instead of the large originals. Run after adding or replacing a picture:
//   npm run small-pictures
// The originals stay as they are: press kits and search engines use them.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const WIDTHS = [128, 256, 384, 640, 828, 1080, 1440, 1920]; // the same as in next.config.ts
const root = path.resolve(import.meta.dirname, ".."), pub = path.join(root, "public"), out = path.join(pub, "small");

const files = ["agency", "brand"].flatMap(dir => fs.readdirSync(path.join(pub, dir), { recursive: true }).map(f => `/${dir}/${f}`))
  .filter(f => /\.(png|jpe?g|webp)$/i.test(f)).sort();

const list = {}, names = new Map(), made = new Set();
fs.mkdirSync(out, { recursive: true });
for (const file of files) {
  const original = fs.readFileSync(path.join(pub, file)), hash = createHash("sha256").update(original).digest("hex").slice(0, 10);
  // Several originals are stored twice; they share one set of copies.
  const name = names.get(hash) ?? `${path.parse(file).name}-${hash}`;
  names.set(hash, name);
  const { width } = (await sharp(original).rotate().toBuffer({ resolveWithObject: true })).info;
  const widths = [...WIDTHS.filter(w => w < width), ...(width <= WIDTHS.at(-1) ? [width] : [])];
  list[file] = { name, widths };
  for (const w of widths) {
    const copy = path.join(out, `${name}-${w}.webp`);
    made.add(copy);
    if (!fs.existsSync(copy)) await sharp(original).rotate().resize({ width: w }).webp({ quality: 75 }).toFile(copy);
  }
}
// Copies of pictures that were replaced or removed.
for (const f of fs.readdirSync(out)) { const copy = path.join(out, f); if (f.endsWith(".webp") && !made.has(copy)) fs.unlinkSync(copy); }
fs.writeFileSync(path.join(root, "lib", "small-pictures.json"), "{\n" + Object.entries(list).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(",\n") + "\n}\n");
console.log(files.length, "pictures,", made.size, "copies,", ([...made].reduce((n, f) => n + fs.statSync(f).size, 0) / 1e6).toFixed(1), "MB");
