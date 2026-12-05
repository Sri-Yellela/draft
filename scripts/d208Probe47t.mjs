// scripts/d208Probe47t.mjs — ⭐ D208's PROBE (47t; owner 12-02: "they are not lazy loading and causing delay"). L3 (sections load
// in view), L4 (the virtualised A–Z) and the first-load budget were built in e599915f; this MEASURES them on production in real
// Chrome: each Atlas page COLD (cache off) and WARM (cache on, second visit) — time to its own content, the request count and
// bytes by kind (the waterfall's totals), the largest scripts; then the A–Z drawn rows vs the letter's entries, and the Atlas
// home's sections before / after a scroll. READ ONLY — the reviewer profile, every non-GET aborted.
//   node scripts/d208Probe47t.mjs --profile <dir>
import fs from "node:fs";
import puppeteer from "puppeteer-core";

const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const PROFILE = arg("--profile"); if (!PROFILE) throw new Error("--profile <dir> is required");
const BASE = "https://jobsviadraft.com";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const browser = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, userDataDir: PROFILE,
  args: ["--no-first-run", "--window-size=1440,900"], defaultViewport: { width: 1440, height: 900 } });
const page = await browser.newPage(); await page.setRequestInterception(true);
page.on("request", (r) => (["GET", "HEAD", "OPTIONS"].includes(r.method()) ? r.continue() : r.abort("blockedbyclient")));
const PAGES = [["atlas home", "/app/atlas", "[data-atlas-region], [data-atlas-volume]"], ["gazetteer A–Z", "/app/atlas/gazetteer", "[data-gazetteer-entry]"],
  ["library", "/app/atlas/library", "[data-collection]"], ["your map", "/app/atlas/your-map", "[data-skm-applicable]"], ["a lesson", "/app/atlas/courses/silicon-to-software/s1", "[data-lesson-jump]"]];
const out = [];
async function visit(name, path, ready, cold) {
  await page.setCacheEnabled(!cold);
  await page.goto("about:blank");
  const t0 = Date.now();
  await page.goto(BASE + path, { waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => {});
  const dcl = Date.now() - t0;
  await page.waitForSelector(ready, { visible: true, timeout: 30000 }).catch(() => {});
  const content = Date.now() - t0;
  await page.waitForNetworkIdle({ idleTime: 600, timeout: 15000 }).catch(() => {});
  const idle = Date.now() - t0;
  const res = await page.evaluate(() => performance.getEntriesByType("resource").map((r) => ({ n: r.name, t: r.initiatorType, b: r.transferSize, d: Math.round(r.duration), s: Math.round(r.startTime) })));
  const by = {}; for (const r of res) { const k = /\.js(\?|$)/.test(r.n) ? "js" : /\.css(\?|$)/.test(r.n) ? "css" : /\/api\//.test(r.n) ? "api" : /\.(png|jpe?g|webp|svg|gif|avif)(\?|$)/.test(r.n) ? "img" : /\.(woff2?|ttf)(\?|$)/.test(r.n) ? "font" : "other";
    by[k] = by[k] || { n: 0, kb: 0 }; by[k].n++; by[k].kb += (r.b || 0) / 1000; }
  for (const k in by) by[k].kb = Math.round(by[k].kb);
  const slowApi = res.filter((r) => /\/api\//.test(r.n)).sort((a, b) => b.d - a.d).slice(0, 3).map((r) => `${new URL(r.n).pathname} ${r.d} ms`);
  const bigJs = res.filter((r) => /\.js(\?|$)/.test(r.n)).sort((a, b) => b.b - a.b).slice(0, 3).map((r) => `${r.n.split("/").pop().slice(0, 28)} ${Math.round(r.b / 1000)} KB`);
  const row = { page: name, cold, dclMs: dcl, contentMs: content, idleMs: idle, requests: res.length, by, slowApi, bigJs };
  out.push(row); console.log(JSON.stringify(row));
}
try {
  for (const [name, path, ready] of PAGES) { await visit(name, path, ready, true); await visit(name, path, ready, false); }
  // L4: the A–Z draws a window, not the letter
  await page.setCacheEnabled(true); await page.goto(BASE + "/app/atlas/gazetteer", { waitUntil: "networkidle2", timeout: 60000 }).catch(() => {});
  const az = await page.evaluate(() => ({ drawn: document.querySelectorAll("[data-gazetteer-entry]").length, spacers: document.querySelectorAll("[data-window-spacer], [data-spacer]").length,
    height: document.documentElement.scrollHeight, letterCount: document.body.innerText.match(/(\d[\d,]*)\s+(?:entries|terms)/)?.[1] || null }));
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight * 0.6)); await sleep(900);
  const az2 = await page.evaluate(() => document.querySelectorAll("[data-gazetteer-entry]").length);
  console.log("L4 A–Z:", JSON.stringify({ ...az, drawnAfterScroll: az2 }));
  // L3: the Atlas home's sections wait for the screen
  await page.goto(BASE + "/app/atlas", { waitUntil: "networkidle2", timeout: 60000 }).catch(() => {});
  const waitBefore = await page.evaluate(() => document.querySelectorAll("[data-in-view-wait]").length);
  for (let y = 0; y < 6; y++) { await page.evaluate(() => scrollBy(0, 900)); await sleep(500); }
  const waitAfter = await page.evaluate(() => document.querySelectorAll("[data-in-view-wait]").length);
  console.log("L3 sections waiting for the screen:", JSON.stringify({ atLoad: waitBefore, afterScrolling: waitAfter }));
  out.push({ l4: { ...az, drawnAfterScroll: az2 }, l3: { atLoad: waitBefore, afterScrolling: waitAfter } });
} finally { await browser.close(); }
fs.mkdirSync("tmp", { recursive: true }); fs.writeFileSync("tmp/d208Probe47t.json", JSON.stringify(out, null, 1));
