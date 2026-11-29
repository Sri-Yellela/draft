// 47p · THE SKILLS QUESTIONNAIRE — the owner (11-29): "if they complete their semantic questionairre the skill can be added just
// like linked in, its their resume we cant gate it. No inventions here they initiate the skill claim they get it and we record it
// as such. we can instead log this." · "sketch the skills questionare". A skill is added by the person, from a missing skill on
// the ATS card (or the profile's skills): four short questions about HOW they used it — where, what they did, how recently, in
// their own words — then the résumé after, and Add. No check, no gate, no model: the line is built only from their answers and
// what they type; the addition is logged (who, what, when, source).
// Run: node scripts/sketches47l/questionnaire.mjs docs/sketches/final/project/SkillQuestionnaire.dc.html
import fs from "node:fs";
import { head, foot, mono, MONO, SERIF, btn } from "./common.mjs";
import { areaPage } from "./common2.mjs";
const OUT = process.argv[2];
const H = 2020;
const CLAY = "#C2593A", LIT = "#3E6B5A";

// ── the entry: the ATS card's skills, one missing — "Add it to my résumé" ──
const skillRow = (name, state, n) => `<li style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; padding: 9px 0; border-top: 1px solid #E6DED8">
<span aria-hidden="true" style="width: 12px; height: 12px; box-sizing: border-box; border-radius: 3px; border: 1.5px ${state === "have" ? "solid" : "dashed"} #1B1B1B; background: ${state === "have" ? LIT : "#FFFFFF"}"></span>
<span style="flex: 1 1 140px; font-weight: 700; font-size: 14.5px">${name}</span><span style="${MONO}; font-size: 9.5px; font-weight: 700; color: #55504C">ASKED ${n}×</span>
${state === "have" ? `<span style="${MONO}; font-size: 9.5px; font-weight: 700; color: ${LIT}">ON YOUR RÉSUMÉ</span>` : `<a href="#q" style="display: inline-flex; align-items: center; min-height: 34px; padding: 0 10px; border-radius: 9px; border: 1.5px solid #1B1B1B; background: ${state === "open" ? "#1B1B1B" : "#FFFFFF"}; color: ${state === "open" ? "#F4EFE9" : "#1B1B1B"}; text-decoration: none; font-size: 12.5px; font-weight: 800; ${state === "open" ? `box-shadow: 3px 3px 0 ${CLAY};` : ""}">+ Add to my résumé</a>`}</li>`;
const atsCard = `<section aria-label="The ATS card's skills" style="background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 18px; box-shadow: 5px 5px 0 #1B1B1B; overflow: hidden">
<div style="padding: 9px 16px; border-bottom: 1.5px solid #1B1B1B; background: #FBF8F4; display: flex; justify-content: space-between; gap: 8px">${mono("02 · THE ATS CARD · SKILLS THIS POSTING ASKS FOR")}${mono("KESTREL · BACKEND ENGINEER", "#55504C")}</div>
<div style="padding: 6px 16px 14px"><ul style="list-style: none; margin: 0; padding: 0">
${skillRow("Python", "have", 6)}${skillRow("PostgreSQL", "have", 4)}${skillRow("Kafka", "open", 5)}${skillRow("Kubernetes", "missing", 3)}${skillRow("gRPC", "missing", 2)}</ul>
<p style="margin: 10px 0 0; font-size: 12.5px; color: #55504C; line-height: 1.45">A skill you add is yours: it goes on your résumé as you describe it. Nothing to pass first.</p></div></section>`;

