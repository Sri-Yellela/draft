// ⭐ A255 (owner 11-29) · THE PROFILE MIS-READ THE RÉSUMÉ — academic projects became jobs, two skills became one, a wrapped
// bullet became its own item. The fixture mirrors the shape that broke (a projects heading with a "· M.S. …, University"
// qualifier, two projects each with a "course · term" header and a "·" stack line, a skills row with "X and Y", a bullet
// that wraps onto a lower-case line). ⛔ A SYNTHETIC person, school and employers — never a real résumé.
import test from "node:test";
import assert from "node:assert/strict";
import Database from "better-sqlite3";
import { MIGRATIONS } from "../scripts/migrations.js";
import { buildStructuredResume, sectionHeadingOf, joinWrappedBullets, normalizeResumeHtml } from "../services/resumeFormatter.js";
import { skillsOfStructured, splitSkillPhrase, parseBasis, payloadResumeParse, PARSER_REVISION } from "../services/payloadResume.js";
import { buildPacketEntries } from "../services/applyGatePacket.js";
import { projectsFromStructured, readProfile } from "../services/structuredProfile.js";
import { reparseIfStale, staleSignature, undoReplacement } from "../services/profileReplace.js";
import { projectDates, projectParts } from "../shared/profileProject.js";
import { yearsOfWork } from "../services/resumeOnboarding.js";
import { samples } from "../services/sampleResumes.js";

const RESUME = `MARA QUILLFEATHER
Backend Software Engineer
mara@example.invalid | Lakeshore, MI

SUMMARY

Backend engineer who builds dependable services.

TECHNICAL SKILLS

Languages: Java, Python, Go
Monitoring: Observability and Prometheus, Grafana | Datadog • Splunk
Platform: CI/CD, Pub/Sub, R&D, TCP/IP, Search and Rescue, Kubernetes & Docker

EXPERIENCE

Brindlewood Labs — Software Engineer
Platform Team, Lakeshore
Mar 2021 – Jun 2023

- Built the billing ledger service in Java handling 40K daily invoices
- Wrote shared React form components and a style guide for the reusable UI
components, accelerating onboarding time for two new engineers by an estimated 3 weeks per engineer.
- Cut p99 latency by 30% by caching account lookups

Tallowmere Systems — Junior Developer
Data Tools, Lakeshore
Jun 2019 – Feb 2021

- Maintained the nightly export jobs in Python

Academic Projects · M.S. Computer Science, Lakeshore State University

Replicated Log Service with Leader Election · Distributed Systems · Spring 2024
Java · Paxos · gRPC · Docker · JUnit
- Implemented leader election and log replication across a 5-node cluster
- Measured 12K ops/sec reads under injected partitions

Streaming Ingest Pipeline on GCP · Cloud Computing · Fall 2024
Python · Apache Beam · GCP Dataflow · BigQuery · Pub/Sub · Terraform
- Moved 100M records a day from Pub/Sub into BigQuery with schema checks

EDUCATION

Lakeshore State University — Master of Science, Computer Science
Jan 2024 – Dec 2025`;

const structured = () => buildStructuredResume(RESUME);
const section = (s, title) => s.sections.find(x => x.title === title);

