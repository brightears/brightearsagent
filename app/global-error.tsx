"use client";

import { useCrashLocale } from "@/components/crash-copy";
import { CrashScreen } from "@/components/crash-screen";

/** The last resort: the root layout failed, so this brings its own <html> and <body>. */
export default function GlobalError() {
  return (
    <html lang={useCrashLocale()} data-crash="">
      <body style={{ margin: 0, background: "#101214" }}>
        <title>Bright Ears</title>
        <CrashScreen />
      </body>
    </html>
  );
}
