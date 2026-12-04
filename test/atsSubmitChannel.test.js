// ⭐ A257 (owner 12-03, "build it with the keys") · the keyed ATS submit channel — fixture-driven, ZERO network.
// Every http the channels see is a fake that records its calls; a dry run must leave it untouched. Synthetic people only.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { MIGRATIONS } from "../scripts/migrations.js";
import { createChannel, KEYED_ATS } from "../services/atsSubmit/index.js";
import { parseGreenhouseUrl } from "../services/atsSubmit/greenhouseChannel.js";
import { parseAshbyUrl } from "../services/atsSubmit/ashbyChannel.js";
import { normLabel, labelIndex, AMBIGUOUS } from "../services/atsSubmit/mapAnswers.js";
import { normalizeAshbyFormDefinition, isAshbyCustomPath } from "../services/jobs/applicationSchema.js";
import { artifactForAtsSubmit, MAX_ARTIFACT_RAW_BYTES } from "../services/applicationArtifacts.js";
import { submitThroughAtsChannel } from "../services/applicationRecords.js";

const GH_URL = "https://job-boards.greenhouse.io/acmetest/jobs/4012345";
const AB_URL = "https://jobs.ashbyhq.com/acmetest/0f8d2c3e-1a2b-4c5d-8e9f-0123456789ab/application";
const Q_WHY = "0b1e7a52-6a3c-4d1e-9f00-aaaaaaaaaaaa", Q_AUTH = "1c2d3e4f-5a6b-4c7d-8e9f-bbbbbbbbbbbb";
const KEYS = { ATS_EMPLOYER_KEYS: JSON.stringify({ greenhouse: { AcmeTest: "gh-test-key" }, ashby: { acmetest: "ab-test-key" } }) };
const PDF = Buffer.from("%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n");

const GH_FIXTURE = {
  id: 4012345, title: "Software Engineer",
  questions: [
    { required: true, label: "First Name", fields: [{ name: "first_name", type: "input_text" }] },
    { required: true, label: "Last Name", fields: [{ name: "last_name", type: "input_text" }] },
    { required: true, label: "Email", fields: [{ name: "email", type: "input_text" }] },
    { required: false, label: "Phone", fields: [{ name: "phone", type: "input_text" }] },
    { required: true, label: "Resume/CV", fields: [{ name: "resume", type: "input_file" }, { name: "resume_text", type: "textarea" }] },
    { required: false, label: "Cover Letter", fields: [{ name: "cover_letter", type: "input_file" }, { name: "cover_letter_text", type: "textarea" }] },
    { required: true, label: "Are you authorized to work in the US?", fields: [{ name: "question_111", type: "multi_value_single_select", values: [{ label: "Yes", value: 1 }, { label: "No", value: 0 }] }] },
    { required: true, label: "Why do you want to work here?", fields: [{ name: "question_112", type: "textarea" }] },
    { required: false, label: "Which languages do you write?", fields: [{ name: "question_113", type: "multi_value_multi_select", values: [{ label: "Go", value: 71 }, { label: "Rust", value: 72 }, { label: "TypeScript", value: 73 }] }] },
    { required: false, label: "How did you hear about us?", fields: [{ name: "question_114", type: "input_text" }] },
  ],
  compliance: [{ type: "eeoc", questions: [{ required: false, label: "Gender", fields: [{ name: "gender", type: "multi_value_single_select", values: [{ label: "Decline", value: 3 }] }] }] }],
  data_compliance: [{ type: "gdpr", requires_consent: true, requires_processing_consent: true, requires_retention_consent: false, retention_period: null }],
};
const AB_FIXTURE = { success: true, results: { id: "0f8d2c3e-1a2b-4c5d-8e9f-0123456789ab", applicationFormDefinition: { sections: [{ fields: [
  { isRequired: true, field: { path: "_systemfield_name", title: "Name", type: "String" } },
  { isRequired: true, field: { path: "_systemfield_email", title: "Email", type: "Email" } },
  { isRequired: true, field: { path: "_systemfield_resume", title: "Resume", type: "File" } },
  { isRequired: true, field: { path: Q_WHY, title: "Why Acme?", type: "LongText" } },
  { isRequired: true, field: { path: Q_AUTH, title: "Do you need visa sponsorship?", type: "ValueSelect", selectableValues: [{ label: "Yes", value: "yes" }, { label: "No", value: "no" }] } },
] }] } } };

