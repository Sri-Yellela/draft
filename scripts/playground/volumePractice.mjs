// ⭐ D210 P4 (47t) · VOLUME I'S PRACTICE — which Playground problems each Volume I lesson's walk-through lists (its `playground`),
// hand-picked: a problem is listed only where the lesson teaches what the problem practises (owner 12-02, D210: "Practise it"
// opens the lesson's own problems). lessonPractice() also adds every problem on a concept the lesson's taught terms name.
//   node scripts/playground/volumePractice.mjs          → prints the lists (nothing written)
//   node scripts/playground/volumePractice.mjs --write  → writes them into content/atlas/volume/*.json
import fs from "node:fs";
import path from "node:path";
import { listedProblems, playgroundProblems } from "../../services/playground/problems.js";

export const VOLUME_PRACTICE = {
  // Region I · Foundations
  s1: ["switches-to-flip", "the-unpaired-sock"],
  s2: ["multiply-on-paper", "switches-to-flip", "the-unpaired-sock", "the-eight-bit-adder-on-the-breadboard"],
  n1: ["switches-to-flip", "times-on-the-led-clock", "the-unpaired-sock", "the-odd-one-in-threes", "the-sensor-byte-that-went-negative", "the-euro-sign-on-the-wire"],
  c1: ["change-at-the-stall", "the-scorekeepers-sheet", "capitals-done-right"],
  c2: ["play-the-chain-backwards", "merge-two-queues-of-orders", "remove-the-nth-from-last", "both-ends-playlist"],
  c3: ["clean-the-signup-export", "words-that-come-up-most", "the-raffle-ticket-tally"],
  c5: ["the-last-few-errors", "words-that-come-up-most", "lines-that-are-phone-numbers"],
  s3x: ["read-the-quantity-field", "back-to-the-dock"],
  // Region II · The physical machine
  a3: ["the-photo-thumbnail-cache", "cache-with-an-expiry", "cache-that-keeps-the-favourites", "the-cache-that-forgets-by-address"],
  // Region III · Algorithms and theory
  d0: ["row-of-the-number-triangle", "routes-through-the-grid-city", "the-number-game", "prime-locker-codes"],
  // Region IV · Systems, networks and radio
  o1: ["the-ticket-counter", "rooms-for-the-day", "at-most-n-downloads-at-once"],
  o3: ["stages-in-order", "two-and-one-make-water", "philosophers-and-forks", "wait-until-the-team-is-here", "a-queue-that-makes-you-wait"],
  lx1: ["the-last-few-errors", "lines-that-are-phone-numbers", "words-that-come-up-most", "turn-the-table-sideways", "busiest-visitors-each-hour"],
  w1: ["cheapest-delivery", "the-router-picks-the-longest-prefix", "the-ip-header-checksum"],
  b1: ["customers-who-never-bought", "one-row-per-email", "warmer-than-yesterday", "nth-highest-pay", "top-three-in-each-team"],
  // Region V · Security and money
  k1: ["biggest-square-tiles", "prime-locker-codes", "the-number-game", "the-toy-rsa-round-trip", "the-repeating-key-xor-leak"],
  fin1: ["change-at-the-stall", "replay-the-ledger", "the-card-numbers-last-digit", "the-journal-that-must-balance"],
  fin2: ["replay-the-ledger", "revenue-with-running-totals", "the-retry-that-must-not-charge-twice"],
  // Region VI · Languages and media
  l1: ["back-to-the-dock", "read-the-quantity-field", "unpack-the-nested-boxes"],
  l2: ["same-settings-file", "merge-two-exports-by-id", "remember-the-answers"],
  // Region VII · Computing in the physical world
  em1: ["switches-to-flip", "the-fixed-size-sensor-buffer"],
  em2: ["the-fixed-size-sensor-buffer", "the-ticket-counter", "the-crc-on-the-bus"],
  em3: ["at-most-n-downloads-at-once", "philosophers-and-forks", "a-queue-that-makes-you-wait"],
  eml: ["the-last-few-errors", "busiest-visitors-each-hour"],
  car1: ["the-fixed-size-sensor-buffer", "who-wins-the-can-bus"],
  med3: ["calls-in-the-last-three-seconds", "running-middle-reading", "worst-delay-each-hour"],
  // Region VIII · Intelligence
  s8: ["both-diagonals", "turn-the-table-sideways", "shear-then-rotate-the-sprite"],
  h2: ["routes-through-the-grid-city", "row-of-the-number-triangle", "line-ups-with-k-swaps-out-of-order"],
  s10: ["find-the-phrase", "did-you-mean", "repeated-gene-fragments"],
  z1: ["the-photo-thumbnail-cache", "cache-with-an-expiry"],
  z2: ["the-nearest-shops", "top-searches-today", "the-closest-passages"],
  // D210 P4 · batch v12 — the lessons that had no coding practice
  s5: ["the-flipped-bit-in-the-memory-word"],
  s3: ["the-chip-built-from-nand"],
  sec1: ["the-firewall-reads-its-rules-in-order"],
  sig1: ["the-tone-that-folds-back", "smoothing-the-sensor-readings"],
  opt1: ["the-crc-on-the-bus"],
  k3: ["the-first-broken-block"],
  m1: ["runs-of-pixels-in-a-scanline", "bits-for-the-best-prefix-code"],
  m2: ["bytes-into-email-safe-text"],
  em4: ["the-thermostat-that-learns-its-error"],
  cnc1: ["how-far-the-cutter-travels"],
  h1: ["the-learning-rate-walk"],
  ml1: ["label-by-the-nearest-neighbours"],
  s11: ["one-row-of-attention"],
  ml3: ["values-along-the-corridor"],
};

