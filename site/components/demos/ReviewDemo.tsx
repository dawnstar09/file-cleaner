"use client";

import { ArrowRight, CheckCircle2, FolderInput, PencilLine, Save, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { sleep, useInView, useReducedMotion } from "@/lib/hooks";
import { useVisitorOS } from "@/lib/platform";
import { Keys, WindowFrame } from "../ui";

const CHANGES = [
  {
    icon: PencilLine,
    kind: "이름 변경",
    from: "최종보고서_수정본.docx",
    to: "탐구보고서.docx",
    where: "탐구-프로젝트 › 보고서",
  },
  {
    icon: FolderInput,
    kind: "이동",
    from: "기온_2015-2025.csv",
    to: "데이터",
    where: "탐구-프로젝트 → 탐구-프로젝트 › 데이터",
  },
  {
    icon: Trash2,
    kind: "휴지통",
    from: "build",
    to: "",
    where: "8.4 MB · 휴지통을 비우기 전까지 되살릴 수 있어요",
  },
];

type Phase = "draft" | "saving" | "saved" | "undoing";

export function ReviewDemo() {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.4, once: false });
  const reduced = useReducedMotion();
  const mac = useVisitorOS() === "mac";
  const [phase, setPhase] = useState<Phase>("draft");
  const [progress, setProgress] = useState<number[]>(CHANGES.map(() => 0));
  const [note, setNote] = useState("");
  const touched = useRef(false);
  const busy = useRef(false);

  const save = async () => {
    if (busy.current || phase !== "draft") return;
    busy.current = true;
    setNote("");
    setPhase("saving");
    for (let i = 0; i < CHANGES.length; i++) {
      setProgress((p) => p.map((v, j) => (j === i ? 100 : v)));
      await sleep(reduced ? 0 : 520);
    }
    setPhase("saved");
    busy.current = false;
  };

  const undo = async () => {
    if (busy.current) return;
    busy.current = true;
    setPhase("undoing");
    for (let i = CHANGES.length - 1; i >= 0; i--) {
      setProgress((p) => p.map((v, j) => (j === i ? 0 : v)));
      await sleep(reduced ? 0 : 260);
    }
    setPhase("draft");
    setNote("되돌렸어요. 파일이 저장 전 모습으로 돌아갔어요.");
    busy.current = false;
  };

  // Plays itself once in a while if nobody clicks, so the panel is never static.
  useEffect(() => {
    if (!inView || reduced || touched.current) return;
    const t = setTimeout(
      () => {
        if (touched.current) return;
        if (phase === "draft") save();
        else if (phase === "saved") undo();
      },
      phase === "saved" ? 5200 : 3200,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, phase, reduced]);

  const userSave = () => {
    touched.current = true;
    save();
  };
  const userUndo = () => {
    touched.current = true;
    undo();
  };

  return (
    <div
      className="demo"
      ref={ref}
      onKeyDown={(e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
          e.preventDefault();
          userSave();
        }
      }}
    >
      <WindowFrame title="이대로 저장할까요?" bodyClassName="review-demo">
        <h4>{phase === "saved" ? "저장했어요" : "이대로 저장할까요?"}</h4>
        <p className="review-sum">
          파일 <strong>3개</strong>가 실제로 바뀌어요. 이동 1 · 이름 변경 1 · 휴지통 1. 저장한 뒤에도 [저장 기록]에서 되돌릴 수
          있어요.
        </p>
        <ul className="change-list">
          {CHANGES.map((c, i) => {
            const isDone = progress[i] === 100 && (phase === "saved" || phase === "saving");
            const Icon = c.icon;
            return (
              <li
                key={c.kind}
                className={`change${isDone ? " done" : ""}`}
                style={{ ["--p" as string]: `${progress[i]}%` }}
              >
                {isDone ? <CheckCircle2 size={18} className="check-icon" aria-label="완료" /> : <Icon size={17} aria-hidden style={{ color: "var(--pending-ink)" }} />}
                <span className="what">
                  <strong>
                    {c.kind === "이름 변경" ? (
                      <>
                        <span className={isDone ? "strike" : ""}>{c.from}</span>
                        <ArrowRight size={13} className="arrow" aria-hidden style={{ verticalAlign: -2 }} />
                        {c.to}
                      </>
                    ) : c.kind === "이동" ? (
                      <>
                        {c.from}
                        <ArrowRight size={13} className="arrow" aria-hidden style={{ verticalAlign: -2 }} />
                        {c.to} 폴더로
                      </>
                    ) : (
                      <span className={isDone ? "strike" : ""}>{c.from}</span>
                    )}
                  </strong>
                  <small>{c.where}</small>
                </span>
                <span className={`chip ${isDone ? "chip-pass" : "chip-pending"}`}>{isDone ? "바뀜" : `${c.kind} 예정`}</span>
              </li>
            );
          })}
        </ul>
        {phase === "saved" ? (
          <div className="toast" role="status">
            <CheckCircle2 size={17} aria-hidden />
            3개를 바꿨어요. 기록에 남겨 두었어요.
            <button type="button" onClick={userUndo}>
              되돌리기
            </button>
          </div>
        ) : (
          <div className="review-actions">
            <button
              type="button"
              className={`btn btn-primary${phase === "draft" && inView && !touched.current ? " pulse" : ""}`}
              onClick={userSave}
              disabled={phase !== "draft"}
            >
              <Save size={16} aria-hidden />
              {phase === "saving" ? "저장하는 중…" : phase === "undoing" ? "되돌리는 중…" : "저장하기"}
            </button>
            <button
              type="button"
              className="btn btn-outline"
              disabled={phase !== "draft"}
              onClick={() => {
                touched.current = true;
                setNote("초안은 그대로 남아요. 구조도에서 계속 고친 뒤 다시 검토하면 돼요.");
              }}
            >
              계속 편집
            </button>
            <span className="hint">
              <Keys keys={mac ? ["⌘", "Enter"] : ["Ctrl", "Enter"]} mac={mac} />로도 저장해요
            </span>
          </div>
        )}
        <p className="review-sum" aria-live="polite" style={{ minHeight: "1.4em", margin: 0 }}>
          {note}
        </p>
      </WindowFrame>
    </div>
  );
}
