import { mergeUpdates, versionAnchor, type UpdateItem } from "./changelog";
import type { Release } from "./releases";
import { RSS_PATH, RSS_TITLE } from "./seo";
import { absoluteUrl, SITE } from "./site";

const xml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

/** Release notes (GitHub Markdown) → small HTML for feed readers: headings, lists, tables, links, bold, code. */
function notesHtml(md: string): string {
  const inline = (t: string) =>
    xml(t)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>');
  const cells = (line: string) =>
    line
      .trim()
      .replace(/^\||\|$/g, "")
      .split("|")
      .map((c) => c.trim());
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out: string[] = [];
  for (let i = 0; i < lines.length; ) {
    const line = lines[i];
    const h = /^#{1,6}\s+(.*)$/.exec(line);
    if (!line.trim() || /^---+$/.test(line.trim())) {
      i++;
    } else if (h) {
      out.push(`<h3>${inline(h[1])}</h3>`);
      i++;
    } else if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, ""));
      const tag = ordered ? "ol" : "ul";
      out.push(`<${tag}>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</${tag}>`);
    } else if (line.trim().startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        if (!/^\s*\|?\s*:?-{3,}/.test(lines[i])) rows.push(cells(lines[i]));
        i++;
      }
      out.push(`<table>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</table>`);
    } else {
      const para: string[] = [];
      while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|\s*([-*]|\d+\.)\s+|\s*\|)/.test(lines[i])) para.push(lines[i++].trim());
      out.push(`<p>${inline(para.join(" "))}</p>`);
    }
  }
  return out.join("");
}

function itemHtml(u: UpdateItem): string {
  const body = u.items.length > 0 ? `<ul>${u.items.map((t) => `<li>${xml(t)}</li>`).join("")}</ul>` : notesHtml(u.notes);
  const files =
    u.downloads.length > 0
      ? `<p>${u.downloads.map((d) => `<a href="${xml(d.url)}">${xml(d.name)}</a>`).join(" · ")}</p>`
      : "";
  return body + files;
}

/** RSS 2.0 of the updates page: the same versions, newest first. */
export function buildRss(releases: Release[]): string {
  const updates = mergeUpdates(releases);
  const pageUrl = absoluteUrl("/updates/");
  const date = (iso: string) => new Date(iso).toUTCString();
  const items = updates
    .map((u) => {
      const link = `${pageUrl}#${versionAnchor(u.version)}`;
      const label = u.test ? `${u.version} (공개 전 시험판)` : u.version;
      return `    <item>
      <title>${xml(`${SITE.name} ${label} — ${u.headline}`)}</title>
      <link>${xml(link)}</link>
      <guid isPermaLink="true">${xml(link)}</guid>
      <pubDate>${date(u.date)}</pubDate>
      <description>${xml(itemHtml(u))}</description>
    </item>`;
    })
    .join("\n");
  const newest = updates[0];
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(RSS_TITLE)}</title>
    <link>${xml(pageUrl)}</link>
    <atom:link href="${xml(absoluteUrl(RSS_PATH))}" rel="self" type="application/rss+xml"/>
    <description>${xml(`${SITE.name}(폴더 구조도와 캐시 정리를 한 번에 하는 무료 앱)의 새 버전과 바뀐 점`)}</description>
    <language>ko</language>
${newest ? `    <lastBuildDate>${date(newest.date)}</lastBuildDate>\n` : ""}    <image>
      <url>${xml(absoluteUrl("/logo.png"))}</url>
      <title>${xml(RSS_TITLE)}</title>
      <link>${xml(pageUrl)}</link>
    </image>
${items}
  </channel>
</rss>
`;
}
