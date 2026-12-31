"use client";

import type { CSSProperties } from "react";
import { CRASH_COPY, CRASH_EMAIL, CRASH_LINE, reloadPage, useCrashLocale } from "./crash-copy";

const cyan = "#00bbe4";
const button: CSSProperties = {
  display: "inline-flex", alignItems: "center", minHeight: 52, padding: "0 24px", boxSizing: "border-box",
  border: `1px solid ${cyan}`, borderRadius: 0, font: "inherit", fontWeight: 700, textDecoration: "none", cursor: "pointer",
};
const contact: CSSProperties = { display: "inline-flex", alignItems: "center", minHeight: 44, color: cyan };

/**
 * The crash screen that stands alone. It looks like the agency site, but uses
 * inline styles, system fonts and plain links only, so it still shows when the
 * layout, the style files or the router are what failed.
 */
export function CrashScreen() {
  const locale = useCrashLocale();
  const [first, second] = CRASH_COPY.heading[locale];
  const accent: CSSProperties = locale === "th"
    ? { fontStyle: "normal" }
    : { fontFamily: "'Playfair Display', Georgia, serif", fontStyle: "italic", fontWeight: 400 };
  return (
    <main
      lang={locale}
      style={{
        boxSizing: "border-box", minHeight: "100vh", flex: 1, padding: "clamp(28px, 6vw, 70px) 6%", background: "#101214", color: "#f2f0eb",
        fontFamily: "Manrope, system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif", fontSize: 16, lineHeight: 1.6,
      }}
    >
      <p style={{ margin: 0, fontSize: 24, fontWeight: 800, letterSpacing: "-.055em" }}>bright ears<span style={{ color: cyan }}>.</span></p>
      <h1 style={{ margin: "clamp(48px, 9vh, 100px) 0 26px", fontSize: "clamp(3rem, 7vw, 5.6rem)", fontWeight: 500, lineHeight: locale === "th" ? 1.3 : 1.08, letterSpacing: locale === "th" ? "-.01em" : "-.05em" }}>
        {first} <em style={{ display: "block", color: cyan, ...accent }}>{second}</em>
      </h1>
      <p style={{ margin: 0, maxWidth: 525, fontSize: 18, lineHeight: 1.75, color: "#bac5ca" }}>{CRASH_COPY.body[locale]}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, margin: "32px 0 26px" }}>
        <button type="button" onClick={reloadPage} style={{ ...button, background: cyan, color: "#101214" }}>{CRASH_COPY.again[locale]}</button>
        {/* A full page load on purpose: the router may be broken. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" style={{ ...button, color: "#f2f0eb" }}>{CRASH_COPY.home[locale]}</a>
      </div>
      <p style={{ display: "flex", flexWrap: "wrap", gap: "0 34px", margin: 0 }}>
        <a href={`mailto:${CRASH_EMAIL}`} style={contact}>{CRASH_EMAIL}</a>
        <a href={CRASH_LINE} style={contact}>{CRASH_COPY.line[locale]}</a>
      </p>
    </main>
  );
}
