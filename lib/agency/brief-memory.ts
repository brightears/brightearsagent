import type { MusicBrief } from "./brief";

/** Occasions and sounds are sent in the visitor's language, so a change of language has to translate them. */
export const OCCASIONS = [
  ["A regular venue programme", "โปรแกรมดนตรีประจำสถานที่"], ["A wedding", "งานแต่งงาน"], ["A private celebration", "งานฉลองส่วนตัว"],
  ["A brand or corporate event", "งานแบรนด์หรือองค์กร"], ["A restaurant or venue opening", "เปิดร้านอาหารหรือสถานที่"],
  ["New Year’s Eve", "งานคืนส่งท้ายปีเก่า"], ["Something else", "รูปแบบอื่น"],
] as const;
export const SOUNDS = [
  ["Warm & relaxed", "อบอุ่นและผ่อนคลาย"], ["Social & upbeat", "สดใสและเป็นกันเอง"], ["Dancefloor energy", "สนุกบนฟลอร์เต้นรำ"],
  ["Let’s find the right sound together", "ช่วยเลือกแนวที่เหมาะให้เรา"],
] as const;
const inLanguage = (pairs: readonly (readonly [string, string])[], value: string, th: boolean) => pairs.find(pair => pair.includes(value as never))?.[th ? 1 : 0] ?? value;

/** What a visitor typed but has not sent: only the fields they changed themselves, and the form and language they last changed them in. */
export type TypedBrief = { form: string; th: boolean; fields: Partial<MusicBrief>; submissionKey: string | null };

/** Keeps every field the visitor ever changed, with the value the form shows now. */
export function remember(typed: TypedBrief | null, form: string, th: boolean, shown: MusicBrief, change: Partial<MusicBrief>): TypedBrief {
  const now = { ...shown, ...change }, keys = Object.keys({ ...typed?.fields, ...change }) as (keyof MusicBrief)[];
  return { form, th, fields: Object.fromEntries(keys.map(key => [key, now[key]])), submissionKey: null };
}

/**
 * Fills a form with what the visitor typed before. In another form its own preset answers win, such as "A wedding" on the
 * wedding page. A note from the page, such as the preferred DJ, is added to the visitor's own text.
 */
export function withTyped(preset: MusicBrief, typed: TypedBrief | null, form: string, th: boolean): MusicBrief {
  if (!typed) return preset;
  const brief = { ...preset };
  for (const [name, value] of Object.entries(typed.fields)) {
    const key = name as keyof MusicBrief;
    if (key === "details" || !preset[key] || typed.form === form) brief[key] = value;
  }
  const own = brief.details;
  if (typed.form !== form && preset.details && !own.includes(preset.details)) brief.details = (own.trim() ? `${own.trim()}\n${preset.details}` : preset.details).slice(0, 500);
  return { ...brief, occasion: inLanguage(OCCASIONS, brief.occasion, th), sound: inLanguage(SOUNDS, brief.sound, th) };
}
