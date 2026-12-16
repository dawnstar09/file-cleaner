"use client";

import { Download } from "lucide-react";
import { mergeUpdates, versionAnchor, type UpdateItem } from "@/lib/changelog";
import { Markdown } from "@/lib/markdown";
import { archLabel, formatDate, formatSize } from "@/lib/releases";
import { RELEASES_URL } from "@/lib/site";
import { useReleases } from "./ReleaseContext";
import { Reveal } from "./ui";

function UpdateEntry({ u }: { u: UpdateItem }) {
  const platforms = Array.from(new Set(u.downloads.map((d) => d.platform)));
  return (
    <Reveal as="article" className="release" id={versionAnchor(u.version)}>
      <div className="release-meta">
        <div className="ver">{u.version}</div>
        <time dateTime={u.date}>{formatDate(u.date)}</time>
        <div className="chips">
          {u.test && <span className="chip chip-neutral">공개 전 시험판</span>}
          {u.prerelease && <span className="chip chip-warn">미리 보기</span>}
          {platforms.map((p) => (
            <span key={p} className="chip chip-neutral">
              {p === "mac" ? "Mac" : "Windows"}
            </span>
          ))}
        </div>
      </div>
      <div className="release-body">
        <h2>{u.headline}</h2>
        {u.notes ? (
          <Markdown source={u.notes} />
        ) : u.items.length > 0 ? (
          <ul>
            {u.items.map((it) => (
              <li key={it}>{it}</li>
            ))}
          </ul>
        ) : null}
        {u.downloads.length > 0 && (
          <div className="release-files">
            {u.downloads.map((d) => (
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
  return (
    <div className="timeline">
      {mergeUpdates(releases).map((u) => (
        <UpdateEntry key={u.version} u={u} />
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
