// scripts/walk47t.mjs — ⭐ 47t (owner 12-04: "run the browser tests and the walks"). The real-Chrome walks the log held open:
//   (1) the D209 Atlas bar — hover opens a view's menu, leaving the bar closes it, a click on the view goes to its page;
//   (2) a lesson + its walk-through (step tabs, step by step ↔ side by side) + the bar's Courses menu into a course;
//   (3) Home on the real shell (12-02's rebuild): the Run ticket (Run disabled while paused, ⏸ ↔ ▶), the hover-only checkbox
//       (and always shown under `hover: none`), group by company, the tickets at the foot.
// On PRODUCTION as the reviewer profile (it holds real Home data; a scaled fixture's synthetic person has none) — READ ONLY:
// every non-GET is aborted and listed, and nothing is pressed that would write (Run, ⏸ / ▶, Send, Approve are only read).
//   node scripts/walk47t.mjs --profile <dir> [--out tmp/walk47t-out]
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";

const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const PROFILE = arg("--profile"); if (!PROFILE) throw new Error("--profile <dir> (a signed-in Chrome profile) is required");
const OUT = path.resolve(arg("--out", "tmp/walk47t-out")); fs.mkdirSync(OUT, { recursive: true });
const BASE = "https://jobsviadraft.com";
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [], aborted = [];
const say = (name, ok, what) => { results.push({ name, ok, what }); console.log(`${ok ? "PASS" : "FAIL"} ${name}: ${what}`); };

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, userDataDir: PROFILE,
  args: ["--no-first-run", "--window-size=1440,900", "--disable-features=HttpsFirstBalancedModeAutoEnable"], defaultViewport: { width: 1440, height: 900 } });
const page = await browser.newPage(); await page.setRequestInterception(true);
page.on("request", (r) => { const m = r.method(); if (["GET", "HEAD", "OPTIONS"].includes(m)) return r.continue(); aborted.push(`${m} ${new URL(r.url()).pathname}`); r.abort("blockedbyclient"); });
const errors = []; page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 160)));
const go = async (p, ready) => { await page.goto(BASE + p, { waitUntil: "domcontentloaded", timeout: 60000 }).catch(() => {});
  await page.waitForNetworkIdle({ idleTime: 500, timeout: 8000 }).catch(() => {}); if (ready) await page.waitForSelector(ready, { visible: true, timeout: 15000 }).catch(() => {}); await sleep(600); };
const shot = (n) => page.screenshot({ path: path.join(OUT, `${n}.png`) }).catch(() => {});
const center = async (sel) => { const el = await page.$(sel); const b = el && await el.boundingBox(); return b ? { x: b.x + b.width / 2, y: b.y + b.height / 2 } : null; };