test("a255ProjectsHeadingWithQualifier · the heading with a qualifier opens ACADEMIC PROJECTS; the qualifier is the section's, never an entry", () => {
  assert.deepEqual(sectionHeadingOf("Academic Projects · M.S. Computer Science, Lakeshore State University"),
    { title: "ACADEMIC PROJECTS", qualifier: "M.S. Computer Science, Lakeshore State University" });
  assert.deepEqual(sectionHeadingOf("Projects (Graduate)"), { title: "PROJECTS", qualifier: "Graduate" });
  assert.equal(sectionHeadingOf("Selected Projects — 2023–2024").title, "PROJECTS");
  assert.equal(sectionHeadingOf("Capstone").title, "ACADEMIC PROJECTS");
  assert.equal(sectionHeadingOf("Work History").title, "EXPERIENCE");
  // lines that only START with a heading word stay lines
  assert.equal(sectionHeadingOf("Skills: Java, Go"), null, "a skills row is not a heading");
  assert.equal(sectionHeadingOf("Leadership — mentored three engineers on the team"), null);
  assert.equal(sectionHeadingOf("Experience with distributed systems"), null);
  const s = structured();
  const ap = section(s, "ACADEMIC PROJECTS");
  assert.ok(ap, "the section exists");
  assert.equal(ap.qualifier, "M.S. Computer Science, Lakeshore State University");
  const all = JSON.stringify(section(s, "EXPERIENCE"));
  assert.doesNotMatch(all, /Academic Projects/i, "the heading is not an experience entry");
  assert.ok(!ap.entries.some(e => /Academic Projects|Lakeshore State/.test(e.company)), "nor a project entry");
  // it round-trips through the renderer
  assert.equal(section(buildStructuredResume(normalizeResumeHtml(RESUME)), "ACADEMIC PROJECTS").qualifier, ap.qualifier);
});

test("a255ProjectsNeverJobs · projects are project entries; work history holds only the two real jobs", () => {
  const s = structured();
  const exp = section(s, "EXPERIENCE").entries;
  assert.deepEqual(exp.map(e => e.company), ["Brindlewood Labs — Software Engineer", "Tallowmere Systems — Junior Developer"]);
  const work = buildPacketEntries({ payload: { source: "base", ok: true, structured: s } }).work;
  assert.equal(work.length, 2);
  assert.ok(!work.some(w => /Paxos|Beam|Replicated|Streaming|Academic/.test(`${w.company} ${w.title}`)), "no project or stack in a job");
  const { projects, projectsContext } = projectsFromStructured(s);
  assert.equal(projectsContext, "M.S. Computer Science, Lakeshore State University");
  assert.deepEqual(projects.map(p => [p.name, p.context, p.term]), [
    ["Replicated Log Service with Leader Election", "Distributed Systems", "Spring 2024"],
    ["Streaming Ingest Pipeline on GCP", "Cloud Computing", "Fall 2024"],
  ]);
  assert.deepEqual(projects[0].bullets.length, 2);
  assert.deepEqual(projects[1].bullets, ["Moved 100M records a day from Pub/Sub into BigQuery with schema checks"]);
});

test("a255TechLineIsSkills · the '·' stack line is the project's technologies, never a company", () => {
  const { projects } = projectsFromStructured(structured());
  assert.deepEqual(projects[0].tech, ["Java", "Paxos", "gRPC", "Docker", "JUnit"]);
  assert.deepEqual(projects[1].tech, ["Python", "Apache Beam", "GCP Dataflow", "BigQuery", "Pub/Sub", "Terraform"]);
  // the stored description reads back the same pieces (the page's card)
  const back = projectParts(projects[0].description);
  assert.equal(back.line, "Distributed Systems · Spring 2024");
  assert.deepEqual(back.tech, projects[0].tech);
  assert.equal(back.bullets.length, 2);
  // a hand-typed description reads as it always did
  assert.deepEqual(projectParts("A tool I wrote for my team"), { line: "", tech: [], bullets: [], text: "A tool I wrote for my team" });
});

test("a255TermToMonths · terms parse to their months", () => {
  assert.deepEqual(projectDates("Spring 2024"), { start: "2024-01", end: "2024-05", current: false });
  assert.deepEqual(projectDates("Summer 2023"), { start: "2023-06", end: "2023-08", current: false });
  assert.deepEqual(projectDates("Fall 2024"), { start: "2024-09", end: "2024-12", current: false });
  assert.deepEqual(projectDates("Winter 2024"), { start: "2023-12", end: "2024-02", current: false });
  assert.deepEqual(projectDates("2024–2025"), { start: "2024-01", end: "2025-12", current: false });
  const { projects } = projectsFromStructured(structured());
  assert.deepEqual([projects[0].start, projects[0].end], ["2024-01", "2024-05"]);
  assert.deepEqual([projects[1].start, projects[1].end], ["2024-09", "2024-12"]);
});

