// 47p · THE PLAYGROUND, redrawn on the owner's word (11-28): "just do problem in a horizontal, the code window below it no label
// needed, optimal solution and atlas links to help understand and solve the problem below following the optimal solution" ·
// "the sketch i reviewed was not upto the standards of what we did with the redesign". One column, top to bottom: the problem
// (full width, its statement · examples · constraints side by side), the code window (no label), the optimal solution (the walk
// from brute force drawn as a route), then the Atlas: the entries, the explainer and the route that teach it.
// Run: node scripts/sketches47l/playground.mjs docs/sketches/final/project/Playground.dc.html
import fs from "node:fs";
import { head, foot, mono, MONO, SERIF, btn, squares, dotted } from "./common.mjs";
import { areaPage, RAMP } from "./common2.mjs";
const OUT = process.argv[2];
const H = 1980;
const R = RAMP.VI;

// ── the header: where this problem sits, its difficulty, your squares, the way to the next ──
const dot = (c) => `<span aria-hidden="true" style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: ${c}; margin-right: 6px; vertical-align: 2px"></span>`;
const header = `<header style="display: flex; flex-wrap: wrap; gap: 16px 24px; align-items: flex-end; padding-bottom: 18px; border-bottom: 1.5px solid #1B1B1B">
<div style="flex: 1 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 10px">
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center">${mono("PLAYGROUND · PROBLEM 1 OF 56", R[7])}</div>
<h1 style="margin: 0; ${SERIF}; font-weight: 400; font-size: 56px; line-height: .98">Pair to target</h1>
<div style="display: flex; flex-wrap: wrap; gap: 10px 14px; align-items: center; font-size: 14px">
<span style="font-weight: 700">${dot("#3E6B5A")}Easy</span>
<span style="color: #6F6964">·</span><span style="display: inline-flex; align-items: center; gap: 8px">${squares(1)}<span style="${MONO}; font-size: 9.5px; font-weight: 700; color: #55504C">ATTEMPTED</span></span>
</div></div>
<div style="display: flex; flex-wrap: wrap; gap: 8px">${btn("← All problems", { href: "#top" })}${btn("Next problem →", { href: "#top" })}</div>
</header>`;

// ── 47s P1 (owner 12-01: "as minimal as possible with as less divided sections as possible") — the problem as plain text, no
// card: the task, the examples as one-line rows, the limits as one line ──
const exRow = (input, output, why) => `<li style="display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; padding: 8px 0; border-bottom: 1px solid #E6DED8">
<code style="${MONO}; font-size: 13px">${input}</code><span aria-label="gives" style="color: #55504C">→</span><code style="${MONO}; font-size: 13px; font-weight: 700">${output}</code>
<span style="flex: 1 1 260px; font-size: 13.5px; color: #3F3A36">${why}</span></li>`;
const problem = `<section id="problem" aria-label="The problem" style="display: flex; flex-direction: column; gap: 14px; max-width: 860px">
<div style="display: flex; flex-direction: column; gap: 10px; font-size: 16px; line-height: 1.55">
<p style="margin: 0">You have a row of numbered tiles and a target total. Return the positions of the two different tiles whose numbers add up to the target, the earlier position first.</p>
<p style="margin: 0">Each row has exactly one such pair, and a tile can’t be used twice. Positions start at 0.</p>
<p style="margin: 0">Solve it once with any idea that works, then make it take one pass over the row.</p></div>
<ol aria-label="Examples" style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; border-top: 1px solid #E6DED8">
${exRow("tiles = [4, 8, 2, 7], target = 11", "[0, 3]", "The tiles at 0 and 3 carry 4 and 7, which make 11.")}
${exRow("tiles = [5, 5, 1], target = 10", "[0, 1]", "Two different tiles may carry the same number.")}</ol>
<p style="margin: 0; ${MONO}; font-size: 12.5px; color: #55504C">2 ≤ tiles ≤ 10,000 · −10⁶ ≤ each number ≤ 10⁶ · exactly one pair matches</p>
</section>`;

