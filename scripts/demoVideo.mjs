#!/usr/bin/env node
/**
 * ⭐ 46q · THE DEMO VIDEO, ONE COMMAND (owner 11-16: "a new demo run video for yc to update the older one"; the brief:
 * ≤ 180 s, production, "good enough" resolution, short burned-in captions naming each step, no voice). It walks the
 * product as it is now — ⭐ 46v: the signed-out landing first (a private window, no account), then the signed-in walk: today's
 * picks, a posting, Draft, Applications and what never goes automatically, Ask draft, Atlas and its learning —
 * in a real Chrome on an ALREADY SIGNED-IN profile (the owner signs in once; this script never sees a password), records
 * the tab with puppeteer's screencast (ffmpeg) and writes an mp4. ⭐ 47t: the whole site as it is after 47m–47t (LINES), and a
 * SIMULATED week on Home — made-up companies answered in this browser only, marked on screen (SIM below).
 *
 *   node scripts/demoVideo.mjs --profile "C:\Users\<you>\.draft-yc-profile" [--base https://jobsviadraft.com]
 *        [--out C:\Users\<you>\Videos\draft-demo-<date>.mp4] [--size 1600x900] [--no-draft]
 *
 * ⛔ IT REFUSES TO SEND ANYTHING (D36: the person sends). Every request that is not a GET is ABORTED unless it is on the
 * allow-list below — one Draft (POST /api/apply/runs: it makes a run that waits for review), the posting's "visited"
 * mark, Ask draft's lookups, telemetry. Approve, send, submit, run-now, handoff, answers, settings: all aborted and counted;
 * the script prints every aborted write and exits 1 if any was a send / approve / submit path. --no-draft aborts the
 * Draft too. ⛔ Only https://jobsviadraft.com or this computer's loopback.
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import puppeteer from "puppeteer-core";
import { buildHistory } from "../shared/applicationHistory.js";

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const flag = (k) => process.argv.includes(k);
const BASE = arg("--base", "https://jobsviadraft.com").replace(/\/$/, "");
const PROFILE = arg("--profile", null);
const [VW, VH] = String(arg("--size", "1600x900")).split("x").map(Number);
const today = new Date().toISOString().slice(0, 10);
const OUT = path.resolve(arg("--out", path.join(os.homedir(), "Videos", `draft-demo-${today}.mp4`)));
const NO_DRAFT = flag("--no-draft");
// ⭐ 46s (owner 11-17: "do the demo in plain light theme"): the theme is applied IN THIS BROWSER ONLY — the account's
// saved appearance is answered with this theme for the recording (a read, mocked); nothing is written to the account.
const THEME = arg("--theme", null);
const CHROME = arg("--chrome", "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe");
const MAX_SECONDS = 180;
// ⭐ 46t (owner 11-17: "use narration and captions … last video was at 99s without much emphasis on atlas and also weak
// narration on how draft works. use the time"): every beat SPEAKS a line and shows a short caption; the beat lasts as long
// as its line. --voice <edge-tts voice> (default en-US-AndrewNeural) makes the clips with edge-tts (only these lines leave
// the computer — the owner's pick, 11-17); --no-voice records captions only; --voice-only makes the clips and stops (it still wants --profile and a free --out).
const VOICE = flag("--no-voice") ? null : arg("--voice", "en-US-AndrewNeural");
const CLIPS = path.join(path.dirname(OUT), ".demo-voice");

const host = new URL(BASE);
if (!(host.origin === "https://jobsviadraft.com" || /^(127\.0\.0\.1|localhost)$/.test(host.hostname))) { console.error(`REFUSING: ${BASE} is not draft's production or this computer`); process.exit(2); }
if (!PROFILE || !fs.existsSync(PROFILE)) { console.error("REFUSING: --profile must name a signed-in Chrome profile directory"); process.exit(2); }
if (fs.existsSync(OUT)) { console.error(`REFUSING: ${OUT} exists — the old video is kept; pass another --out`); process.exit(2); }

/** The only writes a demo may make. Everything else that is not a GET is aborted. */
export const ALLOWED_WRITES = [
  { method: "POST", re: /^\/api\/apply\/runs$/, why: "Draft — a run that waits for the person's review (Ask me first)" },
  { method: "PATCH", re: /^\/api\/jobs\/[^/]+\/visited$/, why: "the posting was opened" },
  { method: "POST", re: /^\/api\/assistant\/lookup$/, why: "Ask draft's T2 answers (no model)" },
  { method: "POST", re: /^\/api\/(events|telemetry|track|analytics|client-errors?)(\/|$)/, why: "telemetry" },
];
export const NEVER = /approve|submit|send|run-now|release|handoff|confirm|\/answers|mark-applied|sent\b/i;

