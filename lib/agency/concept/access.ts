import { createHash, timingSafeEqual } from "node:crypto";

const sha256 = (value: string) => createHash("sha256").update(value).digest();

/** The page is private: without MUSIC_CONCEPT_CODE nobody can open it, and a wrong code looks like a missing page. */
export function conceptCodeValid(code: string): boolean {
  const expected = process.env.MUSIC_CONCEPT_CODE?.trim() ?? "";
  return /^[A-Za-z0-9-]{12,64}$/.test(expected) && timingSafeEqual(sha256(code), sha256(expected));
}
