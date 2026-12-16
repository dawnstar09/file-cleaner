"use client";

import { GitCommitHorizontal, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { sleep, useInView, useReducedMotion } from "@/lib/hooks";
import { WindowFrame } from "../ui";

type Counts = [add: number, edit: number, del: number, move: number];

interface Period {
  id: string;
  label: string;
  folders: { name: string; c: Counts }[];
  commits: string[];
  summary: string;
}

const PERIODS: Period[] = [
  {
    id: "today",
    label: "오늘",
    folders: [
      { name: "보고서", c: [1, 3, 0, 0] },
      { name: "분석", c: [0, 2, 0, 0] },
      { name: "데이터", c: [0, 0, 0, 1] },
    ],
    commits: ["결과 그래프 색 바꿈"],
    summary:
      "오늘은 탐구보고서.docx를 세 번 고치고 분석 코드 두 개를 손봤어요. 기온 자료는 데이터 폴더로 옮겼어요.",
  },
  {
    id: "week",
    label: "이번 주",
    folders: [
      { name: "보고서", c: [2, 9, 1, 1] },
      { name: "분석", c: [3, 7, 0, 0] },
      { name: "데이터", c: [4, 1, 0, 2] },
      { name: "발표", c: [1, 2, 0, 0] },
    ],
    commits: ["기온 자료 정리", "회귀 분석 추가", "결과 그래프 색 바꿈"],
    summary:
      "이번 주에는 데이터를 정리한 뒤 회귀 분석을 더했어요. 보고서 초안을 아홉 번 고쳤고, 금요일부터 발표 자료를 만들기 시작했어요. 다음엔 발표 자료를 마무리하면 돼요.",
  },
  {
    id: "month",
    label: "이번 달",
    folders: [
      { name: "보고서", c: [6, 24, 3, 4] },
      { name: "분석", c: [8, 19, 2, 1] },
      { name: "데이터", c: [12, 3, 1, 5] },
      { name: "발표", c: [3, 6, 0, 0] },
    ],
    commits: ["프로젝트 시작", "설문 응답 정리", "기온 자료 정리", "회귀 분석 추가", "결과 그래프 색 바꿈"],
    summary:
      "이번 달은 자료 모으기(데이터 12개 추가) → 분석(코드 19번 수정) → 보고서 쓰기 순서로 진행됐어요. 지난주부터는 보고서와 발표 자료에 시간을 가장 많이 썼어요.",
  },
];

const SEG = [
  { label: "추가", color: "var(--csum-1)" },
  { label: "수정", color: "var(--csum-3)" },
  { label: "삭제", color: "var(--csum-5)" },
  { label: "이동", color: "var(--csum-2)" },
];

export function ActivityDemo() {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.35, once: false });
  const reduced = useReducedMotion();
  const [pi, setPi] = useState(1);
  const [grown, setGrown] = useState(false);
  const [typed, setTyped] = useState("");
  const [typing, setTyping] = useState(false);
  const [req, setReq] = useState(0);
  const period = PERIODS[pi];
  const max = Math.max(...period.folders.map((f) => f.c.reduce((a, b) => a + b, 0)));

  useEffect(() => {
    if (!inView) return;
    setGrown(false);
    const t = setTimeout(() => setGrown(true), 60);
    return () => clearTimeout(t);
  }, [inView, pi]);

  // Summaries type themselves out a moment after the bars settle, or right away on [AI로 요약하기].
  useEffect(() => {
    if (!inView) return;
    let on = true;
    setTyped("");
    setTyping(false);
    (async () => {
      await sleep(req > 0 ? 250 : 1400);
      if (!on) return;
      if (reduced) {
        setTyped(period.summary);
        return;
      }
      setTyping(true);
      const chars = Array.from(period.summary);
      for (let i = 1; i <= chars.length && on; i++) {
        setTyped(chars.slice(0, i).join(""));
        await sleep(22);
      }
      if (on) setTyping(false);
    })();
    return () => {
      on = false;
    };
  }, [inView, pi, req, reduced, period.summary]);

  return (
    <div className="demo" ref={ref}>
      <WindowFrame title="File Cleaner — 활동 요약" bodyClassName="activity-demo">
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div className="seg" role="group" aria-label="기간">
            {PERIODS.map((p, i) => (
              <button key={p.id} type="button" aria-pressed={i === pi} onClick={() => setPi(i)}>
                {p.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginLeft: "auto" }}
            onClick={() => setReq((r) => r + 1)}
          >
            <Sparkles size={15} aria-hidden />
            AI로 요약하기
          </button>
        </div>

        <div>
          <div style={{ fontSize: "0.78rem", color: "var(--muted)", marginBottom: 10 }}>이 기간에 바뀐 것 · 폴더별</div>
          <div className="act-rows">
            {period.folders.map((f) => {
              const total = f.c.reduce((a, b) => a + b, 0);
              return (
                <div className="act-row" key={f.name}>
                  <span className="label">{f.name}</span>
                  <span className="act-bar" role="img" aria-label={`${f.name}: ${SEG.map((s, i) => `${s.label} ${f.c[i]}`).join(", ")}`}>
                    {f.c.map((n, i) => (
                      <span
                        key={SEG[i].label}
                        style={{
                          width: grown ? `${(n / max) * 100}%` : "0%",
                          background: SEG[i].color,
                          transitionDelay: `${i * 90}ms`,
                        }}
                      />
                    ))}
                  </span>
                  <span className="count">{total}건</span>
                </div>
              );
            })}
          </div>
          <div className="legend" style={{ marginTop: 10 }} aria-hidden>
            {SEG.map((s) => (
              <span key={s.label}>
                <i style={{ background: s.color }} />
                {s.label}
              </span>
            ))}
          </div>
        </div>

        <ul className="commits" aria-label="git 커밋">
          {period.commits.slice(-3).map((c) => (
            <li key={c}>
              <GitCommitHorizontal size={15} aria-hidden style={{ color: "var(--muted)", flex: "none" }} />
              <span>{c}</span>
            </li>
          ))}
        </ul>

        <div className="ai-summary" aria-live="polite">
          <div className="who">
            <Sparkles size={14} aria-hidden />
            AI 요약 · 파일 이름·크기·날짜만 보냈어요
          </div>
          <span className={typing ? "caret" : ""}>{typed || (typing ? "" : " ")}</span>
        </div>
      </WindowFrame>
    </div>
  );
}
