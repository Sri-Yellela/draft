// ⭐ 47t (12-02) · THE 15 EVERYDAY WORDS — Atlas concepts that are also plain English (requirements, latency, timeout, retry,
// rollback, scheduling, pointers, hashing, heartbeat, cohesion, replication, partitioning, raft, quorum, alerting), held back
// in 211cb7ef because a published concept is matched in posting text. Now published from content/atlas/curated-wiki-v1.json
// with sense cues, and on the posting matcher's ambiguous list (ATLAS_ONLY_AMBIGUOUS):
//   · a posting asks for one only when its own skills list names it — prose alone ("the requirements of the role") doesn't;
//   · Atlas text links one only beside its cues ("p99 latency"), never in a plain sentence ("a long latency of a reply");
//   · the scorer's list is NOT changed: none of the 15 is in its vocabulary, so it could never admit one — the mirror
//     (test/a122KafkaTechnology.test.js) names ATLAS_ONLY_AMBIGUOUS as its second exception after "can".
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import Database from "better-sqlite3";
import { MIGRATIONS } from "../scripts/migrations.js";
import { upsertNode, setStatus, termOf, slugOf } from "../services/atlas/atlasStore.js";
import { importCurated } from "../services/atlas/atlasCurated.js";
import { atlasTextData } from "../services/atlas/atlasSenses.js";
import { linkAtlasText } from "../shared/atlasText.js";
import { postingMatcher, AMBIGUOUS_TERMS, ATLAS_ONLY_AMBIGUOUS } from "../services/atlas/postingMatcher.js";
import { skillVocabularyTerms } from "../packages/ats-scorer/src/vocabulary.js";
import { normaliseAtsTerm } from "../packages/ats-scorer/src/index.js";

const CURATED = JSON.parse(fs.readFileSync("content/atlas/curated-wiki-v1.json", "utf8"));
const NAMES = ["Requirements", "Latency", "Timeout", "Retry", "Rollback", "Scheduling", "Pointers", "Hashing", "Heartbeat", "Cohesion",
  "Replication", "Partitioning", "Raft", "Quorum", "Alerting"];

function fixtureDb() {
  const db = new Database(":memory:");
  for (const m of MIGRATIONS) db.exec(m.sql);
  return db;
}
const publish = (db, kind, name) => {
  const { id } = upsertNode(db, { kind, name, source: "registry" });
  setStatus(db, db.prepare(`SELECT slug FROM atlas_nodes WHERE id = ?`).pluck().get(id), "published");
};
const linked = (segs) => segs.filter((s) => s.slug).map((s) => s.slug);

test("47t · the 15 are on the matcher's ambiguous list as their normalised terms — and none is in the scorer's vocabulary", () => {
  assert.deepEqual([...ATLAS_ONLY_AMBIGUOUS].sort(), NAMES.map(termOf).sort());
  for (const t of ATLAS_ONLY_AMBIGUOUS) assert.ok(AMBIGUOUS_TERMS.has(t), t);
  // if the scorer ever learns one of these words, it must join the scorer's AMBIGUOUS_SKILL_WORDS (and leave this set)
  const vocab = new Set([...skillVocabularyTerms()].map((t) => normaliseAtsTerm(t)));
  assert.deepEqual(ATLAS_ONLY_AMBIGUOUS.filter((t) => vocab.has(t)), [], "a scorer word belongs in the scorer's list, mirrored");
});

test("47t · the curated file publishes each of the 15 with its definition, a real family and a sense with cues", () => {
  for (const name of NAMES) {
    const e = CURATED.entries.find((x) => x.name === name);
    assert.ok(e, `${name} is an entry`);
    assert.ok(e.definition && e.definition.length < 240, `${name} has a definition`);
    const s = CURATED.senses.find((x) => x.slug === slugOf(name));
    // the sense word is lower case (a capital makes it match only in that casing) — except Raft, the algorithm's own name
    assert.ok(s && s.word === (name === "Raft" ? "Raft" : name.toLowerCase()) && s.cues.length >= 8, `${name} has a sense on its own slug with cues`);
  }
  assert.doesNotMatch(CURATED.about, /Left out on purpose: 15/);
});

test("47t · a posting asks for one of the 15 only when its own skills list names it — never from prose alone", () => {
  const db = fixtureDb();
  importCurated(db, { entries: CURATED.entries.filter((e) => NAMES.includes(e.name)), senses: CURATED.senses.filter((s) => NAMES.map(slugOf).includes(s.slug)) });
  publish(db, "tool", "Kubernetes");
  const nodes = db.prepare(`SELECT id, kind, name, term FROM atlas_nodes WHERE status = 'published'`).all();
  const nameOf = new Map(nodes.map((n) => [n.id, n.name]));
  const asked = (p) => postingMatcher(db, nodes).askedBy({ company: "Acme", ...p }).map((id) => nameOf.get(id)).sort();
  const prose = { title: "Account Manager", text: "You meet the requirements of the role. Expect a quick retry if a call drops, and low latency in your replies." };
  assert.deepEqual(asked(prose), [], "plain English asks for nothing");
  assert.deepEqual(asked({ title: "Backend Engineer", text: "You will cut tail latency and run Kubernetes.", skills_json: JSON.stringify(["Latency", "Kubernetes"]) }),
    ["Kubernetes", "Latency"], "the posting's own skills list names it");
  assert.deepEqual(asked({ title: "Backend Engineer", text: "You will cut tail latency and run Kubernetes." }), ["Kubernetes"],
    "an ambiguous word in prose with no skills list is not counted");
});

test("47t · Atlas text links one of the 15 only beside its cues", () => {
  const db = fixtureDb();
  importCurated(db, { entries: CURATED.entries.filter((e) => NAMES.includes(e.name)), senses: CURATED.senses.filter((s) => NAMES.map(slugOf).includes(s.slug)) });
  const d = atlasTextData(db);
  assert.deepEqual(linked(linkAtlasText("There was a long latency before she replied to the letter.", d)), []);
  assert.deepEqual(linked(linkAtlasText("Watch the p99 latency of every request.", d)), ["latency"]);
  assert.deepEqual(linked(linkAtlasText("We went on a raft down the river.", d)), []);
  assert.deepEqual(linked(linkAtlasText("Raft keeps a replicated log through leader election.", d)), ["raft"]);
  // a second boot writes nothing (the importer stays quiet)
  const again = importCurated(db, { entries: CURATED.entries.filter((e) => NAMES.includes(e.name)), senses: CURATED.senses.filter((s) => NAMES.map(slugOf).includes(s.slug)) });
  assert.deepEqual([again.created, again.published, again.senses, again.refused], [[], [], 0, []]);
});