const PERSON = {
  profile: { first_name: "Avery", last_name: "Testcase", full_name: "Avery Q Testcase", email: "avery.testcase@example.com", phone: "+1 555 010 0199" },
  byLabel: { "Are you authorized to work in the US?": "Yes", "Why do you want to work here?": "The product.", "Which languages do you write?": ["Rust", "TypeScript"],
    "Why Acme?": "The team.", "Do you need visa sponsorship?": "No" },
  consent: { gdpr_processing_consent: true },
};

/** A fake axios: records every call; answers from `routes` by method + url prefix; throws on anything unrouted. */
function fakeHttp(routes = {}) {
  const calls = [];
  const answer = (method, url, data) => {
    calls.push({ method, url, data });
    for (const [k, v] of Object.entries(routes)) if (`${method} ${url}`.startsWith(k)) return typeof v === "function" ? v({ method, url, data }) : v;
    throw new Error(`unrouted ${method} ${url} — the test touched a network it should not`);
  };
  return { calls, get: async (url) => answer("GET", url), request: async (cfg) => answer(cfg.method, cfg.url, cfg.data) };
}

test("A257 the factory: two keyed channels; an unknown ATS is refused, never a fallback", () => {
  assert.deepEqual([...KEYED_ATS].sort(), ["ashby", "greenhouse"]);
  assert.throws(() => createChannel("lever"), { code: "unsupported_ats" });
});

test("A257 describe: requiresHumanToken unless the EMPLOYER gave a key for that board; the key itself is never shown", () => {
  const none = createChannel("greenhouse", { env: {}, http: fakeHttp() });
  assert.deepEqual(none.describe({ jobUrl: GH_URL }), { atsType: "greenhouse", requiresHumanToken: true, submitPath: "extension_handoff", artifacts: ["resume", "cover_letter"] });
  const keyed = createChannel("greenhouse", { env: KEYS, http: fakeHttp() });
  assert.equal(keyed.describe({ jobUrl: GH_URL }).requiresHumanToken, false, "board names compare case-insensitively");
  assert.equal(keyed.describe({ jobUrl: "https://job-boards.greenhouse.io/othercorp/jobs/1" }).requiresHumanToken, true);
  assert.equal(keyed.describe().requiresHumanToken, true, "no posting → no key");
  assert.doesNotMatch(JSON.stringify(keyed.describe({ jobUrl: GH_URL })), /gh-test-key/);
  assert.equal(createChannel("ashby", { env: KEYS, http: fakeHttp() }).describe({ jobUrl: AB_URL }).requiresHumanToken, false);
  assert.equal(createChannel("ashby", { env: { ATS_EMPLOYER_KEYS: "{not json" }, http: fakeHttp() }).describe({ jobUrl: AB_URL }).requiresHumanToken, true);
});

