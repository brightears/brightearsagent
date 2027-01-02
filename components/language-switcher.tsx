"use client";

import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { setLocale } from "@/app/actions/locale";
import { useI18n } from "@/components/locale-provider";
import { localizedPath } from "@/lib/i18n/routing";

// A music concept is all in the part after #, and we promise that the answers stay in the
// browser. So this part waits here and is put back; it is never sent with the form.
let partAfterHash = "";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, t } = useI18n();
  const pathname = usePathname();
  const nextLocale = locale === "th" ? "en" : "th";
  // The same page at the other language's address. localizedPath reads the path
  // with or without /th, so server and client agree across the proxy rewrite.
  const returnTo = localizedPath(pathname, nextLocale);
  const returnField = useRef<HTMLInputElement>(null);
  const keepAddress = () => {
    // The dashboard keeps nothing, because its ?-values report something that just happened.
    if (!returnField.current || /^\/(dashboard|onboarding)/.test(pathname)) return;
    returnField.current.value = returnTo + window.location.search;
    partAfterHash = window.location.hash;
  };
  useLayoutEffect(() => {
    if (partAfterHash && !window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search + partAfterHash);
      window.dispatchEvent(new Event("hashchange"));
    }
    partAfterHash = "";
  }, [locale]);

  return (
    <form action={setLocale}>
      <input type="hidden" name="locale" value={nextLocale} />
      <input ref={returnField} type="hidden" name="returnTo" value={returnTo} />
      <button
        type="submit"
        onClick={keepAddress}
        aria-label={locale === "th" ? t("language.switchToEnglish") : t("language.switchToThai")}
        className="inline-flex min-h-9 items-center justify-center rounded-full border border-white/20 bg-white/5 px-3 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-white transition hover:border-cyan hover:text-cyan focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
      >
        {compact ? (nextLocale === "th" ? "ไทย" : "EN") : nextLocale === "th" ? "ไทย" : "English"}
      </button>
    </form>
  );
}