// ── the questionnaire: four questions, then the résumé after ──
const chip = (t, on, sub = "") => `<button type="button" aria-pressed="${on}" style="all: unset; cursor: pointer; display: inline-flex; flex-direction: column; gap: 2px; min-height: 44px; box-sizing: border-box; padding: 8px 12px; border-radius: 10px; border: 1.5px solid #1B1B1B; background: ${on ? "#1B1B1B" : "#FFFFFF"}; color: ${on ? "#F4EFE9" : "#1B1B1B"}; ${on ? `box-shadow: 3px 3px 0 ${CLAY};` : ""}"><span style="font-weight: 800; font-size: 14px">${t}</span>${sub ? `<span style="${MONO}; font-size: 9.5px; font-weight: 700; opacity: .8">${sub}</span>` : ""}</button>`;
const q = (n, title, help, body, done) => `<li style="display: flex; gap: 16px; padding: 18px 0; border-top: ${n === 1 ? "0" : "1px solid #E6DED8"}">
<span aria-hidden="true" style="flex: 0 0 40px; ${SERIF}; font-size: 38px; line-height: 1; color: transparent; -webkit-text-stroke: 1.2px ${done ? LIT : CLAY}">${String(n).padStart(2, "0")}</span>
<div style="flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 10px"><div style="display: flex; flex-direction: column; gap: 3px"><span style="${SERIF}; font-size: 26px; line-height: 1.1">${title}</span><span style="font-size: 13.5px; color: #3F3A36">${help}</span></div>${body}</div></li>`;
const questions = `<ol style="list-style: none; margin: 0; padding: 0">
${q(1, "Where did you use Kafka?", "From your résumé — pick every place it fits. It goes under the one you choose first.", `<div style="display: flex; flex-wrap: wrap; gap: 8px">${chip("Fennel Health", true, "SOFTWARE ENGINEER · 2022–24")}${chip("Halcyon Data", false, "BACKEND ENGINEER · 2024–NOW")}${chip("Larkspur Analytics", false, "2021–22")}${chip("A project", false, "ON YOUR RÉSUMÉ")}${chip("Somewhere else", false, "COURSE, SIDE WORK…")}</div>`, true)}
${q(2, "What did you do with it?", "As many as are true. These become the verb of your line.", `<div style="display: flex; flex-wrap: wrap; gap: 8px">${chip("Built on it", true, "PRODUCERS, CONSUMERS")}${chip("Ran it in production", true, "ON CALL, SCALING")}${chip("Set it up", false, "CLUSTERS, TOPICS")}${chip("Used what others built", false)}${chip("Learned it", false, "NOT AT WORK YET")}</div>`, true)}
${q(3, "How recently?", "Recruiters read “now” differently from “years ago”.", `<div style="display: flex; flex-wrap: wrap; gap: 8px">${chip("This year", false)}${chip("1–3 years ago", true)}${chip("Longer ago", false)}</div>`, true)}
${q(4, "In your words — one line", "Optional, and the most useful: what it did and what came of it. We change nothing you type.", `<label style="display: block"><span style="position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0)">Your line</span>
<div style="border: 1.5px solid #1B1B1B; border-radius: 12px; background: #FFFFFF; box-shadow: 3px 3px 0 #1B1B1B; padding: 12px 14px; font-size: 16px; line-height: 1.5; min-height: 76px">Moved order events from nightly batches to Kafka streams, so the kitchen screens updated in under a second<span class="at-tick" style="display: inline-block; width: 2px; height: 18px; background: #1B1B1B; vertical-align: -3px; margin-left: 1px"></span></div></label>
<span style="${MONO}; font-size: 9.5px; font-weight: 700; color: #55504C">112 / 160 · LEAVE IT EMPTY AND WE USE ONLY YOUR CHOICES ABOVE</span>`, false)}
</ol>`;
const sheet = `<section id="q" aria-label="Add Kafka to your résumé" style="background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 20px; box-shadow: 6px 6px 0 ${CLAY}; overflow: hidden">
<div style="padding: 14px 20px; border-bottom: 1.5px solid #1B1B1B; background: #FBF8F4; display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 10px">
<div style="display: flex; flex-direction: column; gap: 4px">${mono("ADD A SKILL · FOUR QUESTIONS · ABOUT 1 MIN", CLAY)}<span style="${SERIF}; font-size: 40px; line-height: 1">Add Kafka to your résumé</span></div>
<div role="img" aria-label="Question 4 of 4" style="display: flex; gap: 4px">${[0, 1, 2, 3].map((i) => `<span style="width: 34px; height: 8px; border-radius: 3px; border: 1.5px solid #1B1B1B; background: ${i < 3 ? LIT : CLAY}"></span>`).join("")}</div></div>
<div style="padding: 0 20px">${questions}</div></section>`;