test("A257 URLs: the posting forms each ATS uses, and nothing else", () => {
  assert.deepEqual(parseGreenhouseUrl(GH_URL), { board: "acmetest", jobId: "4012345" });
  assert.deepEqual(parseGreenhouseUrl("https://boards.greenhouse.io/acmetest/jobs/4012345?gh_src=x"), { board: "acmetest", jobId: "4012345" });
  assert.deepEqual(parseGreenhouseUrl("https://job-boards.greenhouse.io/embed/job_app?for=acmetest&token=4012345"), { board: "acmetest", jobId: "4012345" });
  assert.equal(parseGreenhouseUrl("http://job-boards.greenhouse.io/acmetest/jobs/4012345"), null, "https only");
  assert.equal(parseGreenhouseUrl("https://greenhouse.io.evil.example/acmetest/jobs/1"), null);
  assert.deepEqual(parseAshbyUrl(AB_URL), { board: "acmetest", jobId: "0f8d2c3e-1a2b-4c5d-8e9f-0123456789ab" });
  assert.equal(parseAshbyUrl("https://jobs.ashbyhq.com/acmetest/not-a-uuid"), null);
});

test("A257 Greenhouse inspect: the public questions endpoint, read-only; GDPR consent becomes a question; slots named", async () => {
  const http = fakeHttp({ "GET https://boards-api.greenhouse.io/v1/boards/acmetest/jobs/4012345?questions=true": { status: 200, data: GH_FIXTURE } });
  const ch = createChannel("greenhouse", { env: {}, http });
  const r = await ch.inspect(GH_URL);
  assert.equal(r.status, "ok");
  assert.equal(http.calls.length, 1);
  assert.equal(http.calls[0].method, "GET");
  assert.ok(r.questions.some(q => q.name === "data_compliance[gdpr_processing_consent_given]" && q.is_required && q.group === "consent"));
  assert.ok(!r.questions.some(q => /retention/.test(q.name)), "only the consents the posting asks for");
  assert.deepEqual(r.artifactSlots.map(s => [s.slot, s.required]), [["resume", true], ["cover_letter", false]]);
});

async function ghQuestions() {
  const ch = createChannel("greenhouse", { env: {}, http: fakeHttp({ "GET ": { status: 200, data: GH_FIXTURE } }) });
  return (await ch.inspect(GH_URL)).questions;
}

test("A257 Greenhouse dry run: the exact request, the key redacted, the résumé as its size — and NO outbound request", async () => {
  const questions = await ghQuestions();
  const http = fakeHttp();
  const ch = createChannel("greenhouse", { env: KEYS, http });
  const r = await ch.submit({ jobUrl: GH_URL, questions, answers: PERSON, artifacts: { resume: { bytes: PDF, filename: "Avery Testcase.pdf", mediaType: "application/pdf" } } });
  assert.equal(r.status, "dry_run", JSON.stringify(r.unresolved));
  assert.equal(http.calls.length, 0, "a dry run touches nothing");
  assert.equal(r.request.method, "POST");
  assert.equal(r.request.url, "https://boards-api.greenhouse.io/v1/boards/acmetest/jobs/4012345");
  assert.equal(r.request.headers.Authorization, "Basic <employer API key — redacted>");
  assert.doesNotMatch(JSON.stringify(r), /gh-test-key|Z2gtdGVzdC1rZXk6/, "neither the key nor its base64");
  const b = r.request.body;
  assert.equal(b.first_name, "Avery");
  assert.equal(b.email, "avery.testcase@example.com");
  assert.equal(b.question_111, 1, "a select sends the option's value, as Greenhouse's number");
  assert.deepEqual(b.question_113, [72, 73]);
  assert.equal(b.question_112, "The product.");
  assert.equal(b["data_compliance[gdpr_processing_consent_given]"], true);
  assert.equal(b.resume_content, `<base64 of ${PDF.length} bytes>`);
  assert.equal(b.resume_content_filename, "Avery-Testcase.pdf");
  assert.equal(b.resume_text, undefined, "the paste-instead box is not needed when the file goes");
  assert.equal(b.gender, undefined, "a voluntary EEO question is never answered for the person");
  assert.equal(b.question_114, undefined, "an optional question nobody answered is left empty");
  assert.deepEqual(r.request.artifacts.map(a => [a.slot, a.size]), [["resume", PDF.length]]);
  assert.ok(r.request.bodyBytes > PDF.length, "the body's real size includes the base64");
});

