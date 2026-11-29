// 47p · YOUR PROFILE AS A RÉSUMÉ YOU EDIT IN PLACE — the owner (11-29): "i dont like the layout to start with, and the older
// resume like experince style is to be retained, an idea is to have sections that can be edited inline. like how we do with our
// resumes, each section can be edited without having to seperate them and label each, and for that they should be self
// explanatory and be pieces that fit together(figuratively)". One sheet, read top to bottom like the person's résumé: the head,
// the summary, the experience (the retained style — a logo tile, the role bold, the company, dates · length · place, bullets
// with the skills in bold), the skills, the projects, the schooling. No section labels, no numbers: each piece says what it is by
// its shape. Any piece opens in place to edit (one is drawn open); between pieces, a quiet "add" seam. Who can see it: one
// control at the top. Only-you things sit under the sheet, folded.
// Run: node scripts/sketches47l/profile.mjs docs/sketches/final/project/YourProfile.dc.html
import fs from "node:fs";
import { head, foot, mono, MONO, SERIF, btn } from "./common.mjs";
import { areaPage, RAMP } from "./common2.mjs";
const OUT = process.argv[2];
const H = 1780;
const V = RAMP.V, CLAY = "#C2593A";
const b = (t) => `<b style="font-weight: 800">${t}</b>`;

// ── the bar above the sheet: who can see it (one control), the public view, the source ──
const seg = (opts, on) => `<span role="group" aria-label="Who can see your profile" style="display: inline-flex; border: 1.5px solid #1B1B1B; border-radius: 10px; overflow: hidden; background: #FFFFFF">${opts.map((o, i) => `<button type="button" aria-pressed="${i === on}" style="all: unset; cursor: pointer; padding: 0 12px; min-height: 38px; display: inline-flex; align-items: center; font-weight: 800; font-size: 13px; ${i ? "border-left: 1.5px solid #1B1B1B;" : ""} background: ${i === on ? V[7] : "#FFFFFF"}; color: ${i === on ? "#FFFFFF" : "#1B1B1B"}">${o}</button>`).join("")}</span>`;
const bar = `<div style="display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: center; justify-content: space-between">
<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center">${mono("WHO SEES IT", "#55504C", 9.5)}${seg(["Only you", "Connections", "Public"], 1)}<span style="font-size: 13px; color: #3F3A36">Your connections see this page. Contact details never show.</span></div>
<div style="display: flex; gap: 8px">${btn("View as the public")}${btn("Share link")}</div></div>`;
const source = `<div style="display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; font-size: 13px; color: #3F3A36"><span style="${MONO}; font-size: 9.5px; font-weight: 700; color: #55504C">BUILT FROM MAYA_CHEN.PDF · READ 11-08</span><a href="#top" style="color: #1B1B1B; font-weight: 700">Replace résumé</a><span style="color: #6F6964">·</span><a href="#top" style="color: #1B1B1B; font-weight: 700">Open in the editor</a><span style="color: #6F6964">·</span><span>Click anything on the page to change it.</span></div>`;

// ── a piece: a block of the sheet with a hover outline and its own edit affordance; `open` draws it in place, editing ──
const piece = (inner, { hover = false, open = false } = {}) => `<div style="position: relative; padding: 18px 26px; margin: 0 -12px; border-radius: 12px; ${open ? `background: #FFFFFF; outline: 2px solid ${V[7]}; box-shadow: 4px 4px 0 ${V[7]};` : hover ? "outline: 1.5px dashed #1B1B1B; background: #FDFBF8;" : ""}">${hover ? `<span style="position: absolute; top: 10px; right: 12px; display: inline-flex; gap: 6px"><span style="${MONO}; font-size: 10px; font-weight: 700; padding: 4px 8px; border: 1.5px solid #1B1B1B; border-radius: 7px; background: #FFFFFF">✎ EDIT</span></span>` : ""}${inner}</div>`;
const seam = (t) => `<div aria-hidden="false" style="display: flex; align-items: center; gap: 10px; margin: 2px 0"><span style="flex: 1 1 auto; border-top: 1.5px dashed #D9CEC4"></span><a href="#top" style="${MONO}; font-size: 10px; font-weight: 700; letter-spacing: .08em; color: #6F6964; text-decoration: none; padding: 3px 8px; border: 1px dashed #D9CEC4; border-radius: 7px">+ ${t}</a><span style="flex: 1 1 auto; border-top: 1.5px dashed #D9CEC4"></span></div>`;