// ⭐ 47t · THE SIMULATED WEEK (owner 12-04: "simulate the autoapply as complete sent and replies received just for the
// demo"). While SIM.on, Home's GETs are ANSWERED IN THIS BROWSER with made-up companies (no real employer is shown
// replying), built by the site's own buildHistory so the rows read as real ones would; the page wears a visible
// "Simulated for this demo" mark. ⛔ A mocked READ only — nothing is written, the allow-list and NEVER are unchanged.
export const SIM_COMPANIES = [
  ["Kestrel Payments", "Software Engineer, Payments Platform", "interview", 3, "14:00"],
  ["Larkspur Health", "Full Stack Engineer", "assessment", null, null],
  ["Quillfeather Labs", "Frontend Engineer", "offer", null, null],
  ["Brightwater Logistics", "Software Engineer II", "rejected", null, null],
  ["Juniper Freight", "Software Engineer, Routing", "interview", 5, "10:30"],
  ["Copperleaf Analytics", "Backend Engineer", "submitted", null, null],
  ["Halcyon Grid", "Software Engineer, Platform", "submitted", null, null],
  ["Tamarack Robotics", "Software Engineer, Fleet Tools", "submitted", null, null],
];
const SIM = { on: false, real: null };
const OUTCOME_OF = { interview: "interview", assessment: "screen", offer: "offer", rejected: "rejected", submitted: null };
const INBOX_OF = { interview: ["interview", "Next steps: a conversation with the team"], assessment: ["assessment", "Your online assessment"],
  offer: ["offer", "Your offer"], rejected: ["rejection", "An update on your application"], submitted: ["applied", "Thank you for applying"] };
function simFor(pathname) {
  const now = Math.floor(Date.now() / 1000), day = 86400;
  const ymd = (d) => new Date((now + d * day) * 1000).toISOString().slice(0, 10);
  const jobs = SIM_COMPANIES.map(([company, title, status, inDays, time], i) => {
    const slug = company.toLowerCase().replace(/[^a-z]+/g, "-");
    return { i, company, title, status, slug, jobId: `demo::${slug}`, url: `https://careers.${slug}.example/jobs/${1000 + i}`,
      sentAt: now - (6 - Math.min(i, 5)) * day - 3600 * (i + 1), repliedAt: now - (i % 3) * day - 1800 * (i + 2),
      interview: inDays != null ? { ymd: ymd(inDays), time } : null };
  });
  const runId = 9001;
  if (pathname === "/api/apply/pending") return { approvalCap: { limit: 30, approvedLast24h: jobs.length, remaining: 30 - jobs.length }, pending: [] };
  if (pathname === "/api/apply/runs") {
    const real = SIM.real || {};
    return { ...real, review: [], gated: [], inFlight: [], stopped: [], line: { waiting: [], held: null }, heldBeforeUpdate: 0,
      runs: [{ id: runId, mode: "auto", toolType: "a_plus_resume", approvalMode: "required", status: "completed", totalJobs: jobs.length,
        submittedCount: jobs.length, heldCount: 0, failedCount: 0, createdAt: (now - 7 * day) * 1000, startedAt: (now - 7 * day) * 1000,
        finishedAt: (now - 6 * day) * 1000, startedBy: "user" }],
      submitted: jobs.map(j => ({ id: 9100 + j.i, runId, jobId: j.jobId, title: j.title, company: j.company, applyUrl: j.url, mode: "auto",
        status: "submitted", reasonCode: null, atsScore: 78 + (j.i % 4) * 3, fill: { filled: 6 + (j.i % 3), discovered: null }, baseAtsScore: 74,
        resumeAvailable: true, screenshotAvailable: false, missingRequired: [], fillLogAvailable: false, submitVerified: true,
        submitEvidence: "simulated for the demo", startedAt: j.sentAt * 1000, finishedAt: j.sentAt * 1000 + 40000, createdAt: j.sentAt * 1000 })) };
  }
  if (pathname === "/api/pipeline") return { surface: "table", rows: jobs.map(j => ({ id: 9200 + j.i, jobId: j.jobId, status: j.status,
    statusLabel: j.status[0].toUpperCase() + j.status.slice(1), surface: "table", closedByCandidate: false, company: j.company, title: j.title,
    url: j.url, reasonCode: null, rejection: null, interview: j.interview, updatedAt: j.status === "submitted" ? j.sentAt : j.repliedAt })) };
  if (pathname === "/api/applications/history") {
    const rows = buildHistory({
      applications: jobs.map(j => ({ id: 9300 + j.i, job_id: j.jobId, applied_at: j.sentAt, company: j.company, role: j.title, job_url: j.url,
        response_outcome: OUTCOME_OF[j.status], furthest_stage: OUTCOME_OF[j.status], first_response_at: OUTCOME_OF[j.status] ? j.repliedAt : null,
        outcome_at: OUTCOME_OF[j.status] ? j.repliedAt : null, apply_mode: "AUTO", auto_status: "submitted" })),
      jobs: jobs.map(j => ({ job_id: j.jobId, title: j.title, company: j.company, apply_url: j.url })),
    }, { now });
    for (const r of rows) { r.companyKey = `n:${String(r.company).toLowerCase()}`; r.companyName = r.company; }
    return { rows, q: "" };
  }
  if (pathname === "/api/inbox") return { intake: true, categories: ["applied", "verification", "interview", "assessment", "recruiter", "reminder", "offer", "rejection", "other"],
    messages: jobs.flatMap(j => {
      const [cat, subj] = INBOX_OF[j.status], from = `talent@${j.slug}.example`;
      const sent = { id: 9500 + j.i, from, subject: `Thank you for applying to ${j.company}`, receivedAt: j.sentAt + 60, category: "applied",
        categorySource: "rule", code: null, applicationId: 9300 + j.i, preview: `We received your application for ${j.title}. (Simulated for the demo.)`, source: "forward" };
      return j.status === "submitted" ? [sent] : [{ id: 9600 + j.i, from, subject: `${subj} — ${j.title}`, receivedAt: j.repliedAt, category: cat,
        categorySource: "rule", code: null, applicationId: 9300 + j.i, preview: `A made-up reply from ${j.company}, simulated for the demo.`, source: "forward" }, sent];
    }).sort((a, b) => b.receivedAt - a.receivedAt) };
  if (pathname === "/api/applications/logos") return { logos: {} };
  if (/^\/api\/apply\/(questions|gate-packets)$/.test(pathname)) return pathname.endsWith("questions")
    ? { questions: [], eligibilityCount: 0, ownWordsCount: 0, blockedJobs: 0 } : { origin: null, total: 0, returned: 0, truncated: false, limit: 100, portals: [], packets: [] };
  return null;
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const aborted = [], allowed = [];
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, userDataDir: PROFILE,
  args: ["--no-first-run", `--window-size=${VW},${VH}`, "--disable-features=HttpsFirstBalancedModeAutoEnable"], defaultViewport: { width: VW, height: VH, deviceScaleFactor: 1 } });