test("A257 mapping is deterministic: no answer, no exact option, an ambiguous label, no consent, no résumé → held at review", async () => {
  const questions = await ghQuestions();
  const ch = createChannel("greenhouse", { env: KEYS, http: fakeHttp() });
  const r = await ch.submit({ jobUrl: GH_URL, questions, artifacts: {}, answers: {
    profile: PERSON.profile,
    byLabel: { "are you authorized to work in the US": "Yep", "Why do you want to work here?": "A", "why do you want to work here": "B", "Which languages do you write?": ["Rust", "Cobol"] },
  } });
  assert.equal(r.status, "held_review");
  assert.equal(r.reasonCode, "unresolved_fields");
  const why = Object.fromEntries(r.unresolved.map(u => [u.name, u.reason]));
  assert.deepEqual(why, {
    resume: "no_file", question_111: "no_option_match", question_112: "ambiguous_answer", question_113: "no_option_match",
    "data_compliance[gdpr_processing_consent_given]": "consent_not_given",
  });
  assert.equal(normLabel("  Why do you want to work HERE? * "), "why do you want to work here");
  assert.equal(labelIndex({ "A?": 1, "a": 2 }).get("a"), AMBIGUOUS);
});

test("A257 refusals: no key → requires_human_token + the hand-off; a CAPTCHA token is never taken; dryRun:false is not a door", async () => {
  const questions = await ghQuestions();
  const http = fakeHttp();
  const keyless = createChannel("greenhouse", { env: {}, http });
  const a = await keyless.submit({ jobUrl: GH_URL, questions, answers: PERSON });
  assert.equal(a.status, "refused");
  assert.equal(a.reasonCode, "requires_human_token");
  assert.equal(a.fallback, "extension_handoff");
  const keyed = createChannel("greenhouse", { env: KEYS, http });
  assert.equal((await keyed.submit({ jobUrl: GH_URL, questions, answers: PERSON, token: "03AFcWeA-synthetic" })).reasonCode, "token_not_accepted");
  assert.equal((await keyless.submit({ jobUrl: GH_URL, questions, answers: PERSON, token: "03AFcWeA-synthetic" })).reasonCode, "token_not_accepted");
  const c = await keyed.submit({ jobUrl: GH_URL, questions, answers: PERSON, dryRun: false, artifacts: { resume: { bytes: PDF, mediaType: "application/pdf" } } });
  assert.equal(c.reasonCode, "real_submit_via_records_only");
  assert.equal((await keyed.submit({ jobUrl: GH_URL, answers: PERSON })).reasonCode, "inspect_first");
  assert.equal((await keyed.submit({ jobUrl: "https://example.com/jobs/1", questions, answers: PERSON })).reasonCode, "unrecognised_job_url");
  assert.equal(http.calls.length, 0);
});

