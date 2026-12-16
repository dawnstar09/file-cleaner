import { Rss } from "lucide-react";
import { UpdatesList } from "@/components/UpdatesList";
import { pageMetadata, RSS_PATH } from "@/lib/seo";
import { asset, SITE } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/updates/",
  title: "업데이트 소식",
  description: `${SITE.name}(무료 폴더 정리 앱)의 버전별 업데이트 소식이에요. 새 기능과 고친 점을 버전마다 적어 두고, RSS로도 받아 볼 수 있어요.`,
});

export default function UpdatesPage() {
  return (
    <div className="container">
      <header className="page-hero">
        <h1>업데이트 소식</h1>
        <p>새 버전이 나올 때마다 바뀐 점을 여기에 적어 둬요. 앱에서도 새 버전을 먼저 알려 드려요.</p>
        <p className="page-hero-links">
          <a className="text-link" href={asset(RSS_PATH)}>
            <Rss size={16} aria-hidden />
            RSS로 받아 보기
          </a>
        </p>
      </header>
      <UpdatesList />
    </div>
  );
}