try {
  const me = await page.goto(BASE + "/api/auth/me").then((r) => r.json()).catch(() => ({}));
  if (!me.authenticated) throw new Error("the profile is signed out");

  // ── (1) THE D209 ATLAS BAR ────────────────────────────────────────────────────────────────────────────────────────────
  await go("/app/atlas", "[data-area-drop]");
  const drops = await page.$$eval("[data-area-drop]", (els) => els.map((e) => e.getAttribute("data-area-drop")));
  say("bar · views with a menu", drops.length >= 2, drops.join(", "));
  for (const id of drops) {
    const c = await center(`[data-area-view="${id}"]`); if (!c) { say(`bar · ${id}`, false, "no view link"); continue; }
    await page.mouse.move(c.x, c.y, { steps: 8 }); await sleep(500);
    const openNow = await page.$eval(`[data-area-drop="${id}"]`, (e) => !!e.querySelector(".pl-drop") && e.querySelector("[aria-expanded]")?.getAttribute("aria-expanded") === "true");
    await shot(`1-bar-${id}-hover`);
    await page.mouse.move(c.x, 600, { steps: 10 }); await sleep(500);   // off the bar, down into the page
    const closed = await page.$eval(`[data-area-drop="${id}"]`, (e) => !e.querySelector(".pl-drop"));
    say(`bar · ${id} · hover opens, leaving closes`, openNow && closed, `open on hover ${openNow} · closed after leaving ${closed}`);
  }
  if (drops[0]) {
    const id = drops[0], href = await page.$eval(`[data-area-view="${id}"]`, (e) => e.getAttribute("href"));
    const c = await center(`[data-area-view="${id}"]`); await page.mouse.move(c.x, c.y, { steps: 6 }); await sleep(300); await page.mouse.click(c.x, c.y); await sleep(1800);
    const where = await page.evaluate(() => location.pathname);
    say(`bar · ${id} · a click goes to its page`, where === new URL(href, BASE).pathname, `href ${href} → now on ${where}`);
  }

  // ── (2) THE COURSES MENU → A COURSE → A LESSON AND ITS WALK-THROUGH ──────────────────────────────────────────────────
  await go("/app/atlas", "[data-area-drop]");
  const cc = await center('[data-area-view="courses"]');
  if (cc) {
    await page.mouse.move(cc.x, cc.y, { steps: 8 }); await sleep(600); await shot("2-courses-menu");
    const items = await page.$$eval('[data-area-drop="courses"] .pl-drop a', (as) => as.map((a) => [a.textContent.trim().slice(0, 40), a.getAttribute("href")]));
    say("courses menu · lists courses", items.length > 0, `${items.length} links: ${items.slice(0, 5).map(([t]) => t).join(" | ")}`);
    const pick = items.find(([, h]) => /\/courses\/[^/]+$/.test(h || "")) || items[0];
    if (pick) {
      const link = (await page.$$('[data-area-drop="courses"] .pl-drop a'))[items.indexOf(pick)];
      await link.click(); await sleep(2200);
      const where = await page.evaluate(() => location.pathname);
      say("courses menu · a course opens", where === new URL(pick[1], BASE).pathname, `"${pick[0]}" → ${where}`); await shot("2-course");
    }
  } else say("courses menu", false, "no Courses view in the bar");
  await go("/app/atlas/courses/silicon-to-software/s1", "[data-lesson-jump]");
  const title = await page.$eval("h1, h2", (e) => e.textContent.trim()).catch(() => "");
  say("lesson · opens", !!title, `"${title.slice(0, 50)}"`);
  // the walk-through: the step strip, Next / Back, a guess before the words ("Just show me"), and the ZOOM LADDER (plain words →
  // the science → the math) whose "here" rung follows the step (the ladder is a record of where you are, not tabs)
  const state = () => page.evaluate(() => ({ step: [...document.querySelectorAll(".co-strip__step")].findIndex((b) => b.getAttribute("data-s") === "here"),
    steps: document.querySelectorAll(".co-strip__step").length, rung: document.querySelector('.co-zoom__rung[data-s="here"]')?.getAttribute("data-layer") || null,
    ask: !!document.querySelector(".co-ask__skip") }));
  let s0 = await state();
  say("walk-through · the step strip", s0.steps > 1 && s0.step === 0, `${s0.steps} steps, here = ${s0.step}, rung ${s0.rung}`);
  const rungs = new Set([s0.rung]); let moved = 0;
  for (let k = 0; k < Math.min(8, s0.steps - 1); k++) {
    if ((await state()).ask) { await page.click(".co-ask__skip").catch(() => {}); await sleep(500); }
    const before = (await state()).step;
    const n = await page.$(".co-next"); if (!n) break; await n.click(); await sleep(700);
    const s = await state(); if (s.step === before + 1) moved++; rungs.add(s.rung);
  }
  say("walk-through · Next moves one step each time", moved >= 3, `${moved} moves`);
  say("walk-through · the ladder's rung follows the step", rungs.size >= 2, [...rungs].join(" → "));
  const jumpTo = Math.min(2, s0.steps - 1);
  await page.$$eval(".co-strip__step", (bs, k) => bs[k].click(), jumpTo); await sleep(600);
  say("walk-through · a strip step jumps there", (await state()).step === jumpTo, `here = ${(await state()).step}`);
  const back = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((e) => /^← Back$/.test(e.textContent.trim())); b?.click(); return !!b; }); await sleep(600);
  say("walk-through · Back", back && (await state()).step === jumpTo - 1, `here = ${(await state()).step}`);
  await shot("2-lesson-math");
  const side = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((e) => /^Side by side$/i.test(e.textContent.trim())); if (!b) return null; b.click(); return true; });
  await sleep(1200); await shot("2-lesson-side");
  const sideOn = await page.evaluate(() => [...document.querySelectorAll("button")].find((e) => /^Side by side$/i.test(e.textContent.trim()))?.getAttribute("aria-pressed"));
  say("walk-through · side by side", side === true && sideOn !== "false", `pressed ${side} · aria-pressed ${sideOn}`);
  const stepBy = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((e) => /^Step by step$/i.test(e.textContent.trim())); b?.click(); return !!b; });
  await sleep(800); say("walk-through · back to step by step", stepBy, String(stepBy));

  // ── (3) HOME ON THE REAL SHELL ───────────────────────────────────────────────────────────────────────────────────────
  await go("/app/auto-apply", "[data-run-ticket]");
  const t = await page.evaluate(() => { const k = document.querySelector("[data-run-ticket]"); if (!k) return null;
    const run = k.querySelector("[data-run-now]"), hold = k.querySelector("[data-stop-everything]");
    return { held: k.getAttribute("data-held"), runDisabled: run?.disabled, holdLabel: hold?.getAttribute("aria-label"), path: hold?.querySelector("path")?.getAttribute("d"), inWorker: !!k.closest("[data-worker], .pl-lg-worker, aside, section") }; });
  if (!t) say("home · the Run ticket", false, "no [data-run-ticket]");
  else {
    const pausedOk = t.held === "true" ? t.runDisabled === true && /Resume/.test(t.holdLabel) && /^M7 4l13 8/.test(t.path) : /Pause/.test(t.holdLabel) && /^M6 4h4v16/.test(t.path);
    say("home · the Run ticket (Run off while paused, ⏸ ↔ ▶)", pausedOk, JSON.stringify(t));
  }
  await shot("3-home");
  const bub = await page.$(".pl-lg-bub");
  if (!bub) say("home · hover-only checkbox", false, "no ledger row");
  else {
    await page.mouse.move(5, 5); await sleep(300);
    const hidden = await bub.$eval(".pl-lg-bub__check", (e) => getComputedStyle(e).display).catch(() => "none (absent)");
    const b = await bub.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 }); await sleep(400);
    const shown = await bub.$eval(".pl-lg-bub__check", (e) => getComputedStyle(e).display).catch(() => "absent");
    say("home · the checkbox shows on hover only", /none/.test(hidden) && !/none|absent/.test(shown), `before ${hidden} · on hover ${shown}`);
    // a touch screen: Chrome's touch emulation makes the page report (hover: none) — the check must show without a hover
    const cdp = await page.createCDPSession(); await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 }).catch(() => {});
    await page.mouse.move(5, 5); await sleep(500);
    const noHover = await page.evaluate(() => matchMedia("(hover: none)").matches);
    const touch = await bub.$eval(".pl-lg-bub__check", (e) => getComputedStyle(e).display).catch(() => "absent");
    say("home · always shown under hover: none", noHover && !/none|absent/.test(touch), `(hover: none) ${noHover} · display ${touch}`);
    await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: false }).catch(() => {});
  }
  const g = await page.$("[data-group-company]");
  if (!g) say("home · group by company", false, "no toggle");
  else {
    const rowsBefore = await page.$$eval(".pl-lg-bub", (x) => x.length);
    const headsBefore = await page.evaluate(() => document.querySelectorAll("[data-ledger-group], .pl-lg-group, [data-company-group]").length);
    await g.click(); await sleep(1200);
    const pressed = await page.$eval("[data-group-company]", (e) => e.getAttribute("aria-pressed"));
    const headsAfter = await page.evaluate(() => document.querySelectorAll("[data-ledger-group], .pl-lg-group, [data-company-group]").length);
    const rowsAfter = await page.$$eval(".pl-lg-bub", (x) => x.length);
    await shot("3-home-grouped");
    say("home · group by company", pressed === "true" && (headsAfter !== headsBefore || rowsAfter !== rowsBefore), `aria-pressed ${pressed} · groups ${headsBefore}→${headsAfter} · rows ${rowsBefore}→${rowsAfter}`);
    await page.click("[data-group-company]"); await sleep(600);
  }
  const foot = await page.evaluate(() => { const f = document.querySelector("[data-timeline-foot]"); if (!f) return null; const p = f.parentElement; const r = f.getBoundingClientRect(), pr = p.getBoundingClientRect();
    return { last: p.lastElementChild === f || !f.nextElementSibling, gapToEnd: Math.round(pr.bottom - r.bottom), text: f.innerText.trim().slice(0, 80) }; });
  say("home · the tickets at the foot", !!foot && foot.last, JSON.stringify(foot));
  const banners = await page.evaluate(() => ({ connection: !!document.querySelector("[data-connection-banner]"), live: !!document.querySelector("[data-live-check], [data-livecheck]"), stuck: !!document.querySelector("[data-worker-stuck], [data-stuck-alert]") }));
  console.log("home · state seen (not judged — each depends on the account's state):", JSON.stringify(banners));
} catch (e) { say("walk", false, e.message.slice(0, 200)); }
finally { await browser.close(); }
const nonGet = aborted.filter((a) => !/\/api\/(telemetry|events|log)/.test(a));
console.log(`\n${results.filter((r) => r.ok).length} / ${results.length} passed · aborted writes: ${JSON.stringify(nonGet)} · page errors: ${errors.length}${errors.length ? " " + JSON.stringify(errors.slice(0, 3)) : ""}`);
fs.writeFileSync(path.join(OUT, "results.json"), JSON.stringify({ results, aborted, errors }, null, 1));
process.exit(results.every((r) => r.ok) ? 0 : 1);
