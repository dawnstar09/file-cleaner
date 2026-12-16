#!/usr/bin/env node
// 빌드 결과를 GitHub Release에 올릴 ASCII 이름으로 모은다 (GitHub는 한글 파일 이름을 망가뜨린다. 앱 이름 "File Cleaner"(1.0.0까지 "프로젝트 정리")는 그대로).
//
//   node collect-assets.mjs --platform windows|macos --version 1.0.0 --bundle-dir <…/release/bundle> --out <폴더>
//
// windows (NSIS, x86_64):  bundle/nsis/*_x64-setup.exe(.sig)
//   → FileCleaner_<ver>_x64-setup.exe, FileCleaner_<ver>_x64-setup.exe.sig
// macos (universal):       bundle/dmg/*_universal.dmg, bundle/macos/*.app.tar.gz(.sig)
//   → FileCleaner_<ver>_universal.dmg, FileCleaner_<ver>_universal.app.tar.gz(.sig)
// 버전 없는 별칭(FileCleaner_x64-setup.exe 같은)은 만들지 않는다: 사이트는 GitHub API로 버전 이름 파일을 찾고,
// latest.json도 버전이 든 주소만 쓴다(make-latest-json.mjs 참고).
// .sig 는 파일 내용에 대한 minisign 서명이라 이름을 바꿔도 그대로 맞는다.
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

function arg(name) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}
function die(msg) {
  console.error(`::error::[collect-assets] ${msg}`);
  process.exit(1);
}

const platform = arg("--platform");
const version = arg("--version");
const bundleDir = arg("--bundle-dir");
const out = arg("--out");
if (!platform || !version || !bundleDir || !out) die("--platform, --version, --bundle-dir, --out 이 모두 필요해요");
if (!existsSync(bundleDir)) die(`번들 폴더가 없어요: ${bundleDir}`);
mkdirSync(out, { recursive: true });

/** dir 안에서 test 에 맞는 파일 하나(여러 개면 오류: 지난 빌드가 섞였을 수 있다) */
function one(dir, test, what) {
  const d = join(bundleDir, dir);
  if (!existsSync(d)) die(`${what}: 폴더가 없어요 (${d})`);
  const hits = readdirSync(d).filter((f) => test(f) && statSync(join(d, f)).isFile());
  if (hits.length !== 1) die(`${what}: 파일이 ${hits.length}개예요 (${d}: ${hits.join(", ") || "없음"})`);
  return join(d, hits[0]);
}

function put(src, name) {
  const dest = join(out, name);
  copyFileSync(src, dest);
  console.log(`${name}  (${(statSync(dest).size / 1024 / 1024).toFixed(1)} MB)  ← ${src}`);
}

if (platform === "windows") {
  const exe = one("nsis", (f) => f.endsWith(`_${version}_x64-setup.exe`), "NSIS 설치 파일");
  const sig = one("nsis", (f) => f.endsWith(`_${version}_x64-setup.exe.sig`), "NSIS 설치 파일 서명(.sig)");
  put(exe, `FileCleaner_${version}_x64-setup.exe`);
  put(sig, `FileCleaner_${version}_x64-setup.exe.sig`);
} else if (platform === "macos") {
  const dmg = one("dmg", (f) => f.endsWith(`_${version}_universal.dmg`), "DMG");
  const tgz = one("macos", (f) => f.endsWith(".app.tar.gz"), "업데이트용 .app.tar.gz");
  const sig = one("macos", (f) => f.endsWith(".app.tar.gz.sig"), "업데이트용 .app.tar.gz 서명(.sig)");
  put(dmg, `FileCleaner_${version}_universal.dmg`);
  put(tgz, `FileCleaner_${version}_universal.app.tar.gz`);
  put(sig, `FileCleaner_${version}_universal.app.tar.gz.sig`);
} else {
  die(`모르는 --platform: ${platform}`);
}