test("A257 Ashby: UUID-keyed questions read through the employer's key; the résumé's upload is UNKNOWN, so a required one holds", async () => {
  assert.equal(isAshbyCustomPath(Q_WHY), true);
  assert.equal(isAshbyCustomPath("_systemfield_name"), false);
  const fields = normalizeAshbyFormDefinition(AB_FIXTURE.results.applicationFormDefinition);
  assert.deepEqual(fields.map(f => [f.name, f.type, f.custom, f.handler_type]), [
    ["_systemfield_name", "text", false, "full-name"], ["_systemfield_email", "text", false, "email"], ["_systemfield_resume", "file", false, null],
    [Q_WHY, "textarea", true, null], [Q_AUTH, "select", true, null],
  ]);

  const noKeyHttp = fakeHttp();
  const r0 = await createChannel("ashby", { env: {}, http: noKeyHttp }).inspect(AB_URL);
  assert.equal(r0.status, "requires_employer_key");
  assert.equal(noKeyHttp.calls.length, 0, "no key → nothing read (the hosted form's GraphQL is not read from the server)");

  const http = fakeHttp({ "POST https://api.ashbyhq.com/jobPosting.info": ({ data }) => ({ status: 200, data: data.jobPostingId === AB_FIXTURE.results.id ? AB_FIXTURE : { success: false } }) });
  const ch = createChannel("ashby", { env: KEYS, http });
  const r = await ch.inspect(AB_URL);
  assert.equal(r.status, "ok");
  assert.deepEqual(r.artifactSlots, [{ slot: "resume", required: true, fields: ["_systemfield_resume"] }]);
  const held = await ch.submit({ jobUrl: AB_URL, questions: r.questions, answers: PERSON, artifacts: { resume: { bytes: PDF, mediaType: "application/pdf" } } });
  assert.equal(held.status, "held_review");
  assert.deepEqual(held.unresolved.map(u => [u.name, u.reason]), [["_systemfield_resume", "upload_mechanism_unconfirmed"]]);
  // a posting whose résumé is optional, sent without one: the documented JSON body, nothing guessed
  const optional = r.questions.map(q => (q.name === "_systemfield_resume" ? { ...q, is_required: false } : q));
  const dry = await ch.submit({ jobUrl: AB_URL, questions: optional, answers: PERSON });
  assert.equal(dry.status, "dry_run");
  assert.equal(dry.request.url, "https://api.ashbyhq.com/applicationForm.submit");
  assert.deepEqual(dry.request.body, { jobPostingId: AB_FIXTURE.results.id, allowSubmissionForUnpublishedJobPosting: false, applicationForm: { fieldSubmissions: [
    { path: "_systemfield_name", value: "Avery Q Testcase" }, { path: "_systemfield_email", value: "avery.testcase@example.com" },
    { path: Q_WHY, value: "The team." }, { path: Q_AUTH, value: "no" },
  ] } });
  assert.equal(http.calls.length, 1, "only the read; the dry run sent nothing");
});

test("A257 artifacts: a PDF or Word file only, never empty, never over the cap; no multipart is built", () => {
  assert.equal(artifactForAtsSubmit({ bytes: PDF, mediaType: "application/pdf", filename: "cv.pdf" }).ok, true);
  assert.equal(artifactForAtsSubmit({ bytes: Buffer.from("<html>"), mediaType: "text/html" }).reason, "unsupported_file_type");
  assert.equal(artifactForAtsSubmit({ bytes: Buffer.alloc(0), mediaType: "application/pdf" }).reason, "empty_file");
  assert.equal(artifactForAtsSubmit({ bytes: Buffer.alloc(MAX_ARTIFACT_RAW_BYTES + 1), mediaType: "application/pdf" }).reason, "too_large");
});

function recordsDb() {
  const db = new Database(":memory:");
  for (const m of MIGRATIONS) db.exec(m.sql);
  db.prepare("INSERT INTO users (id,username,password_hash) VALUES (1,'avery','x')").run();
  db.prepare(`INSERT INTO scraped_jobs (job_id, title, company, url, search_query, _hash, description, is_active)
    VALUES ('ashby:acmetest:1', 'Software Engineer', 'Acme Test', ?, 'q', 'h1', 'd', 1)`).run(AB_URL);
  return db;
}

