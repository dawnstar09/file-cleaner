import type { Metadata } from "next";
import { UpdatesList } from "@/components/UpdatesList";
import { absoluteUrl, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "업데이트 소식",
  description: `${SITE.name}의 새 버전과 바뀐 점을 모아 봤어요.`,
  alternates: { canonical: absoluteUrl("/updates/") },
  openGraph: { url: absoluteUrl("/updates/"), title: `업데이트 소식 | ${SITE.name}` },
};

export default function UpdatesPage() {
  return (
    <div className="container">
      <header className="page-hero">
        <h1>업데이트 소식</h1>
        <p>새 버전이 나올 때마다 바뀐 점을 여기에 적어 둬요. 앱에서도 새 버전을 먼저 알려 드려요.</p>
      </header>
      <UpdatesList />
    </div>
  );
}
