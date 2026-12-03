// Queue 27 — the deck as a fan (docs/BRAND_OUTLAY_AND_MOTION.md §"THE DECK — DECIDED 2026-09-30").
// The geometry is pure (client/src/lib/fanGeometry.js), so its decisions are pinned as numbers here,
// including the in-frame arithmetic that chose `reach`. The view is pinned by source where a browser
// would be needed: the wheel/keyboard parity, the layer tiers, the reduced-motion paths, the back.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { at } from "../test-support/sourceAnchors.js";

const { FAN, FAN_SWITCH_PX, CARD, cardSize, fanTransform, orientationFor } = await import("../client/src/lib/fanGeometry.js");
const { deckReducer, initialDeck, fanOrder, stepTarget, DECISIONS } = await import("../client/src/lib/deckState.js");
const { Z } = await import("../client/src/styles/zLayers.js");

const read = (p) => fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const codeOnly = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
const deckSrc = codeOnly(read("client/src/panels/DeckView.jsx"));
const backSrc = codeOnly(read("client/src/components/CardBack.jsx"));

const card = (id, decision = null) => ({ position: 0, band: "strong", decision, job: { id, title: id, company: id }, why: {} });
const deck = (...cs) => initialDeck({ date: "2026-10-01", cards: cs });

// ── geometry ──────────────────────────────────────────────────────────────────────────────────
test("the front card is the card that shipped: square-on, full size, nothing shrinks", () => {
  for (const o of ["horizontal", "vertical"]) {
    assert.deepEqual(fanTransform(0, o), { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1, shown: true, depth: 0 });
  }
  // ⭐ D149 (owner 11-03) changed this on purpose: the card's box is declutter-v7.html's, measured — 640 × 232.
  assert.deepEqual(cardSize("horizontal", 1440), { width: 640, height: 232 }, "the sketch's 640×232 card");
});

test("⭐ the pivot and the card orientation move together — and the switch is a WIDTH", () => {
  assert.equal(FAN_SWITCH_PX, 1100, "a 700px card on an arc wants ~1100px");
  assert.equal(orientationFor(1100), "horizontal");
  assert.equal(orientationFor(1099), "vertical");
  // Pivot RIGHT, horizontal cards: later cards fall away BELOW, curving toward the pivot, turned to face it.
  const h = fanTransform(2, "horizontal");
  assert.ok(h.y > 0 && h.x > 0 && h.rotate < 0, JSON.stringify(h));
  // Pivot BELOW, vertical cards: later cards fall away to the RIGHT, curving down, like a hand.
  const v = fanTransform(2, "vertical");
  assert.ok(v.x > 0 && v.y > 0 && v.rotate > 0, JSON.stringify(v));
  // D149: the phone card is the sketch's too — 366 × 232 at 390 px (landscape, as sketched; it was upright 360 × 500).
  const m = cardSize("vertical", 390);
  assert.deepEqual(m, { width: 366, height: 232 });
  assert.ok(m.width <= CARD.vertical.maxWidth);
});

test("the fan is symmetric, behind cards are pulled back, and `visible` cards show either side", () => {
  for (const o of ["horizontal", "vertical"]) {
    const g = FAN[o];
    const a = fanTransform(3, o), b = fanTransform(-3, o);
    assert.equal(a.rotate, -b.rotate);
    assert.equal(a.scale, g.zoom);
    assert.ok(fanTransform(g.visible, o).shown && fanTransform(g.visible, o).opacity > 0);
    assert.equal(fanTransform(g.visible + 1, o).shown, false);
    assert.equal(fanTransform(g.visible + 1, o).opacity, 0, "the fade reaches zero exactly past `visible`");
    assert.ok(fanTransform(1, o).opacity > fanTransform(2, o).opacity, "farther is fainter");
  }
});

test("⛔ reach (horizontal) is the largest that keeps the opening stack inside a 1440×900 frame", () => {
  // The constraint that chose 800, stated as arithmetic so a nudge has to argue with it. From the
  // first card every back falls BELOW: the 4th's bottom edge = front centre (~390px down) + its
  // offset + its rotated half-extent.
  const g = FAN.horizontal;
  const bottomOf = (reach) => {
    const t = fanTransform(g.visible, "horizontal", { ...g, reach });
    const a = Math.abs(t.rotate) * Math.PI / 180;
    const half = g.zoom * (CARD.horizontal.height / 2 * Math.cos(a) + CARD.horizontal.width / 2 * Math.sin(a));
    return FRONT_CENTRE + t.y + half;
  };
  // ⭐ D149: the front card sits at the sketch's 90 px with its 232 px box — its centre is 206 px down (it was ~390). The
  // 4th card still stays inside the frame; reach 800 is no longer the EDGE of the constraint with the shorter card (a
  // larger one would fit) — retuning the fan is the owner's call at the deck's sign-off, so the arithmetic is kept, not
  // the claim that 800 is the largest.
  const FRONT_CENTRE = 90 + CARD.horizontal.height / 2;
  assert.ok(bottomOf(g.reach) <= 900, `the 4th card leaves the frame at ${bottomOf(g.reach).toFixed(0)}px`);
  assert.equal(g.spread, 7);
  assert.equal(g.zoom, 0.72);
});

test("⛔ reach (vertical) lets the first back clear the front card far enough to show its logo", () => {
  const g = FAN.vertical;
  const { width } = cardSize("vertical", 390);
  const t = fanTransform(1, "vertical");
  const peek = t.x + (g.zoom * width) / 2 - width / 2;   // how far the back shows past the front's edge
  assert.ok(peek >= 80, `the first back shows ${peek.toFixed(0)}px — its logo stays behind the front card`);
  const blind = fanTransform(1, "vertical", { ...g, zoom: 0.72, reach: 900 });
  assert.ok(blind.x + (0.72 * width) / 2 - width / 2 < 40, "the briefed 0.72/900 shows only an edge on a phone — the reason it moved");
});