let page = null;
async function preparePage(pg) {
await pg.setRequestInterception(true);
if (THEME) await pg.evaluateOnNewDocument((t) => { try { localStorage.setItem("draft-theme", t); } catch { /* blocked */ } }, THEME);
// a visible pointer for the recording (a headless screencast draws none): a dot that follows the mouse
await pg.evaluateOnNewDocument(() => {
  addEventListener("DOMContentLoaded", () => {
    const d = document.createElement("div"); d.id = "demo-pointer";
    d.style.cssText = "position:fixed;left:-40px;top:-40px;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:rgba(20,20,20,.55);border:2px solid #fff;box-shadow:0 1px 6px rgba(0,0,0,.35);z-index:2147483646;pointer-events:none;transition:left .06s linear,top .06s linear";
    document.body.appendChild(d);
    addEventListener("pointermove", (e) => { d.style.left = e.clientX + "px"; d.style.top = e.clientY + "px"; }, { passive: true });
  });
});
pg.on("request", (req) => {
  const u = new URL(req.url()), m = req.method();
  if (SIM.on && m === "GET" && u.origin === host.origin) { const body = simFor(u.pathname); if (body) return req.respond({ status: 200, contentType: "application/json", body: JSON.stringify(body) }); }
  if (THEME && m === "GET" && u.origin === host.origin && u.pathname === "/api/settings/appearance")
    return req.respond({ status: 200, contentType: "application/json", body: JSON.stringify({ theme: THEME, cues: false }) });
  if (m === "GET" || m === "HEAD" || m === "OPTIONS" || u.origin !== host.origin) return req.continue();
  // ONE Draft per recording — a second POST /api/apply/runs (a re-render, a second press) is aborted
  const isDraft = u.pathname === "/api/apply/runs";
  const ok = ALLOWED_WRITES.find(w => w.method === m && w.re.test(u.pathname)) && !(isDraft && (NO_DRAFT || allowed.some(a => a === "POST /api/apply/runs"))) && !NEVER.test(u.pathname);
  if (ok) { allowed.push(`${m} ${u.pathname}`); return req.continue(); }
  aborted.push(`${m} ${u.pathname}`); return req.abort("blockedbyclient");
});
}
// ⭐ 46v: the signed-out landing is recorded first, in a PRIVATE window of the same browser (no account, no cookie — the
// profile is never signed out); the signed-in walk follows in the profile's own window. The two parts are joined.
const guest = await (await browser.createBrowserContext()).newPage();
await guest.setViewport({ width: VW, height: VH, deviceScaleFactor: 1 });
await preparePage(guest);
const signedInPage = await browser.newPage();
await preparePage(signedInPage);
page = signedInPage;

const CAPTION_CSS = `#demo-cap{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483647;max-width:min(1100px,86vw);
  padding:12px 22px;border-radius:12px;background:rgba(14,14,16,.86);color:#fff;font:500 22px/1.35 "Inter Tight","DM Sans",system-ui,sans-serif;
  text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.35);pointer-events:none;transition:opacity .25s}`;
const caption = (text) => page.evaluate((t, css) => {
  if (!document.getElementById("demo-cap-css")) { const s = document.createElement("style"); s.id = "demo-cap-css"; s.textContent = css; document.head.appendChild(s); }
  let c = document.getElementById("demo-cap"); if (!c) { c = document.createElement("div"); c.id = "demo-cap"; document.body.appendChild(c); }
  c.textContent = t; c.style.opacity = t ? "1" : "0";
}, text, CAPTION_CSS).catch(() => {});
// ⭐ 47t: networkidle2 held some areas' pages for 5–10 s (the first 47t take ran 186 s, the lesson page never showed) —
// the DOM, then at most 3 s of quiet, then the beat waits for its own element (`ready`).
const go = async (p, ready = null) => { await page.goto(BASE + p, { waitUntil: "domcontentloaded", timeout: 45000 }).catch(() => {});
  await page.waitForNetworkIdle({ idleTime: 400, timeout: 3000 }).catch(() => {});
  if (ready) await page.waitForSelector(ready, { visible: true, timeout: 8000 }).catch(() => {}); await sleep(400); };
