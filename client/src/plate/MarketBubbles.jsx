// ⭐ 47q-MARKET d · THE POSTINGS AS THE OLDER BUBBLES (the approved board MarketFinder; owner 11-29: "the job posting bubbles … my
// older version" · "let the buttons on the postings have a depth effect"). Two per row, soft tiles with no hard edge: a
// gradient logo square (the company's mark when it has one), the title ellipsised, company · place, pay · workstyle, the big
// bold clay % match. The hovered (or keyboard-focused) one grows to 1.55 in its row — the row's height never changes — and shows
// Pass · Save · Send · Draft as the plate's DEPTH BOX (ink edge, a hard shadow, lift on hover, sink on press; Draft clay). The actions are
// JobsColumn's own (decideJob / draftControls) — unchanged in behaviour; pressing a bubble opens the opening sheet as before.
// On a touch screen the actions are always shown. Replaces the Index table (D199 FIX-7), retired with the Deck · Terrain · Index tabs.
import { openingFromCard } from "./MarketCardFace.jsx";
import { draftButtonState } from "../lib/jobDecisions.js";

const TONES = ["iv", "vi", "rose", "iii", "ii", "lit"];
const toneOf = (name) => TONES[[...String(name || "?")].reduce((n, c) => n + c.charCodeAt(0), 0) % TONES.length];

function Bubble({ row, onOpen, actions }) {
  const o = row.display ? { ...row.display } : openingFromCard({ job: row.job });
  const pay = [o.pay, o.mode].filter(Boolean).join(" · ");
  const draft = actions ? draftButtonState({ drafted: actions.drafted, drafting: actions.drafting, block: actions.draftBlocked, canView: !!actions.onViewDraft, slots: actions.draftSlots }) : null;
  const what = `${row.title || "this opening"}${row.company ? ` at ${row.company}` : ""}`;
  const stop = (fn) => (e) => { e.stopPropagation(); fn?.(); };
  return (
    <article className="pl-bub" data-bubble={row.id} data-hover={row.hover ? "" : undefined} tabIndex={0} aria-label={`${what}${row.match !== "—" ? `, ${row.match} match` : ""}`}
      onClick={() => onOpen?.(row.job)} onKeyDown={(e) => { if (e.key === "Enter" && e.target === e.currentTarget) onOpen?.(row.job); }}>
      <span className="pl-bub__logo" data-tone={toneOf(row.company)} aria-hidden="true">{o.logo ? <img src={o.logo} alt=""/> : String(row.company || row.title || "?").trim().charAt(0).toUpperCase()}</span>
      <span className="pl-bub__words">
        <span className="pl-bub__title">{row.saved ? <span className="pl-bub__star" aria-label="saved">★ </span> : null}{row.title}</span>
        <span className="pl-bub__co">{[row.company, o.place].filter(Boolean).join(" · ")}</span>
        {pay ? <span className="pl-bub__pay">{pay}</span> : null}
      </span>
      {actions ? (
        <span className="pl-bub__acts">
          <button type="button" className="pl-dbx" onClick={stop(actions.onPass)} aria-label={`Pass on ${what}`}>Pass</button>
          <button type="button" className="pl-dbx" aria-pressed={row.saved} onClick={stop(row.saved ? null : actions.onSave)} aria-label={`${row.saved ? "Saved" : "Save"} ${what}`}>{row.saved ? "Saved" : "Save"}</button>
          {/* ⛔ 47q audit (h): Send came back to the bubble — it had moved to the opening sheet, one more press for anyone who sent from the card */}
          {actions.onSend ? <button type="button" className="pl-dbx" onClick={stop(actions.onSend)} aria-label={`Send ${what}`} data-bubble-send="">Send</button> : null}
          {row.job.applyUrl || row.job.url ? (
            <button type="button" className="pl-dbx pl-dbx--p" data-draft-state={draft.kind} disabled={draft.disabled} aria-disabled={draft.ariaDisabled || undefined} title={draft.title}
              onClick={stop(draft.action === "draft" ? actions.onDraft : draft.action === "view" ? actions.onViewDraft : draft.action === "explain" ? () => actions.onExplainDraft?.(draft.title) : null)}
              aria-label={draft.kind === "idle" ? `Draft ${what}` : `${draft.title}: ${what}`}>{draft.kind === "drafted" ? "Drafted" : draft.kind === "drafting" ? "Drafting…" : "Draft"}</button>
          ) : null}
        </span>
      ) : null}
      <span className="pl-bub__match"><span className="pl-bub__pct">{row.match}</span><span className="pl-bub__mw">match</span></span>
    </article>
  );
}

/** The postings: rows of two bubbles. `rows` = indexRow(...) results; `actionsFor(row)` = that row's handlers + draft state. */
export default function MarketBubbles({ rows = [], onOpen, actionsFor, state = "ready" }) {
  if (state === "loading") {
    return <section className="pl-bubs" aria-label="The postings" aria-busy="true" data-market-bubbles="">{[0, 1, 2].map((r) => <div key={r} className="pl-bubs__row"><span className="pl-bub pl-bub--skel"/><span className="pl-bub pl-bub--skel"/></div>)}</section>;
  }
  const pairs = [];
  for (let i = 0; i < rows.length; i += 2) pairs.push(rows.slice(i, i + 2));
  return (
    <section className="pl-bubs" aria-label="The postings" data-market-bubbles="">
      {pairs.map((p, i) => <div key={i} className="pl-bubs__row">{p.map((r) => <Bubble key={r.id} row={r} onOpen={onOpen} actions={actionsFor?.(r)}/>)}</div>)}
    </section>
  );
}
