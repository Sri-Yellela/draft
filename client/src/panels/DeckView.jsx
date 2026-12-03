// ⛔ 47t (WORKLOG 47t, open item 5: "DeckView's unmounted default panel — needs a tested pass, then delete"): the deck panel
// itself is DELETED — mounted nowhere since the deck left the market. What stays are its card pieces (the faces, the
// fan card, the still deck the F5 fixtures draw — plate/fixtures.jsx PlateDeckStill). The notes below describe the
// deck as it was; its decisions live on in lib/jobDecisions.js and the opening sheet.
// ── Today — the deck (UI steps 3c + 4; the fan, queue 27; the deal and the end, queue 28) ─────
//
// docs/UI_REDESIGN.md §3–§4 and docs/BRAND_OUTLAY_AND_MOTION.md §"THE DECK — DECIDED 2026-09-30".
// One job at a time; position is the fit signal; nothing here submits.
//
//   Draft  (D, →, swipe right)  POST /api/apply/runs { surface:"deck" }, NO approvalMode — the job is
//                               previewed and parked for review. The route refuses approvalMode from
//                               this surface, so the deck physically cannot ask for no review.
//   Pass   (X, ←, swipe left)   PATCH /api/jobs/interact { disliked:true } — saved; never re-dealt
//   Save   (S, button only)     PATCH /api/jobs/interact { starred:true }
//   Undo   (U, the toast)       abort the run job / interact false
//
// THE FAN (lib/fanGeometry.js holds every number). The dealt cards sit on a shallow arc, pulled
// back; the FRONT card is face-up, square-on and full size, the rest face-down. Scroll over the
// stack rotates it (the page does not move), a card reaching the front FLIPS face-up, and clicking
// the front card EXPANDS IT IN PLACE — the expansion is the detail, so there is no detail view to
// route to and the element never changes identity.
//
// ⛔ Scroll capture is an accessibility cost, paid back in full: J/K and ↑/↓ do exactly what the
// wheel does, ‹ › buttons do it for touch and pointer, Enter expands, Esc collapses. The wheel is
// only captured when a rotation is POSSIBLE — at either end, and while expanded, the page scrolls.
// ⭐ D168 (owner 11-06, concept B): THE WHEEL HAS ONE JOB — over the deck it turns it, one flick one card, and it never
// opens or folds anything; elsewhere (and while a posting is open) it scrolls the page. A press or Enter opens.
// ⛔ Layering by named tier (zLayers.js): --z-fan < --z-content < --z-nav. The fan passes behind the
// header and the action row; only the face-up card rises into the content layer.
// ⛔ No animation gates input (lib/deckState.js): an action commits at once and the fly-out plays on
// the leaving element. ⛔ Every motion honours prefers-reduced-motion — from ONE MotionConfig, so a
// new transition cannot forget it. ⛔ Colours are tokens only; the card shows a band and never a number.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, PresenceContext, motion, useMotionValue, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { C } from "../styles/colorTokens.js";
import { Z } from "../styles/zLayers.js";
import { glass } from "../styles/glass.js";
import { ATS_BAND } from "../../../shared/atsBands.js";
import { AtsBandCard, fromDeckReport } from "../components/AtsReport.jsx";
import PostingPanel from "../components/PostingPanel.jsx";
import CompanyLogo from "../components/CompanyLogo.jsx";
import { companyPath } from "../lib/companySlug.js";   // D179: the company name opens its page
import CardBack, { CardBackDefs } from "../components/CardBack.jsx";
import { CHROME_HEIGHT_VAR } from "../hooks/useChromeHeight.js";
import { jobDetailHref } from "../lib/jobUrl.js";
import { TITLE_ATTR } from "../lib/viewTransitions.js";
import { DECISIONS } from "../lib/deckState.js";
import { HOME_CARD, HOME_FAN, fanTransform } from "../lib/fanGeometry.js";
import { postingClick } from "../lib/openPosting.js";
import { cardFacts } from "../lib/deckCardFacts.js";
import { shape, ts, TYPE_SCALE_VAR } from "../themes/shapes.js";
import MarketCardFace from "../plate/MarketCardFace.jsx";   // ⭐ D196 P1: the face in plates (off until the owner's ok)
import { deckPagePosition } from "../plate/marketPlate.js";
import { plateTicketSize, plateFanTransform } from "../plate/deckGeometry.js";   // ⭐ D196 FIX-2: the board's ticket size and backs   // D180 P2: Send to a connection

const SWIPE_COMMIT_PX = 80;          // the same commit distance as Android's SOFT_OFFSET
// ⛔ 47j w1-market r2: the deck's inline key style (kbd) is gone — the plate's .pl-kbd draws every key.
const isInteractive = (el) => !!el?.closest?.("a,button,input,textarea,select,[role=button]");

// ⭐ D145: raised neutral buttons, Draft in the accent with its glow; no key hints on them (the keys stay, said by
// aria-keyshortcuts and the "?" legend).
export function ActionButton({ label, onClick, primary, disabled, ariaKeys, compact }) {
  const [hov, setHov] = useState(false);
  const base = primary
    ? { background: hov ? C.ACCENT_HOVER : C.ACCENT, color: C.ON_ACCENT, border: "none", boxShadow: C.DEPTH_ACCENT }
    : { background: C.SURFACE_2, color: C.INK, border: "none", boxShadow: hov ? C.DEPTH_HOVER : C.DEPTH_REST };
  return (
    <motion.button type="button" onClick={onClick} disabled={disabled} aria-keyshortcuts={ariaKeys} data-deck-action={label.toLowerCase()}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} whileTap={{ scale: 0.96 }}
      style={{ ...base, flex: primary ? 1.4 : 1, minHeight: compact ? 48 : 54, borderRadius: shape("RADIUS_CONTROL"), fontSize: ts(15.5), fontWeight: 600,
               fontFamily: shape("FONT_UI"), display: "flex", alignItems: "center", justifyContent: "center", cursor: disabled ? "default" : "pointer",
               opacity: disabled ? 0.5 : 1 }}>
      {label}
    </motion.button>
  );
}

