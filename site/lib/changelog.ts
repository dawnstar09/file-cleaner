/**
 * Versions made before the public launch (shared only as test builds).
 * Releases published on GitHub are shown above these automatically.
 */
export interface HistoryEntry {
  version: string;
  date: string;
  headline: string;
  items: string[];
}

export const HISTORY: HistoryEntry[] = [
  {
    version: "0.3.2",
    date: "2026-12-16",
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
    headline: "첫 시험판",
    items: [
      "폴더를 읽어 구조도를 그리고, 구조를 바꾼 뒤 \"이대로 저장할까요?\"를 거쳐 실제 파일을 옮겨요.",
      "node_modules, __pycache__, build 같은 캐시를 찾아 정리 후보로 보여 줘요.",
    ],
  },
];
