"use client";

import { SiteLink as Link } from "@/components/SiteLink";
import { ChevronRight } from "lucide-react";
import { newestVersion, versionAnchor } from "@/lib/changelog";
import { useReleases } from "./ReleaseContext";

/** Small pill above the headline: the newest version and what it brought. */
export function LatestBadge() {
  const { releases } = useReleases();
  const newest = newestVersion(releases);
  if (!newest) {
    return (
      <Link href="/updates/" className="hero-badge">
        업데이트 소식
        <ChevronRight size={15} aria-hidden />
      </Link>
    );
  }
  return (
    <Link href={`/updates/#${versionAnchor(newest.version)}`} className="hero-badge">
      <span className="pill">{newest.version}</span>
      {/* A release without hand-written notes is titled "File Cleaner 1.0.1"; do not repeat the number. */}
      {newest.headline.includes(newest.version) ? "새 버전이 나왔어요" : newest.headline}
      <ChevronRight size={15} aria-hidden />
    </Link>
  );
}