// ⭐ D156 (1b) · ‹ › — turn Home's fan one card back or on (a depth box, D60: never a capsule). ⭐ (1c): the keys that do
// the same are J / K and ↓ / ↑ — the arrows ← → decide (X / D), as the deck always had them.
// ⛔ 47j R2: the classic market's 34 px ‹ › (its own body) is deleted — the plate's squares are the deck's only ones.
function FlipButton({ dir, disabled, onFlip }) {
  return (   // ⭐ D196 FIX-4: the board's 44 px square, 1.5 px ink, 3 px hard shadow, a line chevron
    <button type="button" className="pl-deckpos__btn" data-deck-flip={dir > 0 ? "next" : "prev"} disabled={disabled}
      aria-label={dir > 0 ? "Next opening" : "Previous opening"} aria-keyshortcuts={dir > 0 ? "J ArrowDown" : "K ArrowUp"} onClick={() => onFlip(dir)}>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d={dir > 0 ? "M9 6l6 6-6 6" : "M15 6l-6 6 6 6"}/></svg>
    </button>
  );
}

// ── the expansion (A40) ──────────────────────────────────────────────────────────────────────────────────────
// The posting stays INSIDE the card, growing downward (grid-row 0fr ↔ 1fr on ONE clock, --deck-t / --deck-ease, set
// once on the deck's root, no stagger). ⭐ D152 (8) (b): the report beside the card (A40's two equal panels) and the
// phone's sheet are DELETED — the deck lives only on Home, where the match opens in the board's posting, under its
// facts (option A, docs/sketches/ats-options.html) — since 47m, the opening sheet's section 02 (matchSheetHref, D199 C7).
const ON_THE_CLOCK = "var(--deck-t) var(--deck-ease)";
// `inert` as an attribute — React 18 has no boolean prop for it. Hidden content takes no focus and no clicks.
const inertIf = (hidden) => (hidden ? { inert: "", "aria-hidden": true } : null);

// ⭐ THE TRIAL'S MATCH (11-01: a number in a ring, green and grey marks) is REPLACED by D145's match at the card's top
// right — the number over "résumé match", the same stored score (lib/deckCardFacts.js); the skills are in "Why this job".

// D32 · THE POSTING HALF OF THE INK PAIR (components/PostingPanel.jsx): the masthead's kicker and deck
// strip, then the employer's own description, formatted plainly. The card's heading above IS the title,
// so the masthead does not print it twice. The Experience cell tints from the frozen report's judgement.
function CardPosting({ card }) {
  const experience = card.report ? fromDeckReport(card.report).experience : null;
  return (
    <PostingPanel job={card.job} experience={experience} showTitle={false}>
      The posting's text is not stored. Open it at the source.
    </PostingPanel>
  );
}

// D32 · THE PHONE'S ANSWER: the sticky score column COLLAPSES ABOVE THE POSTING — its header only (band ·
// "you cover 9 of 12" · the three-segment bar), with the way into the full report (D152 (8): the board's posting).
function CollapsedScore({ card, onOpen }) {
  if (!card.report) return null;
  return (
    <div data-pair-collapsed style={{ marginBottom: 14 }}>
      <AtsBandCard report={fromDeckReport(card.report)} band={card.report.scorable ? card.band : ATS_BAND.NOT_ENOUGH_SIGNAL} compact />
      <button type="button" onClick={onOpen}
        style={{ marginTop: 8, padding: 0, background: "transparent", border: "none", cursor: "pointer",
                 fontSize: ts(13), fontWeight: 700, color: C.ACCENT_INK }}>
        The full report ↑
      </button>
    </div>
  );
}

function PostingLinks({ job, onReport }) {
  return (
    <div style={{ display: "flex", gap: 18, marginTop: 16, flexWrap: "wrap", fontSize: ts(13.5), fontWeight: 700 }}>
      {(job.applyUrl || job.url) && <a href={job.applyUrl || job.url} target="_blank" rel="noreferrer" onClick={(e) => postingClick(job, e)} style={{ color: C.ACCENT_INK }}>The posting ↗</a>}
      <Link to={jobDetailHref(job.id)} onClick={onReport} style={{ color: C.ACCENT_INK }}>Full report on the board →</Link>
    </div>
  );
}

// The deck's frozen report (services/dailyDraft.js deckReport — every section, no number) is converted
// to the report shape by fromDeckReport, which lives WITH the one report implementation
// (components/AtsReport.jsx, A52) — so the deck draws THE SAME report rather than a second one, and no
// file but that one knows a report's field names.

// ⛔ The label is "Collapse". One word — not "click to collapse", not "fold the card".
function CollapseButton({ onCollapse, controls }) {
  const [hov, setHov] = useState(false);
  return (
    <button type="button" className="dbx-depth" onClick={onCollapse} aria-expanded="true" aria-controls={controls} aria-keyshortcuts="Escape"
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      // The opaque menu surface: it rides over the posting's text as the reader scrolls.
      style={{ ...glass({ hover: hov, radius: 10 }), backgroundImage: "none", backgroundColor: C.SURFACE_MENU,
               padding: "7px 14px", fontSize: ts(13), fontWeight: 800, color: C.INK, cursor: "pointer" }}>
      Collapse
    </button>
  );
}

