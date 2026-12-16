"use client";

import { SiteLink as Link } from "@/components/SiteLink";
import { ChevronRight } from "lucide-react";
import { HISTORY } from "@/lib/changelog";
import { useReleases } from "./ReleaseContext";

/** Small pill above the headline: the newest version and what it brought. */
export function LatestBadge() {
  const { releases } = useReleases();
  const newest = releases.find((r) => !r.prerelease);
  const version = newest?.version ?? HISTORY[0].version;
  const known = HISTORY.find((h) => h.version === version);
  const text = known?.headline ?? newest?.title ?? "";
  return (
    <Link href="/updates/" className="hero-badge">
      <span className="pill">{version}</span>
      {text || "업데이트 소식"}
      <ChevronRight size={15} aria-hidden />
    </Link>
  );
}