// ── the code window: no label — the language as binder tabs, Run / Submit, the editor, the console under it ──
const CODE = [
  ["function pairToTarget(tiles, target) {", 0],
  ["  // Write your solution here.", 1],
  ["  for (let i = 0; i < tiles.length; i++) {", 0],
  ["    for (let j = i + 1; j < tiles.length; j++) {", 0],
  ["      if (tiles[i] + tiles[j] === target) return [i, j];", 0],
  ["    }", 0],
  ["  }", 0],
  ["}", 0],
];
const tab = (t, on) => `<button type="button" aria-pressed="${on}" style="all: unset; cursor: pointer; display: inline-flex; align-items: center; min-height: 38px; box-sizing: border-box; padding: 0 14px; border: 1.5px solid #1B1B1B; border-bottom: ${on ? "1.5px solid #FFFFFF" : "1.5px solid #1B1B1B"}; border-radius: 10px 10px 0 0; margin-bottom: -1.5px; background: ${on ? "#FFFFFF" : R[1]}; font-weight: 800; font-size: 13.5px; ${on ? `box-shadow: 3px -3px 0 ${R[7]};` : ""}">${t}</button>`;
const result = (ok, t, d) => `<div style="display: flex; align-items: center; gap: 10px; padding: 8px 12px; border-top: 1px solid #3A3430"><span aria-hidden="true" style="width: 12px; height: 12px; border-radius: 3px; border: 1.5px ${ok ? "solid" : "dashed"} #EFE8E0; background: ${ok ? "#7DB39A" : "transparent"}"></span><span style="flex: 1 1 auto">${t}</span><span style="color: #A39A90">${d}</span></div>`;
const editor = `<section aria-label="Your code" style="display: flex; flex-direction: column">
<div style="display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px; padding-left: 14px">
<div role="group" aria-label="Language" style="display: flex; gap: 4px">${tab("JavaScript", true)}${tab("Python", false)}</div>
<span style="flex: 1 1 auto"></span>
<div style="display: flex; gap: 8px; padding-bottom: 8px">${btn("Run the examples")}${btn("Submit", { ink: true, shadow: "#C2593A" })}</div></div>
<div style="border: 1.5px solid #1B1B1B; border-radius: 18px; background: #FFFFFF; box-shadow: 5px 5px 0 ${R[7]}; overflow: hidden">
<div style="display: flex; ${MONO}; font-size: 14px; line-height: 1.75">
<pre aria-hidden="true" style="margin: 0; padding: 14px 12px; text-align: right; color: #6F6964; background: #FBF8F4; border-right: 1.5px solid #1B1B1B; font: inherit">${CODE.map((_, i) => i + 1).join("\n")}</pre>
<pre style="margin: 0; padding: 14px 16px; flex: 1 1 auto; font: inherit; color: #1B1B1B; white-space: pre-wrap">${CODE.map(([l, c]) => (c ? `<span style="color: #6F6964">${l}</span>` : l.replace(/(function|return|for|let|if)/g, `<b style="color: ${R[8]}">$1</b>`))).join("\n")}<span class="at-tick" style="display: inline-block; width: 2px; height: 18px; background: #1B1B1B; vertical-align: -3px"></span></pre></div>
<div aria-label="Console" style="background: #161412; color: #EFE8E0; ${MONO}; font-size: 12.5px">
<div style="display: flex; align-items: center; gap: 10px; padding: 9px 12px"><span style="font-size: 9.5px; font-weight: 700; letter-spacing: .12em; color: #A39A90">RAN THE 2 EXAMPLES · 0.4 MS</span><span style="flex: 1 1 auto"></span><span style="font-size: 9.5px; font-weight: 700; letter-spacing: .12em; color: #7DB39A">2 OF 2 PASS</span></div>
${result(true, "Example 1 · [4, 8, 2, 7], 11 → [0, 3]", "0.2 ms")}${result(true, "Example 2 · [5, 5, 1], 10 → [0, 1]", "0.2 ms")}${result(false, "Hidden tests · 24 rows up to 10,000 tiles — Submit runs them", "")}
</div></div>
<p style="margin: 8px 0 0 14px; font-size: 12.5px; color: #55504C">Runs in your browser — nothing you type leaves this page. Tab indents; your last code is kept per problem.</p>
</section>`;

