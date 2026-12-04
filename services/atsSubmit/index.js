// ⭐ A257 (owner 12-03: "build it with the keys") · THE KEYED ATS SUBMIT CHANNEL.
//
//   createChannel(atsType, { env, http }) →
//     describe({ jobUrl? })                       → { atsType, requiresHumanToken, submitPath, artifacts }
//     inspect(jobUrl)                             → { status, questions[], artifactSlots[] }   read-only
//     submit({ jobUrl, questions, answers, artifacts, dryRun = true })
//                                                 → { status, reasonCode?, unresolved?, request?, submitVerified, submitEvidence }
//
// A server-side submit speaks the ATS's DOCUMENTED API with the EMPLOYER'S OWN key (Greenhouse Job Board API, Ashby
// applicationForm.submit) — the employer's consent to receive applications from draft. Without a key for that board,
// requiresHumanToken is true and submit refuses `requires_human_token`: the run goes to the extension hand-off, where
// the person presses Submit in their own browser (A187-1). No proxy, no stealth, no CAPTCHA token taken or solved.
// A real send happens only through services/applicationRecords.js's submitThroughAtsChannel (it records the evidence).
import { createGreenhouseChannel } from "./greenhouseChannel.js";
import { createAshbyChannel } from "./ashbyChannel.js";

const FACTORIES = Object.freeze({ greenhouse: createGreenhouseChannel, ashby: createAshbyChannel });
export const KEYED_ATS = Object.freeze(Object.keys(FACTORIES));

export function createChannel(atsType, opts = {}) {
  const make = FACTORIES[String(atsType || "").toLowerCase()];
  if (!make) throw Object.assign(new Error(`No keyed submit channel for ${atsType}`), { code: "unsupported_ats" });
  return make(opts);
}