// the head: photo, name, headline, place · open to · links
const headPiece = piece(`<div style="display: flex; flex-wrap: wrap; gap: 18px; align-items: center">
<span aria-hidden="true" style="flex: 0 0 auto; width: 92px; height: 92px; box-sizing: border-box; border: 1.5px solid #1B1B1B; border-radius: 16px; background: ${V[2]}; display: flex; align-items: center; justify-content: center; ${SERIF}; font-size: 40px; box-shadow: 3px 3px 0 ${V[7]}">MC</span>
<div style="flex: 1 1 360px; min-width: 0; display: flex; flex-direction: column; gap: 4px"><h1 style="margin: 0; ${SERIF}; font-weight: 400; font-size: 54px; line-height: .98">Maya Chen</h1>
<span style="font-size: 18px; font-weight: 600">Backend engineer · Python, SQL and the systems between them</span>
<span style="font-size: 14px; color: #3F3A36">Boston · remote too · 4 years · <span style="color: ${V[7]}; font-weight: 700">open to work</span> · referrals welcome · <a href="#top" style="color: #1B1B1B">github.com/mayachen</a> · <a href="#top" style="color: #1B1B1B">draft.work/in/maya-chen</a></span></div></div>`, { hover: true });

const summary = piece(`<p style="margin: 0; font-size: 17px; line-height: 1.6; max-width: 720px">Four years building checkout and ordering systems for restaurant software. I like work where a page has to be fast and right the first time — and the data behind it has to be honest.</p>`);

// experience — the retained style: a logo tile, the role bold, the company, dates · length · place, bullets with skills bold
const tile = (l, bg) => `<span aria-hidden="true" style="flex: 0 0 auto; width: 44px; height: 44px; box-sizing: border-box; border: 1.5px solid #1B1B1B; border-radius: 10px; background: ${bg}; color: #FFFFFF; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 18px">${l}</span>`;
const role = (l, bg, title, co, when, bullets) => `<div style="display: flex; gap: 14px; align-items: flex-start">${tile(l, bg)}
<div style="flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 3px"><span style="font-weight: 800; font-size: 17px">${title}</span><span style="font-size: 15px">${co}</span><span style="font-size: 13px; color: #55504C">${when}</span>
<ul style="margin: 8px 0 0; padding-left: 18px; display: flex; flex-direction: column; gap: 5px; font-size: 15px; line-height: 1.5">${bullets.map((x) => `<li>${x}</li>`).join("")}</ul></div></div>`;
const halcyon = piece(role("H", "#2F6B7A", "Backend Engineer", "Halcyon Data", "2024 – now · 1 yr 10 mos · Boston", [`Own the order-events service: ${b("Python")} workers on ${b("Kafka")}, 40k events a minute at peak.`, `Cut the nightly ${b("PostgreSQL")} rollup from 2 hours to 11 minutes with partitioned tables.`]), { hover: false });
// the one drawn OPEN: the same piece, its text editable where it stands
const fieldIn = (t, sz = 13) => `<span style="display: inline-block; padding: 6px 8px; border-radius: 7px; background: #FBF8F4; box-shadow: inset 0 -1.5px 0 #1B1B1B; font-size: ${sz}px">${t}</span>`;
const field = (t, sz = 15, w = 800) => `<span style="display: block; padding: 6px 8px; margin: -6px -8px; border-radius: 7px; background: #FBF8F4; box-shadow: inset 0 -1.5px 0 #1B1B1B; font-size: ${sz}px; font-weight: ${w}">${t}</span>`;
const fennelOpen = piece(`<div style="display: flex; gap: 14px; align-items: flex-start">${tile("F", "#B4532A")}
<div style="flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 9px">${field("Software Engineer", 17)}${field("Fennel Health", 15, 400)}
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center">${fieldIn("2022")}<span>–</span>${fieldIn("2024")}${fieldIn("Boston")}</div>
<ul style="margin: 6px 0 0; padding-left: 18px; display: flex; flex-direction: column; gap: 8px; font-size: 15px; line-height: 1.5"><li>${field(`Rebuilt the ordering API in ${b("Python")} and ${b("PostgreSQL")} for 1,200 restaurants.`, 15, 400)}</li><li>${field(`Moved order events from nightly batches to ${b("Kafka")} streams, so kitchen screens updated in under a second.<span class="at-tick" style="display: inline-block; width: 2px; height: 17px; background: #1B1B1B; vertical-align: -3px; margin-left: 1px"></span>`, 15, 400)}</li></ul>
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-top: 4px">${btn("Done", { ink: true })}${btn("+ A line")}<a href="#top" style="font-size: 13px; color: #8A3A22; font-weight: 700; margin-left: 4px">Remove this role</a><span style="flex: 1 1 auto"></span><span style="${MONO}; font-size: 9.5px; font-weight: 700; color: #55504C">BOLD = A SKILL · TYPE IT, IT’S YOURS</span></div></div></div>`, { open: true });
const larkspur = piece(role("L", "#4B3FA8", "Software Engineer", "Larkspur Analytics", "2021 – 2022 · 1 yr · Somerville", [`Built the first ${b("dbt")} models for the analytics team; on call for 14 ${b("Airflow")} DAGs.`]));

