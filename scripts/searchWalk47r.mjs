// scripts/searchWalk47r.mjs — ⭐ 47r (owner 11-30: "the main search is broken … all of them … returns nothing"; then "do the live
// search walk and the contrast checks"). The REAL-CHROME walk of every way into the board's search, against the real server
// booted from this checkout on a COPY of the 100k synthetic fixture (never the original), as a SYNTHETIC person registered
// through the API. Then D205 (e): axe-core's colour-contrast rule on the pages D205 touched, in Paper and Dusk (light + dark).
//   node scripts/searchWalk47r.mjs [copyDir=tmp/walk47r]
// ⛔ The harness key leak (memory): every model / mail key is blanked and DOTENV_CONFIG_PATH points at nothing.
// axe-core is loaded into the page from cdnjs (a public library; nothing from the app is sent anywhere).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawn, execFileSync } from "node:child_process";
import Database from "better-sqlite3";
import puppeteer from "puppeteer-core";
import { resolveBrowserExecutable } from "../services/browserLauncher.js";

const ROOT = process.cwd();
const RUN = path.resolve(process.argv[2] || "tmp/walk47r");
const OUT = path.join(ROOT, "tmp", "walk47r-out");
const PORT = 4431, BASE = `http://127.0.0.1:${PORT}`;
const AXE = "https://cdnjs.cloudflare.com/ajax/libs/axe-core/4.10.2/axe.min.js";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const say = (name, ok, what) => { results.push({ name, ok, what }); console.log(`${ok ? "PASS" : "FAIL"} ${name}: ${what}`); };
if (!fs.existsSync(path.join(RUN, "resume_master.db")) || /scale-100k[\\/]?$/.test(RUN)) throw new Error(`refusing: ${RUN} must be a COPY of the fixture`);
fs.mkdirSync(OUT, { recursive: true });

{ // the copy re-seen now (else the boot's expiry retires most of it) and the rollups marked as run
  const copy = new Database(path.join(RUN, "resume_master.db"));
  copy.prepare(`UPDATE scraped_jobs SET scraped_at = ? - (id * 7919 % 518400)`).run(Math.floor(Date.now() / 1000));
  copy.prepare(`INSERT INTO app_settings (key, value, updated_at) VALUES ('d151_history_rollup_at', ?, unixepoch()) ON CONFLICT(key) DO UPDATE SET value = excluded.value`).run(String(Math.floor(Date.now() / 1000)));
  copy.close();
}
const env = { ...process.env, RM_DATA_DIR: RUN, PORT: String(PORT), NODE_ENV: "development", SESSION_SECRET: "walk47r-not-real",
  COOKIE_ENCRYPTION_KEY: crypto.randomBytes(32).toString("hex"), DRAFT_SCHEMA_READER: "off", MATCH_ALERTS: "off", NETWORK_DIGEST: "off",
  DAILY_REMINDERS: "off", TAXONOMY_BACKFILL: "off", RESEND_API_KEY: "", ANTHROPIC_API_KEY: "", ANTHROPIC_KEY: "",
  DOTENV_CONFIG_PATH: "./.no-dotenv-for-walk47r" };
const server = spawn(process.execPath, ["server.js"], { cwd: ROOT, env, stdio: ["ignore", "pipe", "pipe"] });
let log = "";
server.stdout.on("data", (d) => { log += d; if (log.length > 2e6) log = log.slice(-1e6); });
server.stderr.on("data", (d) => { log += d; if (log.length > 2e6) log = log.slice(-1e6); });
const kill = () => { try { process.kill(server.pid, "SIGKILL"); } catch { /* gone */ } try { execFileSync("taskkill", ["/PID", String(server.pid), "/T", "/F"], { stdio: "ignore" }); } catch { /* gone */ } };
process.on("exit", () => { try { fs.writeFileSync(path.join(OUT, "server.log"), log); } catch { /* best effort */ } kill(); });   // ⭐ 47t: keep the server log (a slow read needs it)