const smoothScroll = (px, ms = 1800) => page.evaluate((px, ms) => new Promise(r => { const y0 = scrollY, t0 = performance.now(); const f = (t) => { const k = Math.min(1, (t - t0) / ms); scrollTo(0, y0 + px * (k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2)); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f); }), px, ms);
const clickText = (re, sel = "button, a, [role=button]") => page.evaluate((src, sel) => { const re = new RegExp(src, "i"); const el = [...document.querySelectorAll(sel)].find(e => re.test((e.textContent || "").trim()) && e.offsetParent); if (el) { el.scrollIntoView({ block: "center" }); el.click(); return true; } return false; }, re.source, sel);
// Types into ONE element only: it must hold the focus first — stray keys would reach the board's shortcuts (Enter opens a
// posting, S saves). Each key goes to the element's own handle, never the page.
const typeSlow = async (sel, text) => {
  const el = await page.waitForSelector(sel, { visible: true, timeout: 10000 });
  await el.focus(); await sleep(150);
  if (!(await el.evaluate(e => e === document.activeElement))) throw new Error(`${sel} did not take the focus`);
  await el.type(text, { delay: 45 });
};
// ⭐ 46s · hover like a person: bring the mark into view, glide the pointer to it (its tooltip opens), hold
const hover = async (sel, { nth = 0, hold = 2200 } = {}) => {
  const els = await page.$$(sel); const el = els[Math.min(nth, els.length - 1)];
  if (!el) return false;
  await el.evaluate(e => e.scrollIntoView({ block: "center", behavior: "smooth" })); await sleep(700);
  const b = await el.boundingBox(); if (!b) return false;
  await page.mouse.move(b.x + b.width / 2, b.y + Math.min(b.height / 2, 40), { steps: 18 }); await sleep(hold);
  return true;
};
const scrollToSel = async (sel) => { await page.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: "start", behavior: "smooth" }), sel); await sleep(1200); };
const enterIn = async (sel) => { const el = await page.$(sel); if (await el?.evaluate(e => e === document.activeElement)) await el.press("Enter"); else throw new Error(`${sel} lost the focus`); };
// ⭐ 47t: the simulated week's mark — on the page while SIM is on, so no viewer can take it for the account's own
const simMark = () => page.evaluate(() => { if (document.getElementById("demo-sim")) return; const d = document.createElement("div"); d.id = "demo-sim";
  d.textContent = "SIMULATED FOR THIS DEMO · made-up companies · nothing was sent";
  d.style.cssText = "position:fixed;top:14px;right:18px;z-index:2147483647;padding:8px 14px;border-radius:8px;background:#b4231a;color:#fff;font:600 14px/1.2 system-ui,sans-serif;letter-spacing:.04em;box-shadow:0 4px 16px rgba(0,0,0,.25);pointer-events:none";
  document.body.appendChild(d); }).catch(() => {});

/** The script: [id, caption, narration]. The narration says how draft works; the caption names the step. */
// ⭐ 47t (owner 12-04: "redo the demo with the narration again since we have updates in the site, use the full 180 s
// properly covering everything we offer, simulate the autoapply as complete sent and replies received just for the demo"):
// the plate market and its opening sheet, Home and the extension's batch send, a SIMULATED week after it (made-up
// companies, answered in this browser only — see SIM below), Ask draft, Atlas, Your map, a course and a lesson, the
// Gazetteer, the Playground and interview practice.
// ⭐ 47t take 4 (owner 12-04: "you took 25s even before you logged in and the rushed the atlas part … the narration is very generic
// and doesnt explain how we solve the problem and what we are trying to acheive … ats fit wise sort … in ask draft … show the full
// ats card inside the job posting … the library with all the different sources and courses were not given time, each part needs a
// good explanation of why they are there and how they help"): one landing line; each line says the problem and how the part
// helps; Ask draft sets the filters AND Best fit; the ATS card turned over; the Library's collections; a Playground problem opened.
// The Gazetteer beat is dropped for time (the agent's pick — the Library and the lesson took its seconds).
export const LINES = {
  landing: ["Job hunting: hundreds of applications, filtered out unread. draft finds the jobs that fit you — and applies only when you say so",
    "Job hunting means hundreds of applications filtered out unread, then silence. draft finds the jobs that truly fit you, and applies only when you say so."],
  market: ["The market: every posting from employers' own career pages, each scored against your résumé",
    "Signed in, this is the market: every posting straight from employers' own career pages, nothing stale or reposted, each one scored against your résumé."],
  ask: ["Ask draft: filters and order in plain words — “remote jobs in New York, best fit first”",
    "Filters shouldn't take ten clicks. Just ask draft: remote jobs in New York, best fit first. It sets the filters, and ranks the page by how well your résumé fits."],
  opening: ["Open one: pay, workstyle and visa first — they decide if it's worth your time",
    "Open one. Pay, workstyle and visa sponsorship come first, since those decide whether it's worth your time."],
  ats: ["The full ATS card: every keyword the posting asks for — what's on your résumé, what's missing",
    "The fit card counts what this posting asks for that's on your résumé. Turn it over for the full ATS card: every keyword, grouped, the missing ones marked. It's the same check employers' tracking systems run, so you see what would filter you out, and what to fix."],
  draft: ["Draft this job: a résumé tailored truthfully and the employer's form filled — then it stops for you",
    "Press Draft. It tailors your résumé to this one job, truthfully, never inflating your experience, fills in the employer's form, and stops for you."],
  home: ["Home: every application in one place — Send all hands the ready ones to the extension",
    "Home keeps every application in one place. When drafts are ready, Send all hands them to the browser extension, which submits them one by one in your own Chrome."],
  sim: ["SIMULATED for this demo — made-up companies, nothing was sent",
    "Here's a week later, simulated with made-up companies. Everything went out, and each reply, an interview, an assessment, an offer, a rejection, is filed on its own application automatically."],
  never: ["Ask me first: nothing is sent until you approve it — an eligibility answer is never guessed",
    "You stay in charge: nothing is sent until you approve it, and an eligibility answer is never guessed."],
  atlas: ["Atlas closes the skill gap: all of computing as eight regions, transistors to the cloud",
    "Landing the interview is half of it. Atlas closes the skill gap: all of computing as eight regions, from transistors to the cloud."],
  map: ["Your map: what the jobs you want actually ask for — counted from live postings",
    "Your map counts what the jobs you want actually ask for, from live postings, so you learn what moves your chances, not what's trending."],
  library: ["The Library: videos, lectures, papers, essays, practice sites and books — each picked for a lesson",
    "The Library gathers the best outside material: short videos, lectures, papers, essays, practice sites and the classic books, each picked for a lesson and filed by region, so you always know what to read next. And the courses string it all into paths, from computing fundamentals to system design."],
  lesson: ["A lesson: plain words → the science → the math, and a guess before each explanation",
    "A lesson teaches one idea the way it sticks: plain words, then the science, then the math, and it asks you to guess before it explains, so you think instead of skim. Every step has a picture that moves with the idea, like this switch and bulb."],
  playground: ["The Playground: problems written as real work — the pattern is never named",
    "The Playground turns that into practice. Problems read like real work, like this rail operator's delay board, and never name the pattern, so you learn to spot which tool fits: the skill interviews actually test. Your progress is kept by skill, and a problem comes back when it's due for review."],
  interview: ["Interview practice: every line on your résumé, asked about the way an interviewer would",
    "Interview practice asks about every line on your résumé, the way a real interviewer would, so nothing on it catches you off guard."],
  close: ["draft — find the jobs that fit, apply with confidence, grow into the next role.  jobsviadraft.com",
    "draft. Find the jobs that fit, apply with confidence, and grow into the next role. jobs via draft dot com."],
};

