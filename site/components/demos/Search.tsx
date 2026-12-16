"use client";

import { CornerDownLeft, Search as SearchIcon, Sparkles } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { sleep, useInView, useReducedMotion } from "@/lib/hooks";
import { isSearchShortcut, useVisitorOS } from "@/lib/platform";
import { FileTile, Kbd, Keys, WindowFrame, type Kind } from "../ui";

interface MockFile {
  name: string;
  path: string;
  when: string;
  kind: Kind;
  tags: string[];
}

const FILES: MockFile[] = [
  { name: "발표자료.pptx", path: "탐구-프로젝트 › 보고서", when: "12월 11일", kind: "slide", tags: ["발표", "슬라이드"] },
  { name: "발표_초안_v2.pptx", path: "동아리 › 발표", when: "지난주 화요일", kind: "slide", tags: ["발표", "지난주", "초안"] },
  { name: "발표_대본.txt", path: "동아리 › 발표", when: "지난주 수요일", kind: "text", tags: ["발표", "지난주", "대본"] },
  { name: "탐구보고서.docx", path: "탐구-프로젝트 › 보고서", when: "어제", kind: "doc", tags: ["보고서", "문서"] },
  { name: "참고논문.pdf", path: "탐구-프로젝트 › 보고서", when: "10월 2일", kind: "pdf", tags: ["논문", "참고"] },
  { name: "기온_2015-2025.csv", path: "탐구-프로젝트 › 데이터", when: "10월 3일", kind: "data", tags: ["데이터", "자료", "기온"] },
  { name: "설문응답.xlsx", path: "탐구-프로젝트 › 데이터", when: "10월 8일", kind: "sheet", tags: ["설문", "데이터", "자료", "표"] },
  { name: "회귀분석.py", path: "탐구-프로젝트 › 분석", when: "지난주 금요일", kind: "code", tags: ["분석", "코드", "지난주"] },
  { name: "그래프_최종.png", path: "탐구-프로젝트 › 분석", when: "어제", kind: "image", tags: ["그래프", "그림", "사진", "이미지"] },
  { name: "회의록_1203.docx", path: "동아리 › 회의", when: "12월 3일", kind: "doc", tags: ["회의", "회의록"] },
];

function nameMatches(q: string): MockFile[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  return FILES.filter((f) => f.name.toLowerCase().includes(s)).slice(0, 6);
}

function sentenceMatches(q: string): MockFile[] {
  const words = q.split(/\s+/).map((w) => w.replace(/(에|에서|을|를|은|는|이|가|만든|했던|파일|자료|좀|찾아줘|찾아 줘)$/g, ""));
  const scored = FILES.map((f) => {
    let score = 0;
    for (const w of words) {
      if (!w) continue;
      if (f.tags.some((t) => t.includes(w) || w.includes(t))) score += 2;
      if (f.name.includes(w)) score += 1;
    }
    if (/지난주/.test(q) && f.tags.includes("지난주")) score += 2;
    if (/어제/.test(q) && f.when === "어제") score += 3;
    return { f, score };
  })
    .filter((x) => x.score >= 2)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, 4).map((x) => x.f);
}

const looksLikeSentence = (q: string) => q.trim().includes(" ") && q.trim().length >= 6;

function Highlight({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q.trim().toLowerCase()) : -1;
  if (i < 0 || !q.trim()) return <>{text}</>;
  const n = q.trim().length;
  return (
    <>
      {text.slice(0, i)}
      <mark>{text.slice(i, i + n)}</mark>
      {text.slice(i + n)}
    </>
  );
}

type Mode = "name" | "thinking" | "sentence";

