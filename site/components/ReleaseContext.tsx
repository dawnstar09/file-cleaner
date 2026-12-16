"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { fetchReleasesInBrowser, pickLatest, type LatestDownloads, type Release } from "@/lib/releases";

interface ReleaseState {
  releases: Release[];
  latest: LatestDownloads;
  /** True after the browser has asked GitHub (or failed to). */
  checked: boolean;
}

const Ctx = createContext<ReleaseState>({ releases: [], latest: {}, checked: false });

export function ReleaseProvider({ initial, children }: { initial: Release[]; children: ReactNode }) {
  const [releases, setReleases] = useState(initial);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let on = true;
    fetchReleasesInBrowser().then((fresh) => {
      if (!on) return;
      if (fresh) setReleases(fresh);
      setChecked(true);
    });
    return () => {
      on = false;
    };
  }, []);

  const value = useMemo(() => ({ releases, latest: pickLatest(releases), checked }), [releases, checked]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useReleases = () => useContext(Ctx);