// the clips, made BEFORE the browser opens (cached by voice + text), with their lengths
const clip = {};
if (VOICE) {
  fs.mkdirSync(CLIPS, { recursive: true });
  for (const [id, [, text]] of Object.entries(LINES)) {
    const f = path.join(CLIPS, `${VOICE}-${createHash("sha1").update(text).digest("hex").slice(0, 12)}.mp3`);
    // edge-tts can exit 0 with an EMPTY file (a dropped connection, 46t): retry, and never keep a 0-byte clip in the cache
    // ⭐ 47t: the service also refuses bursts for a minute or so (NoAudioReceived on any text) — 6 tries, 20 s apart
    for (let i = 0; i < 6 && !(fs.existsSync(f) && fs.statSync(f).size > 0); i++) {
      if (i) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20000);
      fs.rmSync(f, { force: true });
      try { execFileSync("python", ["-m", "edge_tts", "--voice", VOICE, "--rate", "+8%", "--text", text, "--write-media", f], { stdio: "inherit" }); } catch { /* retried */ }
    }
    if (!(fs.existsSync(f) && fs.statSync(f).size > 0)) { fs.rmSync(f, { force: true }); throw new Error(`no voice for "${id}" after 6 tries`); }
    const sec = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());
    clip[id] = { f, ms: Math.round(sec * 1000) };
  }
  console.log(`voice ${VOICE}: ${Object.keys(clip).length} clips, ${Math.round(Object.values(clip).reduce((a, c) => a + c.ms, 0) / 1000)} s spoken`);
}
if (flag("--voice-only")) { await browser.close(); process.exit(0); }

// signed in?
await go("/app");
const me = await page.evaluate(async () => (await fetch("/api/auth/me")).json()).catch(() => ({}));
if (!me.authenticated) { console.error("REFUSING: the profile is signed out — sign in once in that profile, then run again"); await browser.close(); process.exit(3); }
// ⭐ 47t: the profile's own browser state (board filters Ask draft sets, open cards) is put back after the take
const lsBefore = await page.evaluate(() => JSON.stringify(Object.entries(localStorage))).catch(() => null);

// ⭐ 46v · PART 1, signed out: the landing — the deck dealing, the shelf, what draft never does
const LWEBM = OUT.replace(/\.mp4$/i, "") + ".landing.webm";
page = guest;
await go("/");
// ⭐ 47t take 8: the deck card loads after the page — take 7 opened on its "Today's picks are on their way" state
await page.waitForFunction(() => !/on their way/i.test(document.body.innerText.slice(0, 4000)), { timeout: 8000 }).catch(() => {}); await sleep(600);
const lrec = await page.screencast({ path: LWEBM });
const l0 = Date.now();
const lspoken = [];
const lbeat = async (id, fn = async () => {}, { min = 0, tail = 350 } = {}) => {
  const s = Date.now(); await caption(LINES[id][0]);
  if (clip[id]) lspoken.push({ id, at: s - l0 });
  try { await fn(); } finally { const need = Math.max(clip[id]?.ms ?? 3800, min) + tail - (Date.now() - s); if (need > 0) await sleep(need); }
};
const lsteps = [];
try {
  // ⭐ 47t take 4 (owner 12-04: "you took 25s even before you logged in"): ONE line on the signed-out landing — the deck, then the shelf
  await lbeat("landing", async () => { await page.mouse.move(8, 8); await sleep(3800); await scrollToSel("[data-landing-shelf]"); await hover("[data-landing-book] button", { nth: 1, hold: 1400 }); }, { tail: 150 });
  lsteps.push({ name: "landing", ok: true });
} catch (e) { lsteps.push({ name: "landing", ok: false, error: e.message.slice(0, 160) }); }
await lrec.stop().catch(() => {});
const landingMs = Date.now() - l0;
await guest.close().catch(() => {});
page = signedInPage;

