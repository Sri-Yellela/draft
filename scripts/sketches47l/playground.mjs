// 47p · THE PLAYGROUND, redrawn on the owner's word (11-28): "just do problem in a horizontal, the code window below it no label
// needed, optimal solution and atlas links to help understand and solve the problem below following the optimal solution" ·
// "the sketch i reviewed was not upto the standards of what we did with the redesign". One column, top to bottom: the problem
// (full width, its statement · examples · constraints side by side), the code window (no label), the optimal solution (the walk
// from brute force drawn as a route), then the Atlas: the entries, the explainer and the route that teach it.
// Run: node scripts/sketches47l/playground.mjs docs/sketches/final/project/Playground.dc.html
import fs from "node:fs";
import { head, foot, mono, MONO, SERIF, card, btn, squares, plChip, dotted } from "./common.mjs";
import { areaPage, RAMP } from "./common2.mjs";
const OUT = process.argv[2];
const H = 1980;
const R = RAMP.VI;

// ── the header: where this problem sits, its difficulty, your squares, the way to the next ──
const dot = (c) => `<span aria-hidden="true" style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: ${c}; margin-right: 6px; vertical-align: 2px"></span>`;
const header = `<header style="display: flex; flex-wrap: wrap; gap: 16px 24px; align-items: flex-end; padding-bottom: 18px; border-bottom: 1.5px solid #1B1B1B">
<div style="flex: 1 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 10px">
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center">${mono("PLAYGROUND · ARRAYS AND HASHING · PROBLEM 1 OF 56", R[7])}</div>
<h1 style="margin: 0; ${SERIF}; font-weight: 400; font-size: 56px; line-height: .98">Pair to target</h1>
<div style="display: flex; flex-wrap: wrap; gap: 10px 14px; align-items: center; font-size: 14px">
<span style="font-weight: 700">${dot("#3E6B5A")}Easy</span>
<span style="color: #6F6964">·</span>${plChip("III", "Gazetteer.dc.html")}<a href="Gazetteer.dc.html" style="color: #1B1B1B; font-weight: 700">hash map</a>
<span style="color: #6F6964">·</span><span style="display: inline-flex; align-items: center; gap: 8px">${squares(1)}<span style="${MONO}; font-size: 9.5px; font-weight: 700; color: #55504C">ATTEMPTED · 1 OF 3 SQUARES</span></span>
</div></div>
<div style="display: flex; flex-wrap: wrap; gap: 8px">${btn("← All problems", { href: "#top" })}${btn("Next problem →", { href: "#top" })}</div>
</header>`;

