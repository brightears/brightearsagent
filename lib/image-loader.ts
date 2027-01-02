import pictures from "./small-pictures.json";

const small: Record<string, { name: string; widths: number[] }> = pictures;

/**
 * The address of a picture for next/image. Our own pictures have ready-made small copies (npm run small-pictures),
 * so nothing is prepared while a visitor waits. Everything else, such as SVG logos, is shown as it is stored.
 */
export default function imageLoader({ src, width }: { src: string; width: number }) {
  const picture = Object.hasOwn(small, src) ? small[src] : undefined;
  if (!picture) return src;
  return `/small/${picture.name}-${picture.widths.find(w => w >= width) ?? picture.widths.at(-1)}.webp`;
}
