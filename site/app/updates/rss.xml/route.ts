import { fetchReleasesAtBuild } from "@/lib/releases-build";
import { buildRss } from "@/lib/rss";

// Written once at build time into out/updates/rss.xml (static export).
export const dynamic = "force-static";

export async function GET() {
  const releases = await fetchReleasesAtBuild();
  return new Response(buildRss(releases), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
