// CC4 — a term the candidate CLAIMS reaches both scorers, and the score says when it did.
//
// Before this, `listProfileClaims` had exactly one consumer: the generation prompt. AG2's own copy
// said so — "it does not change this score" — and it was literally true. So the user-enrichable
// layer that changes RANKING did not exist: the only way to influence the board was an unlabelled
// "Extracted …" textarea that a résumé re-upload silently overwrote.
//
// These exercise the REAL scorer over a real basis, because the change is about what a score counts.

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { scoreAtsLocally, buildRuntimeAtsBasis } from "../services/localAtsScorer.js";

// ⛔ THE POSTING HAS TO BE RICH ENOUGH TO SCORE. MIN_SCORABLE_TERMS is 4, and the scorer DECLINES
// rather than fabricating a number below it (AK1). A three-line JD yields two terms and every
// assertion here comes back null — which reads exactly like a broken feature. It is not: it is the
// decline guard working, and this fixture is sized to clear it.
const JOB = {
  title: "Platform Engineer",
  company: "Acme",
  description: `We are hiring a platform engineer. You will run our Kubernetes clusters and own
    our Terraform modules. Strong Python is required for our automation. You will build CI/CD
    pipelines, improve observability and monitoring, work with Docker containers and AWS, own
    service reliability, and mentor other engineers. Kubernetes experience is required.
    Terraform experience is required. Python experience is required.`,
};

/** A résumé that mentions some of those, so the rest are genuine gaps the user can claim. */
const RESUME = `Platform engineer. Built and operated Terraform modules for a payments team.
  Wrote Python automation and CI/CD pipelines. Handled Docker containers and AWS deployments.
  Wrote runbooks, handled on-call, and improved deploy reliability and monitoring.`;

const basisWith = (claims) => buildRuntimeAtsBasis({
  resumeText: RESUME,
  signalProfile: { skills: ["terraform"], keywords: [], titles: [] },
  domainProfile: { seniority: "mid" },
  claims,
});

// ────────────────────────────────────────────────────────────────────────────────────────────────
// REQUIREMENT 1 — the claim reaches the BAND
// ────────────────────────────────────────────────────────────────────────────────────────────────

test("a claimed term counts toward the score", () => {
  const before = scoreAtsLocally({ job: JOB, runtimeBasis: basisWith(null) });
  const after = scoreAtsLocally({ job: JOB, runtimeBasis: basisWith({ skills: ["Kubernetes"] }) });
  assert.ok(after.score > before.score,
    `a claim must move the score: got ${before.score} -> ${after.score}`);
  assert.ok(!before.tier1_matched.concat(before.competencies_matched).some(t => /kubernetes/i.test(t)),
    "kubernetes must be a genuine gap before the claim");
  assert.ok(after.tier1_matched.concat(after.competencies_matched).some(t => /kubernetes/i.test(t)),
    "and a match after it");
});

test("withdrawing the claim puts the score back exactly", () => {
  // The revert has to be exact, or "withdraw" is an approximation of undo.
  const before = scoreAtsLocally({ job: JOB, runtimeBasis: basisWith(null) });
  const claimed = scoreAtsLocally({ job: JOB, runtimeBasis: basisWith({ skills: ["Kubernetes"] }) });
  const withdrawn = scoreAtsLocally({ job: JOB, runtimeBasis: basisWith({ skills: [] }) });
  assert.notEqual(claimed.score, before.score);
  assert.equal(withdrawn.score, before.score);
  assert.deepEqual(withdrawn.claimed_matches, []);
});

// ────────────────────────────────────────────────────────────────────────────────────────────────
// ⛔ THE INTEGRITY PROPERTY THAT REPLACES "CLAIMS CANNOT AFFECT THE SCORE"
// ────────────────────────────────────────────────────────────────────────────────────────────────

test("⛔ a match that rested on a CLAIM ALONE is reported as such", () => {
  // This is what makes the reversal defensible. The old guarantee was "a claim cannot flatter its
  // own number" — enforced by keeping claims out of the basis entirely. The new one is weaker but
  // still real: a claim CAN move the number, and the report always says which matches it moved.
  // Without this, CC4 would be a silent self-inflation channel.
  const rep = scoreAtsLocally({ job: JOB, runtimeBasis: basisWith({ skills: ["Kubernetes"] }) });
  assert.ok(rep.claimed_matches.some(t => /kubernetes/i.test(t)),
    "the claimed term must appear in claimed_matches");
  assert.ok(!rep.claimed_matches.some(t => /terraform/i.test(t)),
    "terraform is in the résumé, so it must NOT be attributed to a claim");
});

test("claimed_matches is present and empty when nothing was claimed", () => {
  // A consumer that shows a score should never have to guess whether the field exists.
  const rep = scoreAtsLocally({ job: JOB, runtimeBasis: basisWith(null) });
  assert.ok(Array.isArray(rep.claimed_matches));
  assert.deepEqual(rep.claimed_matches, []);
});

test("a claim for something the job never asked about changes nothing", () => {
  // Claims are not a free score: they only land on terms the posting actually wants.
  const before = scoreAtsLocally({ job: JOB, runtimeBasis: basisWith(null) });
  const after = scoreAtsLocally({ job: JOB, runtimeBasis: basisWith({ skills: ["Underwater Basket Weaving"] }) });
  assert.equal(after.score, before.score);
  assert.deepEqual(after.claimed_matches, []);
});

test("a profile with ONLY claims is still scorable", () => {
  // The scorable guard used to require résumé text, skills or titles. A person who has claimed
  // terms but uploaded nothing has told us something, and declining to score them would read as
  // "no signal" when there is some.
  const rep = scoreAtsLocally({
    job: JOB,
    runtimeBasis: buildRuntimeAtsBasis({
      resumeText: "", signalProfile: {}, domainProfile: {},
      claims: { skills: ["Kubernetes", "Terraform"] },
    }),
  });
  assert.notEqual(rep.score, null, "a claims-only profile must not decline to score");
});

// ⛔ 47p (changed on purpose): "every buildRuntimeAtsBasis call site passes claims: atsClaims(…)", "the board's bridge sees
// claimed skills", "the Saved tab contributes no claims" and "claims reach generation via listProfileClaims" retired — owner
// 11-28 / 11-29 removed claiming / proving skills ("thats true of me also has to go"). The scorer package still takes a
// `claims` input (the tests above exercise it); server.js passes null for scoring and, for generation and the BYOM patch
// guard, the skills the person added BY HAND on their Profile (services/resumeSkills.js handAddedSkills) — no gate.

test("47p: generation and the BYOM guard read the person's hand-added skills — no ATS-card claims, no gate", () => {
  const server = fs.readFileSync("server.js", "utf8");
  assert.match(server, /const profileClaims = handAddedSkills\(db, userId\);/);
  assert.match(server, /claims: handAddedSkills\(db, userId\), allowSummary:/);
  assert.doesNotMatch(server, /listProfileClaims|gateClaimsForResume|gatedDomainProfile|atsClaims\(/);
});
