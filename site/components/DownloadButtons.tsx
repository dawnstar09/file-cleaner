"use client";

import { Check, Copy, Download } from "lucide-react";
import { useEffect, useState } from "react";
import { archLabel, formatSize, primaryFile, type Download as DL, type Platform } from "@/lib/releases";
import { useReleases } from "./ReleaseContext";

type OS = Platform | "mobile" | "other";

function detectOS(): OS {
  const ua = navigator.userAgent;
  const uaPlatform = (navigator as Navigator & { userAgentData?: { platform?: string; mobile?: boolean } })
    .userAgentData;
  if (uaPlatform?.mobile || /Android|iPhone|iPad|iPod/i.test(ua)) {
    // iPadOS reports itself as Mac; touch points tell it apart.
    return "mobile";
  }
  if (/Macintosh|Mac OS X/i.test(ua) && navigator.maxTouchPoints > 1) return "mobile";
  const p = uaPlatform?.platform ?? navigator.platform ?? "";
  if (/Win/i.test(p) || /Windows/i.test(ua)) return "windows";
  if (/Mac/i.test(p) || /Macintosh/i.test(ua)) return "mac";
  return "other";
}

const NAMES: Record<Platform, string> = { windows: "Windows", mac: "Mac" };

function AppleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M16.37 12.62c-.02-2.24 1.83-3.32 1.91-3.37-1.04-1.52-2.66-1.73-3.24-1.75-1.38-.14-2.69.81-3.39.81-.7 0-1.78-.79-2.92-.77-1.5.02-2.89.87-3.66 2.21-1.56 2.71-.4 6.72 1.12 8.92.74 1.07 1.63 2.28 2.79 2.24 1.12-.05 1.54-.73 2.89-.73 1.35 0 1.73.73 2.91.7 1.2-.02 1.96-1.09 2.7-2.17.85-1.24 1.2-2.45 1.22-2.51-.03-.01-2.33-.9-2.33-3.58zM14.15 6.05c.62-.75 1.03-1.78.92-2.81-.89.04-1.96.59-2.6 1.34-.57.66-1.07 1.71-.94 2.72.99.08 2-.5 2.62-1.25z" />
    </svg>
  );
}

function WindowsMark() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M2 4.5 10 3.4v7.8H2V4.5zm0 15 8 1.1v-7.7H2v6.6zm9.1 1.3L22 22.3v-9.4H11.1v7.9zm0-17.6v7.9H22V1.7L11.1 3.2z" />
    </svg>
  );
}

export function DownloadButtons({ tone = "light" }: { tone?: "light" | "band" }) {
  const { latest } = useReleases();
  const [os, setOs] = useState<OS>("other");
  const [started, setStarted] = useState<Platform | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => setOs(detectOS()), []);

  const preferred: Platform = os === "mac" ? "mac" : "windows";
  const order: Platform[] = ["windows", "mac"];

  const button = (platform: Platform) => {
    const entry = latest[platform];
    const file = entry ? primaryFile(entry.files) : undefined;
    const primary = platform === preferred && os !== "mobile";
    const cls = `btn btn-lg ${primary ? "btn-primary" : tone === "band" ? "btn-outline" : "btn-secondary"}`;
    const mark = platform === "mac" ? <AppleMark /> : <WindowsMark />;
    if (!file || !entry) {
      return (
        <span key={platform} className={cls} aria-disabled="true" title={`${NAMES[platform]}용은 곧 공개돼요`}>
          {mark}
          {NAMES[platform]}용 곧 공개
        </span>
      );
    }
    return (
      <a
        key={platform}
        className={cls}
        href={file.url}
        onClick={() => setStarted(platform)}
        aria-label={`${NAMES[platform]}용 다운로드, 버전 ${entry.release.version}, ${formatSize(file.size)}`}
      >
        {mark}
        {NAMES[platform]}용 다운로드
        <Download size={16} aria-hidden />
      </a>
    );
  };

  const extraMac: DL[] = (() => {
    const files = latest.mac?.files ?? [];
    const main = primaryFile(files);
    return files.filter((f) => f !== main && f.arch !== "unknown");
  })();

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href.split("#")[0]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <div>
      <div className="hero-cta">{order.map(button)}</div>
      <div className="download-note" aria-live="polite">
        {started ? (
          <>
            다운로드가 시작됐어요. 처음 열 때 경고가 나오면{" "}
            <a href="#first-run" className="text-link">
              이렇게 열어요
            </a>
            .
          </>
        ) : os === "mobile" ? (
          <span className="dl-more">
            휴대폰에서는 설치할 수 없어요. 컴퓨터에서 이 주소를 열어 주세요.
            <button type="button" className="btn btn-ghost btn-sm" onClick={copyLink}>
              {copied ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
              {copied ? "복사했어요" : "주소 복사"}
            </button>
          </span>
        ) : extraMac.length > 0 ? (
          <span className="dl-more">
            {extraMac.map((f) => (
              <a key={f.name} href={f.url} className="text-link" onClick={() => setStarted("mac")}>
                {archLabel(f)} Mac용 받기
              </a>
            ))}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export function VersionLine({ className = "version-line" }: { className?: string }) {
  const { latest, checked } = useReleases();
  const parts: string[] = [];
  for (const p of ["windows", "mac"] as const) {
    const e = latest[p];
    const f = e ? primaryFile(e.files) : undefined;
    if (e && f) parts.push(`${NAMES[p]} ${e.release.version} · ${f.name.split(".").pop()} ${formatSize(f.size)}`);
  }
  if (parts.length === 0) {
    return <p className={className}>{checked ? "첫 공개 버전을 준비하고 있어요." : " "}</p>;
  }
  return <p className={className}>{parts.join(" · ")}</p>;
}

export function HashList() {
  const { latest } = useReleases();
  const rows: { label: string; hash: string }[] = [];
  for (const p of ["windows", "mac"] as const) {
    for (const f of latest[p]?.files ?? []) {
      if (f.sha256) rows.push({ label: `${NAMES[p]}${f.arch !== "unknown" && p === "mac" ? ` (${archLabel(f)})` : ""}`, hash: f.sha256 });
    }
  }
  if (rows.length === 0) return null;
  return (
    <div className="hash-list">
      받은 파일이 맞는지 확인하려면 SHA-256 값을 비교해 보세요.
      {rows.map((r) => (
        <code key={r.label + r.hash}>
          {r.label} {r.hash}
        </code>
      ))}
    </div>
  );
}