test("a255NoInventedNow · a missing end is never 'now' unless the résumé says Present", () => {
  assert.deepEqual(projectDates("2024"), { start: "2024-01", end: "2024-12", current: false });
  assert.deepEqual(projectDates("Jan 2023 – Present"), { start: "2023-01", end: null, current: true });
  assert.deepEqual(projectDates(""), { start: null, end: null, current: false });
  for (const p of projectsFromStructured(structured()).projects) assert.ok(p.end, `${p.name} has an end`);
});

test("a255ProjectsNotInYears · a project's dates never add a year of experience", () => {
  const withOldProject = RESUME.replace("EDUCATION", "Personal Projects\n\nHome Weather Station — 2012 – 2013\nPython, Raspberry Pi\n- Logged sensor data\n\nEDUCATION");
  assert.equal(yearsOfWork(withOldProject, 2026), 7, "2019 is the first job — the 2012 project is not work");
});

test("a255SkillsSplitOnAndBetweenTech · 'Observability and Prometheus' is two skills; , | • · ; still split", () => {
  const skills = skillsOfStructured(structured());
  for (const s of ["Observability", "Prometheus", "Grafana", "Datadog", "Splunk", "Kubernetes", "Docker"]) assert.ok(skills.includes(s), s);
  assert.ok(!skills.some(s => /\band\b|&/.test(s) && /Prometheus|Docker/.test(s)), "nothing joined");
  assert.deepEqual(splitSkillPhrase("Observability and Prometheus"), ["Observability", "Prometheus"]);
  assert.deepEqual(splitSkillPhrase("Kubernetes & Docker"), ["Kubernetes", "Docker"]);
});

test("a255CompoundsStayWhole · CI/CD, Pub/Sub, R&D, TCP/IP, Search and Rescue stay one skill", () => {
  const skills = skillsOfStructured(structured());
  for (const s of ["CI/CD", "Pub/Sub", "R&D", "TCP/IP", "Search and Rescue"]) assert.ok(skills.includes(s), s);
  assert.deepEqual(splitSkillPhrase("Research and Development"), ["Research and Development"]);
  assert.deepEqual(splitSkillPhrase("Java and Coffee"), ["Java and Coffee"], "only when BOTH sides are known");
});

test("a255WrappedBulletJoins · a lower-case line continues the bullet above; it is never its own item", () => {
  const job = section(structured(), "EXPERIENCE").entries[0];
  assert.equal(job.bullets.length, 3);
  assert.equal(job.bullets[1], "Wrote shared React form components and a style guide for the reusable UI components, accelerating onboarding time for two new engineers by an estimated 3 weeks per engineer.");
  assert.equal(section(structured(), "EXPERIENCE").entries.length, 2, "the tail did not open an entry");
  // the next employer after an open bullet is not swallowed
  assert.equal(joinWrappedBullets("- built the thing\nNorthwind Traders Inc.\n- next"), "- built the thing\nNorthwind Traders Inc.\n- next");
  assert.equal(joinWrappedBullets("- cut costs by moving the\n\nbatch jobs to spot instances."), "- cut costs by moving the batch jobs to spot instances.\n");
});

