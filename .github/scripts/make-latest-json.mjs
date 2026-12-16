#!/usr/bin/env node
// Tauri v2 업데이트 정보(latest.json)를 만든다. 앱은 이 파일을
//   https://github.com/dawnstar09/file-cleaner/releases/latest/download/latest.json
// 에서 읽는다(GitHub의 "latest"는 draft·prerelease가 아닌 가장 최근 정식 릴리스만 가리킨다).
//
//   node make-latest-json.mjs --version 1.0.0 --dir <자산 폴더> --repo dawnstar09/file-cleaner \
//       [--notes-file notes.md] [--pubkey <tauri.conf.json의 plugins.updater.pubkey>] [--out latest.json] [--pub-date ISO]
//
// 자산 폴더에는 collect-assets.mjs 가 만든 이름이 있어야 한다:
//   FileCleaner_<ver>_x64-setup.exe(.sig)               → windows-x86_64
//   FileCleaner_<ver>_universal.app.tar.gz(.sig)        → darwin-aarch64, darwin-x86_64 (같은 유니버설 파일)
// URL은 버전이 든 주소(/releases/download/v<ver>/…)다. 별칭(FileCleaner_x64-setup.exe)은 쓰지 않는다:
// 다음 버전이 나오면 별칭이 바뀌어 서명과 파일이 어긋날 수 있기 때문.
//
// --pubkey 를 주면 서명을 앱에 든 공개 키로 직접 확인한다(minisign: Ed25519, BLAKE2b-512 미리 해시).
// CI 비밀(TAURI_SIGNING_PRIVATE_KEY)이 앱의 공개 키와 다른 키면 tauri는 경고만 하고 넘어가므로, 여기서 막는다
// (틀린 서명을 올리면 모든 사용자의 업데이트가 "서명이 맞지 않아요"로 실패한다).
import { createHash, createPublicKey, verify } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function arg(name) {
  const i = process.argv.indexOf(name);
  return i >= 0 ? process.argv[i + 1] : undefined;
}
function die(msg) {
  console.error(`::error::[make-latest-json] ${msg}`);
  process.exit(1);
}

const SEMVER = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/;
const version = arg("--version");
const dir = arg("--dir");
const repo = arg("--repo") || "dawnstar09/file-cleaner";
const out = arg("--out") || join(dir ?? ".", "latest.json");
const pubkey = arg("--pubkey");
const notesFile = arg("--notes-file");
const pubDate = arg("--pub-date") || new Date().toISOString().replace(/\.\d{3}Z$/, "Z");

if (!version || !SEMVER.test(version)) die(`--version 이 SemVer가 아니에요: ${version}`);
if (!dir || !existsSync(dir)) die(`--dir 폴더가 없어요: ${dir}`);
if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) die(`--repo 모양이 틀려요: ${repo}`);
if (Number.isNaN(Date.parse(pubDate))) die(`--pub-date 가 RFC 3339 시각이 아니에요: ${pubDate}`);

const notes = notesFile && existsSync(notesFile) ? readFileSync(notesFile, "utf8").trim() : `File Cleaner ${version}이 나왔어요.`;
const base = `https://github.com/${repo}/releases/download/v${version}`;

// ---------- minisign 확인 ----------
function b64lines(text) {
  return text.replace(/\r/g, "").split("\n").filter(Boolean);
}
function decodeBox(b64, what) {
  let text;
  try {
    text = Buffer.from(b64.trim(), "base64").toString("utf8");
  } catch {
    die(`${what}: base64를 풀지 못했어요`);
  }
  if (!text.startsWith("untrusted comment:")) die(`${what}: minisign 형식이 아니에요`);
  return b64lines(text);
}
function publicKeyOf(pub) {
  const lines = decodeBox(pub, "공개 키");
  const raw = Buffer.from(lines[1], "base64");
  if (raw.length !== 42 || raw.subarray(0, 2).toString("latin1") !== "Ed") die("공개 키 모양이 틀려요");
  const der = Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), raw.subarray(10, 42)]);
  return { keyId: raw.subarray(2, 10), key: createPublicKey({ key: der, format: "der", type: "spki" }) };
}
function checkSignature(file, sigB64, pk) {
  const lines = decodeBox(sigB64, `${file} 서명`);
  const sig = Buffer.from(lines[1], "base64");
  const trusted = lines[2]?.replace(/^trusted comment: /, "") ?? "";
  const global = Buffer.from(lines[3] ?? "", "base64");
  if (sig.length !== 74) die(`${file}: 서명 길이가 틀려요`);
  const alg = sig.subarray(0, 2).toString("latin1");
  if (!sig.subarray(2, 10).equals(pk.keyId)) die(`${file}: 앱의 공개 키와 다른 키로 서명했어요 (TAURI_SIGNING_PRIVATE_KEY 비밀을 확인하세요)`);
  const data = readFileSync(file);
  const msg = alg === "ED" ? createHash("blake2b512").update(data).digest() : alg === "Ed" ? data : die(`${file}: 모르는 서명 방식 ${alg}`);
  if (!verify(null, msg, pk.key, sig.subarray(10))) die(`${file}: 서명이 파일과 맞지 않아요`);
  if (!verify(null, Buffer.concat([sig.subarray(10), Buffer.from(trusted, "utf8")]), pk.key, global)) die(`${file}: 서명의 trusted comment가 맞지 않아요`);
  const signedVersion = /(?:^|\s)version:(\S+)/.exec(trusted)?.[1];
  if (signedVersion && signedVersion !== version) die(`${file}: 서명한 버전(${signedVersion})과 올리려는 버전(${version})이 달라요`);
  console.log(`서명 확인: ${file.split(/[\\/]/).pop()} (${trusted})`);
}
const pk = pubkey ? publicKeyOf(pubkey) : null;

// ---------- latest.json ----------
function entry(name) {
  const file = join(dir, name);
  const sigFile = `${file}.sig`;
  if (!existsSync(file)) die(`자산이 없어요: ${file}`);
  if (!existsSync(sigFile)) die(`서명이 없어요: ${sigFile}`);
  const signature = readFileSync(sigFile, "utf8").trim();
  if (pk) checkSignature(file, signature, pk);
  else decodeBox(signature, `${name} 서명`);
  return { signature, url: `${base}/${encodeURIComponent(name)}` };
}

const win = entry(`FileCleaner_${version}_x64-setup.exe`);
const mac = entry(`FileCleaner_${version}_universal.app.tar.gz`);
const latest = {
  version,
  notes,
  pub_date: pubDate,
  platforms: {
    "windows-x86_64": win,
    "darwin-aarch64": mac,
    "darwin-x86_64": mac,
  },
};
writeFileSync(out, `${JSON.stringify(latest, null, 2)}\n`);
console.log(`${out}: version ${version}, platforms ${Object.keys(latest.platforms).join(", ")}${pk ? " (서명 확인함)" : " (서명은 모양만 확인)"}`);
