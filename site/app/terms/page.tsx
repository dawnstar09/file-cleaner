import { pageMetadata } from "@/lib/seo";
import { formatDate } from "@/lib/releases";
import { SiteLink as Link } from "@/components/SiteLink";
import { GITHUB_URL, ISSUES_URL, LEGAL_EFFECTIVE, SITE } from "@/lib/site";

export const metadata = pageMetadata({
  path: "/terms/",
  title: "이용약관",
  description: `무료 폴더 정리 앱 '${SITE.name}'의 이용약관이에요. 무료로 설치해 쓸 수 있고, 있는 그대로 제공되며, 수정한 실행 파일은 다시 배포할 수 없어요.`,
});

export default function TermsPage() {
  return (
    <div className="container">
      <header className="page-hero">
        <h1>이용약관</h1>
        <p>
          시행일: <time dateTime={LEGAL_EFFECTIVE}>{formatDate(`${LEGAL_EFFECTIVE}T12:00:00+09:00`)}</time>
        </p>
      </header>
      <div className="prose">
        <h2 id="t1">1. 적용</h2>
        <p>
          이 약관은 {SITE.name}(이하 &lsquo;앱&rsquo;)의 설치 파일·실행 파일과 이 사이트를 이용할 때 적용돼요. 앱을 설치하거나
          쓰면 이 약관에 동의한 것으로 봐요.{" "}
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
            GitHub 저장소
          </a>
          의 코드나 문서에 따로 라이선스가 적혀 있으면, 그 부분은 그 라이선스를 먼저 따라요.
        </p>

        <h2 id="t2">2. 무료로 쓸 수 있어요</h2>
        <p>
          누구나 앱을 <strong>무료로</strong> 내려받아 개인·학교·회사 등 목적에 관계없이 원하는 만큼의 컴퓨터에 설치하고 쓸 수
          있어요. 사용료, 광고, 계정이 없어요.
        </p>

        <h2 id="t3">3. 하지 말아 주세요</h2>
        <ul>
          <li>
            앱의 실행 파일·설치 파일을 <strong>수정하거나 다시 묶어 배포</strong>하는 일
          </li>
          <li>앱을 유료로 팔거나, 이 앱인 것처럼 꾸민 다른 프로그램을 배포하는 일</li>
          <li>앱을 써서 다른 사람의 컴퓨터나 파일에 허락 없이 손대는 일</li>
        </ul>
        <p>
          앱을 알리고 싶다면 파일 대신 이 사이트 주소를 공유해 주세요. 그래야 받는 사람도 서명을 확인한 최신 업데이트를 받을 수
          있어요.
        </p>

        <h2 id="t4">4. 보증하지 않아요</h2>
        <p>
          앱은 <strong>있는 그대로</strong> 제공돼요. 휴지통으로 먼저 보내기, 덮어쓰지 않기, 저장 전 사전 검사, 되돌리기 같은 안전
          장치를 두었지만, 모든 컴퓨터와 상황에서 오류나 데이터 손실이 없다고 보장하지는 않아요. 중요한 파일은 따로 백업해 두세요.
        </p>

        <h2 id="t5">5. 책임의 한계</h2>
        <p>
          법이 허용하는 범위에서, 개발자는 앱이나 이 사이트를 쓰면서 생긴 직접·간접 손해(파일 손실, 업무 중단 등)에 책임을 지지
          않아요. 다만 개발자의 고의나 중대한 과실로 생긴 손해는 예외예요.
        </p>

        <h2 id="t6">6. 다른 회사 서비스</h2>
        <p>
          AI 기능(Anthropic, OpenAI, Google, Ollama 등)과 업데이트·다운로드(GitHub)는 각 회사의 서비스예요. 그 이용에는 각 회사의
          약관과 요금이 적용되고, API 사용료는 사용자가 내요. 앱은 이 회사들과 제휴하거나 보증받은 앱이 아니에요.
        </p>

        <h2 id="t7">7. 상표</h2>
        <p>
          Windows는 Microsoft Corporation, Mac·macOS는 Apple Inc., Claude는 Anthropic, ChatGPT·Codex는 OpenAI, Gemini는 Google
          LLC의 상표예요. 이 사이트와 앱에서는 함께 쓸 수 있는 대상을 알리려고만 이름을 써요.
        </p>

        <h2 id="t8">8. 바뀔 때</h2>
        <p>
          앱의 기능은 업데이트로 바뀔 수 있어요. 이 약관이 바뀌면 이 페이지에 새 시행일과 함께 알리고, 바뀐 약관은 그 뒤에 쓰는
          버전부터 적용돼요.
        </p>

        <h2 id="t9">9. 준거법</h2>
        <p>이 약관은 대한민국 법을 따라요.</p>

        <h2 id="t10">10. 문의</h2>
        <p>
          약관에 대한 문의는{" "}
          <a href={ISSUES_URL} target="_blank" rel="noopener noreferrer">
            GitHub 문의 게시판(Issues)
          </a>
          에 남겨 주세요. <Link href="/privacy/">개인정보 처리방침</Link>도 함께 확인해 주세요.
        </p>
      </div>
    </div>
  );
}