let browser = null;
try {
  const t0 = Date.now();
  for (;;) {
    if (server.exitCode != null) throw new Error(`server exited:\n${log.slice(-3000)}`);
    const s = await fetch(`${BASE}/api/health/ready`).then((r) => r.status).catch(() => 0);
    if (s === 200) break;
    if (Date.now() - t0 > 540000) throw new Error(`not ready in 9 minutes:\n${log.slice(-3000)}`);
    await sleep(500);
  }
  console.log(`ready in ${Math.round((Date.now() - t0) / 1000)} s`);
  // ⭐ 47r: the search's stored text is filled in the background after boot (services/jobs/boardSearch.js) — production's has
  // long finished by the time anyone searches; the walk waits for it, and says how long it took
  { const f0 = Date.now(); while (!/\[search-text\] stored/.test(log) && Date.now() - f0 < 300000) await sleep(1000);
    console.log(`search text ${(log.match(/\[search-text\] stored.*/) || ["NOT stored in 5 min"])[0]}`); }
  // ⭐ 47s: the fixture's boot fit passes (one per synthetic person, 20–55 s each, in the same read pool) held every read 4–20 s
  // in the first walk — the searches answered, after the walk's waits. Production's searches come long after its boot; the walk
  // waits until no [board-fit] line has arrived for 20 s (at most 8 minutes), and says how long that took.
  { const q0 = Date.now(); let last = log.length, quietSince = Date.now();
    while (Date.now() - q0 < 480000) { await sleep(1000); const tail = log.slice(last); last = log.length; if (/\[board-fit\]/.test(tail)) quietSince = Date.now(); else if (Date.now() - quietSince > 20000) break; }
    console.log(`boot fit passes settled in ${Math.round((Date.now() - q0) / 1000)} s`); }

  const resolution = await resolveBrowserExecutable();
  browser = await puppeteer.launch({ executablePath: resolution.path, headless: "new", pipe: true, protocolTimeout: 240000, args: ["--no-first-run", "--no-default-browser-check"] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // every board read, with what it asked and what came back
  const reads = [], apiSeen = {};
  const sent = new WeakMap();   // ⭐ 47t: when each board read LEFT the page (a slow answer vs a late ask)
  page.on("request", (rq) => { sent.set(rq, Date.now()); });
  page.on("response", async (res) => {
    const u = new URL(res.url());
    if (u.pathname.startsWith("/api/")) apiSeen[u.pathname] = (apiSeen[u.pathname] || 0) + 1;
    if (u.pathname !== "/api/jobs") return;
    let n = null, total = null;
    try { const j = await res.json(); const rows = j.jobs || j.rows || j.items || (Array.isArray(j) ? j : null); n = rows ? rows.length : null; total = j.total ?? j.count ?? null; } catch { /* not json */ }
    reads.push({ at: Date.now(), sentAt: sent.get(res.request()) ?? null, search: u.searchParams.get("role") ?? u.searchParams.get("localSearch") ?? u.searchParams.get("search"), params: u.search, status: res.status(), n, total });
  });
  const api = (url, method = "GET", body = null) => page.evaluate(async (u, m, b) => {
    const r = await fetch(u, { method: m, credentials: "include", headers: { "content-type": "application/json" }, body: b ? JSON.stringify(b) : undefined });
    let j = null; try { j = await r.json(); } catch { j = null; } return { status: r.status, body: j };
  }, url, method, body);

  // a SYNTHETIC person, with a title so the board has a lane
  await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
  const who = `walk47r-${Date.now().toString(36)}`;
  const reg = await api("/api/auth/register", "POST", { username: who, password: "Walk47r-Passw0rd!", profile: { email: `${who}@example.invalid`, first_name: "Rin", last_name: "Example" } });
  const me = await api("/api/auth/me");
  const uid = me.body?.user?.id;
  say("register", reg.status < 400 && uid != null, `${reg.status} user ${uid}`);
  { const db = new Database(path.join(RUN, "resume_master.db")); db.pragma("busy_timeout = 5000");
    db.prepare(`UPDATE user_profile SET current_job_title = 'Software Engineer' WHERE user_id = ?`).run(uid);
    // ⛔ the board is profile-scoped: a person with no job profile gets reason no_active_profile and zero rows (the first run's 0/8)
    if (!db.prepare("SELECT 1 FROM domain_profiles WHERE user_id = ?").get(uid))
      db.prepare("INSERT INTO domain_profiles (user_id, profile_name, role_family, domain, is_active) VALUES (?, 'Software', 'engineering', 'software', 1)").run(uid);
    try { db.prepare("UPDATE users SET domain_profile_complete = 1 WHERE id = ?").run(uid); } catch { /* older schema */ }
    db.close(); }
  await page.evaluateOnNewDocument(() => { try { localStorage.setItem("draft:extension-prompt-seen", "1"); } catch {} });

  const board = () => page.evaluate(() => {
    const rows = [...document.querySelectorAll("article.pl-bub, .pl-bub__row article, .pl-bub")];
    const seen = new Set(), list = [];
    for (const r of rows) { const t = r.querySelector(".pl-bub__title")?.textContent?.trim(); const c = r.querySelector(".pl-bub__co")?.textContent?.trim(); if (t && !seen.has(t + c)) { seen.add(t + c); list.push({ t, c }); } }
    const lane = document.querySelector(".pl-lane__q")?.textContent?.trim() || null;
    const empty = document.querySelector("[data-board-empty], .pl-bubs__empty, .pl-empty")?.textContent?.trim()?.slice(0, 160) || null;
    return { rows: list, lane, empty, url: location.pathname + location.search };
  });
  const waitRows = async (pred, ms = 20000) => { const t = Date.now(); let b; do { b = await board(); if (pred(b)) return b; await sleep(400); } while (Date.now() - t < ms); return b; };
  const lastRead = (since) => reads.filter((r) => r.at >= since).at(-1) || null;
  const openFind = async () => { await page.keyboard.press("Escape").catch(() => {}); await page.mouse.click(5, 450); await page.keyboard.press("/"); await page.waitForSelector("[data-dock-find] input.df__input", { visible: true, timeout: 8000 }); };
  const typeFind = async (q) => { const el = await page.$("[data-dock-find] input.df__input"); await el.click({ clickCount: 3 }); await page.keyboard.press("Backspace"); await el.type(q, { delay: 25 }); await sleep(1200); };
  const shot = (n) => page.screenshot({ path: path.join(OUT, `${n}.png`) });

  // 0 · the market, as it lands
  await page.goto(`${BASE}/app/jobs`, { waitUntil: "networkidle2", timeout: 90000 });
  const base = await waitRows((b) => b.rows.length > 0, 30000);
  say("market lands with postings", base.rows.length > 0, `${base.rows.length} rows on screen · first "${base.rows[0]?.t}" at ${base.rows[0]?.c}`);
  console.log("   api seen:", JSON.stringify(apiSeen));
  await shot("0-market");

  // 1 · the dock on the market: a word, Enter (This page)
  let t = Date.now();
  await openFind(); await typeFind("Mobile"); await shot("1a-find-open"); await page.keyboard.press("Enter");
  let b = await waitRows((x) => x.rows.length > 0 && x.rows.every((r) => /mobile/i.test(r.t + " " + r.c)), 20000);
  let rd = lastRead(t);
  say("dock · market · 'Mobile' ↵", rd?.search?.toLowerCase() === "mobile" && b.rows.length > 0 && b.rows.every((r) => /mobile/i.test(r.t)),
    `read search=${JSON.stringify(rd?.search)} → ${rd?.n} rows (total ${rd?.total}) · on screen ${b.rows.length}: ${b.rows.slice(0, 3).map((r) => r.t).join(" | ")} · lane shows ${JSON.stringify(b.lane)}`);
  await shot("1b-market-mobile");

  // 2 · a company name typed, Enter — the board's search covers company too
  t = Date.now();
  await openFind(); await typeFind("Summit Logistics"); await shot("2a-find-company");
  const groups = await page.evaluate(() => [...document.querySelectorAll("[data-find-group]")].map((g) => `${g.dataset.findGroup}:${g.querySelectorAll(".df__hit").length}`));
  await page.keyboard.press("Enter");
  b = await waitRows((x) => x.rows.length > 0 && x.rows.every((r) => /summit logistics/i.test(r.c)), 20000);
  rd = lastRead(t);
  say("dock · market · 'Summit Logistics' ↵", b.rows.length > 0 && b.rows.every((r) => /summit logistics/i.test(r.c)),
    `groups shown [${groups.join(", ")}] · read search=${JSON.stringify(rd?.search)} → ${rd?.n} rows · on screen ${b.rows.length}: ${b.rows.slice(0, 3).map((r) => `${r.t} @ ${r.c}`).join(" | ")}`);
  await shot("2b-market-company");

  // 3 · a job title picked from the list
  t = Date.now();
  await openFind(); await typeFind("Data Eng");
  const titleHit = await page.$("[data-find-group='titles'] .df__hit");
  if (titleHit) {
    const label = await titleHit.evaluate((e) => e.textContent.trim());
    await titleHit.click();
    b = await waitRows((x) => x.rows.length > 0 && x.rows.every((r) => /data engineer/i.test(r.t)), 20000);
    rd = lastRead(t);
    say("dock · title pick", b.rows.length > 0 && b.rows.every((r) => /data engineer/i.test(r.t)), `picked "${label}" · read search=${JSON.stringify(rd?.search)} → ${rd?.n} · on screen ${b.rows.length}: ${b.rows.slice(0, 3).map((r) => r.t).join(" | ")}`);
  } else say("dock · title pick", false, `no JOB TITLES group for "Data Eng" (groups: ${(await page.evaluate(() => [...document.querySelectorAll("[data-find-group]")].map((g) => g.dataset.findGroup))).join(", ")})`);
  await shot("3-title-pick");

  // 4 · a role picked (the board's headline lane, not the word search)
  t = Date.now();
  await openFind(); await typeFind("Backend");
  const roleHit = await page.$("[data-find-group='roles'] .df__hit");
  if (roleHit) {
    const label = await roleHit.evaluate((e) => e.textContent.trim());
    await roleHit.click();
    // a role REPLACES the word: the read that counts is the role's without the typed word (the first can still carry it)
    { const r0 = Date.now(); while (Date.now() - r0 < 25000 && !reads.some((r) => r.at >= t && /subcategory=/.test(r.params) && !/localSearch=/.test(r.params))) await sleep(400); }
    const after = reads.filter((r) => r.at >= t);
    b = await waitRows((x) => x.rows.length > 0, 15000);
    say("dock · role pick", after.some((r) => /subcategory=/.test(r.params) && !/localSearch=/.test(r.params) && r.n > 0) && b.rows.length > 0, `picked "${label}" · ${after.length} read(s), last ${after.at(-1)?.params?.slice(0, 160)} → ${after.at(-1)?.n} · on screen ${b.rows.length}: ${b.rows.slice(0, 3).map((r) => r.t).join(" | ")}`);
  } else say("dock · role pick", false, `no ROLES group for "Backend"`);
  await shot("4-role-pick");

  // 5 · from ANOTHER page (Atlas): type, Enter — the owner's case
  await page.goto(`${BASE}/app/atlas`, { waitUntil: "networkidle2", timeout: 90000 }); await sleep(1500);
  t = Date.now();
  await openFind(); await typeFind("Mobile"); await shot("5a-atlas-find");
  await page.keyboard.press("Enter"); await sleep(800);
  let where = await page.evaluate(() => location.pathname);
  if (where !== "/app/jobs") {   // This page on Atlas has nothing to filter: the scope buttons say what Enter does
    const scopes = await page.evaluate(() => [...document.querySelectorAll(".df__scopes button")].map((x) => `${x.textContent.trim()}${x.getAttribute("aria-pressed") === "true" ? "*" : ""}`));
    say("dock · Atlas · Enter goes to the postings", false, `Enter left us on ${where}; scopes [${scopes.join(", ")}]`);
    const every = await page.$$(".df__scopes button");
    for (const x of every) if (/everywhere|postings|market/i.test(await x.evaluate((e) => e.textContent))) { await x.click(); break; }
    await page.keyboard.press("Enter"); await sleep(800); where = await page.evaluate(() => location.pathname);
  }
  b = await waitRows((x) => x.rows.length > 0 && x.rows.every((r) => /mobile/i.test(r.t)), 25000);
  rd = lastRead(t);
  say("dock · Atlas · 'Mobile' → the market, filtered", where === "/app/jobs" && b.rows.length > 0 && b.rows.every((r) => /mobile/i.test(r.t)),
    `now on ${where} · read search=${JSON.stringify(rd?.search)} → ${rd?.n} · on screen ${b.rows.length}: ${b.rows.slice(0, 3).map((r) => r.t).join(" | ")} · lane ${JSON.stringify(b.lane)}`);
  await shot("5b-from-atlas");

  // 6 · the market's own lane search
  await page.goto(`${BASE}/app/jobs`, { waitUntil: "networkidle2", timeout: 90000 }); await waitRows((x) => x.rows.length > 0, 30000);
  t = Date.now();
  // ⭐ 47t: the lane's search button was removed in 47s (48d5135c) — ONE market search under the sentence ([data-market-search]),
  // the postings' words and the role finder in one bar; Enter with no role row chosen keeps the words as the search.
  const laneBtn = await page.$("[data-market-search] input[type=search]");
  if (laneBtn) {
    await laneBtn.click(); await sleep(400);
    const field = laneBtn;
    await field.type("Site Reliability", { delay: 25 }); await page.keyboard.press("Enter");
    b = await waitRows((x) => x.rows.length > 0 && x.rows.every((r) => /site reliability/i.test(r.t)), 20000);
    rd = lastRead(t);
    say("lane · 'Site Reliability'", b.rows.length > 0 && b.rows.every((r) => /site reliability/i.test(r.t)), `read search=${JSON.stringify(rd?.search)} → ${rd?.n} · on screen ${b.rows.length}: ${b.rows.slice(0, 3).map((r) => r.t).join(" | ")}`);
    await shot("6a-lane");
    await page.keyboard.press("Escape"); await sleep(1500);
    b = await waitRows((x) => x.rows.length > 0 && !x.rows.every((r) => /site reliability/i.test(r.t)), 15000);
    say("lane · Esc clears", !b.rows.every((r) => /site reliability/i.test(r.t)), `on screen ${b.rows.length}: ${b.rows.slice(0, 3).map((r) => r.t).join(" | ")} · lane ${JSON.stringify(b.lane)}`);
    await shot("6b-lane-cleared");
  } else say("lane · search", false, "no market search field found");

  // 7 · a word nothing matches: the board says so (never a blank page)
  t = Date.now();
  await openFind(); await typeFind("Zyxwvutq");
  const none = await page.waitForSelector("[data-find-none]", { timeout: 10000 }).then((h) => h.evaluate((e) => e.textContent.trim())).catch(() => null);
  await page.keyboard.press("Enter");
  { const r0 = Date.now(); while (Date.now() - r0 < 20000 && !reads.some((r) => r.at >= t && /localSearch=zyxwvutq/i.test(r.params))) await sleep(400); }
  b = await waitRows((x) => x.rows.length === 0 && x.empty != null, 10000); rd = lastRead(t);
  say("dock · no match", none != null && b.rows.length === 0, `find says ${JSON.stringify(none)} · read search=${JSON.stringify(rd?.search)} → ${rd?.n} · board: ${b.rows.length} rows · empty note ${JSON.stringify(b.empty)}`);
  await shot("7-no-match");

  // ── D205 (e): axe colour contrast on the pages D205 touched, Paper (light) + Dusk (light, dark) ─────────────────────
  const pages = ["/app/jobs", "/app/profile", "/app/atlas", "/app/interview", "/app/playground"];
  const contrast = {};
  for (const theme of ["paper-light", "dusk-light", "dusk-dark"]) {
    const ap = await api("/api/settings/appearance", "PUT", { theme });
    if (ap.status >= 400) { say(`theme ${theme}`, false, `PUT ${ap.status}`); continue; }
    for (const p of pages) {
      await page.goto(`${BASE}${p}`, { waitUntil: "networkidle2", timeout: 90000 }).catch(() => {});
      await sleep(2500);
      const applied = await page.evaluate(() => document.documentElement.getAttribute("data-theme") || document.documentElement.dataset.themeId || null);
      await page.addScriptTag({ url: AXE }).catch((e) => errors.push(`axe load: ${e.message}`));
      const r = await page.evaluate(async () => {
        if (!window.axe) return { error: "axe did not load" };
        const out = await window.axe.run(document, { runOnly: { type: "rule", values: ["color-contrast"] }, resultTypes: ["violations"] });
        const v = out.violations[0];
        return { n: v ? v.nodes.length : 0, nodes: v ? v.nodes.slice(0, 40).map((x) => ({ t: x.target.join(" "), html: x.html.slice(0, 140), why: (x.any[0]?.data ? `${x.any[0].data.contrastRatio}:1 fg ${x.any[0].data.fgColor} bg ${x.any[0].data.bgColor} ${x.any[0].data.fontSize} ${x.any[0].data.fontWeight} (needs ${x.any[0].data.expectedContrastRatio})` : x.failureSummary?.slice(0, 160)) })) : [] };
      });
      contrast[`${theme} ${p}`] = { applied, ...r };
      console.log(`contrast ${theme} ${p} (data-theme=${applied}): ${r.error || `${r.n} violation node(s)`}`);
      for (const x of (r.nodes || []).slice(0, 12)) console.log(`   · ${x.why}  ${x.t.slice(0, 90)}  ${x.html.replace(/\s+/g, " ").slice(0, 100)}`);
      await page.screenshot({ path: path.join(OUT, `c-${theme}-${p.replace(/\//g, "_")}.png`) });
      // ⭐ 47s · D205 (f): the region ramps' dark flip on the Market and the Profile — each ramp tint / ring resolved as the page
      // renders it (a probe element inside the plate root), its luminance; in Dusk dark every tint must be dark (≤ 0.2) and the
      // ink on it must still read (≥ 4.5 : 1), in the light themes the tints stay light (≥ 0.6).
      if (p === "/app/jobs" || p === "/app/profile") {
        const ramp = await page.evaluate(() => {
          const host = document.querySelector(".plate, [data-plate-page]") || document.body;
          const probe = document.createElement("span"); host.appendChild(probe);
          const rgb = (v) => { probe.style.color = ""; probe.style.color = v; const c = getComputedStyle(probe).color, m = c.match(/[\d.]+/g); if (!m) return null; const k = /^color\(srgb/.test(c) ? 255 : 1; return m.slice(0, 3).map((x) => Number(x) * k); };   // color-mix() reads as color(srgb 0–1)
          const lum = (c) => { if (!c) return null; const [r, g, b] = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
          const ink = lum(rgb("var(--pl-ink)"));
          const out = [];
          for (let n = 1; n <= 8; n++) for (const k of ["tint", "ring"]) {
            const c = rgb(`var(--pl-r${n}-${k})`); const L = lum(c);
            out.push({ v: `--pl-r${n}-${k}`, L: L == null ? null : +L.toFixed(3), inkRatio: L == null || ink == null ? null : +((Math.max(L, ink) + 0.05) / (Math.min(L, ink) + 0.05)).toFixed(2) });
          }
          probe.remove();
          return { ink: ink == null ? null : +ink.toFixed(3), out };
        });
        const known = ramp.out.filter((x) => x.L != null);
        const dark = theme === "dusk-dark";
        const off = known.filter((x) => (dark ? x.L > 0.2 || x.inkRatio < 4.5 : x.L < 0.6));
        say(`D205 (f) ramps ${theme} ${p}`, known.length >= 8 && !off.length, `${known.length} ramp colours resolved; ink L ${ramp.ink}; ${off.length ? `off: ${off.map((x) => `${x.v} L ${x.L} ink ${x.inkRatio}:1`).join(", ")}` : dark ? "every tint dark, ink ≥ 4.5 : 1 on each" : "every tint light"}`);
        reads.push({ ramps: `${theme} ${p}`, ...ramp });
      }
    }
  }
  fs.writeFileSync(path.join(OUT, "contrast.json"), JSON.stringify(contrast, null, 2));
  fs.writeFileSync(path.join(OUT, "reads.json"), JSON.stringify(reads, null, 2));
  if (errors.length) console.log(`page errors (${errors.length}):\n  ${[...new Set(errors)].slice(0, 10).join("\n  ")}`);
} finally {
  if (browser) await browser.close().catch(() => {});
  kill();
}
const bad = results.filter((r) => !r.ok);
console.log(`\n${results.length - bad.length} / ${results.length} search steps passed${bad.length ? ` — FAILED: ${bad.map((r) => r.name).join("; ")}` : ""}`);
process.exit(0);
