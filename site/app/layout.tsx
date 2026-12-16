import type { Metadata, Viewport } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import { ReleaseProvider } from "@/components/ReleaseContext";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { themeBootScript } from "@/components/ThemeToggle";
import { SearchOverlay } from "@/components/demos/Search";
import { fetchReleasesAtBuild } from "@/lib/releases";
import { absoluteUrl, SITE } from "@/lib/site";

const verificationOther: Record<string, string> = {};
if (process.env.NEXT_PUBLIC_NAVER_VERIFICATION) {
  verificationOther["naver-site-verification"] = process.env.NEXT_PUBLIC_NAVER_VERIFICATION;
}

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE.url}/`),
  title: { default: SITE.title, template: `%s | ${SITE.name}` },
  description: SITE.description,
  keywords: [...SITE.keywords],
  applicationName: SITE.name,
  authors: [{ name: SITE.name }],
  alternates: { canonical: absoluteUrl("/") },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    url: absoluteUrl("/"),
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    images: [{ url: absoluteUrl("/og.png"), width: 1200, height: 630, alt: `${SITE.name} — 폴더 구조도와 캐시 정리` }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
    images: [absoluteUrl("/og.png")],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  verification: {
    ...(process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION } : {}),
    ...(Object.keys(verificationOther).length ? { other: verificationOther } : {}),
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b111e" },
  ],
  colorScheme: "light dark",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const releases = await fetchReleasesAtBuild();
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          본문으로 바로 가기
        </a>
        <ReleaseProvider initial={releases}>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <SearchOverlay />
        </ReleaseProvider>
      </body>
    </html>
  );
}
