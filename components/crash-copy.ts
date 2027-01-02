import { useSyncExternalStore } from "react";
import { isLocale, localeFromAcceptLanguage, type Locale } from "@/lib/i18n/config";

/**
 * Text and language for the screens a visitor sees after a crash. This file
 * must not depend on the layout, the translations, the database or the server:
 * any of them may be what just failed.
 */
export const CRASH_COPY = {
  heading: { en: ["Something", "went wrong."], th: ["เกิด", "ข้อผิดพลาด"] },
  body: {
    en: "This page did not load properly. Please try again. If it still does not work, write to us.",
    th: "หน้านี้โหลดไม่สำเร็จ โปรดลองอีกครั้ง หากยังใช้งานไม่ได้ กรุณาติดต่อเรา",
  },
  again: { en: "Try again", th: "ลองอีกครั้ง" },
  home: { en: "Go to the front page", th: "กลับหน้าหลัก" },
  email: { en: "Email", th: "อีเมล" },
  line: { en: "Talk to us on LINE", th: "คุยกับเราทาง LINE" },
} as const;

export const CRASH_HOME = { en: "/", th: "/th" } as const;
export const CRASH_EMAIL = "info@brightears.io";
export const CRASH_LINE = "https://page.line.me/944grjuq";

let pageLocale: Locale | undefined;

/** The language of the page that crashed, else the visitor's browser language. */
export function crashLocale(): Locale {
  const html = document.documentElement;
  // The last-resort screen brings its own <html>, which says nothing about the visitor.
  if (!("crash" in html.dataset) && isLocale(html.lang)) pageLocale = html.lang;
  return pageLocale ?? localeFromAcceptLanguage(navigator.languages.join(","));
}

const never = () => () => {};

export function useCrashLocale(): Locale {
  return useSyncExternalStore(never, crashLocale, () => "en");
}

/** A full reload. Redrawing alone shows the same fault again after a server or database error. */
export function reloadPage(): void {
  window.location.reload();
}
