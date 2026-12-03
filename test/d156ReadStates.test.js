// ⚠ D156 (6) (owner 11-05) · THE LOADING BUG, AGAIN: "Sorting by fit needs this profile's base resume — Add one", "We
// couldn't load your job profiles — draft didn't answer in time", the deck stuck on "Dealing today's draft…".
// Measured (production, Railway's request log, 11-05): the server's event loop was held ≈ 70 s at 02:52:10–02:53:20Z and
// ≈ 65 s at 05:52:40–05:53:47Z with no deploy running (every request in flight finished in the same second afterwards;
// /api/draft/today cut off by the deck's 8 s limit, /api/domain-profiles by Full House's 10 s, a two-row read). The 11-03
// rule — a failed or slow read is never drawn as "you have none" — held for the profile list only; these tests hold it
// for every profile, résumé and deck read, and the deck's last good picks stay on screen while it refreshes.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { at } from "../test-support/sourceAnchors.js";

const read = (p) => fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const JOBS = read("client/src/panels/JobsPanel.jsx");
const PROFILES = read("client/src/panels/JobProfilesPanel.jsx");
const DECK = read("client/src/panels/DeckView.jsx");

test("d156FailedReadNeverShownAsMissing · the résumé: 'Add one' only after a read that succeeded and found none", () => {
  const eff = JOBS.slice(at(JOBS, "if (!activeProfileResumePath || !activeProfileEnhanceStatusPath) {"),
                         at(JOBS, "[user, activeProfileResumePath, activeProfileEnhanceStatusPath, resumeTry]);"));
  assert.match(eff, /api\(activeProfileResumePath, \{ timeoutMs: 10000 \}\)/, "the read has a limit");
  assert.match(eff, /\.then\(\(\[resume, status\]\) => \{\n\s+if \(!live\) return;\n\s+setResumeState\("ready"\);/);
  assert.match(eff, /\.catch\(\(\) => \{\n\s+if \(!live\) return;\n[\s\S]{0,200}setResumeState\("error"\);/, "a failure is an error state");
  // the notice: never while loading; a failure says it could not be read and offers Try again, not "Add one"
  assert.match(JOBS, /<FitRankingNotice theme=\{theme\} show=\{!canRankByFit && resumeReadState !== "loading"\}\n\s+failed=\{resumeReadState === "error"\} onRetry=\{onRetryResume\}/);
  const notice = JOBS.slice(at(JOBS, "function FitRankingNotice("), at(JOBS, "function FilteredEmptyState("));
  const failed = notice.indexOf("if (failed) return (");
  assert.ok(failed > 0 && failed < notice.indexOf("Sorting by fit needs this profile's base resume"), "the failure is answered first");
  const failedBranch = notice.slice(failed, at(notice, "Sorting by fit needs"));
  assert.match(failedBranch, /We couldn't load this profile's résumé[\s\S]*Try again/);
  assert.doesNotMatch(failedBranch, /Add one/);
  // both board call sites hand the state down
  assert.equal(JOBS.split("resumeReadState={resumeState} onRetryResume={() => setResumeTry(n => n + 1)}").length - 1, 2);
});

// ⛔ 47m (changed on purpose): "d156FailedReadNeverShownAsMissing · the profiles (Full House) and the job-profil" retired — the surface it pinned was rebuilt in the plate system (47m M5).

// ⛔ 47t (WORKLOG 47t open item 5, moved on purpose): DeckView's unmounted panel is deleted — its fetch, error and last-good states went with it

// ⛔ 47t (WORKLOG 47t open item 5, moved on purpose): DeckView's unmounted panel is deleted — its session cache of the last good deal went with it
