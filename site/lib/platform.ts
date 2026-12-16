"use client";

import { useEffect, useState } from "react";

export type VisitorOS = "windows" | "mac" | "mobile" | "other";

/** Visitor's computer, from the browser. Only call in effects (needs navigator). */
export function detectOS(): VisitorOS {
  const ua = navigator.userAgent;
  const uaData = (navigator as Navigator & { userAgentData?: { platform?: string; mobile?: boolean } }).userAgentData;
  if (uaData?.mobile || /Android|iPhone|iPad|iPod/i.test(ua)) return "mobile";
  // iPadOS reports itself as Mac; touch points tell it apart.
  if (/Macintosh|Mac OS X/i.test(ua) && navigator.maxTouchPoints > 1) return "mobile";
  const p = uaData?.platform ?? navigator.platform ?? "";
  if (/Win/i.test(p) || /Windows/i.test(ua)) return "windows";
  if (/Mac/i.test(p) || /Macintosh/i.test(ua)) return "mac";
  return "other";
}

/** "other" on the server and first paint, then the detected OS. */
export function useVisitorOS(): VisitorOS {
  const [os, setOs] = useState<VisitorOS>("other");
  useEffect(() => setOs(detectOS()), []);
  return os;
}

/** The app's global search shortcut: Windows Ctrl+Alt+Space, macOS ⇧⌘Space (Cmd+Shift+Space). */
export function isSearchShortcut(e: KeyboardEvent): boolean {
  if (e.code !== "Space") return false;
  const win = e.ctrlKey && e.altKey && !e.metaKey;
  const mac = e.metaKey && e.shiftKey && !e.ctrlKey && !e.altKey;
  return win || mac;
}
