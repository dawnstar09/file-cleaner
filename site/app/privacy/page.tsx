import type { Metadata } from "next";
import { absoluteUrl, ISSUES_URL, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "개인정보 처리방침",
  description: `${SITE.name} 앱과 사이트가 어떤 정보를 어떻게 다루는지 알려 드려요.`,
  alternates: { canonical: absoluteUrl("/privacy/") },
  openGraph: { url: absoluteUrl("/privacy/"), title: `개인정보 처리방침 | ${SITE.name}` },
};

export default function PrivacyPage() {
  return (
    <div className="container">
      <header className="page-hero">
        <h1>개인정보 처리방침</h1>
        <p>시행일: 2026년 12월 16일</p>
      </header>
      <div className="prose">
        <p>
          {SITE.name}(이하 &lsquo;앱&rsquo;)은 내 컴퓨터 안에서 폴더를 읽고 정리하는 데스크톱 앱이에요. 회원 가입이 없고,
          이름·연락처 같은 개인정보를 모으지 않아요.
        </p>

        <h2>1. 앱이 읽는 것</h2>
        <ul>
          <li>내가 연 프로젝트 폴더 안 파일과 폴더의 이름·경로·크기·날짜를 읽어 구조도를 그려요.</li>
          <li>읽은 정보와 정리 기록은 내 컴퓨터에만 저장돼요. 개발자에게 보내지 않아요.</li>
        </ul>

        <h2>2. AI 기능을 켰을 때</h2>
        <ul>
          <li>활동 요약, 문장 검색, Claude·ChatGPT 연결은 내가 켤 때만 동작해요. 처음 켤 때 동의를 받아요.</li>
          <li>
            보내는 정보는 파일 이름·경로·크기·날짜뿐이에요. 파일 내용은 보내지 않고, 홈 폴더 이름은 ~로 바꿔서 보내요.
            보내기 전에 보낼 내용을 먼저 보여 드려요.
          </li>
          <li>
            정보는 내가 고른 AI 서비스(Anthropic, OpenAI 등)나 내 컴퓨터에 깔린 AI 도구로만 가요. 각 서비스가 정보를
            다루는 방식은 그 서비스의 개인정보 처리방침을 따라요.
          </li>
          <li>API 키를 넣으면 운영체제의 자격 증명 저장소에만 보관해요.</li>
        </ul>

        <h2>3. 업데이트 확인</h2>
        <ul>
          <li>앱은 새 버전이 있는지 GitHub에 물어봐요. 이때 GitHub에는 일반적인 접속 정보(IP 주소 등)가 전달돼요.</li>
        </ul>

        <h2>4. 이 사이트</h2>
        <ul>
          <li>이 사이트는 쿠키와 방문 분석 도구를 쓰지 않아요.</li>
          <li>
            최신 버전을 보여 주려고 브라우저가 GitHub API에 릴리스 목록을 요청하고, 설치 파일은 GitHub에서 내려받아요. 이때
            GitHub의 개인정보 처리방침이 적용돼요.
          </li>
          <li>밝은·어두운 화면 선택은 내 브라우저에만 저장돼요.</li>
        </ul>

        <h2>5. 문의</h2>
        <p>
          궁금한 점은{" "}
          <a href={ISSUES_URL} target="_blank" rel="noopener noreferrer">
            GitHub 문의 게시판
          </a>
          에 남겨 주세요. 방침이 바뀌면 이 페이지에 먼저 알려 드려요.
        </p>
      </div>
    </div>
  );
}
