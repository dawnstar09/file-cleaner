export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const SITE = {
  name: "File Cleaner",
  englishName: "FileCleaner",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://dawnstar09.github.io/file-cleaner").replace(/\/$/, ""),
  repo: "dawnstar09/file-cleaner",
  title: "File Cleaner — 폴더 구조도와 캐시 정리를 한 번에",
  description:
    "프로젝트 폴더를 읽어 구조도로 보여 주고, 지워도 되는 캐시를 찾아 주는 무료 데스크톱 앱. 구조도에서 옮긴 대로 실제 파일을 정리하고, Claude·ChatGPT와 연결해 활동 요약과 문장 검색까지. Windows 10·11과 macOS 13 이상 지원.",
  keywords: [
    "File Cleaner",
    "파일 클리너",
    "파일클리너",
    "프로젝트 정리",
    "파일 정리 프로그램",
    "폴더 정리",
    "폴더 구조도",
    "캐시 정리",
    "node_modules 삭제",
    "디스크 정리",
    "파일 정리 앱",
    "맥 폴더 정리",
    "윈도우 폴더 정리",
    "Claude 연결",
    "ChatGPT 연결",
    "FileCleaner",
  ],
  requirements: {
    windows: "Windows 10·11 (64비트)",
    mac: "macOS 13 이상 (Apple 실리콘·Intel)",
  },
  /** schema.org operatingSystem */
  operatingSystem: "Windows 10, Windows 11, macOS 13+",
} as const;

export const GITHUB_URL = `https://github.com/${SITE.repo}`;
export const ISSUES_URL = `${GITHUB_URL}/issues`;
export const RELEASES_URL = `${GITHUB_URL}/releases`;
/** Policy pages: 시행일 */
export const LEGAL_EFFECTIVE = "2026-12-16";

/** Prefix a public/ asset path with the deploy base path (next/image and <img> do not add it). */
export function asset(path: string): string {
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Absolute URL on the live site, for metadata, sitemap and JSON-LD. */
export function absoluteUrl(path = "/"): string {
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}
