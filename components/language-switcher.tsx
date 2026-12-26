"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import { setLocale } from "@/app/actions/locale";
import { useI18n } from "@/components/locale-provider";
import { hasThaiAddress, localizedPath } from "@/lib/i18n/routing";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, t } = useI18n();
  const pathname = usePathname();
  const nextLocale = locale === "th" ? "en" : "th";
  // The same page at the other language's address. localizedPath reads the path
  // with or without /th, so server and client agree across the proxy rewrite.
  const returnTo = localizedPath(pathname, nextLocale);
  const returnField = useRef<HTMLInputElement>(null);

  return (
    <form action={setLocale}>
      <input type="hidden" name="locale" value={nextLocale} />
      <input ref={returnField} type="hidden" name="returnTo" value={returnTo} />
      <button
        type="submit"
        // On marketing pages, keep a chosen lineup or act (?artists=, ?act=) through the switch.
        onClick={() => { if (returnField.current && hasThaiAddress(pathname)) returnField.current.value = returnTo + window.location.search; }}
        aria-label={locale === "th" ? t("language.switchToEnglish") : t("language.switchToThai")}
        className="inline-flex min-h-9 items-center justify-center rounded-full border border-white/20 bg-white/5 px-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-white transition hover:border-cyan hover:text-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
      >
        {compact ? (nextLocale === "th" ? "ไทย" : "EN") : nextLocale === "th" ? "ไทย" : "English"}
      </button>
    </form>
  );
}
