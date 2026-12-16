"use client";

import { RotateCcw, Sparkles } from "lucide-react";
import { useState } from "react";
import { sleep, useCountUp, useInView, useReducedMotion, useScript } from "@/lib/hooks";
import { FileTile, WindowFrame, type Kind } from "../ui";

interface Row {
  name: string;
  depth: number;
  kind: Kind;
  size: string;
  mb: number;
  group?: number;
}

const GROUPS = [
  { name: "node_modules", note: "npm 패키지 · npm install로 다시 만들어요" },
  { name: ".cache", note: "도구 캐시 · 자동으로 다시 생겨요" },
  { name: "__pycache__", note: "파이썬 캐시 · 실행하면 다시 생겨요" },
  { name: ".DS_Store", note: "Mac 폴더 설정 · 다시 생겨요" },
  { name: "~$ 임시 파일", note: "Office 임시 파일 · 문서를 닫으면 필요 없어요" },
];

const ROWS: Row[] = [
  { name: "탐구-프로젝트", depth: 0, kind: "folder", size: "706.5 MB", mb: 0 },
  { name: "node_modules", depth: 1, kind: "folder", size: "412.6 MB", mb: 412.6, group: 0 },
  { name: ".cache", depth: 1, kind: "folder", size: "38.5 MB", mb: 38.5, group: 1 },
  { name: "데이터", depth: 1, kind: "folder", size: "2.0 MB", mb: 0 },
  { name: "기온_2015-2025.csv", depth: 2, kind: "data", size: "1.8 MB", mb: 0 },
  { name: ".DS_Store", depth: 2, kind: "text", size: "6 KB", mb: 0.006, group: 3 },
  { name: "보고서", depth: 1, kind: "folder", size: "25.3 MB", mb: 0 },
  { name: "~$최종보고서.docx", depth: 2, kind: "doc", size: "162 B", mb: 0.0002, group: 4 },
  { name: "발표자료.pptx", depth: 2, kind: "slide", size: "18.2 MB", mb: 0 },
  { name: "분석", depth: 1, kind: "folder", size: "3.9 MB", mb: 0 },
  { name: "__pycache__", depth: 2, kind: "folder", size: "48 KB", mb: 0.048, group: 2 },
];

const COLORS = ["var(--csum-1)", "var(--csum-2)", "var(--csum-3)", "var(--csum-4)", "var(--csum-5)"];
const ROW_H = 34;
const TOTAL = ROWS.reduce((s, r) => s + r.mb, 0);

export function CacheDemo() {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.35, once: false });
  const reduced = useReducedMotion();
  const [scan, setScan] = useState(-1);
  const [found, setFound] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const [run, setRun] = useState(0);

  useScript(
    inView,
    async (alive) => {
      if (reduced) {
        setFound(ROWS.map((_, i) => i).filter((i) => ROWS[i].group !== undefined));
        setScan(-1);
        setDone(true);
        return;
      }
      while (alive()) {
        setFound([]);
        setDone(false);
        setScan(-1);
        await sleep(500);
        for (let i = 0; i < ROWS.length && alive(); i++) {
          setScan(i);
          if (ROWS[i].group !== undefined) setFound((f) => [...f, i]);
          await sleep(ROWS[i].group !== undefined ? 420 : 240);
        }
        if (!alive()) return;
        setScan(-1);
        setDone(true);
        await sleep(7000);
      }
    },
    [reduced, run],
  );

  const totalFound = found.reduce((s, i) => s + ROWS[i].mb, 0);
  const shown = useCountUp(totalFound, 500);
  const groupsFound = new Set(found.map((i) => ROWS[i].group));

  return (
    <div className="demo" ref={ref}>
      <WindowFrame title="정리 후보 찾기 — 탐구-프로젝트" bodyClassName="cache-demo">
        <div className="mini-tree grid-paper" aria-hidden>
          <div className="tree-head">
            <span>이름</span>
            <span>크기</span>
          </div>
          <div style={{ position: "relative" }}>
            {ROWS.map((r, i) => {
              const isFound = found.includes(i);
              return (
                <div
                  key={r.name}
                  className={`tree-row${isFound ? " is-cache" : ""}`}
                  style={{ ["--depth" as string]: r.depth }}
                >
                  <FileTile kind={r.kind} />
                  <span className="name">{r.name}</span>
                  {isFound && (
                    <span className="chip chip-cache">
                      <Sparkles aria-hidden />
                      다시 생겨요
                    </span>
                  )}
                  <span className="size">{r.size}</span>
                </div>
              );
            })}
            <div className="scan-line" style={{ top: Math.max(0, scan) * ROW_H, opacity: scan >= 0 ? 1 : 0 }} />
          </div>
        </div>
        <div className="cache-panel">
          <h4>
            정리 후보 <span style={{ color: "var(--muted)", fontWeight: 500, fontSize: "0.8rem" }}>캐시 · 다시 만들 수 있는 것만</span>
          </h4>
          <div>
            <div className="big-num" aria-live="polite">
              {shown.toFixed(1)} MB
            </div>
            <div className="cache-count">
              {done ? `정리할 수 있는 캐시 ${found.length}개를 찾았어요` : scan >= 0 ? "폴더를 읽는 중…" : " "}
            </div>
          </div>
          <div className="stack-bar" aria-hidden>
            {GROUPS.map((g, gi) => {
              const mb = found.filter((i) => ROWS[i].group === gi).reduce((s, i) => s + ROWS[i].mb, 0);
              return (
                <span
                  key={g.name}
                  style={{ background: COLORS[gi], flexGrow: mb > 0 ? Math.max(mb, TOTAL * 0.012) : 0, flexBasis: 0 }}
                />
              );
            })}
          </div>
          <ul className="cache-groups">
            {GROUPS.map((g, gi) => {
              const mb = ROWS.filter((r) => r.group === gi).reduce((s, r) => s + r.mb, 0);
              return (
                <li key={g.name} className={groupsFound.has(gi) ? "in" : ""}>
                  <span className="sw" style={{ background: COLORS[gi] }} />
                  <strong>{g.name}</strong>
                  <span style={{ color: "var(--muted)" }}>{mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(mb * 1024))} KB`}</span>
                  <small>{g.note}</small>
                </li>
              );
            })}
          </ul>
        </div>
      </WindowFrame>
      {done && !reduced && (
        <button type="button" className="btn btn-outline btn-sm replay" onClick={() => setRun((r) => r + 1)}>
          <RotateCcw size={14} aria-hidden />
          다시 보기
        </button>
      )}
    </div>
  );
}
