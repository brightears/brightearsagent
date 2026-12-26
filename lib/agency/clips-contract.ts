import { z } from "zod";

// Shared by the /clips page and its routes. Client-safe: no server imports.
export const MB = 1024 * 1024;
export const MAX_CLIP_BYTES = 1024 * MB;
export const MAX_VISIT_BYTES = 3 * 1024 * MB;
export const MAX_CLIP_FILES = 12;
/** Storage needs parts of at least 5 MB, all the same size except the last. */
export const CLIP_PART_BYTES = 8 * MB;
/** Upload links handed out per request. */
export const MAX_PARTS_PER_REQUEST = 20;
/** Change this whenever the wording of the tick box changes. */
export const CLIP_CONSENT_VERSION = "clips-v1-2026-12-26";
export const CLIP_CONSENT_TEXT = {
  en: "I took these myself and Bright Ears may edit and post them. I can change my mind before a post goes online.",
  th: "ฉันถ่ายไฟล์เหล่านี้เอง และอนุญาตให้ Bright Ears ตัดต่อและโพสต์ได้ ฉันเปลี่ยนใจได้ก่อนที่โพสต์จะเผยแพร่",
} as const;

export const CLIP_TYPES = {
  "video/mp4": "mp4", "video/quicktime": "mov", "image/jpeg": "jpg", "image/png": "png", "image/heic": "heic",
} as const;
export type ClipType = keyof typeof CLIP_TYPES;

export const partCount = (bytes: number, partSize = CLIP_PART_BYTES) => Math.ceil(bytes / partSize);
export const partBytes = (part: number, bytes: number, partSize = CLIP_PART_BYTES) => Math.min(partSize, bytes - (part - 1) * partSize);

export function bangkokDate(at = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bangkok", year: "numeric", month: "2-digit", day: "2-digit" }).format(at);
}
/** A real calendar day, not in the future and not more than a year back. */
export function validPlayedOn(value: string, now = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const day = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== value) return false;
  return value <= bangkokDate(now) && value >= bangkokDate(new Date(now.getTime() - 366 * 86_400_000));
}

const line = (max: number) => z.string().trim().max(max).refine(value => !/[\u0000-\u001f\u007f]/.test(value));
export const clipDetailsSchema = z.object({
  djName: line(80).min(1), venue: line(120).min(1),
  playedOn: z.string().refine(value => validPlayedOn(value)),
  note: line(300), consent: z.literal(true),
});
export const clipVisitSchema = z.object({
  code: z.string().min(1).max(100),
  key: z.uuid(),
  locale: z.enum(["en", "th"]),
  details: clipDetailsSchema,
  files: z.array(z.object({ name: line(200), size: z.number().int().min(1).max(MAX_CLIP_BYTES) }).strict()).min(1).max(MAX_CLIP_FILES),
}).strict().refine(value => value.files.reduce((sum, file) => sum + file.size, 0) <= MAX_VISIT_BYTES, { path: ["files"] });
export type ClipVisitInput = z.infer<typeof clipVisitSchema>;

/**
 * The file type from its first bytes. The name and the type the phone reports
 * are not trusted. Returns null for anything that is not one of CLIP_TYPES.
 */
export function sniffClipType(bytes: Uint8Array): ClipType | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if ([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((byte, i) => bytes[i] === byte)) return "image/png";
  const box = ascii(4, 8);
  if (box === "ftyp") {
    const brand = ascii(8, 12);
    if (["heic", "heix", "heim", "heis", "hevc", "mif1", "msf1"].includes(brand)) return "image/heic";
    if (brand === "qt  ") return "video/quicktime";
    if (/^(isom|iso[2-9]|mp4[12]|avc1|M4V |MSNV|3gp[4-7]|3g2a|hvc1|dash|XAVC)$/.test(brand)) return "video/mp4";
    return null;
  }
  // Older QuickTime files start with a data box and carry no brand.
  if (["moov", "mdat", "wide", "free", "skip"].includes(box)) return "video/quicktime";
  return null;
}