export function Palette({
  autoplay = false,
  autoFocus = false,
  onEscape,
}: {
  autoplay?: boolean;
  autoFocus?: boolean;
  onEscape?: () => void;
}) {
  const [q, setQ] = useState("");
  const [mode, setMode] = useState<Mode>("name");
  const [results, setResults] = useState<MockFile[]>([]);
  const [sel, setSel] = useState(0);
  const [note, setNote] = useState("");
  const [userDriven, setUserDriven] = useState(!autoplay);
  const inputRef = useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();
  const listId = useId();
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.4, once: false });
  const mac = useVisitorOS() === "mac";

  const runSentence = useCallback(async (text: string) => {
    setMode("thinking");
    setResults([]);
    await sleep(900);
    setResults(sentenceMatches(text));
    setMode("sentence");
    setSel(0);
  }, []);

  const typeName = useCallback((text: string) => {
    setQ(text);
    setMode("name");
    setResults(nameMatches(text));
    setSel(0);
    setNote("");
  }, []);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  // Demo loop: a name search, then a sentence search, until the visitor types.
  useEffect(() => {
    if (!autoplay || userDriven || !inView) return;
    let on = true;
    const alive = () => on;
    (async () => {
      const type = async (text: string) => {
        const chars = Array.from(text);
        for (let i = 1; i <= chars.length && alive(); i++) {
          typeName(chars.slice(0, i).join(""));
          await sleep(reduced ? 0 : 110);
        }
      };
      while (alive()) {
        typeName("");
        await sleep(700);
        await type("발표");
        await sleep(2200);
        if (!alive()) return;
        typeName("");
        await sleep(400);
        await type("지난주에 만든 발표 자료");
        await sleep(500);
        if (!alive()) return;
        await runSentence("지난주에 만든 발표 자료");
        await sleep(4200);
      }
    })();
    return () => {
      on = false;
    };
  }, [autoplay, userDriven, inView, reduced, runSentence, typeName]);

  const takeOver = () => {
    if (!userDriven) {
      setUserDriven(true);
      typeName("");
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSel((s) => Math.min(s + 1, Math.max(0, results.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSel((s) => Math.max(0, s - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (!q.trim()) return;
      if (mode === "name" && (looksLikeSentence(q) || results.length === 0)) {
        runSentence(q);
      } else if (results[sel]) {
        setNote(
          e.ctrlKey || e.metaKey
            ? `실제 앱에서는 구조도에서 ${results[sel].name} 위치를 보여 줘요.`
            : `실제 앱에서는 ${results[sel].name} 파일이 바로 열려요.`,
        );
      }
    } else if (e.key === "Escape") {
      if (q) typeName("");
      else onEscape?.();
    }
  };

  const showSentenceHint = mode === "name" && looksLikeSentence(q);

  return (
    <div className="palette" ref={ref}>
      <div className="palette-input">
        <SearchIcon size={18} aria-hidden />
        <input
          ref={inputRef}
          value={q}
          placeholder="파일 이름이나 찾고 싶은 내용을 적어요"
          aria-label="프로젝트 검색 (미리 보기)"
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls={listId}
          aria-activedescendant={results[sel] ? `${listId}-${sel}` : undefined}
          onFocus={takeOver}
          onChange={(e) => {
            setUserDriven(true);
            typeName(e.target.value);
          }}
          onKeyDown={onKeyDown}
        />
        <span className="palette-mode">{mode === "name" ? "이름" : "문장 검색"}</span>
      </div>
      {/* A listbox only while it has options; the empty and "searching" messages are plain list text. */}
      <ul
        className="palette-results"
        id={listId}
        role={mode !== "thinking" && results.length > 0 ? "listbox" : undefined}
        aria-label="검색 결과"
      >
        {mode === "thinking" ? (
          <li className="thinking" style={{ display: "flex" }}>
            <span className="dots" aria-hidden>
              <span />
              <span />
              <span />
            </span>
            문장의 뜻으로 찾는 중…
          </li>
        ) : results.length > 0 ? (
          results.map((f, i) => (
            <li
              key={f.name}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === sel}
              onMouseEnter={() => setSel(i)}
              style={{ animationDelay: `${i * 40}ms`, cursor: "default" }}
            >
              <FileTile kind={f.kind} />
              <span>
                {mode === "name" ? <Highlight text={f.name} q={q} /> : f.name}
                <small>{f.path}</small>
              </span>
              <span className="when">{f.when}</span>
            </li>
          ))
        ) : (
          <li className="palette-empty">
            {q.trim()
              ? showSentenceHint
                ? "Enter를 누르면 문장의 뜻으로 찾아요."
                : mode === "sentence"
                  ? "비슷한 파일을 찾지 못했어요. 다른 말로 적어 보세요."
                  : "이름이 같은 파일이 없어요. Enter를 누르면 문장으로 찾아요."
              : "예: 발표, 보고서, 지난주에 만든 발표 자료"}
          </li>
        )}
      </ul>
      {note && (
        <div className="overlay-note" role="status">
          {note}
        </div>
      )}
      <div className="palette-foot" aria-hidden>
        <span>
          <CornerDownLeft size={13} /> 열기 · 문장 검색
        </span>
        <span>
          <Keys keys={mac ? ["⌘", "Enter"] : ["Ctrl", "Enter"]} mac={mac} /> 구조도에서 보기
        </span>
        <span style={{ marginLeft: "auto" }}>
          <Kbd>Esc</Kbd> 닫기
        </span>
      </div>
    </div>
  );
}

interface Held {
  ctrl: boolean;
  alt: boolean;
  shift: boolean;
  meta: boolean;
  space: boolean;
}
const NONE: Held = { ctrl: false, alt: false, shift: false, meta: false, space: false };

/** Live key caps: they light up while the visitor holds the shortcut's keys. */
function useHeldKeys(): Held {
  const [held, setHeld] = useState<Held>(NONE);
  useEffect(() => {
    const on = (e: KeyboardEvent) =>
      setHeld({
        ctrl: e.ctrlKey,
        alt: e.altKey,
        shift: e.shiftKey,
        meta: e.metaKey,
        space: e.type === "keydown" && e.code === "Space",
      });
    const reset = () => setHeld(NONE);
    window.addEventListener("keydown", on);
    window.addEventListener("keyup", on);
    window.addEventListener("blur", reset);
    return () => {
      window.removeEventListener("keydown", on);
      window.removeEventListener("keyup", on);
      window.removeEventListener("blur", reset);
    };
  }, []);
  return held;
}

/** The app's search shortcut for this visitor: ⇧⌘Space on a Mac, Ctrl+Alt+Space elsewhere. */
export function SearchShortcut({ held }: { held?: Held }) {
  const mac = useVisitorOS() === "mac";
  const h = held ?? NONE;
  return mac ? (
    <Keys keys={["⇧", "⌘", "Space"]} mac down={[h.shift, h.meta, h.space]} />
  ) : (
    <Keys keys={["Ctrl", "Alt", "Space"]} down={[h.ctrl, h.alt, h.space]} />
  );
}

export function SearchDemo() {
  const held = useHeldKeys();
  return (
    <div className="demo">
      <WindowFrame title="프로젝트 검색" bodyClassName="search-demo grid-paper">
        <Palette autoplay />
      </WindowFrame>
      <p className="shortcut-line">
        지금 이 페이지에서
        <SearchShortcut held={held} />를 눌러 보세요.
      </p>
    </div>
  );
}

/** Site-wide preview: the same shortcut opens the search window anywhere on the page. */
export function SearchOverlay() {
  const [open, setOpen] = useState(false);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Both the Windows (Ctrl+Alt+Space) and the Mac (⇧⌘Space) shortcut open it, on any computer.
      if (isSearchShortcut(e)) {
        e.preventDefault();
        setOpen((v) => {
          if (!v) lastFocus.current = document.activeElement as HTMLElement | null;
          return !v;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open && lastFocus.current) {
      lastFocus.current.focus?.();
      lastFocus.current = null;
    }
  }, [open]);

  if (!open) return null;
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div role="dialog" aria-modal="true" aria-label="프로젝트 검색 미리 보기" style={{ width: "100%", display: "grid", placeItems: "center" }}>
        <Palette autoFocus onEscape={() => setOpen(false)} />
        <p className="overlay-hint">
          <Sparkles size={12} aria-hidden style={{ verticalAlign: -1 }} /> 웹에서 미리 보는 검색 창이에요. 앱을 설치하면 어느 화면에서든 이 단축키로 열려요.
        </p>
      </div>
    </div>
  );
}