// ── 01 · the problem: one wide card — the statement, the examples, the constraints side by side ──
const example = (n, input, output, why) => `<div style="border: 1.5px solid #1B1B1B; border-radius: 12px; background: #FFFFFF; overflow: hidden">
<div style="padding: 6px 12px; border-bottom: 1px solid #E6DED8; background: ${R[0]}">${mono(`EXAMPLE ${n}`, R[8], 9.5)}</div>
<div style="padding: 10px 12px; display: grid; grid-template-columns: auto 1fr; gap: 4px 12px; align-items: baseline; ${MONO}; font-size: 13px">
<span style="font-size: 9.5px; font-weight: 700; color: #55504C">IN</span><span>${input}</span>
<span style="font-size: 9.5px; font-weight: 700; color: #55504C">OUT</span><span style="font-weight: 700">${output}</span></div>
<p style="margin: 0; padding: 0 12px 10px; font-size: 13.5px; color: #3F3A36; line-height: 1.45">${why}</p></div>`;
const problem = card("01 · THE PROBLEM", `<div style="display: flex; flex-wrap: wrap; gap: 22px; align-items: flex-start">
<div style="flex: 1.3 1 340px; min-width: 0; display: flex; flex-direction: column; gap: 10px; font-size: 16px; line-height: 1.55">
<p style="margin: 0">You have a row of numbered tiles and a target total. Return the positions of the two different tiles whose numbers add up to the target, the earlier position first.</p>
<p style="margin: 0">Each row has exactly one such pair, and a tile can’t be used twice. Positions start at 0.</p>
<p style="margin: 0; font-size: 13.5px; color: #3F3A36">Solve it once with any idea that works, then make it take one pass over the row.</p></div>
<div style="flex: 1.5 1 380px; min-width: 0; display: flex; flex-direction: column; gap: 10px">
${example(1, "tiles = [4, 8, 2, 7], target = 11", "[0, 3]", "The tiles at 0 and 3 carry 4 and 7, which make 11.")}
${example(2, "tiles = [5, 5, 1], target = 10", "[0, 1]", "Two different tiles may carry the same number.")}</div>
<div style="flex: 0.8 1 200px; min-width: 0; display: flex; flex-direction: column; gap: 8px">${mono("CONSTRAINTS", "#55504C", 9.5)}
<ul style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 8px; ${MONO}; font-size: 12.5px">
<li style="padding: 8px 10px; border: 1px solid #E0D6CF; border-radius: 8px; background: #FBF8F4">2 ≤ tiles ≤ 10,000</li>
<li style="padding: 8px 10px; border: 1px solid #E0D6CF; border-radius: 8px; background: #FBF8F4">−10⁶ ≤ each number ≤ 10⁶</li>
<li style="padding: 8px 10px; border: 1px solid #E0D6CF; border-radius: 8px; background: #FBF8F4">exactly one pair matches</li></ul></div>
</div>`, { right: "WRITTEN BY DRAFT · ITS OWN WORDS", id: "problem", label: "The problem" });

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
const solution = card("02 · THE OPTIMAL SOLUTION · OPENS AFTER YOUR FIRST RUN", `<div style="overflow-x: auto; margin: -4px -6px 10px">${walk}</div>
<div style="display: flex; flex-wrap: wrap; gap: 22px; align-items: flex-start">
<div style="flex: 1 1 360px; min-width: 0; display: flex; flex-direction: column; gap: 10px; font-size: 15px; line-height: 1.55">
<p style="margin: 0"><b>Start with every pair.</b> Check each tile against every tile after it. It works, and it’s ${dotted("O(n²)")}: 10,000 tiles is 50 million checks.</p>
<p style="margin: 0"><b>The turn.</b> For each tile you already know the partner it needs: <span style="${MONO}; font-size: 13px">target − tile</span>. So ask “have I seen it?” instead of searching for it — a ${dotted("hash map")} answers that in one step.</p>
<p style="margin: 0"><b>One pass.</b> Walk the row once. Look up the partner; if it’s there you’re done, else remember this tile’s position.</p>
<p style="margin: 0; ${MONO}; font-size: 10px; font-weight: 700; letter-spacing: .12em; color: #55504C">TIME O(n) · SPACE O(n) · THE TRADE: MEMORY FOR SPEED</p></div>
<div style="flex: 1.1 1 400px; min-width: 0; border: 1.5px solid #1B1B1B; border-radius: 12px; overflow: hidden; background: #FBF8F4">
<div style="display: flex; gap: 4px; padding: 6px 8px; border-bottom: 1px solid #E0D6CF">${["JavaScript", "Python"].map((t, i) => `<span style="${MONO}; font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 6px; ${i === 0 ? "background: #1B1B1B; color: #F4EFE9" : "color: #55504C"}">${t.toUpperCase()}</span>`).join("")}</div>
<pre style="margin: 0; padding: 12px 14px; ${MONO}; font-size: 13px; line-height: 1.7; white-space: pre-wrap; color: #1B1B1B">${SOL.map((l) => l.replace(/(\/\/.*)$/, '<span style="color: #6F6964">$1</span>')).join("\n")}</pre></div>
</div>`, { right: "O(n) TIME · O(n) SPACE", shadow: R[7], id: "solution", label: "The optimal solution" });

// ── 03 · the Atlas: what to read to understand it, and to solve the next one like it ──
// a row is a block, its word and its plate each a link (a link inside a link splits the row when the browser parses it)
const entry = (word, r, sq, line, meta) => `<div style="display: flex; flex-direction: column; gap: 5px; padding: 12px 0; border-top: 1px solid #E6DED8">
<span style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px"><a href="Gazetteer.dc.html" style="${SERIF}; font-size: 24px; color: #1B1B1B; text-decoration: none">${word}</a>${plChip(r)}<span style="flex: 1 1 auto"></span>${squares(sq)}</span>
<span style="font-size: 14px; line-height: 1.5">${line}</span>${mono(meta, "#55504C", 9.5)}</div>`;
const atlas = card("03 · UNDERSTAND IT IN THE ATLAS · EVERY LINK OPENS THE ENTRY", `<div style="display: flex; flex-wrap: wrap; gap: 22px; align-items: flex-start">
<div style="flex: 1.4 1 420px; min-width: 0; margin-top: -12px">
${entry("hash map", "III", 1, "A table that finds any value from its key in one step, at any size — the lookup this solution leans on.", "THE PATTERN · 4 QUESTIONS · YOU ARE HERE ON A ROUTE")}
${entry("Big O notation", "I", 2, "How the work grows with the input: why 50 million checks becomes 10,000.", "WHY IT’S FASTER · 3 QUESTIONS")}
${entry("two pointers", "III", 0, "The middle step of the walk: sort, then close in from both ends.", "THE OTHER WAY · 3 QUESTIONS")}</div>
<div style="flex: 1 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 12px">
<a href="Explainer.dc.html" style="display: flex; gap: 14px; align-items: center; padding: 10px 12px; border: 1.5px solid #1B1B1B; border-radius: 12px; background: #FFFFFF; box-shadow: 3px 3px 0 #1B1B1B; text-decoration: none; color: #1B1B1B">
<span aria-hidden="true" style="flex: 0 0 auto; width: 52px; height: 92px; border-radius: 9px; border: 1.5px solid #1B1B1B; background: #F4EFE9; display: flex; flex-direction: column; justify-content: space-between; padding: 5px; box-sizing: border-box"><span style="${MONO}; font-size: 7px; font-weight: 700">PL. III</span><span style="align-self: center; width: 24px; height: 24px; border-radius: 50%; background: #1B1B1B; color: #F4EFE9; display: inline-flex; align-items: center; justify-content: center; font-size: 10px">▶</span><span style="height: 4px; background: #B4532A; border-radius: 2px"></span></span>
<span style="display: flex; flex-direction: column; gap: 3px">${mono("WATCH IT · 58 S", "#1B1B1B", 9.5)}<span style="${SERIF}; font-size: 22px">Big O, acted out</span><span style="font-size: 13px; color: #3F3A36">the key “cat” drops into its bucket at beat 4</span></span></a>
<a href="Route.dc.html" style="display: flex; flex-direction: column; gap: 6px; padding: 10px 12px; border: 1.5px solid #1B1B1B; border-radius: 12px; background: #FFFFFF; box-shadow: 3px 3px 0 #3E6B5A; text-decoration: none; color: #1B1B1B">
${mono("ON A ROUTE", "#3E6B5A", 9.5)}<span style="display: flex; justify-content: space-between; gap: 8px"><b style="font-size: 14px">Coding interview patterns</b><span style="${MONO}; font-size: 10px; font-weight: 700; color: #55504C">STOP 4 OF 11</span></span>
<span aria-hidden="true" style="height: 8px; border: 1.5px solid #1B1B1B; border-radius: 3px; background: #F4EFE9; position: relative; overflow: hidden"><span style="position: absolute; inset: 0 auto 0 0; width: 36%; background: #3E6B5A"></span></span></a>
<div style="display: flex; flex-direction: column; gap: 6px; padding-top: 4px">${mono("PRACTICE ELSEWHERE · OPENS THEIR SITE", "#55504C", 9.5)}
<div style="display: flex; flex-wrap: wrap; gap: 6px">${["LeetCode ↗", "NeetCode ↗"].map((t) => `<a href="#top" style="display: inline-flex; align-items: center; min-height: 34px; padding: 0 10px; border-radius: 9px; border: 1.5px solid #1B1B1B; background: #FFFFFF; text-decoration: none; color: #1B1B1B; font-size: 12.5px; font-weight: 700">${t}</a>`).join("")}</div></div>
</div></div>`, { right: "LIT SQUARES COUNT HERE TOO", id: "atlas", label: "Understand it in the Atlas" });

// 47p (owner 11-28): "playground needs to be its own thing not to be twirled with interview" — its own dock item and nav
const views = [["Problems", "Playground.dc.html"], ["By pattern", "#top"], ["Your progress", "#top"]];
const body = `<div style="max-width: 1180px; margin: 0 auto; padding: 22px 24px 0; box-sizing: border-box"><p style="margin: 0; font-size: 13px; color: #55504C">${mono("CDX-03 · THE PLAYGROUND · ITS OWN MODULE · EXAMPLE DATA", "#55504C")} One problem, top to bottom: read it, write it, then the optimal solution and the Atlas entries that explain it. The problem text is draft’s own.</p></div>
<div style="max-width: 1180px; margin: 0 auto; padding: 18px 24px 64px; box-sizing: border-box; display: flex; flex-direction: column; gap: 26px">
${header}
${problem}
${editor}
${solution}
${atlas}
</div>`;

fs.writeFileSync(OUT, `${head("Playground · Region VI")}\n${areaPage({ dockCurrent: "Playground", label: "Playground", views, current: 0, search: "A problem or a pattern…" })}${body}\n${foot(H)}`);
console.log("wrote", OUT, fs.statSync(OUT).size);
