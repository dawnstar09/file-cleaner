import { SiteLink as Link } from "@/components/SiteLink";
import { asset, GITHUB_URL, ISSUES_URL, RELEASES_URL, SITE } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link href="/" className="brand">
              <img src={asset("/logo.png")} alt="" width={30} height={30} />
              {SITE.name}
            </Link>
            <p>폴더는 한눈에, 정리는 한 번에.</p>
          </div>
          <div>
            <h2>제품</h2>
            <ul>
              <li>
                <Link href="/#features">할 수 있는 일</Link>
              </li>
              <li>
                <Link href="/#download">다운로드</Link>
              </li>
              <li>
                <Link href="/updates/">업데이트 소식</Link>
              </li>
              <li>
                <Link href="/updates/rss.xml">RSS</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2>도움말</h2>
            <ul>
              <li>
                <Link href="/#start">사용 방법</Link>
              </li>
              <li>
                <Link href="/#faq">자주 묻는 질문</Link>
              </li>
              <li>
                <a href={ISSUES_URL} target="_blank" rel="noopener noreferrer">
                  문의·버그 알리기
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h2>정보</h2>
            <ul>
              <li>
                <Link href="/privacy/">개인정보 처리방침</Link>
              </li>
              <li>
                <Link href="/terms/">이용약관</Link>
              </li>
              <li>
                <a href={RELEASES_URL} target="_blank" rel="noopener noreferrer">
                  지난 버전 받기
                </a>
              </li>
              <li>
                <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 {SITE.name}</span>
          <span>Windows는 Microsoft, Mac·macOS는 Apple, Claude는 Anthropic, ChatGPT는 OpenAI의 상표예요.</span>
        </div>
      </div>
    </footer>
  );
}