// skills — chips, the person's own (an added one marked as such)
const chipS = (t, added = false) => `<span style="display: inline-flex; align-items: center; gap: 6px; min-height: 34px; padding: 0 11px; border: 1.5px solid #1B1B1B; border-radius: 9px; background: #FFFFFF; font-size: 14px; font-weight: 700">${t}${added ? `<span style="${MONO}; font-size: 9px; font-weight: 700; color: ${V[7]}">ADDED 11-29</span>` : ""}</span>`;
const skills = piece(`<div style="display: flex; flex-wrap: wrap; gap: 7px; align-items: center">${["Python", "PostgreSQL", "Kafka", "TypeScript", "Docker", "dbt", "Airflow", "AWS"].map((t, i) => chipS(t, i === 2)).join("")}<a href="SkillQuestionnaire.dc.html" style="display: inline-flex; align-items: center; min-height: 34px; padding: 0 11px; border: 1.5px dashed #1B1B1B; border-radius: 9px; font-size: 13px; font-weight: 800; color: #1B1B1B; text-decoration: none">+ Add a skill</a></div>`);

// projects — a card each, with its link
const proj = (t, l, line) => `<div style="flex: 1 1 260px; min-width: 0; border: 1.5px solid #1B1B1B; border-radius: 12px; padding: 12px 14px; background: #FFFFFF; display: flex; flex-direction: column; gap: 4px"><span style="display: flex; justify-content: space-between; gap: 8px"><b style="font-size: 15px">${t}</b><a href="#top" style="${MONO}; font-size: 10px; font-weight: 700; color: #1B1B1B">${l} ↗</a></span><span style="font-size: 14px; color: #3F3A36; line-height: 1.45">${line}</span></div>`;
const projects = piece(`<div style="display: flex; flex-wrap: wrap; gap: 12px">${proj("Tip calculator kit", "GITHUB", "A tiny React library for splitting bills; 2k weekly downloads.")}${proj("A11y form audit", "WRITE-UP", "Checked 40 restaurant order forms against WCAG; fixes merged upstream.")}</div>`);

