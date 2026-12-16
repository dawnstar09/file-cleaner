import { readFile } from "node:fs/promises";
import { parseReleases, RELEASES_API, type Release } from "./releases";

/**
 * Build time only (server): the GitHub releases, fetched once while the static pages render.
 * Never throws; without network or token the site still builds and the browser fills in later.
 *
 * RELEASES_FIXTURE=/path/to/releases.json builds from a saved GitHub API answer instead
 * (for checking the site before a release exists).
 */
export async function fetchReleasesAtBuild(): Promise<Release[]> {
  const fixture = process.env.RELEASES_FIXTURE;
  if (fixture) {
    try {
      return parseReleases(JSON.parse(await readFile(fixture, "utf-8")));
    } catch {
      return [];
    }
  }
  try {
    const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
    const token = process.env.GITHUB_TOKEN;
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(RELEASES_API, { headers, cache: "force-cache" });
    if (!res.ok) return [];
    return parseReleases(await res.json());
  } catch {
    return [];
  }
}
