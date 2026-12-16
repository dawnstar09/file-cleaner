import { SITE } from "./site";

export type Platform = "windows" | "mac";
export type Arch = "x64" | "arm64" | "universal" | "unknown";

export interface Download {
  platform: Platform;
  arch: Arch;
  name: string;
  url: string;
  size: number;
  sha256?: string;
}

export interface Release {
  version: string;
  tag: string;
  title: string;
  date: string;
  notes: string;
  url: string;
  prerelease: boolean;
  downloads: Download[];
}

/** Newest release that carries an installer for each platform (they can differ, e.g. a Mac-only fix). */
export interface LatestDownloads {
  windows?: { release: Release; files: Download[] };
  mac?: { release: Release; files: Download[] };
}

interface GhAsset {
  name: string;
  size: number;
  browser_download_url: string;
  digest?: string | null;
}

interface GhRelease {
  tag_name: string;
  name: string | null;
  body: string | null;
  draft: boolean;
  prerelease: boolean;
  published_at: string | null;
  created_at: string;
  html_url: string;
  assets: GhAsset[];
}

export const RELEASES_API = `https://api.github.com/repos/${SITE.repo}/releases?per_page=30`;

/**
 * Installers only. Everything else a release carries is skipped: updater payloads (.app.tar.gz),
 * signatures (.sig), latest.json and SHA256SUMS.txt.
 */
function classify(asset: GhAsset): Download | null {
  const name = asset.name;
  const lower = name.toLowerCase();
  if (lower.endsWith(".sig") || lower.endsWith(".json") || lower.endsWith(".tar.gz") || lower.endsWith(".txt")) return null;

  let platform: Platform | null = null;
  if (/\.(exe|msi)$/.test(lower)) platform = "windows";
  else if (/\.(dmg|pkg)$/.test(lower)) platform = "mac";
  if (!platform) return null;

  let arch: Arch = "unknown";
  if (/universal/.test(lower)) arch = "universal";
  else if (/(aarch64|arm64|apple[-_ ]?silicon)/.test(lower)) arch = "arm64";
  else if (/(x64|x86_64|amd64|intel)/.test(lower)) arch = "x64";

  const sha256 = asset.digest?.startsWith("sha256:") ? asset.digest.slice(7) : undefined;
  return { platform, arch, name, url: asset.browser_download_url, size: asset.size, sha256 };
}

/** 1.0.0까지의 앱 이름. 그때 올린 릴리스 제목·노트도 지금 이름으로 보여 준다 ("[프로젝트 정리]" 같은 단추 이름은 그대로). */
const LEGACY_NAME = /프로젝트 정리(?!\])/g;
const rename = (text: string) => text.replace(LEGACY_NAME, SITE.name);

function normalize(gh: GhRelease): Release {
  const version = gh.tag_name.replace(/^v/i, "");
  return {
    version,
    tag: gh.tag_name,
    title: rename(gh.name?.trim() || `${SITE.name} ${version}`),
    date: gh.published_at ?? gh.created_at,
    notes: rename(gh.body ?? ""),
    url: gh.html_url,
    prerelease: gh.prerelease,
    downloads: gh.assets.map(classify).filter((d): d is Download => d !== null),
  };
}

export function parseReleases(json: unknown): Release[] {
  if (!Array.isArray(json)) return [];
  return (json as GhRelease[])
    .filter((r) => r && !r.draft && typeof r.tag_name === "string")
    .map(normalize)
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

/** Compares "1.0.10" and "1.0.9" by number (a leading v and -suffixes are ignored). */
export function compareVersions(a: string, b: string): number {
  const parts = (v: string) =>
    v
      .replace(/^v/i, "")
      .split(/[.+-]/)
      .slice(0, 3)
      .map((n) => Number.parseInt(n, 10) || 0);
  const x = parts(a);
  const y = parts(b);
  for (let i = 0; i < 3; i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

export function pickLatest(releases: Release[]): LatestDownloads {
  const out: LatestDownloads = {};
  for (const platform of ["windows", "mac"] as const) {
    const release = releases.find((r) => !r.prerelease && r.downloads.some((d) => d.platform === platform));
    if (release) out[platform] = { release, files: release.downloads.filter((d) => d.platform === platform) };
  }
  return out;
}

/** The file the big button should hand out: universal > Apple silicon > the rest on Mac, x64 setup on Windows. */
export function primaryFile(files: Download[]): Download | undefined {
  const rank: Record<Arch, number> = { universal: 0, arm64: 1, x64: 2, unknown: 3 };
  return [...files].sort((a, b) => {
    const r = rank[a.arch] - rank[b.arch];
    if (r !== 0) return r;
    // Prefer a setup installer over a bare msi on Windows.
    return Number(!/setup/i.test(a.name)) - Number(!/setup/i.test(b.name));
  })[0];
}

const CACHE_KEY = "fc-releases-v1";
const CACHE_MS = 10 * 60 * 1000;

/** In the browser: refresh so a release published after the last site build still shows up. */
export async function fetchReleasesInBrowser(): Promise<Release[] | null> {
  try {
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (cached) {
      const { at, data } = JSON.parse(cached) as { at: number; data: Release[] };
      if (Date.now() - at < CACHE_MS) return data;
    }
  } catch {
    /* storage blocked: fall through to network */
  }
  try {
    const res = await fetch(RELEASES_API, { headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) return null;
    const data = parseReleases(await res.json());
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data }));
    } catch {
      /* ignore */
    }
    return data;
  } catch {
    return null;
  }
}

export function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  return `${Math.max(1, Math.round(bytes / 1024))}KB`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
}

export function fileKind(name: string): string {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return ext;
}

export function archLabel(d: Download): string {
  if (d.platform === "mac") {
    if (d.arch === "universal") return "Apple 실리콘·Intel 공용";
    if (d.arch === "arm64") return "Apple 실리콘(M 칩)";
    if (d.arch === "x64") return "Intel 칩";
    return "Mac";
  }
  return d.arch === "arm64" ? "ARM" : "64비트";
}
