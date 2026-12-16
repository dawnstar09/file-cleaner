import { compareVersions, type Download, type Release } from "./releases";

/**
 * Hand-written notes for each version, newest first. The updates page, the RSS feed and the
 * badge above the headline read this together with the GitHub releases: a version published
 * on GitHub shows its release notes and files, a version only listed here still shows up
 * (e.g. while the release build is running). Add the next version at the top.
 */
export interface HistoryEntry {
  version: string;
  /** Release day in Korea, YYYY-MM-DD. */
  date: string;
  headline: string;
  items: string[];
  /** Test builds shared before the public launch. */
  test?: boolean;
}

export const HISTORY: HistoryEntry[] = [
  {
    version: "1.0.0",
    date: "2026-12-16",
    headline: "첫 정식 출시",
    items: [
      "Windows 10·11(64비트)과 macOS 13 이상(Apple 실리콘·Intel 모두)에서 써요.",
      "자동 업데이트: 새 버전이 나오면 앱 위쪽에 \"새 버전이 나왔어요\" 알림이 떠요. [지금 업데이트]를 누르고 다시 시작하면 적용돼요. 설정 › 업데이트에서 직접 확인하거나 자동 확인을 끌 수 있어요.",
      "검색 단축키는 Windows에서 Ctrl+Alt+Space, macOS에서 ⇧⌘Space예요. 설정에서 바꿀 수 있어요.",
      "구조도, 안전한 저장과 되돌리기, 캐시 정리, 휴지통 보기, 자동 정리, 활동 요약과 AI 연결, 단축키 검색을 모두 담았어요.",
      "0.3.x 시험판을 쓰던 Windows에서는 1.0.0을 그대로 위에 설치하면 돼요. 설정과 기록은 그대로 남아요.",
    ],
  },
  {
    version: "0.3.2",
    date: "2026-12-16",
    test: true,
    headline: "더 빠른 휴지통 보내기, 휴지통 보기, 자동 정리",
    items: [
      "같은 드라이브의 항목을 256개씩 묶어 휴지통으로 보내요. 1,000개가 넘어도 한 번에 끝나요.",
      "venv처럼 휴지통에 못 넣는 항목은 확인을 한 번 더 받은 뒤 바로 지울 수 있어요. 안에 .git 폴더가 있으면 지우지 않아요.",
      "왼쪽 메뉴 [휴지통]에서 이 앱이 보낸 파일을 찾아 되살릴 수 있어요.",
      "설정 › 자동 정리: 프로젝트마다 매일·매주·매달 캐시를 휴지통으로 보내요. 기록에서 되돌릴 수 있어요.",
      "새 화면: 왼쪽 메뉴, 크기·수정일 칸, 파일 종류 색, 선택한 파일·정리 후보 카드, 다크 모드.",
    ],
  },
  {
    version: "0.3.1",
    date: "2026-12-16",
    test: true,
    headline: "진행 상황 표시, 내 PC에 깔린 AI 쓰기",
    items: [
      "디스크 확인과 휴지통 보내기에 진행 숫자·막대·멈추기 단추가 생겼어요.",
      "지우지 못한 항목은 이름과 이유를 알려 줘요.",
      "Claude Code, Codex CLI, Gemini CLI, Ollama가 깔려 있으면 API 키 없이 활동 요약과 문장 검색에 쓸 수 있어요.",
    ],
  },
  {
    version: "0.3.0",
    date: "2026-12-16",
    test: true,
    headline: "AI 연결, 활동 요약, 단축키 검색",
    items: [
      "Claude 데스크톱 앱에서 내 프로젝트 구조를 물어볼 수 있어요. ChatGPT 데스크톱 앱용 설정 글도 복사해 드려요.",
      "[프로젝트 정리] 단추: 고른 기간에 폴더별로 무엇이 추가·수정·삭제·이동됐는지 보고, AI로 요약해요.",
      "검색 단축키를 누르면 어디서든 검색 창이 떠요. 이름으로 바로, Enter를 누르면 문장으로도 찾아요.",
      "버블 맵을 새로 만들고, 정리 후보를 종류별 요약으로 보여 줘요.",
    ],
  },
  {
    version: "0.2.0",
    date: "2026-12-15",
    test: true,
    headline: "첫 시험판",
    items: [
      "폴더를 읽어 구조도를 그리고, 구조를 바꾼 뒤 \"이대로 저장할까요?\"를 거쳐 실제 파일을 옮겨요.",
      "node_modules, __pycache__, build 같은 캐시를 찾아 정리 후보로 보여 줘요.",
    ],
  },
];

/** One version as the updates page and the RSS feed show it. */
export interface UpdateItem {
  version: string;
  /** ISO date-time. */
  date: string;
  headline: string;
  /** Hand-written items (when known). */
  items: string[];
  /** GitHub release notes in Markdown (when published). */
  notes: string;
  test: boolean;
  prerelease: boolean;
  downloads: Download[];
  /** GitHub release page (when published). */
  url?: string;
}

/** Anchor on the updates page: 1.0.0 → v1-0-0 */
export const versionAnchor = (version: string) => `v${version.replace(/[^0-9A-Za-z]+/g, "-")}`;

/** Noon in Korea that day, so the date reads the same in every time zone near Korea. */
const kstDate = (day: string) => `${day}T12:00:00+09:00`;

/**
 * GitHub releases first, hand-written history for versions GitHub does not have, newest first.
 * When the release notes start with the same heading as the headline, that line is dropped.
 */
export function mergeUpdates(releases: Release[]): UpdateItem[] {
  const out: UpdateItem[] = [];
  const published = new Set<string>();
  for (const r of releases) {
    const known = HISTORY.find((h) => h.version === r.version);
    const headline = known?.headline ?? r.title;
    let notes = r.notes.replace(/\r\n/g, "\n").trim();
    const first = /^#{1,4}\s+(.+)\n?/.exec(notes);
    if (first && first[1].trim() === headline) notes = notes.slice(first[0].length).trim();
    published.add(r.version);
    out.push({
      version: r.version,
      date: r.date,
      headline,
      items: known?.items ?? [],
      notes,
      test: false,
      prerelease: r.prerelease,
      downloads: r.downloads,
      url: r.url,
    });
  }
  for (const h of HISTORY) {
    if (published.has(h.version)) continue;
    out.push({
      version: h.version,
      date: kstDate(h.date),
      headline: h.headline,
      items: h.items,
      notes: "",
      test: Boolean(h.test),
      prerelease: false,
      downloads: [],
    });
  }
  return out.sort((a, b) => compareVersions(b.version, a.version) || Date.parse(b.date) - Date.parse(a.date));
}

/** Newest public version: a published GitHub release or a hand-written entry (not a test build). */
export function newestVersion(releases: Release[]): UpdateItem | undefined {
  return mergeUpdates(releases).find((u) => !u.test && !u.prerelease);
}
