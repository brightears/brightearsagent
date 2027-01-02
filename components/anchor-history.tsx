"use client";

import { useEffect } from "react";

/**
 * Keeps the Back button right after a jump within a page, such as from "Plan your event" to the form (#brief).
 *
 * The browser makes that history entry itself, so it lacks the router's note about which page it belongs to, and the
 * router ignores entries without one: Back from another page changed the address and left the other page standing.
 * The router's own replaceState adds the note.
 */
export function AnchorHistory() {
  useEffect(() => {
    const addNote = () => { if (!window.history.state) window.history.replaceState(null, "", window.location.href); };
    window.addEventListener("hashchange", addNote);
    return () => window.removeEventListener("hashchange", addNote);
  }, []);
  return null;
}