// ── the face-up side ─────────────────────────────────────────────────────────────────────────
// ⭐ D145 STEP 3 (owner 11-03, declutter-v7 — docs/sketches/declutter-v7.html). THREE depths:
//   collapsed  the company + location, the résumé match at the top right, the title, ONE info row (salary · type · mode)
//   hover      at most two soft facts and "Why this job? ↓" (pointer over the card, or focus inside it)
//   why        scroll down on the card, or press "Why this job?" — the résumé against the job and the posting's stat
//              cards in the "one screen at a time" type; scroll up at the top of the page folds it
// and the FULL POSTING stays one press away ("The full posting ↓" — the old expansion, unchanged, with the report beside
// it on a wide screen). What each depth says is lib/deckCardFacts.js — one function, nothing said twice.
// ⛔ No coloured labels or boxes on the card (the old band mark, the ring, the green chips); never "ATS".
// ⭐ D179 (45l): exported for the signed-out /jobs deck (pages/jobs/PublicBoardPage.jsx) — the same card, no decisions.
export function CardFace({ card, headingRef, isFront, expanded, why, onWhy, onExpand, onCollapse, onReport, onSignal, orientation }) {
  const { job } = card;
  const facts = cardFacts(card);
  const titleId = `deck-title-${job.id}`;
  const vertical = orientation === "vertical";
  const open = isFront && expanded;
  const deep = isFront && (why || expanded);
  const [hover, setHover] = useState(false);
  const soft = isFront && (hover || deep);
  return (
    <div data-deck-face="" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHover(false); }}
      // ⭐ D149: declutter-v7.html's card at BOTH widths — 30 / 30 / 26 padding, a 52 px bubble, the 42 px title, a 26 px
      // gap in the info row (the sketch has no phone rule for them; the app used to shrink each on a phone).
      // (Home's card face is HomeCardFace, below — D156.)
      style={{ padding: "30px 30px 26px", fontFamily: shape("FONT_UI") }}>
      {/* ⭐ COLLAPSE AT THE TOP TOO (A39), and STICKY — the bottom one is a whole posting away. */}
      {open && (
        <div data-deck-collapse-top style={{ position: "sticky", top: `calc(var(${CHROME_HEIGHT_VAR}, 74px) + 10px)`, height: 0 }}>
          <div style={{ display: "flex", justifyContent: "flex-end", transform: vertical ? "translate(8px, -10px)" : "translate(12px, -14px)" }}>
            <CollapseButton onCollapse={onCollapse} controls="deck-detail" />
          </div>
        </div>
      )}
      <div data-deck-head="" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 14, paddingRight: open ? 104 : 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
          <CompanyLogo company={job.company} iconUrl={job.companyIconUrl} size={52} radius={16} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: ts(17), fontWeight: 600, color: C.INK, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{/* D179: the name opens the company's page */}{companyPath(job.company) ? <Link to={companyPath(job.company)} onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}
              data-company-link="" style={{ color: "inherit", textDecoration: "none" }}>{job.company}</Link> : job.company}</div>
            {/* ⛔ LOCATION ONLY — "posted … ago" lives in the stats (D145). */}
            {job.location && <div data-deck-location="" style={{ fontSize: ts(14), color: C.INK_MUTED, marginTop: 1 }}>{job.location}</div>}
          </div>
        </div>
        {/* ⭐ THE MATCH, at the top right — "86%" (or the band's word when the card carries no number, G5) over
            "résumé match". It is the way into the full report (D152 (8): the board's posting, its match open);
            data-deck-signal-row keeps the guided tour's match step pointing at it. */}
        {facts.match && (
          <button type="button" data-deck-signal-row="" data-deck-signal="" data-deck-match={facts.match.numeric ? "number" : "band"}
            {...(facts.match.numeric ? { "data-deck-score": parseInt(facts.match.value, 10) } : null)}
            onClick={isFront ? (e) => { e.stopPropagation(); onSignal?.(); } : undefined}
            aria-label={`${facts.match.value} résumé match — open the full report`}
            style={{ flex: "none", textAlign: "right", background: "transparent", border: "none", padding: 0, cursor: isFront ? "pointer" : "default", color: "inherit", fontFamily: "inherit" }}>
            <div style={{ color: C.ACCENT_INK, fontSize: ts(facts.match.numeric ? 34 : 24), fontWeight: 500, letterSpacing: "-0.03em", lineHeight: 1 }}>{facts.match.value}</div>
            <div style={{ color: C.INK_MUTED, fontSize: ts(13), marginTop: 4 }}>{facts.match.word}</div>
          </button>
        )}
      </div>

      <h2 id={titleId} ref={isFront ? headingRef : undefined} tabIndex={-1} {...(isFront ? { [TITLE_ATTR]: job.id } : null)}
        // ⭐ The shared element (queue 29): this heading IS the job's title on the board's detail and
        // on the review queue's line — one name, so a navigation moves it instead of cutting.
        style={{ fontFamily: "var(--font-display)", fontWeight: 400, lineHeight: 1.04, letterSpacing: "-0.01em", color: C.INK,
                 fontSize: `calc(42px * var(${TYPE_SCALE_VAR}, 1))`,
                 margin: "16px 0 12px", outline: "none",
                 ...(deep ? null : { display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }) }}>
        {job.title}
      </h2>

      {/* ⭐ ONE minimal info row: each a white value (D182: no label under it — the value says what it is). */}
      {facts.info.length > 0 && (
        <div data-deck-info="" style={{ display: "flex", gap: 26, flexWrap: "wrap", margin: "4px 0 2px" }}>
          {facts.info.map((f) => (
            <div key={f.key} data-deck-info-item={f.key}>
              <b style={{ display: "block", fontWeight: 500, fontSize: ts(18), letterSpacing: "-0.01em", color: C.INK }}>{f.value}</b>
            </div>
          ))}
        </div>
      )}

      {/* ⭐ D179 (owner 11-07): "Works with" — the team's stack, from the posting's own text (useful, new: D182 keeps it). */}
      {job.worksWith?.length > 0 && (
        <div data-works-with="" style={{ color: C.INK_MUTED, fontSize: ts(13), margin: "8px 0 0" }}>Works with {job.worksWith.join(", ")}</div>
      )}

      {card.error && (
        <div role="alert" style={{ background: C.DANGER_QUIET, color: C.DANGER, padding: "10px 14px", borderRadius: 12,
                                   fontSize: ts(13.5), fontWeight: 600, margin: "14px 0 0" }}>
          {card.error}
        </div>
      )}

      {/* HOVER: at most two soft facts, then "Why this job?" — on the expansion's clock. */}
      {isFront && (
        <div data-deck-soft="" style={{ display: "grid", gridTemplateRows: soft ? "1fr" : "0fr", opacity: soft ? 1 : 0,
                                        transition: `grid-template-rows ${ON_THE_CLOCK}, opacity ${ON_THE_CLOCK}` }}>
          <div style={{ minHeight: 0, overflow: "hidden" }}>
            {facts.chips.length > 0 && (
              <div data-deck-chips="" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
                {facts.chips.map((c) => <span key={c} style={{ fontSize: ts(13.5), color: C.INK_MUTED, background: C.SURFACE_2, borderRadius: 10, padding: "5px 11px" }}>{c}</span>)}
              </div>
            )}
            <button type="button" data-deck-why-button="" aria-expanded={!!why} aria-controls="deck-why"
              onClick={(e) => { e.stopPropagation(); onWhy?.(!why); }}
              style={{ marginTop: 16, padding: 0, background: "transparent", border: "none", cursor: "pointer", color: C.ACCENT_INK,
                       fontSize: ts(14), fontWeight: 600, fontFamily: "inherit" }}>
              {why ? "Fold it away ↑" : "Why this job? ↓"}
            </button>
          </div>
        </div>
      )}

      {/* ⭐ WHY THIS JOB — version A's type and stat cards (the sketch's "one screen at a time"). */}
      {isFront && (
        <div data-deck-why-row="" style={{ display: "grid", gridTemplateRows: deep ? "1fr" : "0fr", transition: `grid-template-rows ${ON_THE_CLOCK}` }}>
          <section id="deck-why" aria-label="Why this job" data-deck-why="" style={{ minHeight: 0, overflow: "hidden" }} {...inertIf(!deep)}>
            <div style={{ marginTop: 24, paddingTop: 26, borderTop: `1px solid ${C.BORDER}` }}>
              {facts.why.headline && (
                <>
                  <p style={WHY.eyebrow}>Your résumé against this job</p>
                  <h3 data-deck-why-headline="" style={{ ...WHY.headline, fontSize: vertical ? ts(36) : ts(46) }}>{facts.why.headline}</h3>
                  {(facts.why.matched.length + facts.why.missing.length) > 0 && (
                    <div data-deck-why-chips="" style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: facts.why.lead ? 16 : 24 }}>
                      {facts.why.matched.map((t) => <span key={`m-${t}`} data-chip="matched" style={{ ...WHY.chip, color: C.INK, borderColor: C.ACCENT_INK }}>{t}</span>)}
                      {facts.why.missing.map((t) => <span key={`x-${t}`} data-chip="missing" style={WHY.chip}>{t}</span>)}
                    </div>
                  )}
                  {facts.why.lead && <p style={{ ...WHY.lead, fontSize: vertical ? ts(17) : ts(19) }}>{facts.why.lead}</p>}
                </>
              )}
              {facts.stats.length > 0 && (
                <>
                  <p style={WHY.eyebrow}>From the posting</p>
                  <div data-deck-why-stats="" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, margin: "6px 0 20px" }}>
                    {facts.stats.map((st) => (
                      <div key={st.key} data-deck-stat={st.key} style={{ background: C.SURFACE_2, borderRadius: shape("RADIUS_CONTROL"), padding: 20, minWidth: 0 }}>
                        <div style={{ fontSize: ts(34), fontWeight: 500, color: C.ACCENT_INK, letterSpacing: "-0.03em", lineHeight: 1.1, overflowWrap: "anywhere" }}>{st.value}</div>
                        <div style={{ color: C.INK_MUTED, fontSize: ts(14), marginTop: 4 }}>{st.line}</div>
                      </div>
                    ))}
                  </div>
                </>
              )}
              <div style={{ display: "flex", gap: 18, flexWrap: "wrap", fontSize: ts(14), fontWeight: 600 }}>
                <button type="button" onClick={(e) => { e.stopPropagation(); if (expanded) onCollapse(); else onExpand(); }}
                  aria-expanded={!!expanded} aria-controls="deck-detail" data-deck-full-posting="" style={WHY.link}>
                  {expanded ? "Hide the posting ↑" : "The full posting ↓"}
                </button>
                <button type="button" onClick={(e) => { e.stopPropagation(); onSignal?.(); }} style={WHY.link}>The full report</button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* THE FULL POSTING — the old expansion, one press away. The same element, grown. */}
      {isFront && (
        <div data-deck-posting-row style={{ display: "grid", gridTemplateRows: open ? "1fr" : "0fr", transition: `grid-template-rows ${ON_THE_CLOCK}` }}>
          <section id="deck-detail" aria-label="The posting" style={{ minHeight: 0, overflow: "hidden" }} {...inertIf(!open)}>
            <div style={{ marginTop: 18, paddingTop: 20, borderTop: `1px solid ${C.BORDER}` }}>
              <CollapsedScore card={card} onOpen={isFront ? onSignal : undefined} />
              <CardPosting card={card} />
              <PostingLinks job={job} onReport={onReport} />
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

// ⭐ D156 (1c) · HOME'S FOLDED CARD (home-sketch.html's .sum — owner 11-05: "use the space on the card wisely, no need to cram
// content and leave space"). A FIXED box — 600 × 372 landscape at ≥ 1440 px, 300 × 420 (5 : 7) narrower, 250 × 350 on a
// phone — and nothing scrolls inside it. The company, location and match; the title, clamped to three lines and CENTRED in
// its column (margin: auto); the info row (known values only); the stats from the old expanded card (lib/deckCardFacts.js
// homeStats — skills matched · experience · level · since posted · sponsorship, at most four) as a 2 × 2 grid, and on the
// landscape card filling the right column as larger cells (22 px values); and "Open the posting", which turns the card
// into the long post IN PLACE (no reason line, no "Why this job", no separate posting panel — D156 (1c)).
const SR_ONLY = { position: "absolute", width: 1, height: 1, margin: -1, padding: 0, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap", border: 0 };
function HomeCardFace({ card, headingRef, isFront, onSignal, onOpenPost, size, landscape, bare = false }) {   // 46v: bare = no match corner (the landing)
  const { job } = card;
  const facts = cardFacts(card);
  const titleId = `deck-title-${job.id}`;
  const small = size.width < 280;   // the phone's card
  const pad = landscape ? 26 : small ? 16 : 22;
  const head = (
    <div data-deck-head="" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 10 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
        <CompanyLogo company={job.company} iconUrl={job.companyIconUrl} size={small ? 36 : 42} radius={small ? 11 : 13} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: ts(small ? 14 : 15), fontWeight: 600, color: C.INK, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{companyPath(job.company) ? <Link to={companyPath(job.company)} onClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}
              data-company-link="" style={{ color: "inherit", textDecoration: "none" }}>{job.company}</Link> : job.company}</div>
          {job.location && <div data-deck-location="" style={{ fontSize: ts(small ? 12 : 13), color: C.INK_MUTED, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{job.location}</div>}
        </div>
      </div>
      {facts.match && !bare && (
        <button type="button" data-deck-signal-row="" data-deck-signal="" data-deck-match={facts.match.numeric ? "number" : "band"}
          {...(facts.match.numeric ? { "data-deck-score": parseInt(facts.match.value, 10) } : null)}
          onClick={isFront ? (e) => { e.stopPropagation(); onSignal?.(); } : undefined}
          aria-label={`${facts.match.value} résumé match — open the full report`}
          style={{ flex: "none", textAlign: "right", background: "transparent", border: "none", padding: 0, cursor: isFront ? "pointer" : "default", color: "inherit", fontFamily: "inherit" }}>
          <div style={{ color: C.ACCENT_INK, fontSize: ts(small ? 24 : 28), fontWeight: 500, letterSpacing: "-0.03em", lineHeight: 1 }}>{facts.match.value}</div>
          <div style={{ color: C.INK_MUTED, fontSize: ts(11.5) }}>match</div>
        </button>
      )}
    </div>
  );
  const title = (
    <h2 id={titleId} ref={isFront ? headingRef : undefined} tabIndex={-1} {...(isFront ? { [TITLE_ATTR]: job.id } : null)} data-deck-title-line=""
      style={{ fontFamily: "var(--font-display)", fontWeight: 400, lineHeight: 1.08, letterSpacing: "-0.01em", color: C.INK,
               fontSize: `calc(${landscape ? 34 : small ? 22 : 26}px * var(${TYPE_SCALE_VAR}, 1))`,
               // ⭐ centred in the room between the head and the info row — the space used, not left as an empty half.
               margin: "auto 0", outline: "none",
               display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
      {job.title}
    </h2>
  );
  // ⭐ D179: "Works with" under the info row (the team's stack, from the posting's own text).
  const worksWith = job.worksWith?.length > 0 && (
    <div data-works-with="" style={{ color: C.INK_MUTED, fontSize: ts(12), whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
      Works with {job.worksWith.join(", ")}</div>
  );
  const infoRow = facts.info.length > 0 && (
    <div data-deck-info="" style={{ display: "flex", gap: small ? 12 : 16, flexWrap: "wrap", overflow: "hidden", maxHeight: small ? 40 : 44 }}>
      {facts.info.map((f) => (
        <div key={f.key} data-deck-info-item={f.key} style={{ flex: "none", minWidth: 0 }}>
          <b style={{ display: "block", fontWeight: 500, fontSize: ts(small ? 13 : 14.5), letterSpacing: "-0.01em", color: C.INK, whiteSpace: "nowrap" }}>{f.value}</b>
        </div>
      ))}
    </div>
  );
  const info = (infoRow || worksWith) ? <>{infoRow}{worksWith}</> : false;
  const stats = facts.homeStats.length > 0 && (
    <dl data-deck-stats="" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, margin: 0,
                                    ...(landscape ? { flex: 1, gridAutoRows: "1fr" } : null) }}>
      {facts.homeStats.map((st) => (
        <div key={st.key} data-deck-stat={st.key} style={{ position: "relative", display: "flex", flexDirection: "column-reverse", justifyContent: "center", background: C.SURFACE_2, borderRadius: 14,
                                                            padding: landscape ? "12px 14px" : small ? "8px 10px" : "10px 12px", minWidth: 0 }}>
          <dt style={st.labelHidden ? SR_ONLY : { margin: 0, fontSize: ts(11.5), color: C.INK_MUTED, lineHeight: 1.3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{st.label}</dt>
          <dd style={{ margin: 0, fontSize: ts(landscape ? 22 : small ? 15 : 17), fontWeight: 500, color: C.ACCENT_INK, letterSpacing: "-0.02em", lineHeight: 1.2,
                       whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{st.value}</dd>
        </div>
      ))}
    </dl>
  );
  const open = (
    <button type="button" data-deck-open-posting="" tabIndex={isFront ? undefined : -1} aria-keyshortcuts="Enter"
      onClick={(e) => { e.stopPropagation(); onOpenPost?.(); }}
      style={{ alignSelf: "flex-start", background: "transparent", border: "none", padding: 0, cursor: "pointer", color: C.ACCENT_INK,
               fontSize: ts(13.5), fontWeight: 600, fontFamily: "inherit" }}>
      Open the posting
    </button>
  );
  return (
    <div data-deck-face="" data-deck-home-face={landscape ? "landscape" : "portrait"}
      style={{ boxSizing: "border-box", height: size.height, overflow: "hidden", padding: pad, fontFamily: shape("FONT_UI"),
               display: "flex", flexDirection: landscape ? "row" : "column", gap: landscape ? 24 : small ? 10 : 14 }}>
      <div data-deck-home-left="" style={{ flex: landscape ? 1.15 : 1, minWidth: 0, minHeight: 0, display: "flex", flexDirection: "column", gap: small ? 8 : 10 }}>
        {head}{title}{info}
      </div>
      <div data-deck-home-right="" style={{ flex: landscape ? 1 : "none", minWidth: 0, display: "flex", flexDirection: "column", gap: 10,
                                            justifyContent: landscape ? "space-between" : undefined }}>
        {stats}{open}
      </div>
    </div>
  );
}

/**
 * ⭐ 46v (owner 11-18, the landing: "use the same card as we use inside the site … remove text on it like the ats match")
 * · HOME'S CARD, STILL — the deck's own frame and face (FanCard's home article: opaque glass, radius 26, SHADOW_GLASS, no
 * rim) for a page that shows cards without dealing them. A card with no score and no band shows no match (cardFacts).
 * `onOpenPost` is what its "Open the posting" does there. The back is the deck's CardBack. Nothing here decides a card.
 */
export function HomeCardStill({ card, size = HOME_CARD, onOpenPost = null, ...data }) {
  return (
    <article data-deck-card-still="" {...data}
      style={{ position: "relative", width: size.width, height: size.height, borderRadius: 26, overflow: "hidden",
               ...glass({ radius: 26 }), backgroundColor: C.SURFACE_SOLID, backdropFilter: "none", WebkitBackdropFilter: "none",
               border: "none", boxShadow: C.SHADOW_GLASS }}>
      <HomeCardFace card={card} bare isFront={false} onOpenPost={onOpenPost} size={size} landscape={false} />
    </article>
  );
}
export function HomeCardBackStill({ job, size = HOME_CARD }) {
  return (
    <div aria-hidden="true" data-deck-back-still="" style={{ width: size.width, height: size.height, borderRadius: 26, overflow: "hidden", boxShadow: C.SHADOW_GLASS }}>
      <CardBack company={job?.company} iconUrl={job?.companyIconUrl} radius={26} />
    </div>
  );
}
export { CardBackDefs };

// The expanded card's type — version A's (the D145 row: the accent eyebrow 14, the large tight headline 46 / 500 /
// −0.035 em (36 on phones), the lead in body grey 19, the stat cards' value 34 in the accent).
const WHY = {
  eyebrow: { color: C.ACCENT_INK, fontSize: ts(14), margin: "0 0 10px" },
  headline: { fontWeight: 500, lineHeight: 1.03, letterSpacing: "-0.035em", margin: "0 0 14px", color: C.INK, fontFamily: shape("FONT_UI") },
  lead: { color: C.INK_MUTED, margin: "0 0 26px", maxWidth: "34ch" },
  chip: { fontSize: ts(13), border: `1px solid ${C.BORDER}`, borderRadius: 9, padding: "3px 9px", color: C.INK_MUTED },
  link: { padding: 0, background: "transparent", border: "none", cursor: "pointer", color: C.ACCENT_INK, fontWeight: 600, fontSize: "inherit", fontFamily: "inherit" },
};

// ── one card in the fan ─────────────────────────────────────────────────────────────────────
// Four layers, each owning one motion so none fights another:
//   arrival  — framer: the once-a-day deal in, and the exit when a card is decided (rare, short)
//   position — CSS: where on the arc. A transition of transform and opacity only
//   drag     — framer: the front card's swipe, following the finger and tilting
//   flip     — CSS: rotateY — face-up at the front, face-down everywhere else
//
// ⛔ WHY ROTATION AND FLIP ARE CSS, NOT framer (measured, queue 27): framer animates x/y/rotate/scale
// in JavaScript, per card, per frame. On a CPU throttled to a mid-tier phone (4×, production build)
// that dropped 13–26% of frames past 25 ms while the fan turned; removing the logos, the filter, the
// shadows or the 3D changed nothing, and showing fewer cards did. A CSS transition of transform and
// opacity runs on the COMPOSITOR thread, so a busy main thread cannot stall it. See the SESSION LOG.
const POSITION_EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const FLIP_EASE = "cubic-bezier(0.34, 1.32, 0.5, 1)";   // a touch of overshoot: the card settles face-up

function FanCard({ entry, orientation, geometry, size, expanded, dimmed, dealing, appear, dealRank, dealTotal, reduced, home = false, landscape = false,
                   plate = false, onSend,
                   onDecide, onExpand, onCollapse, onReport, onSignal, onGoto, onOpenPost, headingRef, faceRef, why = false, onWhy }) {
  const { card, offset } = entry;
  const isFront = offset === 0;
  // The arc's position. Opening a card does not move it here: the fan lives in the card's grid column,
  // and that column is what moves (A40) — so the arc rides right on the expansion's own clock.
  // ⭐ D196 FIX-2: the market's backs are the board's poses (plate/deckGeometry.js). ⛔ 47j R2: the classic Home fan
  // (homeFanTransform, about the card's lower-left corner) is deleted with the classic market.
  const t = plate ? plateFanTransform(offset) : fanTransform(offset, orientation, geometry);
  const x = useMotionValue(0);
  const tilt = useTransform(x, [-320, 0, 320], [-10, 0, 10]);
  const draftStamp = useTransform(x, [20, SWIPE_COMMIT_PX + 40], [0, 1]);
  const passStamp = useTransform(x, [-SWIPE_COMMIT_PX - 40, -20], [1, 0]);
  const dragged = useRef(false);
  const showFace = Math.abs(offset) <= 1;   // only a card that is, or is about to be, face-up needs one
  const plateFace = plate;   // ⭐ D196 P1: the plate face; FIX-2: the same frame, backs and flip, at the board's size and poses
  const stamp = { position: "absolute", top: 28, right: 26, padding: "6px 14px", borderRadius: 10, fontWeight: 900, fontSize: ts(22),
                  letterSpacing: "0.12em", border: "3px solid", pointerEvents: "none" };
  // The deal arrives from the pivot's side, face-down, one card at a time; the front turns over last.
  const from = orientation === "horizontal" ? { x: 520, y: 40, rotate: 18 } : { x: 60, y: 520, rotate: 14 };
  const dealDelay = dealing ? 0.08 * dealRank : 0;
  const [held, setHeld] = useState(dealing && isFront && !reduced);
  useEffect(() => {
    if (!held) return;
    const id = setTimeout(() => setHeld(false), (0.08 * dealTotal + 0.25) * 1000);
    return () => clearTimeout(id);
  }, [held, dealTotal]);
  const faceUp = isFront && !held;
  const opacity = t.shown ? t.opacity * (dimmed && !isFront ? 0.35 : 1) : 0;

  return (
    <motion.div data-fan-offset={offset} data-face={faceUp ? "up" : "down"}
      // deal: from the pivot side · first paint of a non-deal visit: already in place · later (an
      // undo, a refusal): fades back into its slot.
      initial={dealing ? { ...from, scale: geometry.zoom, opacity: 0 } : appear ? { opacity: 0 } : false}
      animate={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
      exit="leave"
      variants={{ leave: (d) => d?.variant || { opacity: 0 } }}
      transition={{ type: "spring", stiffness: 260, damping: 32, delay: dealDelay }}
      onClick={!isFront && t.shown ? () => onGoto(entry.i) : undefined}
      // D152 (2): on Home the card sits at the column's left, the fan's room to its right.
      style={{ position: "absolute", top: 0, left: home ? 0 : "50%", width: size.width, marginLeft: home ? 0 : -size.width / 2,
               // Layer by TIER: the face-up card is content; the fan sits under it, nearer cards above farther.
               zIndex: isFront ? Z.CONTENT : Z.FAN - t.depth,
               pointerEvents: t.shown ? "auto" : "none", cursor: isFront ? "default" : "pointer" }}>
      {/* ⭐ A238 (47h): the card leaves on ITS OWN exit. Without this, the front card's drag element (framer's drag feature
          mounts MeasureLayout, which calls usePresence()) registered with the card's AnimatePresence child and never said
          "safe to remove", so every decided card stayed mounted at offset 0, invisible, pointer-events auto (measured on the
          built client: the leave animation completed, AnimatePresence's onExitComplete never fired). Nothing inside the card
          plays an exit of its own, so the nested motion elements are cut off from the card's presence. */}
      <PresenceContext.Provider value={null}>
      <div data-fan-position style={{
          transform: `translate3d(${t.x}px, ${t.y}px, 0) rotate(${t.rotate}deg) scale(${t.scale})`, opacity, transformOrigin: t.origin,
          transition: reduced ? "none" : `transform 460ms ${POSITION_EASE}, opacity 320ms ease`, willChange: "transform, opacity" }}>
        {/* ⛔ SWIPE IS DISABLED WHEN THE CARD IS EXPANDED (A40, decided 10-01). Collapsed is triage —
            swipe freely; expanded is reading — buttons only. A long posting means heavy vertical
            scrolling, thumbs drift, and a Pass is final: removing the gesture beats tuning a threshold. */}
        <motion.div
          drag={isFront && !expanded ? "x" : false} dragSnapToOrigin dragElastic={0.6}
          onDragStart={() => { dragged.current = true; }}
          onDragEnd={(_, info) => {
            setTimeout(() => { dragged.current = false; }, 0);
            if (info.offset.x > SWIPE_COMMIT_PX) onDecide(DECISIONS.DRAFTED);
            else if (info.offset.x < -SWIPE_COMMIT_PX) onDecide(DECISIONS.PASSED);
          }}
          style={{ x, rotate: tilt, touchAction: "pan-y", cursor: isFront && !expanded ? "grab" : undefined,
                   userSelect: expanded ? "text" : "none" }}>
          <div data-flip
            // ⭐ THE FLIP: a card reaching the front turns face-up as it arrives.
            // D196 FIX-2: the plate front is the face's own height (nothing cut); a back is the board's sheet, 12 px shorter.
            style={{ position: "relative", transformStyle: "preserve-3d", ...(plate
                       ? { height: isFront ? "auto" : Math.max(0, size.height - 12), width: isFront ? undefined : size.width + (t.dw || 0) }
                       : { minHeight: size.height, height: isFront && !home ? "auto" : size.height }),
                     transform: `perspective(1800px) rotateY(${faceUp ? 0 : 180}deg)`,
                     transition: reduced ? "none" : `transform 520ms ${FLIP_EASE} 40ms` }}>
            <article ref={isFront ? faceRef : undefined} aria-labelledby={`deck-title-${card.job.id}`} aria-hidden={!isFront}
              className={plate ? "plate pl-deckticket" : undefined}
              // ⭐ D156 (1c): a press on Home's front card opens it into the long post (the deck's press opened "Why this job").
              onClick={isFront && !expanded && !why ? (e) => { if (!dragged.current && !isInteractive(e.target)) { if (home) onOpenPost?.(); else onWhy?.(true); } } : undefined}
              // D152 (2): Home's card corner is the sketch's 26. ⭐ D156 (1b): and its box is FIXED — nothing grows or scrolls in it.
              style={plate ? { position: "relative", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transition: "none", transform: "none",
                               ...(isFront ? null : { height: "100%" }),
                               cursor: isFront && !expanded ? "pointer" : "auto", visibility: showFace ? "visible" : "hidden" }
                     : { position: "relative", minHeight: size.height, borderRadius: home ? 26 : 28, ...(home ? { height: size.height, overflow: "hidden" } : null), backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden",
                       // OPAQUE, not see-through glass: over a fan, a translucent face shows the backs
                       // through it (Android found the same with the next card's text, 09-30).
                       ...glass({ radius: home ? 26 : 28 }), backgroundColor: C.SURFACE_SOLID, backdropFilter: "none", WebkitBackdropFilter: "none",
                       // ⭐ D149: the sketch's card — NO border (no glass rim), its one soft shadow (Dusk's SHADOW_GLASS is the
                       // sketch's 0 30px 70px rgba(0,0,0,.35)).
                       border: "none", boxShadow: C.SHADOW_GLASS,
                       transition: "none", transform: "none",
                       cursor: isFront && !expanded ? "pointer" : "auto", visibility: showFace ? "visible" : "hidden" }}>
              {showFace && home && plateFace && <MarketCardFace card={card} headingRef={headingRef} isFront={isFront} onSignal={onSignal} onOpenPost={onOpenPost}
                                                 size={size} landscape={landscape} onDecide={onDecide} onSend={onSend} />}
              {showFace && !home && <CardFace card={card} headingRef={headingRef} isFront={isFront} expanded={isFront && expanded}
                                     why={isFront && why} onWhy={onWhy}
                                     onExpand={onExpand} onCollapse={onCollapse} onReport={onReport} onSignal={onSignal}
                                     orientation={orientation} />}
            </article>
            <div className={plate ? "plate pl-deckback" : undefined}
              style={{ position: "absolute", inset: 0, transform: "rotateY(180deg)", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden",
                          ...(plate ? null : { borderRadius: home ? 26 : 28, maxHeight: size.height }) }}>
              <CardBack company={card.job.company} iconUrl={card.job.companyIconUrl} />
            </div>
          </div>
          {/* The stamps come AFTER the card in the DOM, so they paint over it with no z-index of their own. */}
          {isFront && <motion.div aria-hidden data-deck-stamp="draft" style={{ ...stamp, color: C.SUCCESS, borderColor: C.SUCCESS, opacity: draftStamp, rotate: 10 }}>DRAFT</motion.div>}
          {isFront && <motion.div aria-hidden data-deck-stamp="pass" style={{ ...stamp, color: C.INK_MUTED, borderColor: C.INK_MUTED, opacity: passStamp, rotate: -10 }}>PASS</motion.div>}
        </motion.div>
      </div>
      </PresenceContext.Provider>
    </motion.div>
  );
}

/**
 * ⭐ D196 FIX-2 · the plate market's deck, STILL — the same FanCard (its frame, the deck's own CardBack behind, the board's
 * size and poses) for three dealt cards, with nothing to decide. The F5 fixture (plate/fixtures.jsx) draws the Deck tab
 * with it, so the pixel diff compares the deck DeckView actually renders, never a stand-in. It fills its column's width.
 */
/** ⭐ D196 FIX-4 · below the plate ticket: the board's position line and its two 44 px squares (‹ › = J / K and the wheel). */
// ⭐ D199 C3: with the board's page (`pager`) the line is the place in the WHOLE list — "25 OF 11,247 · PAGE 2".
function PlatePosRow({ at, of, order, prev, next, onFlip, pager = null, sortChosen = false }) {
  return (
    <div className="plate pl-deckpos" data-deck-count-row="">
      <span className="pl-label pl-muted" data-deck-count="">
        {pager ? `${deckPagePosition({ index: at - 1, page: pager.page, pageSize: pager.pageSize, total: pager.total })}${sortChosen ? "" : " · SORTED BY HOW MUCH OF YOU IT MATCHES"}`
          : <>{at} OF {of} TODAY · {order === "best" ? "BEST MATCH FIRST" : order === "ats" ? "ATS MATCH FIRST" : "AS DEALT"}</>}
      </span>
      <span className="pl-deckpos__flip">
        <FlipButton dir={-1} disabled={!prev} onFlip={onFlip} plate />
        <FlipButton dir={1} disabled={!next} onFlip={onFlip} plate />
      </span>
    </div>
  );
}

export function PlateDeckStill({ cards = [], of = cards.length, order = "best", pager = null }) {   // pager: the D199 position line
  const faceRef = useRef(null), boxRef = useRef(null);
  const [h, setH] = useState(0);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const face = faceRef.current, box = boxRef.current;
    const read = () => { if (face) setH(face.getBoundingClientRect().height); if (box) setW(box.clientWidth); };   // the fraction kept (47h)
    read();
    if (typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(read);
    if (face) ro.observe(face);
    if (box) ro.observe(box);
    return () => ro.disconnect();
  }, []);
  const size = plateTicketSize(w || 600, h);
  const noop = () => {};
  return (
    <div data-plate-deck-still="" ref={boxRef} style={{ isolation: "isolate" }}>   {/* the backs' negative tiers stay inside, as in DeckView's column */}
      <CardBackDefs/>
      <div className="pl-deckstage">
        <div style={{ position: "relative", height: size.height }}>
          {cards.slice(0, 3).map((card, i) => (
            <FanCard key={card.job.id} entry={{ card, offset: i, i }} orientation="vertical" geometry={HOME_FAN} size={size} home plate
              expanded={false} dimmed={false} dealing={false} appear={false} reduced dealRank={0} dealTotal={1}
              onDecide={noop} onSend={noop} onExpand={noop} onCollapse={noop} onReport={noop} onSignal={noop} onGoto={noop} onOpenPost={noop}
              headingRef={null} faceRef={i === 0 ? faceRef : undefined} />
          ))}
        </div>
      </div>
      <PlatePosRow at={1} of={of} order={order} prev={false} next={cards.length > 1} onFlip={noop} pager={pager} />
    </div>
  );
}
