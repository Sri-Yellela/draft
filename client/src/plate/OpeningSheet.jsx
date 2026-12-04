// ⭐ D206 (owner 11-30, board `ShortPosting`) supersedes the layout below — see OpeningSheetView. History:
// ⭐ D199 C7 (owner 11-25, board `Opening` on the final canvas) · THE OPENING SHEET — one posting opened becomes a sheet in
// the survey sheet's language, at its own address /app/jobs/<id> (App.jsx), drawn OVER the market: the market stays mounted
// underneath, so Back (the browser's, Esc, "← Back to the market") returns to the same card, page and scroll.
// Owner: "a redesign is also missing to expanded job cards too, we did a good job with company pages and this has the same
// potential". The sheet, top to bottom:
//   the breadcrumb (MKT / the role / the company / this opening) + ← Back to the market ·
//   the header: the kicker row (OPENING SHEET · posted · live-checked), the logo / letter tile + the company (→ its survey
//   sheet) + the place, the serif title, the glance strip (pay · type · level · stack you have), the FILED H-1B stamp when
//   the employer files; the hero plate (the company's teams, this opening's beaconed — plate/TeamDiorama.jsx) + the match dial ·
//   01 The role in plain words (the posting's own duty lines; its requirements split must / nice) ·
//   02 How you fit = plate/FitCard.jsx (D202 — the same component as beside the deck) ·
//   03 Their stack (the company's technographics from its own postings, with your marks) ·
//   04 The full posting (its own sections as headed blocks — shared/postingFormat.js, nothing cut, nothing reordered) ·
//   05 Sponsorship and the company (the DOL facts, "not a promise", the survey sheet's ticket) ·
//   the sticky action bar: Pass · Save · Send · Draft this job — MarketCardFace's TicketActions (A93), wired to the board's
//   own decide (lib/assistantBridge.js "boardDecide" — the same call the board's buttons make, D200 Rule 1).
// ⭐ 47m (the deck-slot posting, JobDetailPanel and SandboxPanel retired — agent's pick, owner may reverse): THE SHEET IS THE
// POSTING'S ONE HOME. 06 Your application (plate/SheetResume.jsx) carries the résumé for this job (generate / regenerate,
// which résumé, preview / edit, what we changed, PDF / HTML), SandboxPanel's live view, History, the cover letter, I applied
// myself, the notices; 04 fetches a description the source didn't send (Y2B) and says why when it can't; 05 adds who you
// know there (D138 / D180 P4), the form's own questions (D185-1) and the applicant count. The board under the sheet is told
// which job is open ("boardOpenSheet") so it publishes that job's meta (useJobBoard().selectedJobMeta) — and Ask draft's
// "currentJob" is this sheet's job. S · D · P decide from the keyboard (A105 finding 11), as the posting's did.
// ⛔ D190: no model — "plain words" are the posting's own lines (the scorer's duty phrases), never a paraphrase.
// ⛔ R2: nothing invented — no pay → "Not posted", no filings → no stamp, no stack → it says so, a team we can't name → blank.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import PlateRoot from "./PlateRoot.jsx";
import { LetterTile } from "./Marks.jsx";
import FitCard, { fitCardFor } from "./FitCard.jsx";
import { TicketActions, openingFromCard } from "./MarketCardFace.jsx";
import { sectorRegion } from "./marketPlate.js";
import { api } from "../lib/api.js";
import { companyPath } from "../lib/companySlug.js";
import { assistantAction } from "../lib/assistantBridge.js";
import SendJobPicker from "../components/SendJobPicker.jsx";
import { formatPosting } from "../../../shared/postingFormat.js";
import { reportAsks, askCountWords } from "../../../shared/atsReportModel.js";   // the asks as the one report model reads them (T9)
import { fitCardModel } from "../../../shared/fitCardModel.js";   // D206: the top card's count is the fit card's own (one implementation)
import { postingClick } from "../lib/openPosting.js";
import { useJobBoard } from "../contexts/JobBoardContext.jsx";
import SheetResume from "./SheetResume.jsx";
import WarmPathsBlock from "../components/WarmPathsBlock.jsx";
import WorksHere from "../components/WorksHere.jsx";
import ApplicationQuestions from "../components/ApplicationQuestions.jsx";