const WEBM = OUT.replace(/\.mp4$/i, "") + ".webm";
const rec = await page.screencast({ path: WEBM });
const t0 = Date.now();
const steps = [], spoken = [];
const step = async (name, fn) => { const s = Date.now(); try { await fn(); steps.push({ name, s: Math.round((s - t0) / 1000), ok: true }); } catch (e) { steps.push({ name, s: Math.round((s - t0) / 1000), ok: false, error: e.message.slice(0, 160) }); } };
/** One beat: the caption shows and the line starts; the actions run under it; the beat ends when both are done. */
const beat = async (id, fn = async () => {}, { min = 0, tail = 350 } = {}) => {
  const s = Date.now(); await caption(LINES[id][0]);
  if (clip[id]) spoken.push({ id, at: s - t0 });
  try { await fn(); } finally {
    const need = Math.max(clip[id]?.ms ?? 3800, min) + tail - (Date.now() - s);
    if (need > 0) await sleep(need);
  }
};
// ⭐ 47t: each beat navigates UNDER its own line (the voice runs on while the page loads), then puts the caption back.
const at = async (id, p, ready = null) => { await go(p, ready); await caption(LINES[id][0]); };
try {
  await step("market", async () => {
    await beat("market", async () => { await at("market", "/app/jobs", "[data-bubble]"); await hover("[data-finder-sentence], [data-board-headline]", { hold: 2000 });
      await hover("[data-bubble]", { nth: 0, hold: 1500 }); });
  });
  // ⭐ 47t take 4 (owner 12-04: "try to do a ats fit wise sort along with other instructions in ask draft so that we can show the
  // best fitting jobs on the page") — one sentence sets the filters AND Best fit (88251244); the board re-reads (GETs only)
  await step("ask", async () => {
    await beat("ask", async () => {
      await page.evaluate(() => scrollTo({ top: 0 })); await sleep(200);
      if (!(await page.$("[data-ask-draft][data-open='true']"))) await page.click("[data-tiny-launch]");
      const INPUT = "[data-ask-draft][data-open='true'] [data-ask-input]";
      await page.waitForSelector(INPUT, { visible: true, timeout: 10000 }); await sleep(300);
      await typeSlow(INPUT, "show me remote jobs in New York, best fit first"); await enterIn(INPUT); await sleep(2300);
      await page.click("[data-ask-close]").catch(() => {}); await sleep(700);
      await page.waitForSelector("[data-bubble]", { visible: true, timeout: 8000 }).catch(() => {});
      await hover("[data-bubble]", { nth: 0, hold: 1300 }); await hover("[data-bubble]", { nth: 1, hold: 800 });
    });
  });
  await step("opening", async () => {
    await beat("opening", async () => {
      await page.mouse.move(8, 8);
      // a posting not drafted yet (an earlier take's Draft stays on the account): its Draft is the one this take presses
      // (the bubble's own state is the session's — an earlier take's Draft is read from Home's feeds, by job id; reads only)
      const taken = await page.evaluate(async () => { const ids = new Set(); const rd = async (u) => { try { return await (await fetch(u)).json(); } catch { return {}; } };
        for (const r of [...((await rd("/api/pipeline")).rows || []), ...((await rd("/api/pipeline?surface=table")).rows || [])]) ids.add(String(r.jobId));
        for (const r of (await rd("/api/apply/pending")).pending || []) ids.add(String(r.jobId));
        // ⭐ 47t take 6: a job already APPLIED (history) or in any run list — take 5 opened one, and its Draft did nothing
        // ⭐ 47t take 7: and a COMPANY already on Home — Draft asks first ("You already have 1 role at Clera … Draft anyway"), takes 5 / 6
        const cos = new Set(); const add = (r) => { if (r?.company) cos.add(String(r.company).toLowerCase()); };
        for (const r of (await rd("/api/applications/history")).rows || []) { ids.add(String(r.jobId ?? r.job_id)); add(r); }
        const runs = await rd("/api/apply/runs"); for (const k of ["submitted", "review", "gated", "inFlight", "stopped"]) for (const r of runs[k] || []) { ids.add(String(r.jobId)); add(r); }
        for (const r of (await rd("/api/pipeline")).rows || []) add(r);
        return { ids: [...ids], cos: [...cos] }; });
      // ⭐ 47t take 11: of the postings not drafted / applied yet, the one with the HIGHEST fit on the page (each take drafts one,
      // so the top of the reviewer's remote-New-York list is used up — take 10 opened a 19 % match)
      const fresh = await page.$$eval("[data-bubble]", (bs, taken) => { let best = -1, bestPct = -1;
        bs.forEach((b, i) => { if (taken.ids.includes(String(b.getAttribute("data-bubble")))) return;
          if (/^draft(ed|ing)$/.test(b.querySelector("[data-draft-state]")?.getAttribute("data-draft-state") || "")) return;
          const pct = Number(((b.textContent || "").match(/(\d{1,3})%/g) || []).pop()?.replace("%", "") ?? -1);
          if (pct > bestPct) { bestPct = pct; best = i; } });
        return best; }, taken);
      const bubble = (await page.$$("[data-bubble]"))[Math.max(0, fresh)]; await bubble.evaluate(b => b.scrollIntoView({ block: "center" })); await bubble.click(); await sleep(1800); await caption(LINES.opening[0]);
      await hover("[data-opening-facts], [data-opening-stats]", { hold: 2600 });
    });
  });
  // ⭐ 47t take 4 (owner 12-04: "also show the full ats card inside the job posting for a bit which was skipped last time")
  await step("ats", async () => {
    await beat("ats", async () => {
      await hover("[data-fit-face]", { hold: 1800 });
      await page.evaluate(() => document.querySelector("[data-fit-turn]")?.scrollIntoView({ block: "center", behavior: "smooth" })); await sleep(700);
      await hover("[data-fit-turn]", { hold: 600 }); await page.click("[data-fit-turn]"); await sleep(1400);
      await page.evaluate(() => document.querySelector("[data-opening-fit]")?.scrollIntoView({ block: "start", behavior: "smooth" })); await sleep(1100);
      await hover("[data-fit-group]", { nth: 0, hold: 1400 }); await hover("[data-fit-group]", { nth: 2, hold: 1400 });
      if (await clickText(/^Missing\s*·/, "[data-fit-filter], button")) await sleep(1800);
      await hover("[data-fit-word]", { nth: 0, hold: 1200 });
    });
  });
  await step("draft", async () => {
    await beat("draft", async () => {
      await page.evaluate(() => scrollTo({ top: 0, behavior: "smooth" })); await sleep(800);
      await hover("[data-opening-top] button, [data-opening-match] button", { hold: 900 });
      if (!NO_DRAFT && !(await clickText(/^Draft this job$/))) throw new Error("no Draft this job button on screen");
      await sleep(1500);
      // ⭐ 47t take 9: a company already on Home — draft asks first ("You already have 1 role at … Draft anyway"); the same ONE Draft
      // (01307ac5: the posting says it on ink with its OWN Draft anyway — the caption steps aside for it, 2 s)
      if (!NO_DRAFT && !allowed.length && (await page.$("[data-opening-draft-anyway]"))) {
        await caption(""); await hover("[data-opening-draft-anyway]", { hold: 2000 }); await page.click("[data-opening-draft-anyway]"); await sleep(1300); await caption(LINES.draft[0]);
      }
    });
  });
  await step("home", async () => {
    await beat("home", async () => { await at("home", "/app/auto-apply", "[data-row]"); await hover("[data-row]", { nth: 0, hold: 1600 });
      await hover("[data-send-all-ready]", { hold: 2400 }); });   // ⛔ never pressed
  });
  // ⭐ 47t · THE SIMULATED WEEK (owner 12-04): from here until the next beat, Home's reads are answered in THIS browser with
  // made-up companies (simFor below) and the page wears a "Simulated for this demo" mark. Nothing is written to the account.
  await step("sim", async () => {
    SIM.real = await page.evaluate(async () => (await fetch("/api/apply/runs")).json()).catch(() => null);
    SIM.on = true;
    await beat("sim", async () => {
      await at("sim", "/app/auto-apply", "[data-row]"); await simMark();
      for (const n of [0, 2]) await hover("[data-row]", { nth: n, hold: 1000 });
      await page.evaluate(() => document.querySelectorAll("[data-row]")[0]?.click()); await sleep(1600);
      await page.mouse.move(8, 8);
      if (await clickText(/inbox/i, "[data-home-tab], [role=tab], button")) { await sleep(600); await simMark(); await sleep(1400); }
    });
    SIM.on = false;
  });
  await step("never", async () => {
    await beat("never", async () => {
      await at("never", "/app/auto-apply", "[data-settings-open]");
      if (!(await page.$("[data-settings-open]"))) return;
      await page.click("[data-settings-open]"); await sleep(600);
      await page.click('[data-fold-top="jobs"]').catch(() => {}); await sleep(500);
      await page.evaluate(() => document.querySelector("[data-never-sent]")?.scrollIntoView({ block: "center", behavior: "smooth" })); await sleep(600);
      await hover("[data-never-sent] li", { nth: 2, hold: 1000 });
    });
  });
  // Atlas — reads only: hovers, page turns and the lesson's own tabs; "Aim for this", an answer, Submit, Run are never pressed.
  await step("atlas", async () => {
    await beat("atlas", async () => { await at("atlas", "/app/atlas", "[data-atlas-volume]"); await hover("[data-atlas-volume]", { hold: 1400 });
      await scrollToSel("[data-atlas-region]"); await hover("[data-atlas-region]", { nth: 1, hold: 1300 }); });
  });
  await step("map", async () => {
    await beat("map", async () => { await at("map", "/app/atlas/your-map", "[data-skm-applicable]"); await hover("[data-skm-applicable]", { hold: 1600 });
      await scrollToSel("[data-skm-section=wants]");
      await hover("[data-skm-tile] rect, [data-skm-tile]", { nth: 0, hold: 1600 }); });
    await page.mouse.move(8, 8);
  });
  // ⭐ 47t take 4 (owner 12-04: "the library with all the different sources and courses were not given time")
  await step("library", async () => {
    await beat("library", async () => {
      await at("library", "/app/atlas/library", "[data-collection]");
      await hover("[data-collection]", { nth: 0, hold: 900 }); await hover("[data-kind]", { nth: 0, hold: 1300 });
      for (const re of [/^Lectures/, /^Books/]) {
        if (await clickText(re, "[data-collection], [data-collection] button, [data-collection] a")) { await sleep(1100); await page.mouse.move(8, 8); await hover("[data-kind]", { nth: 1, hold: 1700 }); }
      }
      // the Courses collection opens the course library (the paths: silicon to software, DSA, OOD, system design …)
      if (await clickText(/^Courses/, "[data-collection], [data-collection] button, [data-collection] a")) { await sleep(1600); await hover("h3, h2", { nth: 3, hold: 1600 }); await hover("h3, h2", { nth: 6, hold: 1500 }); }
    });
  });
  await step("lesson", async () => {
    await beat("lesson", async () => {
      await at("lesson", "/app/atlas/courses/silicon-to-software/s1", "[data-lesson-jump]"); await hover("[data-lesson-jump]", { hold: 1200 });
      await smoothScroll(560, 1300); await sleep(500);
      await sleep(1600); await clickText(/^The science$/, "button, [role=tab]"); await sleep(2200); await clickText(/^The math$/, "button, [role=tab]"); await sleep(2200);
    });
  });
  await step("playground", async () => {
    await beat("playground", async () => {
      await at("playground", "/app/playground", "[data-discover]"); await hover("[data-discover]", { nth: 1, hold: 900 });
      const a = await page.$("a[data-discover][href$='/worst-delay-each-hour']");
      if (a) { await a.evaluate(e => e.scrollIntoView({ block: "center" })); await a.click(); } else await go("/app/playground/worst-delay-each-hour", "[data-problem]");
      await page.waitForSelector("[data-problem]", { visible: true, timeout: 8000 }).catch(() => {}); await sleep(600); await caption(LINES.playground[0]);
      await hover("[data-problem] p", { nth: 0, hold: 2000 }); await smoothScroll(330, 1200); await sleep(1200); await smoothScroll(260, 900); await sleep(1400);
      await page.evaluate(() => scrollTo({ top: 0, behavior: "smooth" })); await sleep(600); await clickText(/^Your progress$/, "a, button"); await sleep(2200);
    });
  });
  await step("interview", async () => {
    await beat("interview", async () => { await at("interview", "/app/interview/practise", "h2"); await hover("h2, h3", { nth: 2, hold: 2400 }); });
  });
  await step("close", async () => {
    await beat("close", async () => { await at("close", "/app/jobs", "[data-bubble]"); }, { tail: 1200 });
  });
} finally {
  await rec.stop().catch(() => {});
  SIM.on = false;
  if (lsBefore) await page.evaluate((s) => { const keep = new Map(JSON.parse(s)); for (const k of Object.keys(localStorage)) if (!keep.has(k)) localStorage.removeItem(k); for (const [k, v] of keep) localStorage.setItem(k, v); }, lsBefore).catch(() => {});
  await browser.close();
}
const seconds = Math.round((Date.now() - t0 + landingMs) / 1000);
const SILENT = OUT.replace(/\.mp4$/i, "") + ".silent.mp4";
// the two parts, one after the other (each scaled to the same size, constant frame rate), cut at MAX_SECONDS
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", LWEBM, "-i", WEBM, "-filter_complex",
  `[0:v]scale=${VW}:${VH},fps=25,setsar=1[a];[1:v]scale=${VW}:${VH},fps=25,setsar=1[b];[a][b]concat=n=2:v=1:a=0[v]`, "-map", "[v]",
  "-c:v", "libx264", "-pix_fmt", "yuv420p", "-preset", "medium", "-crf", "22", "-movflags", "+faststart", "-t", String(MAX_SECONDS), spoken.length || lspoken.length ? SILENT : OUT], { stdio: "inherit" });
