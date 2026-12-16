"use client";

import { Download } from "lucide-react";
import { HISTORY } from "@/lib/changelog";
import { Markdown } from "@/lib/markdown";
import { archLabel, formatDate, formatSize, type Release } from "@/lib/releases";
import { RELEASES_URL } from "@/lib/site";
import { useReleases } from "./ReleaseContext";
import { Reveal } from "./ui";

function ReleaseEntry({ r }: { r: Release }) {
  const known = HISTORY.find((h) => h.version === r.version);
  const platforms = Array.from(new Set(r.downloads.map((d) => d.platform)));
  return (
    <Reveal as="article" className="release">
      <div className="release-meta">
        <div className="ver">{r.version}</div>
        <time dateTime={r.date}>{formatDate(r.date)}</time>
        <div className="chips">
          {r.prerelease && <span className="chip chip-warn">미리 보기</span>}
          {platforms.map((p) => (
            <span key={p} className="chip chip-neutral">
              {p === "mac" ? "Mac" : "Windows"}
            </span>
          ))}
        </div>
      </div>
      <div className="release-body">
        <h2>{known?.headline ?? r.title}</h2>
        {r.notes.trim() ? (
          <Markdown source={r.notes} />
        ) : known ? (
          <ul>
            {known.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ul>
        ) : null}
        {r.downloads.length > 0 && (
          <div className="release-files">
            {r.downloads.map((d) => (
              <a key={d.name} className="btn btn-outline btn-sm" href={d.url}>
                <Download size={14} aria-hidden />
                {d.platform === "mac" ? `Mac ${archLabel(d)}` : "Windows"} · {formatSize(d.size)}
              </a>
            ))}
          </div>
        )}
      </div>
    </Reveal>
  );
}

export function UpdatesList() {
  const { releases } = useReleases();
  const published = new Set(releases.map((r) => r.version));
  const older = HISTORY.filter((h) => !published.has(h.version));

  return (
    <div className="timeline">
      {releases.map((r) => (
        <ReleaseEntry key={r.tag} r={r} />
      ))}
      {older.map((h) => (
        <Reveal as="article" className="release" key={h.version}>
          <div className="release-meta">
            <div className="ver">{h.version}</div>
            <time dateTime={h.date}>{formatDate(h.date)}</time>
            <div className="chips">
              <span className="chip chip-neutral">공개 전 시험판</span>
            </div>
          </div>
          <div className="release-body">
            <h2>{h.headline}</h2>
            <ul>
              {h.items.map((it) => (
                <li key={it}>{it}</li>
              ))}
            </ul>
          </div>
        </Reveal>
      ))}
      <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
        지난 버전 설치 파일은{" "}
        <a className="text-link" href={RELEASES_URL} target="_blank" rel="noopener noreferrer">
          GitHub 릴리스
        </a>
        에서 받을 수 있어요.
      </p>
    </div>
  );
}