test("A257 the ONE real send: only through applicationRecords, off unless ATS_KEYED_SUBMIT=1, recorded with its evidence (fake ATS)", async () => {
  const db = recordsDb();
  const questions = normalizeAshbyFormDefinition(AB_FIXTURE.results.applicationFormDefinition).map(q => (q.name === "_systemfield_resume" ? { ...q, is_required: false } : q));
  const http = fakeHttp({ "POST https://api.ashbyhq.com/applicationForm.submit": { status: 200, data: { success: true, results: { submittedFormInstance: { id: "fi-synthetic-1" }, formMessages: { blocked: false } } } } });
  const channel = createChannel("ashby", { env: KEYS, http });
  const args = { userId: 1, jobId: "ashby:acmetest:1", channel, jobUrl: AB_URL, questions, answers: PERSON, capturedAtsAtApply: () => ({ score: null, version: null, report: null }) };

  const off = await submitThroughAtsChannel(db, { ...args, env: {} });
  assert.equal(off.reasonCode, "keyed_submit_off");
  assert.equal(http.calls.length, 0, "off means nothing leaves");

  const sent = await submitThroughAtsChannel(db, { ...args, env: { ATS_KEYED_SUBMIT: "1" } });
  assert.equal(sent.status, "submitted", JSON.stringify(sent));
  assert.equal(sent.submitEvidence, "ats_api_accepted:ashby:form_instance:fi-synthetic-1");
  assert.equal(http.calls.length, 1);
  assert.match(String(http.calls[0].data.jobPostingId), /^0f8d2c3e/);
  const rec = db.prepare("SELECT state, method, evidence_text FROM application_records WHERE user_id=1 AND job_id=?").get("ashby:acmetest:1");
  assert.deepEqual(rec, { state: "verified", method: "draft", evidence_text: "ats_api_accepted:ashby:form_instance:fi-synthetic-1" });

  const again = await submitThroughAtsChannel(db, { ...args, env: { ATS_KEYED_SUBMIT: "1" } });
  assert.equal(again.reasonCode, "already_verified");
  assert.equal(http.calls.length, 1, "never sent twice");

  // an ATS refusal is a result, not a record
  const db2 = recordsDb();
  const rej = fakeHttp({ "POST https://api.ashbyhq.com/applicationForm.submit": { status: 200, data: { success: false, errors: [{ message: "Missing required field", parameter: Q_WHY }] } } });
  const failed = await submitThroughAtsChannel(db2, { ...args, channel: createChannel("ashby", { env: KEYS, http: rej }), env: { ATS_KEYED_SUBMIT: "1" } });
  assert.equal(failed.status, "failed");
  assert.match(failed.reasonDetail, /Missing required field/);
  assert.equal(db2.prepare("SELECT COUNT(*) FROM application_records").pluck().get(), 0);
});

// ── guards ──────────────────────────────────────────────────────────────────────────────────────────────────────────
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? (["node_modules", ".git", "tmp", "client", "data"].includes(e.name) ? [] : walk(path.join(dir, e.name))) : [path.join(dir, e.name)]);
const code = (s) => s.split("\n").filter(l => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");

test("A257 guard: only services/applicationRecords.js imports the send capability", () => {
  const importers = ["services", "routes", "scripts", "shared"].flatMap(walk).concat(["server.js"])
    .filter(f => /\.(m?js)$/.test(f) && /sendCapability\.js/.test(fs.readFileSync(f, "utf8")))
    .map(f => f.replace(/\\/g, "/"));
  // the channel core attaches it; applicationRecords is the one caller
  assert.deepEqual(importers.sort(), ["services/applicationRecords.js", "services/atsSubmit/channelCore.js"]);
});

test("A257 guard: services/atsSubmit/** makes no request of its own, builds no multipart, and touches no CAPTCHA", () => {
  for (const f of walk("services/atsSubmit")) {
    const s = code(fs.readFileSync(f, "utf8"));
    assert.doesNotMatch(s, /\bfetch\(|from ["']node:https?["']|require\(["']https?["']\)/, `${f}: requests go through the injected http only`);
    assert.doesNotMatch(s, /FormData|multipart|boundary=/i, `${f}: no hand-rolled multipart`);
    assert.doesNotMatch(s, /recaptcha|grecaptcha|hcaptcha|2captcha|nopecha|buster|anti-?captcha|capsolver/i, `${f}: no CAPTCHA handling of any kind`);
    assert.doesNotMatch(s, /non-user-graphql|_data=routes|presigned_fields/, `${f}: no hosted-form internals`);
  }
});
