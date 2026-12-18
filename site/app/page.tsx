import {
  Accessibility,
  CalendarClock,
  CircleDot,
  FolderSearch,
  FolderTree,
  History,
  Keyboard,
  LockKeyhole,
  MessageSquareText,
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Undo2,
  Workflow,
} from "lucide-react";
import { DownloadButtons, HashList, VersionLine } from "@/components/DownloadButtons";
import { Feature } from "@/components/Feature";
import { FaqList } from "@/components/Faq";
import { LatestBadge } from "@/components/LatestBadge";
import { Showcase } from "@/components/Showcase";
import { ActivityDemo } from "@/components/demos/ActivityDemo";
import { AIDemo } from "@/components/demos/AIDemo";
import { CacheDemo } from "@/components/demos/CacheDemo";
import { ReviewDemo } from "@/components/demos/ReviewDemo";
import { SearchDemo } from "@/components/demos/Search";
import { BothKeys, Reveal } from "@/components/ui";
import { newestVersion } from "@/lib/changelog";
import { FAQ } from "@/lib/faq";
import { compareVersions, pickLatest, primaryFile } from "@/lib/releases";
import { fetchReleasesAtBuild } from "@/lib/releases-build";
import { pageMetadata } from "@/lib/seo";
import { absoluteUrl, asset, ISSUES_URL, RELEASES_URL, SITE } from "@/lib/site";

export const metadata = pageMetadata({ path: "/", description: SITE.description });

const MORE = [
  { icon: CircleDot, title: "버블 맵", body: "크기만큼 커지는 원으로 어느 폴더가 무거운지 바로 찾아요." },
  { icon: Undo2, title: "기록과 되돌리기", body: "저장한 일은 모두 기록에 남아요. 한 단계씩 되돌릴 수 있어요." },
  { icon: Trash2, title: "휴지통 보기", body: "이 앱이 보낸 파일만 골라 보고, 원래 자리로 되살려요." },
  { icon: CalendarClock, title: "자동 정리", body: "매일·매주·매달, 오래된 캐시를 휴지통으로 보내요." },
  { icon: History, title: "git 기록 함께 보기", body: "활동 요약에 그 기간의 커밋 제목도 모아 보여 줘요." },
  { icon: Moon, title: "다크 모드", body: "앱과 이 사이트 모두 같은 색으로 어두운 화면을 지원해요." },
  { icon: Accessibility, title: "큰 글자·고대비", body: "글자 크기 200%와 고대비 모드에서도 잘리지 않게 만들었어요." },
  { icon: Keyboard, title: "키보드로 다", body: "모든 단추에 키보드로 닿고, 저장은 Ctrl+S(Mac은 ⌘S)로 해요." },
];

const SAFETY = [
  {
    icon: ShieldCheck,
    title: "확인한 뒤에만 바뀌어요",
    body: "구조도에서 바꾼 건 초안이에요. 저장하기 전에 무엇이 어떻게 바뀌는지 전부 보여 줘요.",
  },
  {
    icon: Trash2,
    title: "지울 땐 휴지통으로",
    body: "정리한 파일은 휴지통으로 가요. 비우기 전까지 되살릴 수 있고, 바로 삭제는 한 번 더 확인을 받아요.",
  },
  {
    icon: LockKeyhole,
    title: "건드리면 안 되는 곳은 막아요",
    body: "안에 .git이 있는 폴더, 링크·정션 너머, 지금 열려 있는 파일은 옮기거나 지우지 않아요.",
  },
  {
    icon: MessageSquareText,
    title: "AI에는 꼭 필요한 것만",
    body: "AI 기능은 켤 때만 써요. 파일 내용은 보내지 않고 이름·경로·크기·날짜만 보내요(활동 요약은 git 커밋 제목도). 홈 폴더 이름은 ~로 가리고, 보내기 전에 먼저 보여 줘요.",
  },
];

