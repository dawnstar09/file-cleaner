import type { Metadata, Viewport } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import { ReleaseProvider } from "@/components/ReleaseContext";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { themeBootScript } from "@/components/ThemeToggle";
import { SearchOverlay } from "@/components/demos/Search";
import { fetchReleasesAtBuild } from "@/lib/releases-build";
import { SITE } from "@/lib/site";

// Search console ownership codes, from the repository variables GOOGLE_SITE_VERIFICATION and
// NAVER_SITE_VERIFICATION (see .github/workflows/pages.yml). Left out when empty.
// 저장소 변수가 비어 있으면 Google Search Console(URL 접두어 https://dawnstar09.github.io/file-cleaner/)에서 받은 값을 쓴다.
const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION?.trim() || "iErarKKLJoHFXH8gBV9iTlrvuc2qwaFgeM3rwZJIYL0";
const naverVerification = process.env.NEXT_PUBLIC_NAVER_VERIFICATION?.trim();

// Canonical, Open Graph, Twitter and the RSS link are set per page (lib/seo.ts), so the 404
// page does not claim to be the home page.
export const metadata: Metadata = {
  metadataBase: new URL(`${SITE.url}/`),
  title: { default: SITE.title, template: `%s | ${SITE.name}` },
  description: SITE.description,
  keywords: [...SITE.keywords],
  applicationName: SITE.name,
  authors: [{ name: SITE.name }],
  verification: {
    ...(googleVerification ? { google: googleVerification } : {}),
    ...(naverVerification ? { other: { "naver-site-verification": naverVerification } } : {}),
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