fs.rmSync(WEBM, { force: true }); fs.rmSync(LWEBM, { force: true });
spoken.unshift(...lspoken.map((s) => ({ ...s, landing: true })));
for (const s of spoken) if (!s.landing) s.at += landingMs;
steps.unshift(...lsteps);
if (spoken.length) {
  // each line laid at the moment its beat began, mixed (no normalising, so a lone line keeps its loudness), muxed in
  const ins = spoken.flatMap(s => ["-i", clip[s.id].f]);
  const f = spoken.map((s, i) => `[${i + 1}:a]adelay=${s.at}|${s.at}[a${i}]`).join(";") + ";" + spoken.map((_, i) => `[a${i}]`).join("") + `amix=inputs=${spoken.length}:normalize=0,apad[aud]`;
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", SILENT, ...ins, "-filter_complex", f, "-map", "0:v", "-map", "[aud]", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", OUT], { stdio: "inherit" });
  fs.rmSync(SILENT, { force: true });
}
const bad = aborted.filter(a => NEVER.test(a));
console.log(JSON.stringify({ out: OUT, seconds, landingSeconds: Math.round(landingMs / 1000), size: `${VW}x${VH}`, voice: VOICE, steps, spoken, allowedWrites: allowed, abortedWrites: aborted }, null, 1));
if (seconds > MAX_SECONDS) console.error(`⚠ the walk took ${seconds} s — the mp4 is cut at ${MAX_SECONDS} s`);
if (bad.length) { console.error(`⛔ the page tried ${bad.length} send / approve / submit request(s) — aborted, but look at why: ${bad.join(", ")}`); process.exit(1); }
