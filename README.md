# File Cleaner

폴더는 한눈에, 정리는 한 번에.

프로젝트 폴더를 읽어 구조도로 그리고, 지워도 되는 캐시를 찾아 주는 무료 데스크톱 앱이에요. 구조도에서 옮긴 대로 실제 파일이 정리되고, Claude·ChatGPT와 연결해 활동 요약과 문장 검색도 할 수 있어요. Windows와 Mac에서 써요.

**다운로드와 소개: https://dawnstar09.github.io/file-cleaner/**

![File Cleaner 구조도 화면](site/public/screens/tree-light.png)

## 할 수 있는 일

- **구조도**: 트리와 버블 맵으로 폴더 안을 한눈에 봐요. 크기·수정일·파일 종류가 함께 보여요.
- **캐시 찾기**: node_modules, `__pycache__`, `.cache`처럼 다시 만들 수 있는 것만 골라 줘요.
- **구조 바꾸고 저장**: 끌어다 놓고 이름을 바꾼 뒤 "이대로 저장할까요?"에서 확인하면 실제 파일이 바뀌어요. 기록에서 되돌릴 수 있어요.
- **활동 요약**: 기간을 고르면 폴더별로 무엇이 바뀌었는지 보여 주고 AI로 요약해요.
- **단축키 검색**: Windows는 `Ctrl+Alt+Space`, Mac은 `⇧⌘Space`로 어디서든 검색 창을 열어 이름이나 문장으로 찾아요.
- **AI 연결**: Claude 데스크톱 앱, ChatGPT 데스크톱 앱, Claude Code·Codex CLI·Gemini CLI·Ollama와 연결해요. AI에는 파일 이름·경로·크기·날짜만 보내요.

## 문의

버그나 궁금한 점은 [Issues](https://github.com/dawnstar09/file-cleaner/issues)에 남겨 주세요.

---

## 이 저장소

이 저장소는 다운로드 사이트와 설치 파일(Releases)을 공개하는 곳이에요. 앱 소스는 따로 관리해요.

- `site/`: 다운로드 사이트 (Next.js App Router, 정적 내보내기). `main`에 올리면 `.github/workflows/pages.yml`이 GitHub Pages로 배포해요.
- 릴리스에 설치 파일(`.exe`, `.msi`, `.dmg`, `.pkg`)을 올리면 사이트의 다운로드 단추·버전·SHA-256·업데이트 소식이 저절로 바뀌어요.

```bash
cd site
pnpm install
pnpm dev                    # http://localhost:3000/file-cleaner/
pnpm build                  # site/out 에 정적 파일
node scripts/make-og.mjs    # 공유 미리보기 이미지(public/og.png) 다시 만들기
```