// schooling — a crest tile, the school, the degree, the year
const school = piece(`<div style="display: flex; gap: 14px; align-items: center"><span aria-hidden="true" style="flex: 0 0 auto; width: 44px; height: 44px; box-sizing: border-box; border: 1.5px solid #1B1B1B; border-radius: 22px 22px 10px 10px; background: ${V[1]}; display: flex; align-items: center; justify-content: center; ${SERIF}; font-size: 20px">N</span><div style="display: flex; flex-direction: column; gap: 2px"><b style="font-size: 16px">Northeastern University</b><span style="font-size: 14px">BS, Computer Science · 2021</span></div><span style="flex: 1 1 auto"></span><span style="font-size: 14px; color: #3F3A36">AWS Cloud Practitioner · 2024</span></div>`);

const sheet = `<article aria-label="Your profile" style="background: #FFFFFF; border: 1.5px solid #1B1B1B; border-radius: 20px; box-shadow: 6px 6px 0 ${V[7]}; padding: 18px 26px 22px; background-image: linear-gradient(#FFFFFF, #FFFFFF); position: relative">
${headPiece}
<div style="border-top: 1.5px solid #1B1B1B; margin: 8px 0 4px"></div>
${summary}
${seam("A role")}
${halcyon}
${fennelOpen}
${larkspur}
${seam("A skill")}
${skills}
${seam("A project")}
${projects}
${seam("Schooling or a certificate")}
${school}
</article>`;

// under the sheet: what only you see, folded (used to apply; never on the page)
const fold = (t, line) => `<a href="#top" style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; padding: 11px 0; border-top: 1px solid #E6DED8; text-decoration: none; color: #1B1B1B"><b style="flex: 1 1 220px; font-size: 14.5px">${t}</b><span style="flex: 2 1 260px; font-size: 13px; color: #3F3A36">${line}</span><span style="font-weight: 800">›</span></a>`;
const behind = `<section aria-label="Only you" style="border: 1.5px dashed #1B1B1B; border-radius: 16px; background: #FBF8F4; padding: 12px 18px 6px">
<div style="display: flex; justify-content: space-between; gap: 8px; padding-bottom: 6px">${mono("ONLY YOU · USED TO APPLY · NEVER ON THE PAGE", "#55504C")}<span aria-hidden="true" style="${MONO}; font-size: 10px; font-weight: 700; color: ${V[7]}">🔒</span></div>
${fold("Contact details for forms", "Name, email, phone, address, work authorisation")}${fold("Answers forms ask every time", "Notice period, salary, relocation — each set or not")}${fold("Your résumés per kind of job", "Titles, years and search terms · Your bearings")}${fold("How your résumés are tailored", "The rules a tailored résumé follows for you")}</section>`;

const views = [["Your profile", "YourProfile.dc.html"], ["Saved answers", "#top"], ["Auto-apply", "#top"], ["Connections", "#top"]];
const body = `<div style="max-width: 1180px; margin: 0 auto; padding: 22px 24px 0; box-sizing: border-box"><p style="margin: 0; font-size: 13px; color: #55504C">${mono("47P · YOUR PROFILE · A RÉSUMÉ YOU EDIT IN PLACE · PROPOSAL · EXAMPLE DATA", "#55504C")} One sheet, read like your résumé; every piece opens where it stands. The Fennel Health role is drawn open; hover shows the head’s edit mark.</p></div>
<div style="max-width: 940px; margin: 0 auto; padding: 18px 24px 64px; box-sizing: border-box; display: flex; flex-direction: column; gap: 16px">
${bar}
${source}
${sheet}
${behind}
</div>`;

fs.writeFileSync(OUT, `${head("Your profile · draft")}\n${areaPage({ dockCurrent: "Profile", label: "Profile", views, current: 0, search: "Search your profile…" })}${body}\n${foot(H)}`);
console.log("wrote", OUT, fs.statSync(OUT).size);
