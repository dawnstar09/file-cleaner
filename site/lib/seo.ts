import type { Metadata } from "next";
import { absoluteUrl, SITE } from "./site";

export const OG_IMAGE = {
  url: absoluteUrl("/og.png"),
  width: 1200,
  height: 630,
  alt: `${SITE.name} — 폴더 구조도와 캐시 정리`,
};

export const RSS_PATH = "/updates/rss.xml";
export const RSS_TITLE = `${SITE.name} 업데이트 소식`;

/**
 * Full metadata for one page. Next.js replaces (does not merge) openGraph, twitter and alternates
 * from the layout, so every page builds all of them here: canonical with the base path and a
 * trailing slash, the share image, and the RSS link.
 */
export function pageMetadata({ path, title, description }: { path: string; title?: string; description: string }): Metadata {
  const url = absoluteUrl(path);
  const shareTitle = title ? `${title} | ${SITE.name}` : SITE.title;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical: url,
      types: { "application/rss+xml": [{ url: absoluteUrl(RSS_PATH), title: RSS_TITLE }] },
    },
    openGraph: {
      type: "website",
      locale: "ko_KR",
      siteName: SITE.name,
      url,
      title: shareTitle,
      description,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: [OG_IMAGE.url] },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  };
}
