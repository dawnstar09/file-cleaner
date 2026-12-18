"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "@/lib/hooks";
import { asset } from "@/lib/site";
import { WindowFrame } from "./ui";

const SHOTS = [
  {
    id: "tree",
    label: "구조도",
    alt: "트리로 본 프로젝트 구조. 폴더와 파일마다 크기와 수정일, 휴지통 예정·다시 생겨요 같은 표시가 붙어 있어요.",
    caption: "폴더 안을 트리로 펼쳐 봐요. 크기·수정일과 함께, 다시 생기는 캐시와 휴지통 예정 항목이 바로 보여요.",
  },
  {
    id: "map",
    label: "버블 맵",
    alt: "버블 맵. 폴더와 파일이 크기만큼의 원으로 그려져 있어요.",
    caption: "크기만큼 커지는 버블 맵으로 어디가 무거운지 한눈에 찾아요. 폴더를 누르면 안으로 들어가요.",
  },
  {
    id: "review",
    label: "저장 전 확인",
    alt: "이대로 저장할까요? 창. 이름 변경 1개, 휴지통 2개가 저장 전과 후로 나란히 보여요.",
    caption: "구조도에서 바꾼 건 초안으로 남아요. \"이대로 저장할까요?\"에서 전과 후를 확인한 뒤에만 실제 파일이 바뀌어요.",
  },
] as const;

const DURATION = 6000;

export function Showcase() {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hover, setHover] = useState(false);
  const [round, setRound] = useState(0);
  const [sectionRef, inView] = useInView<HTMLDivElement>({ threshold: 0.3, once: false });
  const reduced = useReducedMotion();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });
  const stageRef = useRef<HTMLDivElement>(null);

  const running = auto && inView && !hover && !reduced;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => {
      setActive((a) => (a + 1) % SHOTS.length);
      setRound((r) => r + 1);
    }, DURATION);
    return () => clearTimeout(t);
  }, [running, active, round]);

  const measure = useCallback(() => {
    const el = tabRefs.current[active];
    if (el) setIndicator({ left: el.offsetLeft, width: el.offsetWidth });
  }, [active]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  // The frame tilts up and grows as it scrolls in, like setting a laptop screen upright.
  useEffect(() => {
    if (reduced) return;
    const el = stageRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75)));
      const inner = el.firstElementChild as HTMLElement | null;
      if (inner) inner.style.transform = `rotateX(${(1 - p) * 14}deg) scale(${0.9 + p * 0.1})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reduced]);

  const choose = (i: number) => {
    setActive(i);
    setAuto(false);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowRight" ? 1 : SHOTS.length - 1)) % SHOTS.length;
    choose(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="showcase" ref={sectionRef}>
      <div className="container">
        <div className="tabs-center">
          <div className="tabs" role="tablist" aria-label="앱 화면 보기" onKeyDown={onKey}>
            <span className="tab-indicator" style={{ left: indicator.left, width: indicator.width }} aria-hidden />
            {SHOTS.map((s, i) => (
              <button
                key={s.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                role="tab"
                id={`shot-tab-${s.id}`}
                aria-selected={i === active}
                aria-controls="shot-panel"
                tabIndex={i === active ? 0 : -1}
                className="tab"
                onClick={() => choose(i)}
              >
                {s.label}
                {i === active && (
                  <span
                    key={`${round}-${running}`}
                    className={`tab-progress${running ? " run" : ""}`}
                    style={{ ["--dur" as string]: `${DURATION}ms` }}
                    aria-hidden
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        <div
          className="stage"
          ref={stageRef}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
        >
          <div className="stage-inner">
            <WindowFrame title="File Cleaner — 탐구-프로젝트">
              <div
                className="shot-stack"
                role="tabpanel"
                id="shot-panel"
                aria-labelledby={`shot-tab-${SHOTS[active].id}`}
              >
                {SHOTS.map((s, i) => (
                  <div key={s.id} className={`shot${i === active ? " is-active" : ""}`} aria-hidden={i !== active}>
                    <img
                      className="theme-img-light"
                      src={asset(`/screens/${s.id}-light.png`)}
                      alt={i === active ? s.alt : ""}
                      width={1440}
                      height={900}
                      loading={i === 0 ? "eager" : "lazy"}
                      fetchPriority={i === 0 ? "high" : "auto"}
                    />
                    <img
                      className="theme-img-dark"
                      src={asset(`/screens/${s.id}-dark.png`)}
                      alt={i === active ? s.alt : ""}
                      width={1440}
                      height={900}
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            </WindowFrame>
          </div>
        </div>
        <p className="shot-caption" aria-live="polite">
          {SHOTS[active].caption}
        </p>
      </div>
    </div>
  );
}
