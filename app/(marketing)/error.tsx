"use client";

import { CRASH_COPY, CRASH_EMAIL, CRASH_LINE, reloadPage, useCrashLocale } from "@/components/crash-copy";
import styles from "@/components/agency-not-found.module.css";
import services from "./services.module.css";

/** Only the page crashed, so the menu and the footer stay. If this fails too, app/error.tsx takes over. */
export default function MarketingError() {
  const locale = useCrashLocale();
  const [first, second] = CRASH_COPY.heading[locale];
  return (
    <div className={`${services.page} ${styles.page}`}>
      <div>
        <h1>{first} <em>{second}</em></h1>
        <p className={services.intro}>{CRASH_COPY.body[locale]}</p>
        <div className={styles.buttons}>
          <button type="button" onClick={reloadPage}>{CRASH_COPY.again[locale]}</button>
          {/* A full page load on purpose: it also clears what went wrong in the browser. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/">{CRASH_COPY.home[locale]}</a>
        </div>
      </div>
      <ul className={styles.links}>
        <li><a href={`mailto:${CRASH_EMAIL}`}><strong>{CRASH_COPY.email[locale]}</strong><span>{CRASH_EMAIL}</span><i aria-hidden="true">↗︎</i></a></li>
        <li><a href={CRASH_LINE}><strong>LINE</strong><span>{CRASH_COPY.line[locale]}</span><i aria-hidden="true">↗︎</i></a></li>
      </ul>
    </div>
  );
}
