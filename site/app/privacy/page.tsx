import { SiteLink as Link } from "@/components/SiteLink";
import { formatDate } from "@/lib/releases";
import { pageMetadata } from "@/lib/seo";
import { ISSUES_URL, LEGAL_EFFECTIVE, SITE } from "@/lib/site";

const GITHUB_PRIVACY = "https://docs.github.com/ko/site-policy/privacy-policies/github-general-privacy-statement";

export const metadata = pageMetadata({
  path: "/privacy/",
  title: "개인정보 처리방침",
  description: `${SITE.name}는 계정이 없고 앱에 사용 통계·분석 도구가 없어요. 업데이트 확인, 직접 켜는 AI 기능, API 키 보관, 이 사이트에서 어떤 정보가 어디로 가는지 알려 드려요.`,
});

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function PrivacyPage() {
  return (
    <div className="container">
      <header className="page-hero">
        <h1>개인정보 처리방침</h1>
        <p>
          시행일: <time dateTime={LEGAL_EFFECTIVE}>{formatDate(`${LEGAL_EFFECTIVE}T12:00:00+09:00`)}</time>
        </p>
      </header>
      <div className="prose">
        <div className="prose-summary">
          <h2 id="summary">한눈에 보기</h2>
          <ul>
            <li>회원 가입과 계정이 없어요. 이름·이메일·전화번호 같은 개인정보를 받지 않아요.</li>
            <li>앱에는 사용 통계·분석·광고 도구가 없어요. 개발자는 내 파일이나 사용 기록을 받지 않아요.</li>
            <li>
              앱이 인터넷에 연결하는 건 <strong>새 버전 확인(GitHub)</strong>과 내가 직접 켠 <strong>AI 기능</strong>뿐이에요.
            </li>
            <li>
              AI 기능은 보낼 내용을 먼저 보여 주고 승인을 받은 뒤에만, 파일 이름·경로·크기·날짜를 내가 고른 곳으로 보내요. 파일
              내용은 보내지 않아요.
            </li>
          </ul>
        </div>

        <p>
          {SITE.name}(이하 &lsquo;앱&rsquo;)과 이 사이트는 「개인정보 보호법」 등 관련 법령을 지키며, 아래와 같이 정보를 다뤄요.
        </p>

        <h2 id="p1">1. 앱이 다루는 정보와 보관 위치</h2>
        <ul>
          <li>
            앱은 내가 고른 폴더 안 파일·폴더의 이름, 경로, 크기, 수정 날짜를 읽어 구조도를 그려요. 정리 초안, 작업 기록, 설정도
            다뤄요.
          </li>
          <li>이 정보는 모두 내 컴퓨터 안에만 저장되고, 개발자에게 보내지 않아요.</li>
          <li>파일을 옮길 때의 내용 확인, 활동 요약을 위한 git 기록 읽기도 모두 내 컴퓨터 안에서만 해요.</li>
        </ul>

        <h2 id="p2">2. 새 버전 확인과 업데이트</h2>
        <ul>
          <li>
            앱을 켤 때 새 버전이 있는지 GitHub(github.com)에 물어봐요. 하루에 한 번까지만 확인해요. 설정 › 업데이트에서 직접
            확인하거나 자동 확인을 끌 수 있어요.
          </li>
          <li>
            새 버전이 있으면 앱 위쪽에 &lsquo;새 버전이 나왔어요&rsquo; 알림이 떠요. [지금 업데이트]를 눌러야 GitHub에서 파일을
            받고, 서명을 확인한 뒤에만 설치해요.
          </li>
          <li>
            이때 보통의 웹 요청처럼 IP 주소와 기본 요청 정보가 GitHub에 전달돼요. 개발자는 이 정보를 따로 받거나 모으지 않아요.
            GitHub의 처리 방식은{" "}
            <a href={GITHUB_PRIVACY} {...ext}>
              GitHub 개인정보 보호정책
            </a>
            을 따라요.
          </li>
        </ul>

        <h2 id="p3">3. AI 기능을 켰을 때 (선택, 처음엔 꺼져 있어요)</h2>
        <ul>
          <li>활동 요약, 문장 검색, Claude·ChatGPT 연결은 내가 켤 때만 동작해요. 처음 켤 때 동의를 받아요.</li>
          <li>
            보내는 정보는 파일·폴더 이름, 프로젝트 안 경로, 크기, 날짜예요. 활동 요약에는 그 기간의 git 커밋 제목도 들어가요(작성자
            이메일은 빼요). 홈 폴더 이름은 ~로 바꿔서 보내요.
          </li>
          <li>파일 내용은 보내지 않아요. 보내기 전에 보낼 내용을 먼저 보여 드리고, 승인했을 때만 보내요.</li>
          <li>
            정보는 내가 고른 곳으로만 가요: Anthropic(Claude API), OpenAI(ChatGPT API), 또는 내 컴퓨터에 깔린 AI 도구(Claude
            Code·Codex CLI·Gemini CLI는 각 회사 서버로 보낼 수 있고, Ollama는 내 컴퓨터 안에서 처리해요). 받은 곳에서의 처리는 각
            회사의 개인정보 처리방침을 따라요.
          </li>
          <li>
            프로젝트마다 &lsquo;Claude·ChatGPT에서 보기&rsquo;를 켜면, 같은 컴퓨터의 Claude·ChatGPT 데스크톱 앱이 그 프로젝트의
            구조와 이름·크기·날짜를 읽기 전용으로 볼 수 있어요. 파일 내용은 읽지 못하고, 옮기거나 지우지도 못해요.
          </li>
        </ul>

        <h2 id="p4">4. API 키 보관</h2>
        <p>
          AI API 키를 넣으면 운영체제의 보안 저장소(Windows는 <strong>자격 증명 관리자</strong>, macOS는{" "}
          <strong>키체인</strong>)에만 저장해요. 키는 내가 고른 AI 회사에 요청할 때만 쓰고, 개발자에게 보내지 않아요. 설정에서
          언제든 지울 수 있어요.
        </p>

        <h2 id="p5">5. macOS 권한</h2>
        <ul>
          <li>macOS는 앱이 데스크탑·문서·다운로드 폴더를 처음 읽을 때 허락을 받아요. 허락한 폴더는 내 컴퓨터 안에서만 읽어요.</li>
          <li>
            휴지통 보기에서 모든 항목을 보려면 전체 디스크 접근 권한이 필요해요(선택). 켜지 않으면 이 앱이 보낸 항목만 보여요.
          </li>
        </ul>

        <h2 id="p6">6. 진단 정보</h2>
        <p>
          [더 보기] › 진단 정보 복사를 누르면 문제 해결에 필요한 정보가 클립보드에 복사돼요(경로는 ~로 줄여요). 자동으로 보내지
          않아요. GitHub 문의 게시판은 누구나 볼 수 있는 곳이니, 붙여 넣기 전에 개인정보가 없는지 확인해 주세요.
        </p>

        <h2 id="p7">7. 이 사이트</h2>
        <ul>
          <li>
            이 사이트는 GitHub Pages에서 제공돼요. GitHub는 보안과 운영을 위해 방문자의 IP 주소 같은 접속 기록을 남길 수 있어요.
          </li>
          <li>쿠키, 방문 분석 도구, 광고, 외부 글꼴 서비스를 쓰지 않아요. 글꼴도 이 사이트에서 직접 제공해요.</li>
          <li>
            최신 버전을 보여 주려고 브라우저가 GitHub API(api.github.com)에 릴리스 목록을 요청하고, 그 결과를 같은 탭에서 10분 동안
            보관해요. 설치 파일은 GitHub에서 내려받아요.
          </li>
          <li>밝은·어두운 화면 선택은 내 브라우저에만 저장돼요.</li>
        </ul>

        <h2 id="p8">8. 보관 기간과 파기</h2>
        <p>
          개발자는 개인정보를 모으지 않아서 보관하거나 파기할 정보가 없어요. 내 컴퓨터에 남은 앱 설정과 기록은 앱 데이터를 지우면
          사라져요. 앱이 휴지통으로 보낸 파일은 휴지통을 비울 때 지워져요. 만 14세 미만 아동의 정보도 따로 모으지 않아요.
        </p>

        <h2 id="p9">9. 문의</h2>
        <p>
          개인정보 보호 책임은 {SITE.name} 개발자에게 있어요. 궁금한 점은{" "}
          <a href={ISSUES_URL} {...ext}>
            GitHub 문의 게시판(Issues)
          </a>
          에 남겨 주세요. 공개된 곳이라 개인정보는 적지 말아 주세요. 개인정보 침해 신고·상담은 개인정보침해신고센터(국번 없이 118,{" "}
          <a href="https://privacy.kisa.or.kr" {...ext}>
            privacy.kisa.or.kr
          </a>
          )에서도 받을 수 있어요.
        </p>

        <h2 id="p10">10. 바뀔 때</h2>
        <p>
          이 방침이 바뀌면 이 페이지에 고친 내용과 새 시행일을 적고, <Link href="/updates/">업데이트 소식</Link>에도 알려 드려요.{" "}
          <Link href="/terms/">이용약관</Link>도 함께 확인해 주세요.
        </p>
      </div>
    </div>
  );
}
