// ⭐ A257 · What both keyed channels share: the refusals, the dry run, the hold at review, the one real send.
//
// ⛔ THE RULES THIS FILE ENFORCES (owner 12-03, "build it with the keys"):
//   • A server-side submit happens ONLY with the employer's own API key for that board (employerKeys.js). No key →
//     requiresHumanToken: true and `requires_human_token`, and the run goes to the extension hand-off (A187-1).
//   • A CAPTCHA token is never accepted, relayed or solved: a call that carries one is refused (`token_not_accepted`).
//     The keyed APIs have no CAPTCHA; the hosted forms' reCAPTCHA belongs to the person's own browser.
//   • dryRun is the default. A dry run returns the exact request (method, URL, headers with the key redacted, the body,
//     the file sizes) and makes NO outbound request.
//   • A real send is reachable only through SEND_FOR_RECORD, which only services/applicationRecords.js imports.
//   • Anything not mapped exactly is `unresolved`, and the run holds at review — nothing is sent with a gap.
import axios from "axios";
import { employerKeyFor, basicAuth, REDACTED_AUTH } from "./employerKeys.js";
import { SEND_FOR_RECORD } from "./sendCapability.js";

export const RESULT_STATUSES = Object.freeze(["dry_run", "held_review", "refused", "submitted", "failed"]);
const refuse = (reasonCode, extra = {}) => ({ status: "refused", reasonCode, submitVerified: false, submitEvidence: null, ...extra });

/** The request as a dry run shows it: the key redacted, each file's bytes replaced by its size. */
function describeRequest(req, files) {
  const body = JSON.parse(JSON.stringify(req.body), (k, v) =>
    typeof v === "string" && files.some(f => f.base64 === v) ? `<base64 of ${files.find(f => f.base64 === v).size} bytes>` : v);
  return {
    method: req.method, url: req.url,
    headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: REDACTED_AUTH },
    body,
    bodyBytes: Buffer.byteLength(JSON.stringify(req.body)),
    artifacts: files.map(f => ({ slot: f.slot, filename: f.filename, mediaType: f.mediaType, size: f.size, sha256: f.sha256 })),
  };
}

/**
 * spec: { atsType, artifacts, parseJobUrl(url) → {board, jobId}|null, inspect(ref, {key, http}) → Promise<{status, questions, artifactSlots}>,
 *         plan(ref, questions, answers, artifacts) → {request:{method,url,body}, files[], unresolved[]}, read(res) → result }
 */
export function makeChannel(spec, { env = process.env, http = axios } = {}) {
  const keyFor = (ref) => (ref ? employerKeyFor(spec.atsType, ref.board, env) : null);

  async function run({ jobUrl, questions, answers = {}, artifacts = {}, token, dryRun = true } = {}, real) {
    if (token != null && token !== "") return refuse("token_not_accepted");
    const ref = spec.parseJobUrl(jobUrl);
    if (!ref) return refuse("unrecognised_job_url");
    const key = keyFor(ref);
    if (!key) return refuse("requires_human_token", { fallback: "extension_handoff" });
    if (!Array.isArray(questions)) return refuse("inspect_first");
    const plan = spec.plan(ref, questions, answers, artifacts);
    const request = describeRequest(plan.request, plan.files);
    if (plan.unresolved.length) {
      return { status: "held_review", reasonCode: "unresolved_fields", unresolved: plan.unresolved, request, submitVerified: false, submitEvidence: null };
    }
    if (!real) {
      if (dryRun === false) return refuse("real_submit_via_records_only", { request });
      return { status: "dry_run", request, unresolved: [], submitVerified: false, submitEvidence: null };
    }
    let res;
    try {
      res = await http.request({
        method: plan.request.method, url: plan.request.url, data: plan.request.body, timeout: 20000,
        headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: basicAuth(key) },
        validateStatus: () => true,
      });
    } catch (e) {
      return { status: "failed", reasonCode: "ats_api_unreachable", reasonDetail: String(e?.message || e).slice(0, 200), submitVerified: false, submitEvidence: null };
    }
    return spec.read(res);
  }

  return {
    describe({ jobUrl } = {}) {
      const keyed = !!keyFor(jobUrl ? spec.parseJobUrl(jobUrl) : null);
      return {
        atsType: spec.atsType,
        requiresHumanToken: !keyed,
        submitPath: keyed ? "employer_api_key" : "extension_handoff",
        artifacts: [...spec.artifacts],
      };
    },
    /** Read-only. Never submits; never sends the person's answers. */
    async inspect(jobUrl) {
      const ref = spec.parseJobUrl(jobUrl);
      if (!ref) return { status: "unrecognised_job_url", questions: [], artifactSlots: [] };
      return spec.inspect(ref, { key: keyFor(ref), http });
    },
    submit(opts) { return run(opts, false); },
    [SEND_FOR_RECORD](opts) { return run({ ...opts, dryRun: false }, true); },
  };
}

/** The file slots a question list asks for (type file), with whether each is required. */
export function fileSlots(questions, slotOf) {
  const slots = new Map();
  for (const q of questions) {
    if (q.type !== "file") continue;
    const slot = slotOf(q);
    const prev = slots.get(slot);
    slots.set(slot, { slot, required: !!(prev?.required || q.is_required), fields: [...(prev?.fields || []), q.name] });
  }
  return [...slots.values()];
}