// ── the résumé after: the skill and the line, exactly what will be added; Add; the log ──
const after = `<section aria-label="Your résumé after" style="background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 18px; box-shadow: 5px 5px 0 #1B1B1B; overflow: hidden">
<div style="padding: 9px 16px; border-bottom: 1.5px solid #1B1B1B; background: #FBF8F4; display: flex; justify-content: space-between; gap: 8px">${mono("YOUR RÉSUMÉ, AFTER")}${mono("THE TWO CHANGES, HIGHLIGHTED", "#55504C")}</div>
<div style="padding: 16px 18px; display: flex; flex-direction: column; gap: 14px; font-size: 14.5px; line-height: 1.5">
<div style="display: flex; flex-direction: column; gap: 4px">${mono("SKILLS", "#55504C", 9.5)}<span>Python · PostgreSQL · TypeScript · Docker · <mark style="background: #FBEFEA; box-shadow: inset 0 -2px 0 ${CLAY}; padding: 0 3px; font-weight: 800">Kafka</mark></span></div>
<div style="display: flex; flex-direction: column; gap: 4px">${mono("FENNEL HEALTH · SOFTWARE ENGINEER · 2022–24", "#55504C", 9.5)}
<ul style="margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 4px"><li>Rebuilt the ordering API in Python and PostgreSQL for 1,200 restaurants.</li>
<li><mark style="background: #FBEFEA; box-shadow: inset 0 -2px 0 ${CLAY}; padding: 0 3px">Moved order events from nightly batches to Kafka streams, so the kitchen screens updated in under a second.</mark></li></ul></div>
<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center; padding-top: 4px">${btn("Add to my résumé", { ink: true, shadow: CLAY })}${btn("Back")}<span style="font-size: 13px; color: #55504C">You can edit or remove it any time in Your passport.</span></div></div></section>`;
const how = `<section aria-label="How it works" style="display: flex; flex-direction: column; gap: 12px; padding: 16px 18px; border: 1.5px dashed #1B1B1B; border-radius: 16px; background: #FBF8F4">
${mono("HOW A SKILL IS ADDED", "#55504C")}
<ul style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px; font-size: 14px; line-height: 1.45">
<li><b>It’s yours.</b> Answer the four questions and it’s on your résumé — like adding a skill on LinkedIn. No test, no waiting.</li>
<li><b>Nothing invented.</b> The line is your words; without them, only your choices (where · what · when). We never write it for you.</li>
<li><b>Recorded as yours.</b> Your passport shows it as <i>added by you · 11-29</i>; the log keeps who added what and when.</li></ul>
<div style="display: flex; align-items: center; gap: 10px; padding: 10px 12px; border: 1.5px solid #1B1B1B; border-radius: 10px; background: #FFFFFF; ${MONO}; font-size: 11px; font-weight: 700"><span style="color: ${LIT}">LOGGED</span><span>11-29 14:02 · YOU ADDED KAFKA · FROM THE QUESTIONNAIRE · UNDER FENNEL HEALTH</span></div></section>`;

const views = [["Openings", "Market.dc.html"], ["Starred", "#top"], ["Imported", "#top"]];
const body = `<div style="max-width: 1180px; margin: 0 auto; padding: 22px 24px 0; box-sizing: border-box"><p style="margin: 0; font-size: 13px; color: #55504C">${mono("47P · THE SKILLS QUESTIONNAIRE · PROPOSAL · EXAMPLE DATA", "#55504C")} From a skill the posting asks for and your résumé doesn’t have: four questions, the résumé after, Add. Yours to add; logged; never gated.</p></div>
<div style="max-width: 1180px; margin: 0 auto; padding: 18px 24px 64px; box-sizing: border-box; display: flex; flex-wrap: wrap; gap: 26px; align-items: flex-start">
<div style="flex: 1 1 340px; min-width: 0; max-width: 400px; display: flex; flex-direction: column; gap: 20px">${atsCard}${how}</div>
<div style="flex: 2 1 600px; min-width: 0; display: flex; flex-direction: column; gap: 22px">${sheet}${after}</div>
</div>`;

fs.writeFileSync(OUT, `${head("Add a skill · draft")}\n${areaPage({ dockCurrent: "", label: "The market", views, current: 0, search: "Search openings…" })}${body}\n${foot(H)}`);
console.log("wrote", OUT, fs.statSync(OUT).size);
