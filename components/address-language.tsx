"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useI18n } from "@/components/locale-provider";
import { localizedPath } from "@/lib/i18n/routing";

/**
 * Keeps the address and the language of the page together.
 *
 * After the language button, Back leads to an address in the other language while the router still shows pages in the
 * language the visitor just chose. The last choice wins: the address follows it, with the part after ? and #.
 */
export function AddressLanguage() {
  const { locale } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  useEffect(() => {
    const { pathname: shown, search, hash } = window.location;
    const wanted = localizedPath(shown, locale);
    if (wanted === shown) return;
    router.replace(wanted + search + hash, { scroll: false });
    // Both addresses are the same route, so the router would keep the text it already has.
    router.refresh();
  }, [locale, pathname, router]);
  return null;
}