/** Every listed id must be a served problem (a typo or an unapproved draft would list nothing). */
export function practiceProblems(map = VOLUME_PRACTICE, served = new Set(listedProblems().map((p) => p.id))) {
  return Object.entries(map).flatMap(([lesson, ids]) => ids.filter((id) => !served.has(id)).map((id) => `${lesson}: ${id} is not a served problem`));
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
if (isMain) {
  const bad = practiceProblems();
  if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
  const dir = path.resolve("content/atlas/volume"), write = process.argv.includes("--write");
  let hit = 0;
  for (const f of fs.readdirSync(dir).filter((x) => /^region-[1-8](-[a-z0-9]+)?\.json$/.test(x))) {
    // Edits each lesson's "playground": [...] text in place — the region files are hand-formatted (inline arrays), so
    // re-serialising them would churn thousands of lines for a one-line change.
    let raw = fs.readFileSync(path.join(dir, f), "utf8"), pos = 0, changed = false;
    const doc = JSON.parse(raw);
    for (const s of doc.sections) for (const l of s.lessons) {
      const want = VOLUME_PRACTICE[l.id] || [];
      const at = raw.indexOf(`"id": "${l.id}"`, pos), p = raw.indexOf(`"playground":`, at), steps = raw.indexOf(`"steps":`, at);
      if (at < 0 || p < 0 || p > steps) throw new Error(`${f}: ${l.id} has no "playground" before its steps`);
      const open = raw.indexOf("[", p), close = raw.indexOf("]", open);
      if (JSON.stringify(JSON.parse(raw.slice(open, close + 1))) !== JSON.stringify(want)) { raw = raw.slice(0, open) + "[" + want.map((x) => JSON.stringify(x)).join(", ") + "]" + raw.slice(close + 1); changed = true; }
      if (want.length) hit++;
      pos = open;
    }
    if (changed && write) fs.writeFileSync(path.join(dir, f), raw);
  }
  console.log(JSON.stringify({ lessons: Object.keys(VOLUME_PRACTICE).length, placed: hit, problems: new Set(Object.values(VOLUME_PRACTICE).flat()).size, wrote: write }));
}
