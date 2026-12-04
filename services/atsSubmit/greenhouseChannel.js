// ⭐ A257 · Greenhouse, through the EMPLOYER'S Job Board API key — the documented server-side submit.
// Docs read 12-03 (https://docs.greenhouse.io/job-board.html):
//   questions  GET  https://boards-api.greenhouse.io/v1/boards/{board}/jobs/{id}?questions=true   (public, no key)
//   submit     POST https://boards-api.greenhouse.io/v1/boards/{board}/jobs/{id}   HTTP Basic, key as the username;
//              JSON accepted; résumé as resume_content (base64) + resume_content_filename; custom answers question_<id>
//              (a select's option value, a multi-select an array of them); GDPR consent data_compliance[...]_given.
//   "Any form posts should be proxied by your own servers" — the key is a server secret, which is what this is.
// NOT the hosted Remix embed, NOT an undocumented action: that path sits behind the employer's reCAPTCHA and stays the
// person's own (extension hand-off).
import { normalizeGreenhouseQuestions } from "../jobs/applicationSchema.js";
import { artifactForAtsSubmit } from "../applicationArtifacts.js";
import { makeChannel, fileSlots } from "./channelCore.js";
import { labelIndex, resolveField } from "./mapAnswers.js";

const API = "https://boards-api.greenhouse.io/v1/boards";
const SLUG_RE = /^[a-z0-9][a-z0-9_.-]{0,99}$/i;
const ID_RE = /^\d{1,20}$/;
const STANDARD = new Set(["first_name", "last_name", "email", "phone", "location", "preferred_name"]);
const CONSENTS = [
  ["requires_processing_consent", "gdpr_processing_consent_given", "GDPR: consent to processing"],
  ["requires_retention_consent", "gdpr_retention_consent_given", "GDPR: consent to retention"],
];

/** boards.greenhouse.io/{board}/jobs/{id}, job-boards.greenhouse.io/{board}/jobs/{id}, or the embed ?for=&token=. */
export function parseGreenhouseUrl(u) {
  let url;
  try { url = new URL(String(u)); } catch { return null; }
  if (url.protocol !== "https:" || !/(^|\.)greenhouse\.io$/i.test(url.hostname)) return null;
  let board = url.searchParams.get("for"), jobId = url.searchParams.get("token");
  if (!board || !jobId) {
    const m = /^\/([^/]+)\/jobs\/(\d+)/.exec(url.pathname);
    if (m) { board = m[1]; jobId = m[2]; }
  }
  return board && jobId && SLUG_RE.test(board) && ID_RE.test(jobId) ? { board: board.toLowerCase(), jobId } : null;
}

const slotOf = (q) => (/^cover_letter/.test(q.name) ? "cover_letter" : /^resume/.test(q.name) ? "resume" : q.name);

async function inspect(ref, { http }) {
  const url = `${API}/${encodeURIComponent(ref.board)}/jobs/${encodeURIComponent(ref.jobId)}?questions=true`;
  let res;
  try { res = await http.get(url, { timeout: 8000, validateStatus: () => true }); }
  catch (e) { return { status: "error", error: String(e?.message || e).slice(0, 200), questions: [], artifactSlots: [] }; }
  if (res.status === 404) return { status: "not_found", questions: [], artifactSlots: [] };
  if (res.status < 200 || res.status >= 300) return { status: "error", error: `HTTP ${res.status}`, questions: [], artifactSlots: [] };
  const questions = normalizeGreenhouseQuestions(res.data);
  for (const dc of Array.isArray(res.data?.data_compliance) ? res.data.data_compliance : []) {
    if (dc?.type !== "gdpr") continue;
    for (const [flag, name, label] of CONSENTS) {
      if (dc[flag]) questions.push({ field_id: `gh_${name}`, name: `data_compliance[${name}]`, label, type: "boolean",
        handler_type: null, is_required: true, options: [], description: null, group: "consent", custom: false });
    }
  }
  return { status: "ok", questions, artifactSlots: fileSlots(questions, slotOf) };
}

const asOption = (v) => (/^\d{1,15}$/.test(String(v)) ? Number(v) : v);

function plan(ref, questions, answers, artifacts) {
  const profile = answers.profile || {};
  const consent = answers.consent || {};
  const idx = labelIndex(answers.byLabel);
  const body = {};
  const unresolved = [];
  const files = [];
  const hold = (q, reason) => unresolved.push({ name: q.name, label: q.label, reason });

  // files first: the slot decides whether its paste-instead box (resume_text) is needed at all
  for (const s of fileSlots(questions, slotOf)) {
    const given = artifacts[s.slot];
    if (s.slot !== "resume" && s.slot !== "cover_letter") {
      if (s.required) unresolved.push({ name: s.slot, label: s.slot, reason: "file_question_not_supported" });
      continue;
    }
    if (!given) { if (s.required) unresolved.push({ name: s.slot, label: s.slot, reason: "no_file" }); continue; }
    const f = artifactForAtsSubmit(given);
    if (!f.ok) { unresolved.push({ name: s.slot, label: s.slot, reason: f.reason }); continue; }
    body[`${s.slot}_content`] = f.base64;
    body[`${s.slot}_content_filename`] = f.filename;
    files.push({ ...f, slot: s.slot });
  }

  for (const q of questions) {
    if (q.type === "file" || q.type === "hidden") continue;
    if (q.group === "compliance") { if (q.is_required) hold(q, "voluntary_question_required"); continue; }
    if (q.group === "consent") {
      const key = q.name.replace(/^data_compliance\[|\]$/g, "").replace(/_given$/, "").replace(/^gdpr_/, "");
      if (consent[`gdpr_${key}`] === true) body[q.name] = true; else hold(q, "consent_not_given");
      continue;
    }
    const direct = STANDARD.has(q.name) ? profile[q.name] : undefined;
    const r = resolveField(q, { direct, idx });
    if (r.unresolved) hold(q, r.unresolved);
    else if (!r.skip) body[q.name] = Array.isArray(r.value) ? r.value.map(asOption) : q.type === "select" ? asOption(r.value) : r.value;
  }
  return {
    request: { method: "POST", url: `${API}/${encodeURIComponent(ref.board)}/jobs/${encodeURIComponent(ref.jobId)}`, body },
    files, unresolved,
  };
}

/** The docs (12-03) do not state the success body; a 2xx is the API accepting it, and that is what the evidence says. */
function read(res) {
  if (res.status >= 200 && res.status < 300) {
    return { status: "submitted", submitVerified: true, submitEvidence: `ats_api_accepted:greenhouse:http_${res.status}` };
  }
  const detail = typeof res.data === "string" ? res.data : JSON.stringify(res.data ?? null);
  return { status: "failed", reasonCode: "ats_api_rejected", reasonDetail: `HTTP ${res.status} ${String(detail).slice(0, 300)}`,
    submitVerified: false, submitEvidence: null };
}

export const GREENHOUSE_SPEC = Object.freeze({
  atsType: "greenhouse", artifacts: ["resume", "cover_letter"], parseJobUrl: parseGreenhouseUrl, inspect, plan, read,
});
export const createGreenhouseChannel = (opts) => makeChannel(GREENHOUSE_SPEC, opts);
