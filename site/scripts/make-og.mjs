// Renders scripts/og.html to public/og.png (1200×630) with a local Chrome or Edge in headless mode.
// Usage: node scripts/make-og.mjs   (set BROWSER to a chrome/msedge path if it is not found)
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const candidates = [
  process.env.BROWSER,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);
const browser = candidates.find((p) => existsSync(p));
if (!browser) throw new Error("Chrome or Edge not found. Set BROWSER=/path/to/chrome");

const out = resolve(here, "../public/og.png");
execFileSync(browser, [
  "--headless=new",
  "--disable-gpu",
  "--hide-scrollbars",
  "--force-device-scale-factor=1",
  "--window-size=1200,630",
  "--virtual-time-budget=3000",
  `--screenshot=${out}`,
  pathToFileURL(join(here, "og.html")).href,
]);
console.log(`wrote ${out}`);
