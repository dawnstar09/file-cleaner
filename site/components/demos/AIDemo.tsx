"use client";

import { ArrowUp, FolderTree, History, Lock } from "lucide-react";
import { useState, type ReactNode } from "react";
import { sleep, useInView, useReducedMotion, useScript } from "@/lib/hooks";
import { WindowFrame } from "../ui";

type Msg =
  | { who: "me"; text: string }
  | { who: "tool"; icon: "tree" | "history"; text: string }
  | { who: "ai"; text: string; extra?: ReactNode };

const TREE = `탐구-프로젝트 (706.5 MB)
├ node_modules  412.6 MB · 캐시
├ 보고서  25.3 MB
│ ├ 탐구보고서.docx
│ └ 발표자료.pptx
├ 데이터  2.0 MB
└ 분석  3.9 MB`;

const SCRIPT: Msg[] = [
  { who: "me", text: "내 탐구 폴더 구조 보여 줘" },
  { who: "tool", icon: "tree", text: "File Cleaner › 구조 읽기" },
  {
    who: "ai",
    text: "탐구-프로젝트에는 폴더 4개가 있어요. 가장 큰 node_modules는 다시 만들 수 있는 캐시라 정리해도 괜찮아요.",
    extra: <div className="mono-tree">{TREE}</div>,
  },
  { who: "me", text: "이번 주에 바뀐 파일 알려 줘" },
  { who: "tool", icon: "history", text: "File Cleaner › 활동 읽기" },
  {
    who: "ai",
    text: "이번 주에는 22건이 바뀌었어요. 탐구보고서.docx를 9번 고쳤고, 회귀분석.py와 발표_초안_v2.pptx를 새로 만들었어요.",
  },
];

export function AIDemo() {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.35, once: false });
  const reduced = useReducedMotion();
  const [shown, setShown] = useState<Msg[]>([]);
  const [stream, setStream] = useState<{ i: number; n: number } | null>(null);

  useScript(
    inView,
    async (alive) => {
      if (reduced) {
        setShown(SCRIPT);
        return;
      }
      while (alive()) {
        setShown([]);
        setStream(null);
        await sleep(600);
        for (let i = 0; i < SCRIPT.length && alive(); i++) {
          const m = SCRIPT[i];
          setShown(SCRIPT.slice(0, i + 1));
          if (m.who === "ai") {
            const len = Array.from(m.text).length;
            for (let n = 1; n <= len && alive(); n += 2) {
              setStream({ i, n });
              await sleep(26);
            }
            setStream(null);
            await sleep(1400);
          } else {
            await sleep(m.who === "tool" ? 900 : 700);
          }
        }
        await sleep(5000);
      }
    },
    [reduced],
  );

  return (
    <div className="demo" ref={ref}>
      <WindowFrame title="Claude" bodyClassName="ai-demo">
        <div className="ai-head">
          <Lock size={13} aria-hidden />
          파일 내용은 읽지 않아요 · 이름·크기·날짜만
          <span className="chip chip-pass connected">File Cleaner 연결됨</span>
        </div>
        <div className="chat" aria-live="polite">
          {shown.map((m, i) => {
            if (m.who === "me")
              return (
                <div key={i} className="bubble me">
                  {m.text}
                </div>
              );
            if (m.who === "tool")
              return (
                <div key={i} className="tool-chip">
                  {m.icon === "tree" ? <FolderTree size={14} aria-hidden /> : <History size={14} aria-hidden />}
                  {m.text}
                </div>
              );
            const text = stream && stream.i === i ? Array.from(m.text).slice(0, stream.n).join("") : m.text;
            const streaming = stream?.i === i;
            return (
              <div key={i} className="bubble ai">
                <span className={streaming ? "caret" : ""}>{text}</span>
                {!streaming && m.extra}
              </div>
            );
          })}
        </div>
        <div className="ai-input" aria-hidden>
          <span>Claude에게 물어보기</span>
          <span className="send">
            <ArrowUp size={16} />
          </span>
        </div>
      </WindowFrame>
    </div>
  );
}