// ── 02 · the optimal solution: the walk from brute force drawn as a route, then the idea, then the code ──
const STEPS = [["Every pair", "O(n²) time · O(1) space", "walked"], ["Sort, then two pointers", "O(n log n) · loses the positions", "walked"], ["One pass with a lookup", "O(n) time · O(n) space", "here"]];
const walk = `<svg role="img" aria-label="The walk to the optimal solution: every pair, then sort and two pointers, then one pass with a lookup — the optimal one" viewBox="0 0 980 120" width="100%" style="display: block; min-width: 640px">
<path d="M80 50 L900 50" stroke="#1B1B1B" stroke-width="16" stroke-linecap="round"></path><path d="M80 50 L900 50" stroke="#3E6B5A" stroke-width="10" stroke-linecap="round"></path>
${STEPS.map(([t, s, st], i) => { const x = 80 + i * 410; return `<g><circle cx="${x}" cy="50" r="${st === "here" ? 17 : 13}" fill="${st === "here" ? R[7] : "#3E6B5A"}" stroke="#1B1B1B" stroke-width="2"></circle>${st === "here" ? "" : `<path d="M${x - 6} 50 l4 4 8-9" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"></path>`}<text x="${x}" y="92" text-anchor="${i === 0 ? "start" : i === 2 ? "end" : "middle"}" dx="${i === 0 ? -14 : i === 2 ? 14 : 0}" font-family="Instrument Serif, Georgia, serif" font-size="19" fill="#1B1B1B">${t}</text><text x="${x}" y="110" text-anchor="${i === 0 ? "start" : i === 2 ? "end" : "middle"}" dx="${i === 0 ? -14 : i === 2 ? 14 : 0}" font-family="JetBrains Mono, monospace" font-size="9.5" font-weight="700" fill="#55504C">${s.toUpperCase()}</text></g>`; }).join("")}
</svg>`;
const SOL = ["const seen = new Map();            // number → its position", "for (const [i, tile] of tiles.entries()) {", "  const other = target - tile;     // the partner it needs", "  if (seen.has(other)) return [seen.get(other), i];", "  seen.set(tile, i);", "}"];
const solution = `<section id="solution" aria-label="The solution" style="display: flex; flex-direction: column; gap: 18px; padding-top: 18px; border-top: 1.5px solid #1B1B1B; font-size: 15px">
<div style="display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 16px"><h2 style="margin: 0; ${SERIF}; font-weight: 400; font-size: 32px">The solution</h2><span style="${MONO}; font-size: 12.5px; font-weight: 700; color: #55504C">Arrays and hashing · time O(n) · space O(n)</span></div>
<div style="overflow-x: auto; margin: -4px -6px 10px">${walk}</div>
<div style="display: flex; flex-wrap: wrap; gap: 22px; align-items: flex-start">
<div style="flex: 1 1 360px; min-width: 0; display: flex; flex-direction: column; gap: 10px; font-size: 15px; line-height: 1.55">
<p style="margin: 0"><b>Start with every pair.</b> Check each tile against every tile after it. It works, and it’s ${dotted("O(n²)")}: 10,000 tiles is 50 million checks.</p>
<p style="margin: 0"><b>The turn.</b> For each tile you already know the partner it needs: <span style="${MONO}; font-size: 13px">target − tile</span>. So ask “have I seen it?” instead of searching for it — a ${dotted("hash map")} answers that in one step.</p>
<p style="margin: 0"><b>One pass.</b> Walk the row once. Look up the partner; if it’s there you’re done, else remember this tile’s position.</p>
<p style="margin: 0; ${MONO}; font-size: 10px; font-weight: 700; letter-spacing: .12em; color: #55504C">THE TRADE: MEMORY FOR SPEED</p></div>
<div style="flex: 1.1 1 400px; min-width: 0; border: 1.5px solid #1B1B1B; border-radius: 12px; overflow: hidden; background: #FBF8F4">
<div style="display: flex; gap: 4px; padding: 6px 8px; border-bottom: 1px solid #E0D6CF">${["JavaScript", "Python"].map((t, i) => `<span style="${MONO}; font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 6px; ${i === 0 ? "background: #1B1B1B; color: #F4EFE9" : "color: #55504C"}">${t.toUpperCase()}</span>`).join("")}</div>
<pre style="margin: 0; padding: 12px 14px; ${MONO}; font-size: 13px; line-height: 1.7; white-space: pre-wrap; color: #1B1B1B">${SOL.map((l) => l.replace(/(\/\/.*)$/, '<span style="color: #6F6964">$1</span>')).join("\n")}</pre></div>
</div>
<dl style="margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px 26px">
${[["What you learn", "Trading memory for time: a table that answers “have I seen it?” in one step turns a search into a lookup."], ["Where it's used", "Matching a payment to its invoice, finding a duplicate upload, joining two lists by key — any time you pair things by a value."], ["The foundations", "A hash function spreads keys over buckets so a lookup costs O(1) on average; the n lookups make the pass O(n)."]].map(([k, v]) => `<div><dt style="font-weight: 800; font-size: 14px; margin-bottom: 4px">${k}</dt><dd style="margin: 0 0 6px; font-size: 14px; line-height: 1.55">${v}</dd></div>`).join("")}</dl>
<p id="atlas" style="margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 10px; font-size: 14px"><span style="font-weight: 800">Learn it in the Atlas</span>
${["hash map", "Big O notation", "two pointers"].map((w, i) => `<span>${i ? '<span style="color: #6F6964"> · </span>' : ""}<a href="Gazetteer.dc.html" style="${SERIF}; font-size: 19px; color: #1B1B1B">${w}</a></span>`).join("")}
<span style="font-weight: 800; margin-left: 14px">Practise elsewhere</span><a href="#top" style="color: #1B1B1B">LeetCode ↗</a><a href="#top" style="color: #1B1B1B">NeetCode ↗</a></p>
</section>`;

// 47p (owner 11-28): "playground needs to be its own thing not to be twirled with interview" — its own dock item and nav
const views = [["Problems", "Playground.dc.html"], ["By pattern", "#top"], ["Your progress", "#top"]];
const body = `<div style="max-width: 1180px; margin: 0 auto; padding: 22px 24px 0; box-sizing: border-box"><p style="margin: 0; font-size: 13px; color: #55504C">${mono("CDX-03 · THE PLAYGROUND · ITS OWN MODULE · EXAMPLE DATA", "#55504C")} One problem, top to bottom: read it, write it, then the optimal solution and the Atlas entries that explain it. The problem text is draft’s own.</p></div>
<div style="max-width: 1180px; margin: 0 auto; padding: 18px 24px 64px; box-sizing: border-box; display: flex; flex-direction: column; gap: 26px">
${header}
${problem}
${editor}
${solution}
</div>`;

fs.writeFileSync(OUT, `${head("Playground · Region VI")}\n${areaPage({ dockCurrent: "Playground", label: "Playground", views, current: 0, search: "A problem or a pattern…" })}${body}\n${foot(H)}`);
console.log("wrote", OUT, fs.statSync(OUT).size);