// ── the rotation ──────────────────────────────────────────────────────────────────────────────
test("stepping rotates to the next UNDECIDED card and stops at the ends (so the page scrolls again)", () => {
  let s = deck(card("a"), card("b", "drafted"), card("c"), card("d"));
  assert.equal(stepTarget(s, -1), null, "nothing before the first");
  assert.equal(stepTarget(s, 1), 2, "the decided card is skipped — it has left the fan");
  s = deckReducer(s, { type: "step", dir: 1 });
  s = deckReducer(s, { type: "step", dir: 1 });
  assert.equal(s.index, 3);
  assert.equal(stepTarget(s, 1), null);
  assert.equal(deckReducer(s, { type: "step", dir: 1 }), s, "a step past the end changes nothing");
});

test("the fan holds the undecided cards only, each with its offset from the front", () => {
  let s = deck(card("a"), card("b"), card("c"), card("d"));
  s = deckReducer(s, { type: "step", dir: 1 });
  assert.deepEqual(fanOrder(s).map(e => [e.card.job.id, e.offset]), [["a", -1], ["b", 0], ["c", 1], ["d", 2]]);
  s = deckReducer(s, { type: "decide", decision: DECISIONS.PASSED });
  assert.deepEqual(fanOrder(s).map(e => [e.card.job.id, e.offset]), [["a", -1], ["c", 0], ["d", 1]], "the fan closes up");
});

// ── the view ──────────────────────────────────────────────────────────────────────────────────
test("⛔ layering by NAMED tier: --z-bg < --z-fan < --z-content < --z-nav, and no zIndex literal in the deck", () => {
  assert.ok(Z.BG < Z.FAN && Z.FAN < Z.CONTENT && Z.CONTENT < Z.NAV);
  const literals = deckSrc.match(/zIndex:\s*-?\d/g) || [];
  assert.deepEqual(literals, [], "a z-index number someone can nudge");
  assert.match(deckSrc, /zIndex: isFront \? Z\.CONTENT : Z\.FAN - t\.depth/, "only the face-up card rises into content");
  // ⭐ D145: and it lifts above the risen Dock (--appnav-lift, AppNav.jsx).
  // 47j R2 (changed on purpose): the classic sticky action row is deleted — Pass · Save · Send · Draft ride in the ticket itself
  // (plate/Tickets.jsx, data-deck-actions inside the face), so they are above the fan with the face-up card
  assert.doesNotMatch(deckSrc, /<div data-deck-actions style=/, "the classic sticky action row is back");
  assert.match(read("client/src/plate/Tickets.jsx"), /<div className="pl-opening__actions" data-deck-actions="">\{actions\}<\/div>/);
  const paper = codeOnly(read("client/src/components/PaperBackground.jsx"));
  assert.match(paper, /zIndex: Z\.BG/);
  assert.doesNotMatch(paper, /-z-10/, "the substrate's old Tailwind literal");
});

// ⛔ 47t (WORKLOG 47t open item 5, moved on purpose): DeckView's unmounted panel is deleted — its wheel and keys went with it (lib/deckWheel.js deleted)

// ⛔ 47t (WORKLOG 47t open item 5, moved on purpose): DeckView's unmounted panel is deleted — its one MotionConfig went with it

test("⭐ the flip and the rotation are compositor-only: transform and opacity, nothing that lays out", () => {
  const pos = deckSrc.slice(at(deckSrc, "data-fan-position", 0, "position layer"), at(deckSrc, "<motion.div\n          drag=", 0, "drag layer"));
  assert.match(pos, /transition: reduced \? "none" : `transform \d+ms \$\{POSITION_EASE\}, opacity \d+ms ease`/);
  const flip = deckSrc.slice(at(deckSrc, "<div data-flip", 0, "flip layer"), at(deckSrc, "<article ref=", 0, "the face"));
  assert.match(flip, /transform: `perspective\(1800px\) rotateY\(\$\{faceUp \? 0 : 180\}deg\)`/);
  assert.match(flip, /transition: reduced \? "none" : `transform \d+ms/);
});

test("⛔ expansion is the detail: the posting opens INSIDE the card, and Draft never sends a review-less run", () => {
  assert.doesNotMatch(deckSrc, /<Detail\b/, "a separate detail block under the card");
  assert.match(deckSrc, /<section id="deck-detail" aria-label="The posting"/, "the posting grows inside the card (A40)");
  assert.match(deckSrc, /aria-expanded=\{!!expanded\} aria-controls="deck-detail"/);
  assert.doesNotMatch(deckSrc, /approvalMode/);
});

test("⛔ the back carries the company's LOGO, tinted by the ACCENT token — never a letter, never a name", () => {
  assert.match(backSrc, /<feFlood floodColor=\{C\.ACCENT\}/);
  assert.match(backSrc, /filter: `url\(#\$\{LOGO_FILTER_ID\}\)`/);
  assert.doesNotMatch(backSrc, /\{company\}|\[0\]\.toUpperCase|letter/i, "a lettered placeholder on the back");
  assert.match(backSrc, /onError=\{\(e\) => \{ e\.currentTarget\.style\.display = "none"; \}\}/, "a dead logo leaves the weave, not a broken image");
});

// ⛔ 47t (WORKLOG 47t open item 5, moved on purpose): DeckView's unmounted panel is deleted — its deal went with it

// ⛔ 47t (WORKLOG 47t open item 5, moved on purpose): DeckView's unmounted panel is deleted — EndOfDeck went with it
