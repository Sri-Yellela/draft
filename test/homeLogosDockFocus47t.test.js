// ⭐ 47t (owner 12-04): two fixes before the demo —
//   (1) "the dock opens automatically when i switch to home or other screens away from draft screen … and it stays open
//       until clicked somewhere outside": a pointer press on a dock item kept the focus, and the side strip opens on
//       :focus-within. The press now lets the focus go (a keyboard press keeps it).
//   (2) "the home panel postings are not loading the appropriate thumbnails … not linked to their counterparts on the
//       market screen": Home's rows carried no logo. GET /api/applications/logos answers each job id with the market's own.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import Database from "better-sqlite3";
import applicationRecordRoutes from "../routes/applicationRecords.js";

const read = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");

test("47t · a pointer press on a dock item lets the focus go, so the side strip does not stay open on the next area", () => {
  const src = read("client/src/components/AppNav.jsx");
  assert.match(src, /const releasePointerFocus = useCallback\(\(\) => \{\n\s+const el = document\.activeElement;\n\s+if \(el && dockRef\.current\?\.contains\(el\) && !el\.matches\(":focus-visible"\)\) el\.blur\(\);/);
  assert.match(src, /const go = useCallback\(\(id, href\) => \{\n\s+setWide\(false\); closePeek\(\); releasePointerFocus\(\);/);
  assert.match(src, /const goPath = useCallback\(\(path\) => \{ setWide\(false\); closePeek\(\); releasePointerFocus\(\); navigate\(path\); \}/);
});

function boot() {
  const db = new Database(":memory:");
  db.exec("CREATE TABLE scraped_jobs (job_id TEXT PRIMARY KEY, company TEXT, company_icon_url TEXT)");
  db.prepare("INSERT INTO scraped_jobs VALUES (?,?,?)").run("j1", "Kestrel Payments", "https://logos.example/kestrel.png");
  db.prepare("INSERT INTO scraped_jobs VALUES (?,?,?)").run("j2", "Unlisted Synthetic Co", null);
  const routes = {};
  const app = { get: (p, _a, h) => { routes[`GET ${p}`] = h; }, post: (p, _a, h) => { routes[`POST ${p}`] = h; }, patch() {}, delete() {}, put() {} };
  applicationRecordRoutes(app, db, () => {}, { capturedAtsAtApply: () => null });
  const call = (q) => { let out; routes["GET /api/applications/logos"]({ query: q, user: { id: 1 } }, { json: (b) => { out = b; }, status() { return this; } }); return out; };
  return { call };
}

test("47t · Home's rows get the market's own logo for each job id; a job without one is left out (the letter tile stays)", () => {
  const { call } = boot();
  assert.deepEqual(call({ ids: "j1,j2,j1,missing" }), { logos: { j1: "https://logos.example/kestrel.png" } });
  assert.deepEqual(call({}), { logos: {} });
  const panel = read("client/src/panels/AutoApplyPanel.jsx");
  assert.match(panel, /api\(`\/api\/applications\/logos\?ids=\$\{encodeURIComponent\(ids\.join\(","\)\)\}`\)/);
  assert.match(panel, /logo: \(r\.jobId != null && rowLogos\[String\(r\.jobId\)\]\) \|\| r\.hist\?\.companyIconUrl \|\| null,/);
});