export const OPENING_ROUTE = /^jobs\/([^/?#]+)$/;   // App.jsx: /app/jobs/<id> (the board's ?page= / ?job= stay on /app/jobs)
/** The sheet's address for one opening (the board's job id). */
export const openingSheetHref = (jobId) => (jobId ? `/app/jobs/${encodeURIComponent(jobId)}` : null);

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen",
  "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
/** 91 → "Ninety-one" (the board's section-02 title). */
export function numberWords(n) {
  const v = Math.round(Number(n));
  if (!Number.isFinite(v) || v < 0 || v > 100) return null;
  const w = v === 100 ? "one hundred" : v < 20 ? ONES[v] : `${TENS[Math.floor(v / 10)]}${v % 10 ? `-${ONES[v % 10]}` : ""}`;
  return w.charAt(0).toUpperCase() + w.slice(1);
}
/** "Kestrel Payments" → "Kestrel Payments’", "Toast" → "Toast’s". */
export const possessive = (name) => (name ? `${name}${/s$/i.test(String(name)) ? "’" : "’s"}` : "their");
const subName = (id) => String(id || "").split(".").map((p) => p.replace(/-/g, " ")).filter(Boolean);

/** The posting's own sections: each of its headings with what follows it (paragraph lines and bullets as items). */
export function postingSections(text) {
  const out = [];
  let cur = { title: null, items: [] };
  for (const b of formatPosting(text)) {
    if (b.type === "h") { if (cur.title || cur.items.length) out.push(cur); cur = { title: b.text.replace(/:\s*$/, ""), items: [] }; continue; }
    if (b.type === "ul") cur.items.push(...b.items);
    else cur.items.push(...String(b.text).split("\n").filter((l) => l.trim()));
  }
  if (cur.title || cur.items.length) out.push(cur);
  return out;
}
const MUST = /requir|qualif|you bring|you have|must|what we.re looking|who you are|minimum|basic/i;
const NICE = /nice|bonus|preferred|plus|extra credit|desired/i;
const DOES = /what you.ll do|responsib|the role|day to day|you will|your impact|what you.ll work/i;
const TAIL = /benefit|perk|equal|eeo|opportunity employer|accommodat|compensation|salary|pay range|privacy/i;

/** Pure: the sheet's words from the opening, the company page and the fit read — what each section shows. */
export function openingSheetModel({ opening, company = null, fit = null }) {
  const o = opening || {};
  const sections = postingSections(o.description || "");
  const pick = (re) => sections.filter((s) => s.title && re.test(s.title)).flatMap((s) => s.items);
  const resp = fit?.contextual?.parts?.responsibility_overlap;
  const duties = [...(resp?.matched || []), ...(resp?.missing || [])];
  const does = (duties.length ? duties : pick(DOES)).slice(0, 5);
  const mine = new Set([...reportAsks(fit?.report || null).onResume.filter((t) => t.kind === "skill").map((t) => t.term), ...(fit?.resumeTech || [])].map((t) => String(t).toLowerCase()));
  const groups = company?.stack?.groups || {};
  const of = company?.stack?.ofPostings || null;
  const stack = Object.values(groups).flat().filter((t) => t && t.tech).sort((a, b) => b.postings - a.postings).slice(0, 8)
    .map((t) => ({ name: t.tech, postings: t.postings, of, share: of ? Math.min(1, t.postings / of) : 0, yours: mine.has(String(t.tech).toLowerCase()), atlasSlug: t.atlasSlug || null }));
  const top5 = stack.slice(0, 5);
  const role = fit?.contextual?.parts?.role_fit?.posting?.subcategory || null;
  const teamName = role ? subName(role).pop() : "";
  const teams = (company?.byCategory || []).flatMap((c) => (c.subcategories || []).map((s) => ({ id: s.id || s.subcategory || s.key, name: s.name || subName(s.id || s.subcategory).pop(), count: s.count || 0 })))
    .filter((t) => t.name).sort((a, b) => b.count - a.count);
  const mineTeam = teams.find((t) => t.id === role)?.name || teamName;
  const others = teams.filter((t) => t.id !== role && String(t.name).toLowerCase() !== String(mineTeam).toLowerCase()).slice(0, 2).map((t) => String(t.name).toUpperCase());
  // the match the deck showed for this opening first (one number per opening, across the market and its sheet); else the read's
  const score = Number.isFinite(o.match) ? Math.round(o.match) : Number.isFinite(fit?.contextual?.score) ? Math.round(fit.contextual.score) : Number.isFinite(fit?.score) ? Math.round(fit.score) : null;
  return {
    sections: sections.filter((s) => !(s.title && TAIL.test(s.title))),
    tail: sections.filter((s) => s.title && TAIL.test(s.title)),
    does, must: pick(MUST), nice: pick(NICE),
    stack, stackHave: top5.length ? `${top5.filter((t) => t.yours).length} / ${top5.length}` : null,
    team: o.team ?? (mineTeam ? String(mineTeam).toUpperCase() : ""), teamLeft: o.teamLeft ?? others[0] ?? "", teamRight: o.teamRight ?? others[1] ?? "",
    sector: o.sector ?? (role ? subName(role).map((x) => x.toUpperCase()).join(" › ") : null),
    score, sponsorship: company?.sponsorship || null, openRoles: Number.isFinite(company?.openJobs) ? company.openJobs : null,
  };
}

/** A sentence with its figures in bold ("214 H-1B applications in FY2025" → **214** …; a year after FY, and the 1 in H-1B
 *  (47s: both were bolded — the look-behind skipped a digit after a letter, but not after a hyphen, and not mid-number:
 *  "FY2025" became FY2 + **025**), stay plain). */
function figures(text) {
  return String(text).split(/(?<![A-Za-z\d.,-])(\d[\d,.]*(?:\s%)?)(?![\dA-Za-z])/).map((part, i) => (i % 2 && !/^\d{4}$/.test(part) ? <b key={i}>{part}</b> : part));
}

/**
 * The sheet itself (pure of fetching): `opening` = { jobId, title, company, place, pay, type, level, mode, posted, live,
 * companyHref, logo, region, sponsors, match, applyUrl, description, publicPath }, `company` = the survey sheet's read,
 * `fit` = the FitCard read (or null: FitCard reads it by jobId). `still`: the F5 fixture (no reads, no motion).
 */
export function OpeningSheetView({ data, company = null, fit = null, fitFront = null, fitPlausibility, still = false, onDecide, onSend, onBack, backHref = "/app/jobs",
  descNote = null, extras = null, application = null }) {   // 47m: the live sheet's 04 note, 05 extras and 06 (none in the F5 fixture)
  // ⛔ A246 (47j): `data` IS the opening. It used to read `data?.job || data`, and openingFromJob carried the raw job as
  // `job`, so every live sheet drew the RAW job: no place, pay, type, level, posted or match (the fixtures passed the opening
  // itself, so F5 and d202 never saw it). The raw job now rides as `raw`.
  const o = data || {};
  const m = useMemo(() => openingSheetModel({ opening: o, company, fit }), [o, company, fit]);
  const co = o.companyHref || companyPath(o.company) || null;
  // ⭐ D206 (owner 11-30, the ShortPosting board — "the road like map for each posting at the top doesnt make sense, and many
  // more sections across the job posting, its too long"): ONE short page. (1) the top card — the company (→ its page), the
  // place, the title, ONE line of facts, the "Has sponsored H-1B" chip that opens the filings, and the match (the number, how
  // many of the things the posting asks for you have, the bar) with Draft this job · Save; (2) the posting in full under its
  // own headings; (3) beside it on wide screens (below the top card on a phone) ONE How you fit card (D202's FitCard, its
  // "See every word" turn-over) and "More about <company>" folded; then your application folded; (4) the slim bar that stays.
  // GONE: the breadcrumb + kicker rows (← Back to openings instead), the hero plate (the teams diorama + the match dial — "Yes,
  // that one — remove it"), the numbered legs. Nothing lost (D200 Rule 1): each leg's facts live in (1)–(4) — the stack and the
  // sponsorship in More about, the posting's dates in the facts line and the FitCard's History. Pass and Send stay gone (11-30).
  const [h1bOpen, setH1bOpen] = useState(false);
  const back = (e) => { if (onBack) { e.preventDefault(); onBack(); } };
  const coLink = (children, cls) => (co ? <Link className={cls} to={co}>{children}</Link> : <span className={cls}>{children}</span>);
  const sp = m.sponsorship;
  const fm = fitCardModel({ report: fit?.report || null }), asks = { matched: fm?.on || 0, total: fm?.total || 0 };
  const facts = [o.pay || "Pay not posted", o.type, o.level ? `${String(o.level).replace(/\s*level$/i, "")} level` : null, postedWords(o.posted), liveWords(o.live)].filter(Boolean);
  const trend = trendWords(company?.hiringTrend);
  const yours = m.stack.filter((t) => t.yours).map((t) => t.name);
  return (
    <PlateRoot region={o.region} className="pl-op pl-op--short" data-opening-sheet={o.jobId || ""}>
      <div className="pl-op__wrap">
        <div className="pl-op__backrow"><a className="pl-op__back" href={backHref} onClick={back} data-opening-back="">← Back to openings</a></div>

        <section className="pl-op__top" aria-label="The job" aria-labelledby="op-title" data-opening-top="">
          <div className="pl-op__head">
            <div className="pl-op__co"><span className="pl-op__tile"><LetterTile name={o.company || ""} logo={o.logo} region={o.region}/></span>
              {coLink(o.company, "pl-op__coname")}{o.place ? <span className="pl-op__place">{o.place}</span> : null}</div>
            <h1 id="op-title" className="pl-op__title">{o.title}</h1>
            <p className="pl-op__facts" data-opening-facts="">{facts.join(" · ")}</p>
            {/* ⛔ owner 12-01 (the MarketOneBand sketch: "use the stat box used in the previous version the one with divided sections … let the
                stat box stay inside the full posting, remove it from the hover trigger"): THIS POSTING IN NUMBERS — pay · workstyle · posted ·
                visa · your fit, in the plate's divided cells. The bubbles on the market stay as they are. */}
            <div className="pl-stats pl-op__stats" role="list" aria-label="This posting in numbers" data-opening-stats="">
              {[["PAY", o.pay || "Not posted"], ["WORKSTYLE", o.mode || "Not said"], ["POSTED", o.posted ? String(o.posted).replace(/^POSTED\s+/i, "").toLowerCase() : "Not said"],
                ["VISA", o.sponsors ? "Sponsors" : "Not said"], ["YOUR FIT", m.score != null ? `${m.score}%` : "—", "clay"]].map(([label, value, tone]) => (
                <span key={label} role="listitem" className="pl-stats__cell" data-tone={tone}><span className="pl-label">{label}</span><span className="pl-stats__num">{value}</span></span>
              ))}
            </div>
            {o.sponsors ? <H1bChip company={o.company} sponsorship={sp} open={h1bOpen} onToggle={() => setH1bOpen((v) => !v)}/> : null}
          </div>
          <div className="pl-op__match" data-opening-match="">
            <div className="pl-op__pct"><span className="pl-op__pctn">{m.score != null ? `${m.score}%` : "—"}</span><span className="pl-op__pctw">match</span></div>
            <span className="pl-op__asks">{asks.total ? `You have ${askCountWords(asks.matched, asks.total)}.` : m.score != null ? "Your résumé against this posting." : "Not scored yet — add a résumé to see your match."}</span>
            <span aria-hidden="true" className="pl-op__mbar"><span style={{ width: `${asks.total ? (100 * asks.matched) / asks.total : m.score || 0}%` }}/></span>
            <div className="pl-op__acts"><TicketActions onDecide={onDecide} title={o.title} draftFirst/></div>
          </div>
        </section>

        <div className="pl-op__body">
          <article className="pl-op__posting" aria-label="The posting" aria-labelledby="op-posting" data-opening-posting="">
            <h2 id="op-posting" className="pl-op__sr">The posting</h2>
            {m.sections.length ? m.sections.map((s, i) => (
              <div key={i} className="pl-op__block">{s.title ? <h3 className="pl-op__h3">{s.title}</h3> : null}{s.items.map((t, k) => <p key={k} className="pl-op__p">{t}</p>)}</div>
            )) : (descNote || <p className="pl-op__quiet">This posting came without its text. Open the original to read it.</p>)}
            {m.tail.length ? <details className="pl-op__tail"><summary>{m.tail.map((s) => s.title).join(" · ")}</summary>
              {m.tail.map((s, i) => <div key={i}>{s.items.map((t, k) => <p key={k} className="pl-op__p">{t}</p>)}</div>)}</details> : null}
            {o.applyUrl ? <a className="pl-op__orig" href={o.applyUrl} target="_blank" rel="noreferrer" onClick={(e) => postingClick({ jobId: o.jobId, url: o.applyUrl }, e, { url: o.applyUrl })}>Open the original posting ↗</a> : null}
          </article>

          <aside className="pl-op__side" aria-label="How you fit" id="fit" data-opening-side="">
            <div className="pl-op__fit" data-opening-fit="">
              <FitCard jobId={still ? null : o.jobId} data={fit || null} {...(fitFront || {})} plausibility={fitPlausibility} company={o.company}
                historyLines={[o.posted ? { label: "First posted", text: `${String(o.posted).replace(/^POSTED\s+/i, "").toLowerCase()}.` } : null,
                  o.live ? { label: "Live check", text: `${String(o.live).replace(/^LIVE\s*·?\s*/i, "").toLowerCase() || "the posting is up"}.` } : null].filter(Boolean)}/>
            </div>
            <details className="pl-op__more" id="company" data-opening-company="">
              <summary><b>More about {o.company || "the company"}</b><span aria-hidden="true" className="pl-op__plus">+</span></summary>
              <div className="pl-op__morein">
                {company?.about?.line || m.openRoles != null ? <span>{[company?.about?.line, m.openRoles != null ? `${m.openRoles} open job${m.openRoles === 1 ? "" : "s"}${trend ? `, ${trend}` : ""}` : null].filter(Boolean).join(" · ")}.</span> : null}
                {m.stack.length ? <span data-opening-stack=""><b>What they build with:</b> {m.stack.map((t) => t.name).join(", ")}{yours.length ? <span className="pl-op__muted"> (you have {yours.join(" and ")})</span> : null}</span>
                  : <span className="pl-op__muted">No stack on record yet: it comes from their own postings.</span>}
                <span data-opening-visa=""><b>Visa sponsorship:</b> {sp?.parts?.length ? figures(sp.parts.map((p) => p.text).join(" · ")) : `no filings found for ${o.company || "this company"}`}. <span className="pl-op__muted">Past filings, not a promise.</span></span>
                {extras ? <div className="pl-op__extras" data-opening-extras="">{extras}</div> : null}
                {co ? <Link className="pl-op__colink" to={co}>{possessive(o.company)} company page →</Link> : null}
              </div>
            </details>
          </aside>
        </div>

        {application ? (
          <details className="pl-op__apply" data-opening-apply="">
            <summary><b>Your résumé for this job</b><span className="pl-op__muted"> · tailored from your base résumé, kept with every version</span></summary>
            {application}
          </details>
        ) : null}
      </div>

      <div className="pl-op__bar" data-opening-actions="">
        <div className="pl-op__barin">
          <span className="pl-op__barname"><b>{o.title}</b>{o.company ? ` · ${o.company}` : ""}{m.score != null ? ` · ${m.score}% match` : ""}</span>
          <TicketActions onDecide={onDecide} title={o.title}/>
        </div>
      </div>
    </PlateRoot>
  );
}

/** D206 / D200's every-mark-answers: the "Has sponsored H-1B" chip, and the filings it opens (FY totals, software roles,
 *  certified %, PERM, the DOL line, "past filings, not a promise"). Stateless — the sheet holds open / closed. */
export function H1bChip({ company, sponsorship: sp, open, onToggle }) {
  return (
    <div className="pl-op__chiprow">
      <button type="button" className="pl-op__h1b" aria-expanded={open ? "true" : "false"} onClick={onToggle} data-opening-h1b="">Has sponsored H-1B ▾</button>
      {open ? (
        <div className="pl-op__filings" role="dialog" aria-label={`${possessive(company)} visa filings`} data-opening-filings="">
          <b>{possessive(company)} filings{sp?.fiscalYear ? `, FY${sp.fiscalYear}` : ""}</b>
          <span>{sp?.parts?.length ? figures(sp.parts.map((p) => p.text).join(" · ")) : "Filings on record; the numbers aren’t in yet."}</span>
          <span className="pl-op__note">From the U.S. Department of Labor. Past filings, not a promise.</span>
        </div>
      ) : null}
    </div>
  );
}

/** "POSTED 2 H AGO" → "Posted 2 hours ago" (the facts line's words; the board's kicker form is kept by the caller). */
export function postedWords(p) {
  if (!p) return null;
  const s = String(p).replace(/^POSTED\s+/i, "").trim();
  const m = /^(\d+)\s*(H|D|W|MO|M|Y)\b\s*AGO$/i.exec(s);
  if (!m) return `Posted ${s.toLowerCase()}`;
  const unit = { h: "hour", d: "day", w: "week", mo: "month", m: "minute", y: "year" }[m[2].toLowerCase()];
  return `Posted ${m[1]} ${unit}${m[1] === "1" ? "" : "s"} ago`;
}
/** "LIVE · CHECKED TODAY" → "Still open (checked today)". */
export function liveWords(l) {
  if (!l) return null;
  const s = String(l).replace(/^LIVE\s*·?\s*/i, "").trim().toLowerCase();
  return s ? `Still open (${s})` : "Still open";
}
/** The hiring trend in words, from the company page's six months of first-seen postings: "up since June" / "down since June". */
export function trendWords(rows) {
  const r = (rows || []).filter((x) => Number.isFinite(x?.postings));
  if (r.length < 3) return null;
  const first = r[0], last = r[r.length - 1];
  if (last.postings === first.postings) return null;
  const month = new Date(`${first.month}-01T00:00:00Z`).toLocaleString("en-US", { month: "long", timeZone: "UTC" });
  return `${last.postings > first.postings ? "up" : "down"} since ${month}`;
}

/** The opening as the sheet shows it, from the board's job (GET /api/jobs/by-id/:id) — MarketCardFace's own reading. */
export function openingFromJob(job, now = Date.now()) {
  if (!job) return null;
  const o = openingFromCard({ job, why: { matched: [] } }, now);
  const pct = parseInt(o.match?.value, 10);
  return { ...o, match: Number.isFinite(pct) ? pct : null, jobId: job.jobId || job.id, level: job.experienceLevel || job.tagLevel || null, description: job.description || "",
    applyUrl: /^https?:\/\//i.test(String(job.applyUrl || job.url || "")) ? (job.applyUrl || job.url) : null, publicPath: job.publicPath || null,
    region: o.region || sectorRegion(job.bucketRole || null), raw: job };
}

/**
 * The sheet at /app/jobs/<id>, over the market. Reads the job and its company; Pass / Save / Draft go through the board's own
 * decide (the board stays mounted underneath and registered "boardDecide"); Send opens the same picker or share the deck uses.
 */
export default function OpeningSheet({ jobId }) {
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [err, setErr] = useState(null);
  const [company, setCompany] = useState(null);
  const [fit, setFit] = useState(null);   // the FitCard's one read (shared cache): the card, 01's duty lines and 03's marks
  const [said, setSaid] = useState("");
  const [notice, setNotice] = useState(null);   // ⭐ 47t: { decision, fn } while a second-role notice waits for "Draft anyway"
  const [picking, setPicking] = useState(null);
  const [networkOn, setNetworkOn] = useState(false);
  const scroller = useRef(null);
  const back = useCallback(() => { if (window.history.length > 1) navigate(-1); else navigate("/app/jobs"); }, [navigate]);
  // ⭐ 47m: the board under the sheet is told which job is open, so it publishes that job's meta (06's calls) and Ask
  // draft's currentJob is this one. It may register a moment after the sheet mounts — asked again until it answers.
  const board = useJobBoard();
  useEffect(() => {
    let tries = 0, timer = 0, done = false;
    const ask = () => {
      const open = assistantAction("boardOpenSheet");
      if (open) { open(jobId); done = true; return; }
      if (++tries < 20) timer = setTimeout(ask, 250);
    };
    ask();
    return () => { clearTimeout(timer); if (done) assistantAction("boardCloseSheet")?.(jobId); };
  }, [jobId]);
  const onBoard = board?.selectedJob && String(board.selectedJob.jobId ?? board.selectedJob.id) === String(jobId) ? board.selectedJob : null;
  const meta = onBoard ? board.selectedJobMeta || null : null;
  // Y2B (moved from the posting): a source that sends no description in its list (SmartRecruiters, Workday) is fetched once,
  // now, because somebody opened it — three states said plainly: loading, could not (with Retry), the source never says.
  const [desc, setDesc] = useState({ text: null, state: null, message: null });
  const [descTry, setDescTry] = useState(0);
  const hasDesc = !!(job?.description && String(job.description).trim());
  useEffect(() => {
    setDesc({ text: null, state: null, message: null });
    if (!job || hasDesc) return undefined;
    let live = true;
    setDesc({ text: null, state: "loading", message: null });
    api(`/api/jobs/by-id/${encodeURIComponent(jobId)}/description`, { method: "POST" })
      .then((d) => { if (!live) return; if (d?.success && d.description) setDesc({ text: d.description, state: null, message: null });
        else setDesc({ text: null, state: d?.reason === "no_fetcher" ? "unavailable" : "failed", message: d?.message || null }); })
      .catch((e) => { if (live) setDesc({ text: null, state: "failed", message: e?.message || null }); });
    return () => { live = false; };
  }, [jobId, !!job, hasDesc, descTry]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let live = true;
    setJob(null); setErr(null); setCompany(null); setFit(null);
    fitCardFor(jobId).then((d) => { if (live) setFit(d || null); }).catch(() => {});
    api(`/api/jobs/by-id/${encodeURIComponent(jobId)}`).then((r) => { if (live) setJob(r?.job || null); })
      .catch((e) => { if (live) setErr(e?.status === 404 ? "missing" : "failed"); });
    api("/api/network/status").then((r) => live && setNetworkOn(!!r?.enabled)).catch(() => {});
    scroller.current?.scrollTo?.(0, 0);
    return () => { live = false; };
  }, [jobId]);
  useEffect(() => {
    const slug = job?.company ? companyPath(job.company)?.split("/").pop() : null;
    if (!slug) return undefined;
    let live = true;
    api(`/api/public/companies/${encodeURIComponent(slug)}?job=${encodeURIComponent(jobId)}`).then((d) => { if (live) setCompany(d || null); }).catch(() => {});
    return () => { live = false; };
  }, [job?.company, jobId]);
  const decideRef = useRef(null);
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && !picking) { e.preventDefault(); back(); return; }
      // A105 finding 11 (moved from the posting): S save, D draft, P pass — never while typing, never with a modifier.
      const typing = e.target?.closest?.("input, textarea, select, [contenteditable=''], [contenteditable='true']");
      if (typing || e.ctrlKey || e.metaKey || e.altKey || picking) return;
      const d = { s: "saved", d: "drafted", p: "passed" }[String(e.key).toLowerCase()];
      if (d && decideRef.current) { e.preventDefault(); decideRef.current(d); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [back, picking]);
  const opening = useMemo(() => (job ? openingFromJob(desc.text ? { ...job, description: desc.text } : job) : null), [job, desc.text]);
  // ⭐ 47m: the deck's MATCH opens the sheet at section 02 (/app/jobs/<id>#fit, DeckView matchSheetHref) — once the
  // sheet is drawn, its overlay scrolls How you fit to the top (the browser can't: the overlay, not the window, scrolls).
  const { hash } = useLocation();
  useEffect(() => {
    if (!opening || !hash || hash.length < 2) return;
    const at = scroller.current?.querySelector?.(`[id="${hash.slice(1).replace(/"/g, "")}"]`);
    at?.scrollIntoView?.({ block: "start" });
  }, [opening, hash]);
  const decide = useCallback(async (decision) => {
    // ⛔ A247 (47j): the sheet opened from the deck's FRONT card is decided by the deck's own decide (its exit, its "Passed …"
    // line, its Undo — lib/assistantBridge.js "deckDecide", the same one Ask draft uses); any other opening by the board's.
    // Before, every sheet called the board's decide, and the deck's card underneath stayed undecided in front.
    const front = assistantAction("deckJob")?.();
    const onDeck = !!front && String(front.jobId ?? front.id) === String(job?.jobId ?? job?.id);
    const fn = onDeck ? assistantAction("deckDecide") : assistantAction("boardDecide");
    if (!fn) { setSaid("Open the market to decide on this one."); return; }
    setNotice(null);
    try { await fn(job, decision); back(); }
    catch (e) {
      // ⭐ 47t: a second role at one company (D54) — said HERE with its own Draft anyway; the board's toast carrying that
      // button sits under this sheet's sticky bar, and the line used to send the person "to the board" they couldn't reach
      if (e?.notice) { setSaid(String(e.notice).replace(/\s*Draft this one too\?$/, "")); setNotice({ decision, fn }); return; }
      setSaid(e?.message || "That didn’t go through.");
    }
  }, [job, back]);
  const confirmNotice = useCallback(async () => {
    if (!notice) return;
    const { decision, fn } = notice; setNotice(null);
    try { await fn(job, decision, { companyOk: true }); setSaid(""); back(); }
    catch (e) { setSaid(e?.message || "That didn’t go through."); }
  }, [notice, job, back]);
  decideRef.current = job ? decide : null;
  const send = useCallback(async () => {
    if (!job) return;
    if (networkOn) { setPicking(job); return; }
    if (!job.publicPath) { setSaid("This job has no public page yet"); return; }
    const url = `${window.location.origin}${job.publicPath}`;
    try {
      if (navigator.share) { await navigator.share({ title: `${job.title} — ${job.company}`, url }); setSaid("Shared"); }
      else { await navigator.clipboard.writeText(url); setSaid("Link copied"); }
    } catch { /* the person closed the share sheet */ }
  }, [job, networkOn]);
  return (
    <div className="pl-op-over" ref={scroller} role="dialog" aria-modal="true" aria-label={job ? `${job.title} at ${job.company}` : "The opening"} data-opening-over="">
      {err ? <PlateRoot className="pl-op"><div className="pl-op__top"><p className="pl-op__quiet">{err === "missing" ? "This opening isn’t on the board any more." : "The opening didn’t load."}</p>
        <a className="pl-op__back" href="/app/jobs" onClick={(e) => { e.preventDefault(); back(); }}>← Back to the market</a></div></PlateRoot>
        : !opening ? <PlateRoot className="pl-op"><div className="pl-op__top" role="status"><p className="pl-op__quiet">Opening the sheet…</p></div></PlateRoot>
        : <OpeningSheetView data={opening} company={company} fit={fit} onDecide={decide} onSend={send} onBack={back}
            descNote={desc.state === "loading" ? <p className="pl-op__quiet" role="status">Loading the description from the source…</p>
              : desc.state === "failed" ? <p className="pl-op__quiet">{desc.message || "Could not load the description from the source just now."}{" "}
                  <button type="button" className="pl-q-link" onClick={() => setDescTry((n) => n + 1)}>Retry</button></p>
              : desc.state === "unavailable" ? <p className="pl-op__quiet">{desc.message || "This source does not publish a description for this posting."}</p> : null}
            extras={<>
              <WarmPathsBlock jobId={job.id ?? job.jobId}/>
              <WorksHere company={job.company} job={{ id: job.id ?? job.jobId }}/>
              <ApplicationQuestions jobId={job.id ?? job.jobId} company={job.company}/>
              {job.applicantCount != null ? <p className="pl-op__quiet" data-applicant-count="">{job.applicantCount > 200 ? "200+" : job.applicantCount} applicants</p> : null}
            </>}
            application={<SheetResume job={onBoard || null} meta={meta}/>}/>}
      {/* ⭐ 47t: `plate` — the line sits on the overlay, OUTSIDE the sheet's plate root, so --pl-ink / --pl-border were
          undefined there and it drew as bare text over the posting */}
      {said ? <p className="plate pl-op__said" role="status" data-opening-said="">{said}
        {notice ? <button type="button" className="pl-op__saidact" data-opening-draft-anyway="" onClick={confirmNotice}>Draft anyway</button> : null}</p> : null}
      {picking ? <SendJobPicker job={picking} onClose={() => setPicking(null)}/> : null}
    </div>
  );
}
