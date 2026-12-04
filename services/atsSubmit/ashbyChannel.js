// ⭐ A257 · Ashby, through the EMPLOYER'S API key — the documented server-side submit.
// Docs read 12-03 (developers.ashbyhq.com):
//   auth       HTTP Basic, the key as the username, the password blank
//   questions  POST https://api.ashbyhq.com/jobPosting.info  {jobPostingId}   permission jobsRead
//              → results.applicationFormDefinition.sections[].fields[].field {path, title, type, selectableValues}
//   submit     POST https://api.ashbyhq.com/applicationForm.submit   permission candidatesWrite, application/json:
//              {jobPostingId, applicationForm: {fieldSubmissions: [{path, value}]}, allowSubmissionForUnpublishedJobPosting}
//              → {success: true, results: {submittedFormInstance: {id}, formMessages: {blocked}}} | {success: false, errors}
// ⛔ UNKNOWN (docs read 12-03): how a FILE is referenced in a JSON fieldSubmission. The request schema shows no file
// field; a file-upload-handle permission exists but its use here is not documented in what was read. So a required file
// field (the résumé) is `unresolved: upload_mechanism_unconfirmed` and the run holds at review — never a guessed body.
// NOT the hosted form's non-user-graphql (reCAPTCHA Enterprise): that stays the person's own browser (A187).
import { normalizeAshbyFormDefinition } from "../jobs/applicationSchema.js";
import { makeChannel, fileSlots } from "./channelCore.js";
import { labelIndex, resolveField } from "./mapAnswers.js";
import { basicAuth } from "./employerKeys.js";

const API = "https://api.ashbyhq.com";
const ORG_RE = /^[a-z0-9][a-z0-9_.%-]{0,99}$/i;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** jobs.ashbyhq.com/{org}/{posting uuid}[/application] */
export function parseAshbyUrl(u) {
  let url;
  try { url = new URL(String(u)); } catch { return null; }
  if (url.protocol !== "https:" || url.hostname.toLowerCase() !== "jobs.ashbyhq.com") return null;
  const m = /^\/([^/]+)\/([^/?#]+)/.exec(url.pathname);
  if (!m || !ORG_RE.test(m[1]) || !UUID_RE.test(m[2])) return null;
  return { board: decodeURIComponent(m[1]).toLowerCase(), jobId: m[2].toLowerCase() };
}

const slotOf = (q) => (q.name === "_systemfield_resume" ? "resume" : q.name);

async function inspect(ref, { key, http }) {
  // Ashby's PUBLIC posting API publishes no form (applicationSchema.js), so without the employer's key there is nothing
  // documented to read — and the hosted form's GraphQL is not read from the server.
  if (!key) return { status: "requires_employer_key", questions: [], artifactSlots: [] };
  let res;
  try {
    res = await http.request({ method: "POST", url: `${API}/jobPosting.info`, data: { jobPostingId: ref.jobId }, timeout: 8000,
      headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: basicAuth(key) }, validateStatus: () => true });
  } catch (e) { return { status: "error", error: String(e?.message || e).slice(0, 200), questions: [], artifactSlots: [] }; }
  if (res.status < 200 || res.status >= 300 || res.data?.success !== true) {
    const why = Array.isArray(res.data?.errors) ? res.data.errors.map(e => e?.message || e).join("; ") : `HTTP ${res.status}`;
    return { status: res.status === 404 ? "not_found" : "error", error: String(why).slice(0, 200), questions: [], artifactSlots: [] };
  }
  const questions = normalizeAshbyFormDefinition(res.data.results?.applicationFormDefinition);
  return { status: "ok", questions, artifactSlots: fileSlots(questions, slotOf) };
}

function plan(ref, questions, answers, artifacts) {
  const profile = answers.profile || {};
  const idx = labelIndex(answers.byLabel);
  const fieldSubmissions = [];
  const unresolved = [];
  const fullName = profile.full_name || [profile.first_name, profile.last_name].filter(Boolean).join(" ");
  const DIRECT = { _systemfield_name: fullName, _systemfield_email: profile.email };

  for (const q of questions) {
    if (q.type === "hidden") continue;
    if (q.type === "file") {
      if (q.is_required || artifacts[slotOf(q)]) unresolved.push({ name: q.name, label: q.label, reason: "upload_mechanism_unconfirmed" });
      continue;
    }
    if (q.type === "unknown") {
      if (q.is_required) unresolved.push({ name: q.name, label: q.label, reason: `type_not_mapped:${q.ats_type || "?"}` });
      continue;
    }
    const r = resolveField(q, { direct: DIRECT[q.name], idx });
    if (r.unresolved) unresolved.push({ name: q.name, label: q.label, reason: r.unresolved });
    else if (!r.skip) fieldSubmissions.push({ path: q.name, value: r.value });
  }
  return {
    request: { method: "POST", url: `${API}/applicationForm.submit`, body: {
      jobPostingId: ref.jobId,
      applicationForm: { fieldSubmissions },
      allowSubmissionForUnpublishedJobPosting: false,
    } },
    files: [], unresolved,
  };
}

function read(res) {
  const d = res.data || {};
  if (res.status >= 200 && res.status < 300 && d.success === true) {
    if (d.results?.formMessages?.blocked) {
      return { status: "held_review", reasonCode: "ats_blocked", reasonDetail: "Ashby answered blocked", submitVerified: false, submitEvidence: null };
    }
    const id = d.results?.submittedFormInstance?.id;
    return { status: "submitted", submitVerified: true, submitEvidence: `ats_api_accepted:ashby:form_instance:${id || "unknown"}` };
  }
  const why = Array.isArray(d.errors) ? d.errors.map(e => (e?.parameter ? `${e.parameter}: ` : "") + (e?.message || e)).join("; ") : JSON.stringify(d);
  return { status: "failed", reasonCode: "ats_api_rejected", reasonDetail: `HTTP ${res.status} ${String(why).slice(0, 300)}`,
    submitVerified: false, submitEvidence: null };
}

export const ASHBY_SPEC = Object.freeze({
  atsType: "ashby", artifacts: ["resume"], parseJobUrl: parseAshbyUrl, inspect, plan, read,
});
export const createAshbyChannel = (opts) => makeChannel(ASHBY_SPEC, opts);
