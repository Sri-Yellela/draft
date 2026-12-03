import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { at } from "../test-support/sourceAnchors.js";

const raw = fs.readFileSync("client/src/panels/DeckView.jsx", "utf8").replace(/\r\n/g, "\n");
// Code only: the header comments NAME approvalMode to explain why the deck never sends it.
const src = raw.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
const app = fs.readFileSync("client/src/App.jsx", "utf8").replace(/\r\n/g, "\n");

test("⛔ the deck's Draft call carries surface:'deck' and NEVER an approvalMode", () => {
  // A53 (owner, 10-02): the call moved into lib/jobDecisions.js so the board makes the SAME one.
  const libRaw = fs.readFileSync("client/src/lib/jobDecisions.js", "utf8").replace(/\r\n/g, "\n");
  const lib = libRaw.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
  const start = at(lib, 'api("/api/apply/runs"', 0, "the shared Draft call");
  const call = lib.slice(start, start + 260);
  assert.match(call, /jobIds: \[jobId\], mode: "auto", tool, surface/);
  assert.doesNotMatch(call, /approvalMode/, "the deck asks for no review — the route would refuse it, and the client must not try");
  assert.doesNotMatch(lib, /approvalMode/, "no approvalMode anywhere in the shared calls");
  assert.match(lib, /DECK: "deck"/);
  // ⛔ 47t (WORKLOG 47t open item 5, moved on purpose): DeckView's unmounted panel is deleted — the panel's own Draft call; the shared call's rule stays above
  assert.doesNotMatch(src, /approvalMode/, "no approvalMode anywhere in the deck");
});

// ⛔ 47t (WORKLOG 47t open item 5, moved on purpose): DeckView's unmounted panel is deleted — its one MotionConfig went with it

test("the deck shows a band and never a score", () => {
  assert.doesNotMatch(src, /matchScore|atsScore/, "the deck reads a score");
  // D60: the band is a mark, never a capsule. ⭐ D152 (8) (b), changed on purpose: the deck's own signal line
  // (bandMarkStyle(band)) went with its report — the band it still shows is the one report's (AtsBandCard).
  assert.match(src, /<AtsBandCard report=\{fromDeckReport\(card\.report\)\} band=\{card\.report\.scorable \? card\.band : ATS_BAND\.NOT_ENOUGH_SIGNAL\} compact \/>/);
});

test("/app lands on Today, and the board keeps /app/jobs", () => {
  // D10: displayed as DAILY DECK; the id and route stay "today". ⭐ D152, changed on purpose: displayed as HOME.
  assert.match(app, /\{ id: "today",\s+label: "Home" \}/);
  // ⭐ 46q A215 (owner 11-16, changed on purpose): ONE board address — /app and /app/today land on /app/jobs, query and anchor kept.
  assert.match(app, /if \(!routeKey \|\| routeKey === "today"\) \{\s*navigate\(\{ pathname: consolePath, search: location\.search \|\| "", hash: location\.hash \|\| "" \}, \{ replace:true \}\);/);
  // ⭐ D152 (1), changed on purpose: Today is HOME — the deck is Home's left column (test/d152Home.test.js).
  assert.match(app, /const home = activeTab === "today" \|\| activeTab === "console";/);
  // ⛔ 47s (owner 12-01, changed on purpose — the MarketOneBand sketch: "remove the deck entirely"): the band, then the postings
  assert.doesNotMatch(app, /<DeckView /);
});

test("a brand-new account is a SET-UP state on Today, never an error", () => {
  // 09-30: the owner's first Google sign-in created a fresh account, and Today said "could not be
  // dealt. no_active_profile". The route now answers 200 with a reason, and the deck explains it.
  const server = fs.readFileSync("server.js", "utf8");
  const route = server.slice(at(server, 'app.get("/api/draft/today"', 0, "deck route"),
                             at(server, "// GET /api/jobs/generic", 0, "next route"))
    .replace(/^\s*\/\/.*$/gm, "");   // code only — the comment quotes the old error by name
  assert.match(route, /if \(!profile\) return noDeal\("no_profile"\);/);
  assert.match(route, /if \(!hasResume\) return noDeal\("no_resume", profile\.id\);/);
  assert.doesNotMatch(route, /no_active_profile/, "the 404 is back");
  // ⛔ 47t (WORKLOG 47t open item 5, moved on purpose): DeckView's unmounted panel is deleted — its set-up copy went with it; the route's reasons stay
});

// ⛔ 47t (WORKLOG 47t open item 5: "DeckView's unmounted default panel — needs a tested pass, then delete"): the panel is
// gone and stays gone — its card pieces stay (the F5 fixtures draw PlateDeckStill), and the two files only it used are deleted.
test("47t · the deck panel is deleted; its card pieces stay", () => {
  const dv = fs.readFileSync("client/src/panels/DeckView.jsx", "utf8");
  assert.doesNotMatch(dv, /export default function DeckView\(/, "the unmounted panel is back");
  assert.match(dv, /export function PlateDeckStill\(/, "the still deck the F5 fixtures draw");
  assert.match(dv, /function FanCard\(/);
  for (const gone of ["client/src/components/StartFromResume.jsx", "client/src/lib/deckWheel.js"]) assert.ok(!fs.existsSync(gone), `${gone} is back`);
});