// ── the stored profile: the re-read through the replace flow ────────────────────────────────────────────────────────
function db() {
  const d = new Database(":memory:");
  for (const m of MIGRATIONS) d.exec(m.sql);
  d.prepare("INSERT INTO users (id, username, password_hash) VALUES (1, 'mara', 'x')").run();
  d.prepare("INSERT INTO base_resume (user_id, name, content) VALUES (1, 'mara.txt', ?)").run(RESUME);
  return d;
}
// What the OLD parser wrote (the owner's symptoms, on the synthetic person) + one row the person edited by hand.
function seedStale(d) {
  d.prepare("INSERT INTO profile_sections (user_id, summary, imported_basis) VALUES (1, 'old', ?)").run(parseBasis(RESUME));
  const ins = d.prepare(`INSERT INTO profile_experience (user_id, company, title, location, start_ym, end_ym, is_current, bullets_json, position, source) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  ins.run("Brindlewood Labs", "Software Engineer", null, "2021-03", "2023-06", 0, "[]", 0, "resume");
  ins.run("Academic Projects · M.S. Computer Science", null, "Lakeshore State University ()", "2025-11", null, 0, "[]", 1, "resume");
  ins.run("Java · Paxos · gRPC · Docker · JUnit", "Replicated Log Service with Leader Election · Distributed Systems · Spring 2024", null, "2024-01", "2025-12", 0, "[]", 2, "resume");
  ins.run("Night School Tutor", "Volunteer", null, "2018-01", "2019-01", 0, "[]", 3, "user");   // ⛔ the person's own row
  d.prepare("INSERT INTO profile_skills (user_id, name, position, source) VALUES (1, 'Observability and Prometheus', 0, 'resume')").run();
  d.prepare("INSERT INTO profile_skills (user_id, name, position, source) VALUES (1, 'Pottery', 1, 'user')").run();
}

test("a255ReparseKeepsHandEdits · the next read re-reads the wrong rows — projects to Projects, skills split, hand rows kept, Undo works, once", () => {
  const d = db();
  seedStale(d);
  assert.equal(staleSignature({ experience: d.prepare("SELECT company, title FROM profile_experience").all(), skills: [] }), "projects_heading_row");
  const id = reparseIfStale(d, 1);
  assert.ok(id, "a replacement was recorded");
  const s = readProfile(d, 1).sections;
  const companies = s.experience.map(x => x.company);
  assert.ok(companies.includes("Night School Tutor"), "the hand-edited row is kept");
  assert.ok(!companies.some(c => /Academic|Paxos|Replicated/.test(c)), `no project rows: ${companies.join(" | ")}`);
  assert.deepEqual(s.projects.map(p => p.name), ["Replicated Log Service with Leader Election", "Streaming Ingest Pipeline on GCP"]);
  assert.deepEqual(s.projects[1].tech, ["Python", "Apache Beam", "GCP Dataflow", "BigQuery", "Pub/Sub", "Terraform"]);
  const names = s.skills.map(x => x.name);
  assert.ok(names.includes("Observability") && names.includes("Prometheus") && names.includes("Pottery"));
  assert.ok(!names.includes("Observability and Prometheus"));
  assert.equal(reparseIfStale(d, 1), null, "one-shot: nothing left to correct");
  // the stored parse carries the parser's revision (re-taken per résumé on its next read — never a boot pass)
  payloadResumeParse(d, { userId: 1 });
  assert.equal(JSON.parse(d.prepare("SELECT parsed_json FROM base_resume WHERE user_id = 1").pluck().get()).parserRev, PARSER_REVISION);
  // Undo puts the old rows back — and the person's Undo is final: no second re-read
  undoReplacement(d, 1, id);
  assert.ok(d.prepare("SELECT company FROM profile_experience WHERE user_id = 1").pluck().all().some(c => /Academic/.test(c)));
  assert.equal(reparseIfStale(d, 1), null, "undone once — never re-read again on the person's behalf");
});

test("a255SamplesUnchanged · the sample résumés keep their jobs; nothing project-like or certificate-like becomes a job", () => {
  const all = Object.values(samples());
  assert.ok(all.length > 0);
  for (const s of all) {
    const st = buildStructuredResume(s.resumeText);
    const exp = section(st, "EXPERIENCE")?.entries || [];
    assert.ok(exp.length > 0, `${s.id} still has its work history`);
    for (const e of exp) assert.doesNotMatch(`${e.company} ${e.role}`, /^(?:\w+\s+)?projects\b|^certifications\b/i, `${s.id}: ${e.company}`);
    for (const e of section(st, "EDUCATION")?.entries || []) assert.doesNotMatch(e.company, /^CERTIFICATIONS$/i, `${s.id}: a heading as a school`);
  }
});
