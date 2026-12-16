"use client";

import { FileText, Folder, Image as ImageIcon } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { useInView } from "@/lib/hooks";
import { asset } from "@/lib/site";

/** App window chrome shared by the screenshot showcase and every live demo. */
export function WindowFrame({
  title,
  children,
  className = "",
  bodyClassName = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <div className={`window ${className}`}>
      <div className="window-bar" aria-hidden>
        <img src={asset("/logo.png")} alt="" width={16} height={16} />
        <span className="title">{title}</span>
        <span className="window-controls">
          <span>
            <svg width="10" height="10" viewBox="0 0 10 10">
              <path d="M1 5h8" stroke="currentColor" strokeWidth="1" />
            </svg>
          </span>
          <span>
            <svg width="10" height="10" viewBox="0 0 10 10">
              <rect x="1.5" y="1.5" width="7" height="7" fill="none" stroke="currentColor" strokeWidth="1" />
            </svg>
          </span>
          <span>
            <svg width="10" height="10" viewBox="0 0 10 10">
              <path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" strokeWidth="1" />
            </svg>
          </span>
        </span>
      </div>
      <div className={`window-body ${bodyClassName}`}>{children}</div>
    </div>
  );
}

/** Fades and lifts its children in the first time they scroll into view. */
export function Reveal({
  children,
  delay = 0,
  as: Tag = "div",
  className = "",
  style,
  id,
}: {
  children: ReactNode;
  delay?: number;
  as?: "div" | "section" | "li" | "article";
  className?: string;
  style?: CSSProperties;
  id?: string;
}) {
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.15 });
  return (
    <Tag
      ref={ref as never}
      id={id}
      className={`reveal${inView ? " in" : ""} ${className}`}
      style={{ ...style, ["--delay" as string]: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

export type Kind = "folder" | "doc" | "sheet" | "slide" | "pdf" | "image" | "code" | "text" | "data";

const LETTER: Partial<Record<Kind, string>> = { doc: "W", sheet: "X", slide: "P", pdf: "PDF", code: "</>", data: "C" };

/** Colored file-kind square, same colors as the app's tree. */
export function FileTile({ kind }: { kind: Kind }) {
  return (
    <span className={`tile tile-${kind}`} aria-hidden>
      {kind === "folder" ? (
        <Folder strokeWidth={2.2} />
      ) : kind === "image" ? (
        <ImageIcon strokeWidth={2.2} />
      ) : kind === "text" ? (
        <FileText strokeWidth={2.2} />
      ) : (
        <span style={{ fontSize: (LETTER[kind]?.length ?? 1) > 1 ? "0.5rem" : undefined }}>{LETTER[kind]}</span>
      )}
    </span>
  );
}

export function Kbd({ children, down = false }: { children: ReactNode; down?: boolean }) {
  return <kbd className={`kbd${down ? " is-down" : ""}`}>{children}</kbd>;
}

const MAC_KEY_NAMES: Record<string, string> = { "⌘": "Command", "⇧": "Shift", "⌥": "Option", "⌃": "Control", "⌫": "Delete" };

/** One key cap; Mac symbols get their name for screen readers. */
function KeyCap({ k, down }: { k: string; down?: boolean }) {
  const name = MAC_KEY_NAMES[k];
  return (
    <Kbd down={down}>
      {name ? (
        <>
          <span aria-hidden>{k}</span>
          <span className="sr-only">{name}</span>
        </>
      ) : (
        k
      )}
    </Kbd>
  );
}

/**
 * A key combo written the way each OS writes it: Ctrl+Alt+Space on Windows, ⇧⌘Space on a Mac
 * (Apple writes no plus signs). `down` lights up the keys being held.
 */
export function Keys({ keys, mac = false, down = [] }: { keys: string[]; mac?: boolean; down?: boolean[] }) {
  return (
    <span className={`keys${mac ? " keys-mac" : ""}`}>
      {keys.map((k, i) => (
        <span key={k + i} className="keys-part">
          {i > 0 && !mac && "+"}
          <KeyCap k={k} down={down[i]} />
        </span>
      ))}
    </span>
  );
}

/** Both OS variants of a shortcut, e.g. "Ctrl+Alt+Space(Mac은 ⇧⌘Space)". */
export function BothKeys({ win, mac }: { win: string[]; mac: string[] }) {
  return (
    <>
      <Keys keys={win} />
      (Mac은 <Keys keys={mac} mac />)
    </>
  );
}
