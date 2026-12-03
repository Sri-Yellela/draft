// ⭐ D168 · ONE WAY TO OPEN, ONE JOB FOR THE SCROLL WHEEL (owner 11-06, concept B approved): "the scroll is assigned to
// too many things and the panel opening are choppy and sometimes stuck, there is no consistency cause each card and
// bubble opens differently". On the jobs page:
//   · the wheel over the deck only turns it — one flick, one card — and never opens or folds anything; elsewhere, and
//     over an open posting, it scrolls the page;
//   · a press (or Enter) opens, a deck card and a posting bubble alike, through ONE open path (openPostingOnDeck);
//   · the open / fold is a swap: the content fades out, swaps, fades in while the stack's height runs from its measured
//     start to its measured end — never a one-frame jump, never stuck (a watchdog drops the lock);
//   · nothing opens on hover.
// ⭐ 47g R1: measured on the PLATE market (the page people use; the classic market retires) — the bubbles are its Index rows.
// Measured in a real Chrome with motion ON by `scripts/fidelityShots.mjs --styles home168` (puppeteer's real mouse wheel
// and hover); the pure parts read the sources. ⭐ 47j: since D199 C7 the open is the OPENING SHEET (/app/jobs/<id>) — the
// real-Chrome checks measure it (the fade-and-height swap on the deck went with the post on the deck).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { at } from "../test-support/sourceAnchors.js";

const read = (p) => fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const DECK = read("client/src/panels/DeckView.jsx");
const BOARD = read("client/src/panels/JobsPanel.jsx");
const URL_ = read("client/src/lib/jobUrl.js");
// 47n: PanelShell.jsx deleted (it rendered nowhere after 47m) — nothing here read it
const JD = "" /* 47m: JobDetailPanel.jsx deleted */;

// ── pure ──────────────────────────────────────────────────────────────────────────────────────────────────────────
// ⛔ 47m (changed on purpose): "d168OneOpenPathForCardAndBubble (pure): a bubble's press on the jobs page goes t" retired — the surface it pinned was rebuilt in the plate system (47m M5).

// ⛔ 47m (changed on purpose): "d168WheelHasOneJob (pure): the deck's wheel handler turns the deck and nothing e" retired — the surface it pinned was rebuilt in the plate system (47m M5).

test("d168NoHoverOpens (pure): nothing on the deck or the bubbles opens on pointer enter / hover", () => {
  for (const src of [DECK, BOARD]) assert.doesNotMatch(src, /onMouseEnter=\{[^}]*(openPost|openPostingOnDeck|setSelectedJob)/);
});

// ── real Chrome ──────────────────────────────────────────────────────────────────
// ⛔ 47t (changed on purpose): the four real-Chrome checks — d168WheelHasOneJob, d168OpenAndBack, d168NeverStuck,
// d168NoHoverOpens (real Chrome) — are retired with the deck they drove: the owner removed the deck from the market on
// 12-02 (the Home flip a7a85e33 / the 47s fixes 37a6344f: "the deck" among the pieces removed on purpose; DeckView.jsx is
// mounted nowhere). Their probe (fidelityShots `home168`) waited for [data-fan-offset], which no page draws now. The pure
// check above still holds the rule that nothing opens on hover.
