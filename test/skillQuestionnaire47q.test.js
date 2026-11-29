// ⭐ 47q · cdx-06 — the skills questionnaire: the bullet is the person's own words, or a fixed template over their own choices —
// never generated (D190); a hand-added skill's day comes from the append-only log; never gated.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import Database from "better-sqlite3";
import { composeLine, readAnswers, addedDays, DID } from "../services/skillQuestionnaire.js";

test("the line: the typed words exactly (trimmed, ≤ 160), else the template over the choices, else nothing", () => {
  assert.equal(composeLine({ skill: "Kafka", did: ["built"], line: "  Moved order events to Kafka streams.  " }), "Moved order events to Kafka streams.");
  assert.equal(composeLine({ skill: "Kafka", did: ["built", "production"] }), "Built with Kafka and ran it in production.");
  assert.equal(composeLine({ skill: "Kafka", did: ["production"] }), "Ran Kafka in production.");
  assert.equal(composeLine({ skill: "Kafka", did: ["used"] }), "Used what others built with Kafka.");
  assert.equal(composeLine({ skill: "Kafka", did: ["learned"] }), "Learned Kafka.");
  assert.equal(composeLine({ skill: "Kafka", did: [] }), null);
  assert.equal(composeLine({ skill: "Kafka", did: ["invented"] }), null, "an unknown choice adds nothing");
  assert.equal(composeLine({ skill: "x", line: "a".repeat(200) }).length, 160);
});

test("the answers: a skill is required; a role must exist; unknown choices are dropped; nothing else is checked", () => {
  const profile = { sections: { experience: [{ company: "Halcyon" }] } };
  assert.equal(readAnswers({}, profile).error, "skill_required");
  assert.equal(readAnswers({ skill: "Go", where: { kind: "role", index: 3 } }, profile).error, "bad_role");
  const a = readAnswers({ skill: " Go ", where: { kind: "role", index: 0 }, did: ["built", "hacked"], recency: "this_year", line: "x" }, profile);
  assert.deepEqual([a.skill, a.did, a.recency, a.line], ["Go", ["built"], "this_year", "x"]);
  assert.deepEqual(Object.keys(DID), ["built", "production", "setup", "used", "learned"]);
});

test("the ADDED day: the last hand add still standing (a later remove clears it)", () => {
  const d = new Database(":memory:");
  d.exec(`CREATE TABLE profile_skill_log (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, skill TEXT, action TEXT, source TEXT, created_at INTEGER)`);
  const ins = d.prepare(`INSERT INTO profile_skill_log (user_id, skill, action, source, created_at) VALUES (?, ?, ?, ?, ?)`);
  ins.run(1, "Kafka", "add", "questionnaire", 100); ins.run(1, "Go", "add", "profile", 110); ins.run(1, "Go", "remove", "profile", 120); ins.run(2, "Rust", "add", "profile", 130);
  assert.deepEqual(addedDays(d, 1), { kafka: 100 });
  assert.deepEqual(addedDays(new Database(":memory:"), 1), {}, "before migration 286: nothing, no throw");
});

test("no model anywhere in the questionnaire; the save logs its own source", () => {
  const s = fs.readFileSync("services/skillQuestionnaire.js", "utf8");
  assert.doesNotMatch(s, /anthropic|callModel|modelGateway|openai/i);
  assert.match(fs.readFileSync("services/structuredProfile.js", "utf8"), /body\?\.logSource === "questionnaire" \? "questionnaire" : "profile"/);
});