/** Structured data for search engines, from the releases known at build time. */
async function JsonLd() {
  const releases = await fetchReleasesAtBuild();
  const latest = pickLatest(releases);
  const installers = (["windows", "mac"] as const)
    .map((p) => latest[p] && primaryFile(latest[p].files))
    .filter((f) => f !== undefined);
  const builtVersions = (["windows", "mac"] as const)
    .map((p) => latest[p]?.release)
    .filter((r) => r !== undefined)
    .sort((a, b) => compareVersions(b.version, a.version));
  const newest = builtVersions[0] ?? newestVersion(releases);
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: SITE.name,
      alternateName: SITE.englishName,
      description: SITE.description,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: SITE.operatingSystem,
      ...(newest ? { softwareVersion: newest.version, datePublished: newest.date.slice(0, 10) } : {}),
      url: absoluteUrl("/"),
      downloadUrl: installers.length > 0 ? installers.map((f) => f.url) : absoluteUrl("/#download"),
      installUrl: absoluteUrl("/#first-run"),
      releaseNotes: absoluteUrl("/updates/"),
      image: absoluteUrl("/og.png"),
      screenshot: absoluteUrl("/screens/tree-light.png"),
      inLanguage: "ko",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE.name,
      url: absoluteUrl("/"),
      inLanguage: "ko",
    },
  ];
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export default function Home() {
  return (
    <>
      <JsonLd />

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-bg grid-paper" aria-hidden />
        <div className="container">
          <LatestBadge />
          <h1 id="hero-title">
            <span className="line">
              <span>폴더는 한눈에.</span>
            </span>
            <span className="line">
              <span>
                정리는 <span className="accent">한 번에.</span>
              </span>
            </span>
          </h1>
          <p className="hero-sub">
            프로젝트 폴더를 읽어 구조도로 그리고, 지워도 되는 캐시를 찾아 줘요. 구조도에서 옮긴 대로 실제 파일이
            정리돼요. Windows와 Mac에서 쓰는 무료 앱이에요.
          </p>
          <DownloadButtons />
          <p className="hero-meta">
            무료 · {SITE.requirements.windows} · {SITE.requirements.mac} ·{" "}
            <a href="#first-run">설치하고 처음 여는 법</a>
          </p>
        </div>
      </section>

      <Showcase />

      <section className="section section-soft" id="features" aria-labelledby="features-title">
        <div className="container">
          <Reveal className="section-head">
            <span className="eyebrow">할 수 있는 일</span>
            <h2 className="section-title" id="features-title">
              보고, 고르고, 옮기고.
              <br />
              정리가 한 화면에서 끝나요.
            </h2>
            <p className="section-desc">아래 화면은 직접 눌러 볼 수 있는 미리 보기예요. 실제 앱과 같은 흐름으로 움직여요.</p>
          </Reveal>

          <Feature
            icon={FolderSearch}
            tag="캐시 찾기"
            title={
              <>
                지워도 되는 것만
                <br />
                골라 줘요.
              </>
            }
            body="node_modules, __pycache__, .cache처럼 다시 만들 수 있는 폴더와 임시 파일을 찾아 종류별로 모아요. 얼마나 차지하는지, 지우면 어떻게 다시 생기는지도 함께 알려 줘요."
            points={[
              "묶음마다 크기와 다시 만드는 방법을 보여 줘요",
              "큰 폴더도 묶음째로 한 번에 골라요",
              "Office 임시 파일, .DS_Store 같은 찌꺼기도 찾아요",
            ]}
            demo={<CacheDemo />}
          />

          <Feature
            flip
            icon={FolderTree}
            tag="구조 바꾸고 저장"
            title={
              <>
                구조도에서 옮기면,
                <br />
                실제 파일도 그대로.
              </>
            }
            body={'트리나 버블 맵에서 끌어다 놓고, 이름을 바꾸고, 새 폴더를 만들어요. 바꾼 건 초안으로 쌓였다가 "이대로 저장할까요?"에서 확인한 뒤에만 실제 파일에 적용돼요.'}
            points={["저장 전과 후를 나란히 비교해요", "지울 건 휴지통으로 보내고, 기록에서 되돌려요", "열려 있는 파일은 옮기기 전에 알려 줘요"]}
            demo={<ReviewDemo />}
          />

          <Feature
            icon={Workflow}
            tag="활동 요약"
            title={
              <>
                이번 주에 뭘 했더라?
                <br />
                단추 하나로 정리.
              </>
            }
            body="[활동 요약] 단추를 누르고 기간을 고르면, 폴더마다 무엇이 추가·수정·삭제·이동됐는지 보여 줘요. git 커밋 제목도 함께 모아요."
            points={["Claude·ChatGPT로 한 문단 요약을 받아요", "보내기 전에 보낼 내용을 먼저 보여 줘요", "지난 요약은 다시 열어 볼 수 있어요"]}
            demo={<ActivityDemo />}
          />

          <Feature
            flip
            icon={Search}
            tag="단축키 검색"
            title={
              <>
                단축키 한 번이면
                <br />
                찾던 파일이 바로.
              </>
            }
            body={
              <>
                어느 화면에서든 <BothKeys win={["Ctrl", "Alt", "Space"]} mac={["⇧", "⌘", "Space"]} />를 누르면 검색
                창이 떠요. 이름은 적는 동안 바로 찾고, &ldquo;지난주에 만든 발표 자료&rdquo;처럼 문장으로 적고 Enter를
                누르면 AI가 뜻으로 찾아요.
              </>
            }
            points={[
              "Enter로 열고, Ctrl+Enter(Mac은 ⌘Enter)로 구조도에서 위치를 봐요",
              "단축키는 설정에서 바꿀 수 있어요",
              "한 번 읽은 프로젝트 안에서 찾아요",
            ]}
            demo={<SearchDemo />}
          />

          <Feature
            icon={Sparkles}
            tag="AI 연결"
            title={
              <>
                내 컴퓨터의 Claude·ChatGPT와
                <br />
                바로 연결.
              </>
            }
            body={'Claude 데스크톱 앱에 연결하면 대화창에서 "내 탐구 폴더 구조 보여 줘"처럼 물어볼 수 있어요. 이미 쓰고 있는 구독 그대로, API 키 없이도 돼요.'}
            points={["AI는 구조와 이름·크기·날짜만 읽어요", "AI가 파일을 옮기거나 지울 수는 없어요", "프로젝트마다 연결을 켜고 꺼요"]}
            extra={
              <div className="connect-list" aria-label="연결할 수 있는 AI">
                {["Claude 데스크톱", "ChatGPT 데스크톱", "Claude Code", "Codex CLI", "Gemini CLI", "Ollama", "API 키 (선택)"].map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </div>
            }
            demo={<AIDemo />}
          />
        </div>
      </section>

      <section className="section" aria-labelledby="more-title">
        <div className="container">
          <Reveal className="section-head">
            <span className="eyebrow">그 밖에도</span>
            <h2 className="section-title" id="more-title">
              매일 쓰기 편하게,
              <br />
              작은 것까지 챙겼어요.
            </h2>
          </Reveal>
          <div className="all-grid">
            {MORE.map((m, i) => (
              <Reveal key={m.title} delay={(i % 4) * 70}>
                <div className="all-card">
                  <div className="ic">
                    <m.icon size={20} aria-hidden />
                  </div>
                  <h3>{m.title}</h3>
                  <p>{m.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-soft" aria-labelledby="safety-title">
        <div className="container">
          <Reveal className="section-head">
            <span className="eyebrow">안심하고 맡기세요</span>
            <h2 className="section-title" id="safety-title">
              내 파일은
              <br />
              내가 허락한 대로만.
            </h2>
          </Reveal>
          <div className="safety">
            {SAFETY.map((s, i) => (
              <Reveal key={s.title} className="safety-card" delay={(i % 2) * 90}>
                <div className="ic">
                  <s.icon size={22} aria-hidden />
                </div>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="start" aria-labelledby="start-title">
        <div className="container">
          <Reveal className="section-head">
            <span className="eyebrow">사용 방법</span>
            <h2 className="section-title" id="start-title">
              시작은 세 단계면 돼요.
            </h2>
          </Reveal>
          <div className="steps">
            <Reveal className="step">
              <span className="step-num">1</span>
              <h3>설치해요</h3>
              <p>
                아래에서 Windows나 Mac용 파일을 받아요. Windows는 설치 파일을 실행하고, Mac은 dmg를 열어 응용 프로그램
                폴더로 끌어다 놓아요. 처음 열 때 경고가 나오면 <a href="#first-run">안내</a>대로
                열면 돼요.
              </p>
              <div className="step-visual grid-paper" aria-hidden>
                <div className="mini-installer">
                  <span style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600, color: "var(--text)" }}>
                    <img src={asset("/logo.png")} alt="" width={20} height={20} style={{ borderRadius: 5 }} />
                    File Cleaner 설치 중
                  </span>
                  <div className="mini-progress">
                    <span />
                  </div>
                </div>
              </div>
            </Reveal>
            <Reveal className="step" delay={90}>
              <span className="step-num">2</span>
              <h3>폴더를 열어요</h3>
              <p>정리하고 싶은 프로젝트 폴더를 고르거나 창에 끌어다 놓아요. 바로 구조도가 그려져요.</p>
              <div className="step-visual grid-paper" aria-hidden>
                <div className="drop-zone">
                  <span className="drop-folder">
                    <span className="tile tile-folder" style={{ width: 16, height: 16 }} />
                    탐구-프로젝트
                  </span>
                  여기에 폴더를 놓아요
                </div>
              </div>
            </Reveal>
            <Reveal className="step" delay={180}>
              <span className="step-num">3</span>
              <h3>정리하고 저장해요</h3>
              <p>캐시는 [캐시 휴지통으로 보내기] 한 번이면 끝나요. 구조를 바꿨으면 [저장하기]에서 확인하고 저장해요.</p>
              <div className="step-visual grid-paper" aria-hidden>
                <div className="mini-save">
                  <span className="row">
                    <Trash2 size={13} /> node_modules 휴지통으로
                  </span>
                  <span className="row">
                    <FolderTree size={13} /> 기온_2015-2025.csv → 데이터
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section section-soft" id="faq" aria-labelledby="faq-title">
        <div className="container faq">
          <Reveal className="faq-side">
            <h2 className="section-title" id="faq-title">
              자주 묻는 질문
            </h2>
            <p>더 궁금한 게 있거나 문제가 생기면 알려 주세요.</p>
            <a className="btn btn-outline" href={ISSUES_URL} target="_blank" rel="noopener noreferrer">
              문의하기
            </a>
          </Reveal>
          <FaqList items={FAQ} />
        </div>
      </section>

      <section className="download-band" id="download" aria-labelledby="download-title">
        <div className="grid-bg" aria-hidden />
        <div className="container">
          <h2 id="download-title">이제, 내 프로젝트 폴더부터.</h2>
          <p className="lead">
            Windows 10·11(64비트)과 macOS 13 이상(Apple 실리콘·Intel)에서 쓰는 File Cleaner를 무료로 받아 보세요.
          </p>
          <DownloadButtons tone="band" />
          <VersionLine />
          <p className="update-note">새 버전이 나오면 앱이 먼저 알려 주고, 누르면 업데이트돼요. 설정과 기록은 그대로 남아요.</p>

          <div className="warn-box" id="first-run">
            <h3>설치하고 처음 열기</h3>
            <p>
              아직 Microsoft·Apple 코드 서명을 받기 전이라 처음 한 번 보안 경고가 떠요. 이 사이트나{" "}
              <a href={RELEASES_URL} target="_blank" rel="noopener noreferrer">
                GitHub 릴리스
              </a>
              에서 받은 파일이라면 아래처럼 열면 돼요. 한 번 열고 나면 다음부터는 그냥 열려요.
            </p>
            <div className="warn-row" id="install-windows">
              <strong>Windows</strong>
              <ol>
                <li>
                  받은 설치 파일(FileCleaner_버전_x64-setup.exe)을 실행해요. 브라우저가 &lsquo;자주 다운로드되지 않는
                  파일&rsquo;이라고 하면 &lsquo;유지&rsquo;를 눌러요.
                </li>
                <li>
                  &lsquo;Windows의 PC 보호&rsquo; 창이 뜨면 &lsquo;추가 정보&rsquo; › &lsquo;실행&rsquo;을 눌러요.
                </li>
                <li>설치가 끝나면 시작 메뉴에서 &lsquo;File Cleaner&rsquo;를 열어요.</li>
              </ol>
            </div>
            <div className="warn-row" id="install-mac">
              <strong>Mac</strong>
              <div>
                <ol>
                  <li>
                    받은 디스크 이미지(FileCleaner_버전_universal.dmg)를 열고, &lsquo;File Cleaner&rsquo;를 응용 프로그램
                    폴더로 끌어다 놓아요. Apple 실리콘과 Intel Mac 모두 같은 파일이에요.
                  </li>
                  <li>
                    응용 프로그램 폴더에서 앱을 열어요. &lsquo;열 수 없음&rsquo; 창이 뜨면 &lsquo;완료&rsquo;를 눌러
                    닫아요.
                  </li>
                  <li>
                    시스템 설정 › 개인정보 보호 및 보안을 열고, 맨 아래 보안 항목에서 &lsquo;그래도 열기&rsquo;를 눌러요.
                    다시 묻는 창에서도 &lsquo;그래도 열기&rsquo;를 누르고 암호(또는 Touch ID)로 확인해요.
                  </li>
                </ol>
                <p className="warn-sub">
                  macOS 13·14에서는 앱을 Control-클릭 › &lsquo;열기&rsquo;로도 열 수 있어요. macOS 15부터는 이 방법이
                  막혀서 3번처럼 열어요. 데스크탑·문서·다운로드 폴더를 처음 읽을 때 접근을 허용할지 물으면
                  &lsquo;허용&rsquo;을 눌러요.
                </p>
              </div>
            </div>
            <HashList />
          </div>
        </div>
      </section>
    </>
  );
}
