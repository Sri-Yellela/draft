import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../lib/api.js";
import { companyRows, matchCompany } from "../../../shared/companyIdentity.js";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../styles/theme.jsx";
import { useAutoApply } from "../contexts/AutoApplyContext.jsx";
import { Z } from "../styles/zLayers.js";
import {
  groupByApplication, groupByCompany, splitByFault, resolutionPlan, PREREQUISITE_LABELS, solvableHere, needsEmployerPortal,
} from "../lib/applyObstacles.js";
import {
  ApplicationRow, ApplicationObstacleCard, CompanyHeading, AttemptRow,
} from "./AutoApplyPanelSections.jsx";
import { companyLabel, UNKNOWN_COMPANY } from "../../../shared/atsHosts.js";
// ⭐ 46x (owner 11-19: "switch the held panel rows to colour too"): the rows say the résumé's ATS number in its band's colour
import { AtsInk } from "../components/AtsInk.jsx";
// ⭐ D192 (4d): the TAILORED résumé is checked before it is sent — a bullet the tailoring wrote that doesn't add up is flagged
import { PlausibilityFlags } from "../components/PlausibilityFlags.jsx";
import { REJECTION_REASONS, REJECTION_NOTE_MAX, RESPONSE_OUTCOME, RESPONSE_LABELS } from "../../../shared/applicationResponse.js";
import { C } from "../styles/colorTokens.js";
import { markStyle } from "../styles/mark.js";
// U6 · the tree's search is the shared one (PanelControls), never redrawn.
import { PanelSearch } from "../components/ui/PanelControls.jsx";
import WaitingLine from "../components/WaitingLine.jsx";
import AutoSettingsDrawer from "../components/AutoSettingsDrawer.jsx";
import DraftHouseTree, { Branch, RunCard } from "../components/DraftHouseTree.jsx";
// ⭐ D146 · the one tracker: the table (and its opened row), what each row says, and The Table's full sheet behind View.
import { RowOpen, DEFAULT_SORT } from "../components/ApplicationTracker.jsx";
import ApplicationInbox from "../components/ApplicationInbox.jsx";   // 46y: the Inbox is Home's second part (home-sketch.html)
import { heldHeadline, runSteps, answerSource, earlierAttempts, saveForNextTimeLabel, heldQuestionsFor } from "../lib/heldApplication.js";
import {
  trackerRows, trackerView, filterCounts, homeSummary, sortRows, stageActions, readyToSend, sendAllConfirmText, TRACKER_PERIODS,
} from "../lib/trackerRows.js";
import { DatabasePanel } from "./DatabasePanel.jsx";
import LiveCheck from "../components/LiveCheck.jsx";   // A186-CAPTCHA (1)
import { ImportPanel } from "../components/ApplicationHistory.jsx";
import { saveText, csvName, downloadExcel } from "../lib/tableExport.js";
import { historyToCsv } from "../../../shared/applicationCsv.js";
import { REPLY_ASK } from "../../../shared/applicationHistory.js";
import { JobWorkspacePanel } from "./JobWorkspacePanel.jsx";
import { buildStoppedItems, packetLife, autoToggle, STOP_DOES, STOP_DOES_NOT } from "../lib/draftHouseExceptions.js";
import { NoteCard } from "../components/TextBlocks.jsx";
import {
  buildNodes, buildTree, treeView, branchStep, createLeafCache, answerRows, inlineAnswerStart, isOwnStatement,
  leftOutLines, nextRunFromSettings, timeLabel, connectionsFromStopped, viewerTimeZone, timeZoneOptions,
} from "../lib/draftHouseTree.js";
import {
  loadRuns, loadLeftOut, actOnPick, makePickResume, loadAutoSettings, setPicksSwitch, loadTableRows, loadConnections, loadAnswers,
  confirmWithdrawn, saveNoteWhy, setInterviewDate,
} from "../lib/draftHouseRuns.js";
import { jobDetailHref } from "../lib/jobUrl.js";
import { useViewport } from "../hooks/useViewport.js";
import { A_PLUS_TOOL } from "../lib/applyTools.js";
import { ChangesSummaryLine, WhatWeSentLink } from "../components/ResumeChangesPanel.jsx";
import { postingClick } from "../lib/openPosting.js";
import AttemptResume from "../components/AttemptResume.jsx";
import AttemptPosting from "../components/AttemptPosting.jsx";
import { ts } from "../themes/shapes.js";   // A116 (46g): inline sizes follow Settings → Text size
// ⭐ D197 Wave 1 #3 (47h) · THE LEDGER — Home in plates (the approved `Ledger` board). The reads, state and handlers stay
// here; plate/Ledger.jsx draws. ⛔ 47j R3 (w1-retire): the classic Home (`?plate=0` — the dh-head header, the dh-auto bar,
// the needs cards, the classic table and its filters) is DELETED with the plate switch; Home is always the ledger.
import { useBestCard, sectorRegion } from "../plate/marketPlate.js";
import { LedgerPage, LedgerHeader, LedgerRun, LedgerNeeds, LedgerDone, LedgerRegister, LedgerBanner, LedgerTickets, LedgerWorker, LedgerRoute, PlateDatePick, LedgerTabs, LedgerBubbles, LedgerRunTicket, LedgerFind, LedgerSortIcon } from "../plate/Ledger.jsx";
import { StatsStrip } from "../plate/Plates.jsx";
import { FactSheet } from "../plate/Cards.jsx";
import { MarketSearch } from "../plate/MarketFinderMap.jsx";
import { QuestionTicket } from "../plate/Tickets.jsx";
import { Register, RegisterKey } from "../plate/Lists.jsx";
import { FilterChips } from "../plate/Marks.jsx";
import { ledgerFront, runStops, squaresOf, tagOf, actOf, countCells, isoWeekOf, ledgerTickets } from "../plate/ledgerModel.js";
import { trackerCounts, TRACKER_FILTERS, STAGES } from "../lib/trackerRows.js";
import { numWord } from "../plate/surveySheet.js";
import { useJobBoard } from "../contexts/JobBoardContext.jsx";
import { marketFigures } from "../lib/filterSentenceModel.js";
import { companyPath } from "../lib/companySlug.js";
import { fieldCardView } from "../../../shared/contextualView.js";
import { useAtlasSlugs, atlasHref } from "../lib/atlasLinks.js";

// ============================================================
// AutoApplyPanel — DRAFT HOUSE, THE ONE APPLICATION TRACKER (D146, owner 11-03; D113 UI before it)
// ============================================================
// The nav entry reads "Draft House · your applications" (D18, D145). The file and the /app/auto-apply route keep their
// old names — renaming them is cost without benefit (docs/BRAND.md). ⭐ D146: Draft House and The Table are ONE panel;
// /app/database redirects here (App.jsx) and The Table's own views live behind Settings → View → The full sheet.
//
// THE PAGE (the D146 row; tracker-options.html layout 1 on a computer, layout 3 on a phone):
//
//   HEADER    "Draft House" + "Every application, from draft to reply"; the mode switch Ask me first | Apply for me;
//             Settings (ONE drawer: when, which jobs, accounts, view — components/AutoSettingsDrawer.jsx); Import and
//             Export (The Table's CSV import, Excel and CSV export, unchanged in function); Send all ready (n) — one
//             confirm that lists them.
//   ⭐ 46y (home-sketch.html, D167 on D146): under the header, THE AUTO-APPLY BAR (a live dot, "Auto-apply is running · n of
//             N today · next run at …", the mode, Pause, Settings — moved here from the header and the timeline's head),
//             THE NEEDS-YOU CARDS (⛔ 47k: homeNeeds deleted — the ledger's section 01, lgNeeds), then Applications n · Inbox n new (components/ApplicationInbox.jsx).
//   TABLE     (46y: no counts row — each filter carries its count) the filters All · Needs you · In progress · Sent · Replies · Stopped, the search and the
//             period; plain rows and columns (⛔ 47k: the classic table is deleted — the ledger's Register), what each says from lib/trackerRows.js.
//             A row opens IN PLACE, one at a time: the stage's eyebrow and headline, the panes on demand (The posting ·
//             Résumé · Answers · Emails — the tree's old leaves) and the stage's actions (actionsFor below + the stage's).
//   TIMELINE  beside the table, ≈ 300 px (components/DraftHouseTree.jsx): D113's runs by day, each "N looked at · N picked
//             · why these", the jobs as small bubbles ringed by stage — Needs you, Ready, Working pulse. A bubble opens
//             its row in the table. Under it: Pause, Review all (Approve all inside it), the line, Tidy up and the bin.
//   PHONES    one column and a switch: Applications · Auto-apply timeline.
//   BANNER    a broken connection (a sign-in, Gmail, a missing profile field) is one line with its fix.
//
// ⛔ REPLACED: D113's side column (D146: its blocks are the counts, the filters and the banner), the job branch and its
// leaves (D146: the opened row's panes), D25's run bar, the separate Stopped list with its search, the tabbed list and select
// mode (Review all covers its one bulk use). ⛔ NO second status model: every ring
// is D102's ladder (shared/applicationStatus.js → lib/draftHouseTree.js ringFor). ⛔ NO second
// exceptions model: buildStoppedItems / groupByApplication / splitByFault / packetLife still decide
// what is held, broke or blocking. D113's runs and picks come through ONE adapter
// (lib/draftHouseRuns.js), which falls back to today's attempts grouped by day when its routes 404.
// The deep review behind every item (the modal below) is unchanged.
//
// The state is AutoApplyContext's, so the board and this panel read one pipeline.
// ============================================================

// ⭐ A181 (3b) (owner 11-10: "let them come in big font one qs disappearing after one is answered to keep the screen
// lighter"): the held questions ONE AT A TIME — the current question as a large heading, its own typed input under it
// (Yes / No as two big buttons for a statement like work authorisation; a choice from the form's options; a free-text
// question arrives as draft's DRAFT with Use this · Edit — A181 (2)), a quiet "2 of 4", Back, and "See all 4" for the full
// list. Answering slides it away (a short fade; none under Reduce motion — DraftHouse.css). After the last one: one line,
// "All answered", and Finish. Nothing is sent from here: Finish saves the answers and re-runs THIS job (free — A181 (5a)),
// which ends Ready to approve.
// ⭐ A199 (2): the opened row's line for a held application whose questions are answered in Ask draft — the thread opens by
// itself the first time the row opens (once per job), the button opens it again, and "answer here instead" keeps the stepper.
function QuestionsInAskDraft({ node, count, opened, onOpen, onHere }) {
  // keyed by the held RUN, so a Run again that comes back with questions opens its thread again
  // ⛔ owner 12-01: on demand only — the thread opens when the person presses the button, never by itself when the row opens
  return (
    <div className="dht-step" data-held-in-ask-draft={String(node.jobId)}>
      <p className="dht-step__meta">{count} question{count === 1 ? "" : "s"} — answered with Ask draft (the /d at the bottom-right). draft fills the form when you finish.</p>
      <div className="dht-acts">
        <button type="button" className="dh-btn" data-kind="primary" data-action="open-questions-thread" onClick={onOpen}>Answer them with Ask draft</button>
        <button type="button" className="dh-btn dht-step__link" data-action="answer-here" onClick={onHere}>answer here instead</button>
      </div>
    </div>
  );
}

function HeldQuestionStepper({ jobId, questions, values, setValue, remember, setRemember, onFinish, busy, message, face = null, kicker = null, onLeave = null, doneLine = null, askDraftLink = null }) {
  const [i, setI] = useState(0);
  const [all, setAll] = useState(false);
  const [drafts, setDrafts] = useState({});      // question → { text, state: loading | ready | off | failed }
  const [editing, setEditing] = useState({});
  const total = questions.length;
  const q = questions[Math.min(i, total - 1)];
  useEffect(() => { setI(0); setAll(false); }, [jobId]);
  // ⭐ A199 (46j, owner 11-13: "this was supposed to be my answer, but instead it wrote its inference into it" → "the agent
  // would write into the ask draft chat for each question … instead of the home section"): a free-text question's draft is
  // written in ASK DRAFT, beside this (components/AppNav.jsx AskDraftPanel) — never into this box. The box is the person's;
  // "Use as my answer" there fills it (draft:use-answer).
  const askDraft = (question) => window.dispatchEvent(new CustomEvent("draft:ask-question", { detail: { jobId, question } }));
  // ⛔ owner 12-01 ("ask draft opens on home to suggest answers and steps for needs you postings, and blocks content, it should be on
  // demand"): a free-text question is NO LONGER sent to Ask draft when it comes up — the person presses "Suggest an answer" for it.
  const suggest = (question) => { setDrafts(d => ({ ...d, [question]: { state: "asked" } })); askDraft(question); };
  const suggestLink = (cls) => (q && q.kind === "draft" && !drafts[q.question] && !String(values[q.question] ?? "").trim()
    ? <button type="button" className={cls} data-action="suggest-answer" onClick={() => suggest(q.question)}>Suggest an answer with Ask draft</button> : null);
  useEffect(() => {
    const onUse = (e) => {
      const d = e.detail || {};
      if (String(d.jobId) !== String(jobId) || !d.question) return;
      setValue(d.question, d.text);
      setDrafts(x => ({ ...x, [d.question]: { state: "ready", text: d.text } }));
      setEditing(x => ({ ...x, [d.question]: false }));
    };
    window.addEventListener("draft:use-answer", onUse);
    return () => window.removeEventListener("draft:use-answer", onUse);
  }, [jobId, setValue]);
  if (!total) return null;
  const answered = (x) => String(values[x.question] ?? "").trim() !== "";
  const next = () => setI(n => Math.min(total, n + 1));
  const done = i >= total;
  // ⭐ D197 #3 (47h) · THE LEDGER's section 01 — the same stepper (its state, its Ask draft events, its Finish) in the board's
  // face: plate/Tickets.jsx QuestionTicket for the question, plate/Ledger.jsx LedgerDone for "All answered".
  if (face === "plate") {
    const progress = questions.map((x, k) => (k === i ? "today" : answered(x) ? "lit" : null));
    const seeAll = <button type="button" className="pl-q-link" data-action="see-all" aria-expanded={all} onClick={() => setAll(v => !v)}>{all ? "Hide the list" : `See all ${total}`}</button>;
    return (
      <div data-held-stepper="" data-step-index={done ? "done" : i}>
        {done ? (
          <LedgerDone line={doneLine || "Every answer is in. draft finishes the form with them, then it waits for your approval — nothing is sent until you approve it."}
            actions={<>
              <button type="button" className="pl-btn pl-btn--primary" data-action="finish-answers" disabled={busy} onClick={onFinish}>{busy ? "Saving…" : "Finish the form"}</button>
              <button type="button" className="pl-btn pl-btn--secondary" data-action="review-answers" onClick={() => { setAll(true); setI(0); }}>Review</button>
            </>}/>
        ) : (
          <QuestionTicket key={q.question} rootProps={{ "data-held-current": q.kind }} kicker={kicker === false ? null : (kicker || "ONLY YOU CAN ANSWER THIS")}
            n={`QUESTION ${i + 1} OF ${total}${q.required ? " · REQUIRED" : ""}`} text={q.question} progress={progress}
            kind={q.kind === "yesno" ? "yesno" : q.kind === "choice" ? "choice" : q.kind === "draft" ? "draft" : "text"}
            options={q.kind === "yesno" ? (q.options?.length ? q.options : ["Yes", "No"]) : q.options} pressed={values[q.question] ?? null}
            onAnswer={(o) => { setValue(q.question, o); next(); }} value={values[q.question] ?? ""} onChange={(v) => setValue(q.question, v)}
            saveLabel={q.kind === "draft" ? null : saveForNextTimeLabel(q)} saved={remember[q.question]} onSaved={(v) => setRemember(q.question, v)}
            onNext={q.kind === "yesno" ? undefined : () => { if (q.kind === "draft") setRemember(q.question, false); next(); }}
            nextLabel={i + 1 === total ? "Done" : "Next"} canNext={answered(q)}
            onBack={() => (i > 0 ? setI(n => Math.max(0, n - 1)) : onLeave?.())} aside={askDraftLink} more={seeAll}>
            {suggestLink("pl-q-link")}
            {q.kind === "draft" && drafts[q.question]?.state === "asked" && !String(values[q.question] ?? "").trim() ? (
              <span className="pl-q-note" data-held-asked="">Ask draft is writing a suggestion (the /d at the bottom-right) — use it there, or type your own.{" "}
                <button type="button" className="pl-q-link" data-action="open-ask-draft" onClick={() => askDraft(q.question)}>Ask again</button></span>
            ) : null}
          </QuestionTicket>
        )}
        {all && (
          <ol className="pl-q-all" data-held-all="">
            {questions.map((x, k) => (
              <li key={x.question} data-answered={answered(x) ? "true" : "false"}>
                <button type="button" className="pl-q-link" onClick={() => setI(k)}>{x.question}</button>{answered(x) ? ` — ${String(values[x.question]).slice(0, 60)}` : ""}
              </li>
            ))}
          </ol>
        )}
        {message && <span className="pl-q-note" role="status">{message}</span>}
      </div>
    );
  }
  return (
    <div className="dht-step" data-held-stepper="" data-step-index={done ? "done" : i}>
      {done ? (
        <div className="dht-step__done" data-held-all-answered="">
          <p className="dht-step__q">All answered</p>
          <p className="dht-step__meta">draft finishes the form with your answers, then it waits for your approval. Nothing is sent until you approve it.</p>
          <div className="dht-acts">
            <button type="button" className="dh-btn" data-kind="primary" data-action="finish-answers" disabled={busy} onClick={onFinish}>{busy ? "Saving…" : "Finish the form"}</button>
            <button type="button" className="dh-btn" data-action="review-answers" onClick={() => { setAll(true); setI(0); }}>Review</button>
          </div>
        </div>
      ) : (
        <div className="dht-step__card" key={q.question} data-held-current={q.kind}>
          <p className="dht-step__meta" data-held-progress="">{i + 1} of {total}{q.required ? " · required" : ""}</p>
          <p className="dht-step__q" data-held-question="">{q.question}</p>
          {q.kind === "yesno" ? (
            <div className="dht-step__yn" role="group" aria-label={q.question}>
              {(q.options?.length ? q.options : ["Yes", "No"]).map(o => (
                <button key={o} type="button" className="dh-btn dht-step__big" data-yes-no={o} aria-pressed={values[q.question] === o}
                  onClick={() => { setValue(q.question, o); next(); }}>{o}</button>
              ))}
            </div>
          ) : q.kind === "choice" ? (
            <select className="dht-step__in" aria-label={q.question} value={values[q.question] ?? ""} onChange={e => setValue(q.question, e.target.value)}>
              <option value="">Choose…</option>
              {q.options.map(o => <option key={o} value={o}>{o}</option>)}
            </select>
          ) : q.kind === "draft" ? (
            <div className="dht-step__draft" data-held-draft={drafts[q.question]?.state || "none"}>
              {suggestLink("dh-btn dht-step__link")}
              {drafts[q.question]?.state === "asked" && !String(values[q.question] ?? "").trim() && (
                <span className="dht-step__meta" data-held-asked="">Ask draft is writing a suggestion (the /d at the bottom-right) — use it there, or type your own.{" "}
                  <button type="button" className="dh-btn dht-step__link" data-action="open-ask-draft" onClick={() => askDraft(q.question)}>Ask again</button></span>
              )}
              {drafts[q.question]?.state === "ready" && !editing[q.question] ? (
                <p className="dht-step__drafttext">{values[q.question]}</p>
              ) : (
                <textarea className="dht-step__in" rows={5} aria-label={q.question} value={values[q.question] ?? ""}
                  placeholder="In your own words…" onChange={e => setValue(q.question, e.target.value)} />
              )}
            </div>
          ) : (
            <input className="dht-step__in" aria-label={q.question} value={values[q.question] ?? ""} onChange={e => setValue(q.question, e.target.value)}
              onKeyDown={e => { if (e.key === "Enter" && answered(q)) next(); }} />
          )}
          {q.kind !== "draft" && (
            <label className="dht-step__save" data-save-for-next-time="">
              <input type="checkbox" checked={remember[q.question] !== false} onChange={e => setRemember(q.question, e.target.checked)} />
              {saveForNextTimeLabel(q)}
            </label>
          )}
          <div className="dht-acts">
            {q.kind === "draft" && drafts[q.question]?.state === "ready" && !editing[q.question] ? <>
              <button type="button" className="dh-btn" data-kind="primary" data-action="use-draft" onClick={() => { setRemember(q.question, false); next(); }}>Use this</button>
              <button type="button" className="dh-btn" data-action="edit-draft" onClick={() => setEditing(x => ({ ...x, [q.question]: true }))}>Edit</button>
            </> : q.kind !== "yesno" && (
              <button type="button" className="dh-btn" data-kind="primary" data-action="next-question" disabled={!answered(q)}
                onClick={() => { if (q.kind === "draft") setRemember(q.question, false); next(); }}>{i + 1 === total ? "Done" : "Next"}</button>
            )}
            {i > 0 && <button type="button" className="dh-btn" data-action="back-question" onClick={() => setI(n => Math.max(0, n - 1))}>Back</button>}
            <button type="button" className="dh-btn dht-step__link" data-action="see-all" aria-expanded={all} onClick={() => setAll(v => !v)}>{all ? "Hide the list" : `See all ${total}`}</button>
          </div>
        </div>
      )}
      {all && (
        <ol className="dht-step__all" data-held-all="">
          {questions.map((x, k) => (
            <li key={x.question} data-answered={answered(x) ? "true" : "false"}>
              <button type="button" className="dht-step__link" onClick={() => setI(k)}>{x.question}</button>{answered(x) ? ` — ${String(values[x.question]).slice(0, 60)}` : ""}
            </li>
          ))}
        </ol>
      )}
      {message && <span className="dh-fold__quiet" role="status">{message}</span>}
    </div>
  );
}

// ⭐ D197 #3 (47h) · the ledger's tickets out — its own reads (the market's figures from the board's context when the market
// was read this session, the deck's best match, the front application's first gap from its contextual card).
function LedgerTicketsSlot({ rows, counts, front }) {
  const navigate = useNavigate();
  const { boardHeadline } = useJobBoard();
  const best = useBestCard();
  const [gapTech, setGapTech] = useState(null);
  const jobId = front?.jobId ?? null;
  useEffect(() => {
    setGapTech(null);
    if (jobId == null) return undefined;
    let live = true;
    api(`/api/jobs/${encodeURIComponent(jobId)}/contextual`).then((r) => {
      if (!live) return;
      const v = fieldCardView({ report: null, contextual: r?.contextual || null });
      setGapTech((v?.gaps || []).map((g) => g.tech).find(Boolean) || null);
    }).catch(() => {});
    return () => { live = false; };
  }, [jobId]);
  const slugs = useAtlasSlugs(useMemo(() => (gapTech ? [gapTech] : []), [gapTech]));
  const today = new Date().toLocaleDateString("en-CA");
  const iv = rows.filter((r) => (r.stage === "interview" || r.stage === "assessment") && r.node?.ref?.interview?.ymd >= today)
    .sort((a, b) => String(a.node.ref.interview.ymd).localeCompare(String(b.node.ref.interview.ymd)))[0] || null;
  const ivWhen = iv ? (() => { const [y, m, d] = iv.node.ref.interview.ymd.split("-").map(Number); return `ON ${new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" }).toUpperCase()}`; })() : null;
  const facets = boardHeadline?.facets;
  const newToday = facets ? marketFigures(facets).newToday ?? null : null;
  const tickets = ledgerTickets({
    newToday, best: best?.company ? best : null, front, sent: counts.sent,
    sentCompanies: [...new Set(rows.filter((r) => r.filter === "sent").map((r) => companyLabel(r.company)))],
    nextInterview: iv ? { company: companyLabel(iv.company), when: ivWhen } : null,
    gap: gapTech && slugs[gapTech] ? { tech: gapTech, company: companyLabel(front.company), href: atlasHref(slugs[gapTech]) } : null,
    paths: { market: "/app/jobs", interview: "/app/interview", company: (co) => companyPath(co) },
  }).map((t) => ({ ...t,
    onClick: (e) => { if (/^https?:/.test(t.href) || e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return; e.preventDefault(); navigate(t.href); } }));
  return <LedgerTickets tickets={tickets}/>;
}

export function AutoApplyPanel({ user = null } = {}) {
  const { theme } = useTheme();
  const { w: viewportWidth } = useViewport();
  const navigate = useNavigate();
  const {
    // The message line under the heading (it was setApplyQueueMsg, USED by retryJob and never
    // destructured, so every Retry click threw a ReferenceError — W1's "handler wired to nothing").
    applyMsg, setApplyMsg,
    applyRuns = [], applyReviewJobs = [], applyGatePortals = [],
    applyGateTruncated = false, applyGateTotal = null,
    applyHandoffPackets = [], handoffPacketFor, openHandoff, handoffMsg, setHandoffMsg,
    applyInFlight = [], applySubmitted = [], applyStopped = [], applyGatedJobs = [], applySlots = null,
    applyPrereqMissing = [],
    // A59: Drafts waiting in line behind the running one, editable until they start.
    applyLine = { waiting: [], held: null }, lineMsg, lineBusyId, setLineTool, moveInLine, removeFromLine,
    draftTool,
    // D25's run bar data, read by the header now (mode, caps, hold).
    runBar = null, setStopEverything, setApplyMode, holdBusy = false, holdMsg = "",
    applyRunDetailOpen, setApplyRunDetailOpen,
    applyRunDetail, setApplyRunDetail,
    applyReviewScope, setApplyReviewScope,
    applyReadiness,
    applyQuestions = [], applyQuestionMeta,
    questionDrafts, setQuestionDrafts,
    questionRemember = {}, setQuestionRemember,
    answersSaving, answersMsg,
    applyPending = [], approvalCap, pendingDetail, pendingBusy, pendingMsg,
    confirmApproveAll, setConfirmApproveAll,
    draftJob, loadApplyRunDetail,
    submitApplyAnswers, openPendingDetail, decidePending,
    artifactUrl,
    // Abort and remove. Their confirmations arrive on historyMsg, the name AD1 gave the line.
    historyMsg, historyBusyId, abortRunJob, hideRunJob,
    // D53: the bin.
    bin = { items: [], binDays: 7 }, binMsg = "", binBusy = false, clearRunJobs, restoreBinItem, purgeBinItem, countOlderThan,
  } = useAutoApply();

  // Empty is a real state and is said plainly. Every cross-run feed counts: a user whose only
  // applications are SUBMITTED was once told "Nothing queued" over the top of their own applications.
  const nothingYet =
    !applyMsg && !applyRuns.length &&
    !applyReviewJobs.length && !applyPending.length && !applyQuestions.length &&
    !applyInFlight.length && !applySubmitted.length && !applyStopped.length &&
    !applyPrereqMissing.length && !(applyLine.waiting || []).length;

  // ── AB2: ONE ITEM PER APPLICATION ───────────────────────────────────────────────────────────
  // The server returns one row per RUN-JOB, so a job held, re-run and held again for a different
  // reason is three rows. groupByApplication is the rule that makes it one bubble.
  const heldApplications = groupByApplication(applyReviewJobs);

  // ── D25: WHAT BROKE, AND ONLY WHAT BROKE ────────────────────────────────────────────────────
  // splitByFault keeps held-on-purpose apart from broke. Only the BROKE half needs the user; the
  // held half is history. A failure whose job has since been drafted again is not listed: the newer
  // attempt is what that application is doing now.
  const liveJobIds = new Set([
    ...applyInFlight, ...applyReviewJobs, ...applyGatedJobs, ...applySubmitted, ...applyPending,
    ...(applyLine.waiting || []).flatMap(r => r.jobs || []),
  ].map(j => String(j?.jobId)));
  const brokeApplications = groupByApplication(
    splitByFault(applyStopped).broke.filter(j => !liveJobIds.has(String(j.jobId))));

  // The one exceptions model, read for what blocks EVERYTHING (a missing profile field) and what one
  // sign-in releases for many (a portal batch) — the side column's first block.
  const stoppedItems = buildStoppedItems({
    prereqMissing: applyPrereqMissing, prereqLabels: PREREQUISITE_LABELS,
    gatePortals: applyGatePortals, questions: applyQuestions, pending: applyPending,
    heldApplications, brokeApplications, companyLabel,
  });

  // ── D113 · the runs, the picks and what the tree needs on the same rhythm (lib/draftHouseRuns.js) ──
  const [d113, setD113] = useState({ available: false, runs: [], nextRunAt: null });
  const [settings, setSettings] = useState(null);
  const [tableRows, setTableRows] = useState([]);
  const [connections, setConnections] = useState([]);
  useEffect(() => {
    let live = true;
    loadRuns().then(r => live && setD113(r));
    loadTableRows().then(r => live && setTableRows(r));
    return () => { live = false; };
  }, [applyRuns.length, applyPending.length, applySubmitted.length, applyInFlight.length]);
  useEffect(() => {
    let live = true;
    loadConnections().then(c => live && setConnections(c));
    return () => { live = false; };
  }, [applyGatePortals.length]);

  // U8 · the ONE Settings drawer; focus returns to the button that opened it. `group` scrolls to one.
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsGroup, setSettingsGroup] = useState(null);
  const settingsOpener = useRef(null);
  useEffect(() => { if (!settingsOpen) loadAutoSettings().then(setSettings); }, [settingsOpen]);
  const openSettings = (group = null, el = null) => {
    settingsOpener.current = el || document.activeElement;
    setSettingsGroup(group); setSettingsOpen(true);
  };

  // D102 P5: the application open beside the tree (wide screens), by job id — "Full page".
  const [sideJob, setSideJob] = useState(null);
  const fullAuto = runBar?.mode?.current === "auto";
  // ⭐ D54 · a job's branch names the company's OTHER applications — The Table's rows, grouped by
  // the one identity (shared/companyIdentity.js). Re-read when the pipeline's feeds change.
  const [companyIndex, setCompanyIndex] = useState(null);
  // ⭐ D146 · The Table's rows ride the same read: they are the tracker's history half (lib/trackerRows.js).
  const [history, setHistory] = useState([]);
  const [historyTick, setHistoryTick] = useState(0);
  const refreshTableRecords = () => setHistoryTick(n => n + 1);
  useEffect(() => {
    api("/api/applications/history").then(d => {
      setHistory(Array.isArray(d?.rows) ? d.rows : []);
      const groups = companyRows(d?.rows || []);
      setCompanyIndex({ groups, members: new Map(groups.map(g => [g.key, g.roles.map(x => ({ company: x.company, url: x.applyUrl }))])) });
    }).catch(() => {});
  }, [applyRuns.length, applyPending.length, applyReviewJobs.length, applySubmitted.length, historyTick]);
  const companyOthers = (row) => {
    if (!companyIndex || !row) return null;
    const key = matchCompany({ company: row.company, url: row.applyUrl }, companyIndex.members);
    const g = key ? companyIndex.groups.find(x => x.key === key) : null;
    const others = g ? g.roles.filter(x => String(x.jobId) !== String(row.jobId)) : [];
    if (!others.length) return null;
    return `Also at ${g.name || companyLabel(row.company)}: ` +
      others.map(x => `${x.title || "a role"} — ${x.label.toLowerCase()}`).join("; ") + ".";
  };
  const othersLine = (row) => { const t = companyOthers(row); return t ? <p className="dh-fold__quiet" data-company-others="">{t}</p> : null; };
  // ⭐ D53 · CLEAR OLDER THAN 7 / 30 DAYS — each confirmed with its count; the bin keeps them 7 days.
  // ⛔ D113 UI U9: no select mode — Review all covers its one bulk use, and each job clears in its branch.
  const confirmOlder = async (days) => {
    const n = await countOlderThan?.(days);
    if (n === 0) { window.alert(`Nothing unsent is older than ${days} days.`); return; }
    if (n != null) confirmClear(n, { olderThanDays: days });
  };
  const confirmClear = (count, body) => {
    if (!count) return;
    if (window.confirm(`Clear ${count}? They stay in the bin for ${bin.binDays} days, then they are purged.`)) clearRunJobs(body);
  };

  // D102 P5: an opened application takes the right column from ~1280px; narrower it opens its own page.
  const sideDetail = viewportWidth >= 1280;

  const needsYouCount =
    applyGatePortals.reduce((n, p) => n + (p.count || 0), 0) +
    // APPLICATIONS, not rows: one application held three times is one.
    applyQuestions.length + applyPending.length + heldApplications.length +
    applyPrereqMissing.length;
  // ⭐ 46q (audit): Review all counts APPLICATIONS, as the header's "needs you" does — a newcomer read "Review all 2 →" under
  // "0 needs you" (the 2 were the setup blockers, which keep their own Fix it rows above the table).
  const reviewAppsCount = needsYouCount - applyPrereqMissing.length;

  /**
   * TASK Q — THE BUDGET IS ON THE SCREEN WHERE IT IS SPENT: how the approval budget compares with what
   * is WAITING, beside Review all. Stated only when the server sent a cap and there is something to approve.
   */
  const approvalBudgetLine = !approvalCap || applyPending.length === 0 ? null
    : approvalCap.remaining === 0
      ? `You have used all ${approvalCap.limit} of today's approvals — these stay here until the limit resets.`
    : approvalCap.remaining < applyPending.length
      ? `${approvalCap.remaining} of ${approvalCap.limit} approvals left today, fewer than the ${applyPending.length} waiting.`
      : `${approvalCap.remaining} of ${approvalCap.limit} approvals left today.`;

  // ── AC1: OPEN IS SCOPED TO THE ITEM ─────────────────────────────────────────────────────────
  //
  // A scope is { label, jobIds, rowIds, only }. `only` narrows to one FACET of the popup, for the
  // items that are inherently about a queue rather than about one job — a portal batch, the question
  // queue, the approvals queue. Every item opens the popup on the thing it is standing for.
  const openScoped = (s) => { setApplyRunDetail(null); setApplyReviewScope(s); setApplyRunDetailOpen(true); };

  /**
   * THE UNSCOPED ENTRY POINT, AND THE ONLY ONE (AB3: "Review all" is the ONLY unscoped path).
   *
   * Named `openEverything` rather than `openReview` on purpose, and that rename IS the fix for a
   * class of defect, not decoration. AB3 rewrote every call site whose SHAPE was
   * `onAction={openReview}` into a scoped call and left one alone — the one whose `openReview` sat in
   * the fallback arm of a ternary — so Details was scoped and Open was not, on the same card. A
   * pattern-matched fix covers the shapes the author looked at; the identifier covers every shape.
   * So the unscoped handler is named away from the word every item's control uses, and no
   * item-level prop may name it (test/applyHeldResumable.test.js and scripts/abPanelUi.mjs).
   */
  const openEverything = () => openScoped(null);

  /** ONE application, with its full set of blocking reasons. */
  const openApplicationReview = (app) => openScoped({
    jobIds: app.jobId != null ? [String(app.jobId)] : [],
    // A row with no jobId can only be identified by its run-job ids, so both are carried and the
    // modal matches on either. Without this an unidentifiable application would scope to nothing and
    // the popup would come up empty.
    rowIds: (app.rows || []).map(r => r.id),
    label: [companyLabel(app.company), app.title].filter(Boolean).join(" — "),
  });

  /** ONE application waiting for approval: the approvals facet, narrowed to it. */
  const openApprovalReview = (p) => openScoped({
    jobIds: p.jobId != null ? [String(p.jobId)] : [],
    rowIds: p.runJobId != null ? [p.runJobId] : [],
    only: "pending",
    label: [companyLabel(p.company), p.title].filter(Boolean).join(" — "),
  });

  /**
   * One PORTAL's applications — the batch is the point here, so the scope is the batch.
   *
   * ── AE3: THE ATS HOST IS NOT THE EMPLOYER ───────────────────────────────────────────────────
   * This label was `${p.host} — N applications`, which is how the modal came to be headed
   * "JOBS.ASHBYHQ.COM — 1 APPLICATION" over a card that correctly said OpenAI. `jobs.ashbyhq.com` is
   * a multi-tenant apply host serving hundreds of unrelated employers, so it does not identify
   * anyone. The batch is named by the COMPANIES in it, with the host demoted to a detail about where
   * the sign-in happens.
   */
  const openPortalReview = (p) => {
    const jobIds = (applyHandoffPackets || [])
      .filter(k => k.expectedOrigin === p.origin).map(k => String(k.jobId));
    // Company comes from the ROW (scraped_jobs.company, carried through the feeds), never from the
    // URL. A packet knows an origin and a jobId; only the job knows who the employer is.
    const ids = new Set(jobIds);
    const companies = [...new Set(
      [...applyGatedJobs, ...applyReviewJobs]
        .filter(j => ids.has(String(j.jobId)))
        .map(j => companyLabel(j.company))
    )];
    // Two employers behind one portal is the amortisation case and reads better as a count than as
    // a list; one is named outright. UNKNOWN_COMPANY is what an unnameable employer gets — a
    // hostname is never a display name.
    const label = companies.length === 1 ? companies[0]
      : companies.length > 1 ? `${companies.length} employers`
      : UNKNOWN_COMPANY;
    return openScoped({
      jobIds, rowIds: [],
      label: `${label} — ${p.count} application${p.count === 1 ? "" : "s"}`,
    });
  };

  /** One facet of the queue: the questions, or the approvals. */
  const openFacet = (only, label) => openScoped({ jobIds: [], rowIds: [], only, label });

  const closeReview = () => { setApplyRunDetailOpen(false); setApplyRunDetail(null); setApplyReviewScope(null); };

  // The scope, applied. A run detail is its own scope and outranks this — opening "Run 9" is a
  // question about that run, not about one application.
  const scope = applyRunDetail ? null : applyReviewScope;
  // A facet scope says nothing about WHICH jobs, so it does not filter by job at all.
  const byJob = scope && (scope.jobIds?.length || scope.rowIds?.length);
  const inScope = (jobId, rowId) => !byJob
    || (jobId != null && scope.jobIds.includes(String(jobId)))
    || (rowId != null && scope.rowIds.includes(rowId));
  const facet = (name) => !scope?.only || scope.only === name;

  // A scope names specific applications, so it has to be able to show them whichever feed they came
  // from. Gated jobs live in their own feed and have only ever been visible as a portal BATCH — so
  // scoping to a portal and then filtering `review` alone would open an empty popup.
  const reviewPool = byJob
    ? [...applyReviewJobs, ...applyGatedJobs].filter((j, i, a) => a.findIndex(x => x.id === j.id) === i)
    : applyReviewJobs;
  const scopedReviewJobs = facet("applications") ? reviewPool.filter(j => inScope(j.jobId, j.id)) : [];
  const scopedPending    = facet("pending")      ? applyPending.filter(p => inScope(p.jobId, p.runJobId)) : [];
  // A question is in scope when it blocks this application. Questions are deduplicated across jobs
  // by the server, so one question can block several — it belongs to every one of them.
  const scopedQuestions  = facet("questions")
    ? applyQuestions.filter(q => !byJob || (q.blocking || []).some(b => inScope(b.jobId, null)))
    : [];

  // ── AC2: THE MODAL, AS COMPANY → APPLICATION → PROBLEMS ─────────────────────────────────────
  // The popup is the deep review behind every item, and it keeps AC2's grouping: one renderer, so
  // the item and the popup cannot disagree about how many applications there are.
  const modalApplications = groupByApplication(applyRunDetail ? applyRunDetail.jobs : scopedReviewJobs);
  const modalCompanies    = groupByCompany(modalApplications);

  // Which applications have their attempt list expanded. Keyed by the application key, so opening
  // one does not open another's, and the state outlives the popup rather than dying with it.
  const [openAttempts, setOpenAttempts] = useState({});

  /**
   * AC2 requirement 2: this application's problems, with the CO-RESOLVABLE ones lifted out.
   * resolutionPlan CONSUMES the server's own portal and question groupings rather than re-deriving
   * either; see the table there for which holds can share one crossing and which cannot.
   */
  const planFor = (app) => resolutionPlan(app, {
    portals: applyGatePortals, packets: applyHandoffPackets, questions: applyQuestions,
  });

  /** What an amortised action does when pressed. One per group KIND, and there are only two. */
  const resolveGroup = (item, app) => {
    if (item.kind !== "group") return;
    if (item.origin) {
      // The portal batch. Cross it via this application's own packet when there is one — that puts
      // the user on the real form with the answers already prepared — and fall back to the batch
      // view, which is what the panel's own portal item opens.
      const packet = handoffPacketFor?.(app.primary?.row) || handoffPacketFor?.(app);
      const portal = applyGatePortals.find(p => p.origin === item.origin);
      if (packet && !packet.stale && !packet.postingGone) openHandoff(packet, app);
      else if (portal) openPortalReview(portal);
      return;
    }
    // The shared question. Its answer is stored by exact question text and reused on every form
    // that asks it, so the questions facet is where it is answered — for all of them at once.
    if (item.question) openFacet("questions", item.question);
  };

  // ── ABORT AND REMOVE ────────────────────────────────────────────────────────────────────────
  // A GROUPED APPLICATION is every attempt at one posting, so remove takes ALL of its run-job ids:
  // hiding only the newest makes the item reappear on the next fetch wearing an earlier attempt's
  // face. An IN-FLIGHT row is one run-job, and Stop takes its own id. The abort endpoint is the
  // guard either way — a row that has already finished is refused there, not here.
  const hideApplication = (app) => hideRunJob((app.rows || []).map(r => r.id));
  const appBusy = (app) => (app.rows || []).some(r => r.id === historyBusyId);
  const rowAbort = (job) => abortRunJob(job.id);

  // No per-job retry endpoint exists — the only way to try again is a new run. "Retry" DRAFTS the job
  // again, at once, with the deck's and the board's own call, and says what it did rather than
  // implying the old attempt resumed.
  // ⭐ 46j (owner 11-13: "run again not working for drafts"; production 01:22:21Z: the first Run again started a new draft —
  // 202 — and the next 13 clicks in 6 s were each refused 400 already_drafted, because nothing on the row changed): one
  // click per held row. Keyed by the row (job + run job), so the button comes back when the new draft's result replaces it.
  const [rerunning, setRerunning] = useState({});   // `${jobId}:${rowId}` → "busy" | "started"
  // ⭐ A199 (2) (46j, owner 11-13: "these questions in general can move there as its own thread with the dropzone id"): a
  // held application's questions are answered in ASK DRAFT, beside Home (components/AskDraftThread.jsx). Opening the row opens
  // its thread once; "Answer them in Ask draft" opens it again; "answer here instead" keeps the stepper for this row.
  const [answerHere, setAnswerHere] = useState({});   // jobId → true
  const threadOpened = useRef(new Set());
  const openQuestionsThread = (node) => window.dispatchEvent(new CustomEvent("draft:open-questions",
    // ⭐ A210 (46l, the A199 (2) walk): + the held RUN — a Run again that comes back with questions is a new thread, not the old one
    { detail: { jobId: node.jobId, runKey: node.ref?.primary?.row?.id ?? node.ref?.id ?? null, company: companyLabel(node.company), questions: heldQuestionsFor(node) } }));
  const rerunKey = (job) => `${job?.jobId}:${job?.id ?? job?.runJobId ?? ""}`;
  const retryJob = async (job) => {
    const k = rerunKey(job);
    if (rerunning[k]) return;
    setRerunning(m => ({ ...m, [k]: "busy" }));
    const r = await draftJob?.(job, companyLabel(job.company));
    setRerunning(m => { const n = { ...m }; if (r) n[k] = "started"; else delete n[k]; return n; });
  };
  // ⭐ A181 (5c)(5d): the held drafts that can run again, the bulk re-run (free), and the day's new-draft allowance in words.
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkMsg, setBulkMsg] = useState("");
  const slots = applySlots;
  const [bannerGone, setBannerGone] = useState(false);
  const heldRerunnableFrom = (ns) => (ns || []).filter(n => n && n.kind === "held" && n.jobId != null && !n.ref?.postingGone)
    .map(n => ({ jobId: n.jobId, company: n.company, title: n.title, runJobId: (n.ref?.primary?.row || n.ref)?.id }));
  // ⭐ 46f · A181 (5c) "Re-run selected": the bulk acts on the ones ticked in its own list (Choose which), all by default.
  // ⛔ D113 U9 holds: no select mode on the tree — the ticks live in the bulk block, beside the two buttons they steer.
  const [heldPick, setHeldPick] = useState(null);   // null = every held draft; a Set of jobIds once the person un-ticks one
  const [choosingHeld, setChoosingHeld] = useState(false);
  const chosenHeldFrom = (ns) => { const all = heldRerunnableFrom(ns); return heldPick ? all.filter(h => heldPick.has(h.jobId)) : all; };
  const toggleHeld = (ns, jobId) => setHeldPick(prev => {
    const s = new Set(prev || heldRerunnableFrom(ns).map(h => h.jobId));
    if (s.has(jobId)) s.delete(jobId); else s.add(jobId);
    return s;
  });
  const slotLine = slots && Number.isFinite(Number(slots.remaining))
    ? `${slots.remaining} of ${slots.limit} new drafts left in the last 24 hours · running a draft again is free` : "";
  const rerunHeld = async (list) => {
    setBulkBusy(true); setBulkMsg("");
    let started = 0, refused = 0;
    for (const h of list) { try { const r = await draftJob?.({ jobId: h.jobId, company: h.company, title: h.title }, companyLabel(h.company)); if (r?.ok === false) refused++; else started++; } catch { refused++; } }
    setBulkBusy(false);
    setBulkMsg(`Started ${started} again${refused ? ` · ${refused} could not start (they say why on their rows)` : ""}. Trying again is free.`);
  };

  // The remedy for a STALE or unpreparable handoff (AB1 requirement 5): a fresh run, which produces
  // a fresh packet. There is no per-job re-dispatch endpoint, so it says what it actually did rather
  // than implying the application resumed by itself.
  const rerunJob = (job) => {
    setHandoffMsg(null);
    draftJob?.(job, companyLabel(job.company));
  };

  /**
   * AB4 requirement 5: a missing resume is a PROBLEM WITH A ONE-CLICK FIX. The click puts the job
   * back on the queue, because the run is what generates a resume (the pipeline's CASE C), and the
   * message says what actually happened rather than implying a resume now exists.
   */
  const generateResume = (job) => { draftJob?.(job, companyLabel(job.company)); };

  // ── D113 UI · THE TREE ──────────────────────────────────────────────────────────────────────
  // ⭐ D146 · the table's filter, search, period and sort; ONE thing open at a time (a row, or a run in the timeline).
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [period, setPeriod] = useState("any");
  const [onDate, setOnDate] = useState("");   // ⭐ owner 12-02: the Database's calendar — one day, "YYYY-MM-DD" (local), or none
  // D149: the search and the period sit behind the filter row's last button, Search (not on the sketch's first screen).
  const [findOpen, setFindOpen] = useState(false);
  // D149 (11-03): the table opens in the sketch's order — what needs you first (status), every header still sorts.
  const [sort, setSort] = useState(DEFAULT_SORT);
  const [open, setOpen] = useState(null);
  const [pane, setPane] = useState(null);
  const pendingPane = useRef(null);   // ⛔ owner 12-02: a bubble's Résumé button opens the row on that pane (set once the row opens)
  const [phoneView, setPhoneView] = useState("table");
  // ⭐ 46y · home-sketch.html: Home's two parts — Applications · Inbox ("4 new": messages newer than the newest one this
  // browser has shown; a per-viewer convenience, so localStorage, guarded).
  const [homeTab, setHomeTab] = useState("apps");
  const [rowAsk, setRowAsk] = useState(null);   // ⛔ owner 12-02: the opened row whose answers box is open (the Filled stop opens it)
  const [inboxHead, setInboxHead] = useState({ total: 0, fresh: 0 });
  const INBOX_SEEN = "draft:inbox-seen-at";
  useEffect(() => {
    let off = false;
    api("/api/inbox").then(d => {
      if (off) return;
      let seen = 0; try { seen = Number(localStorage.getItem(INBOX_SEEN)) || 0; } catch { /* storage refused */ }
      const ms = Array.isArray(d?.messages) ? d.messages : [];
      setInboxHead({ total: ms.length, fresh: ms.filter(m => Number(m.receivedAt) > seen).length });
    }).catch(() => {});
    return () => { off = true; };
  }, []);
  const inboxSeen = useCallback((top) => {
    try { if (Number(top) > (Number(localStorage.getItem(INBOX_SEEN)) || 0)) localStorage.setItem(INBOX_SEEN, String(top)); } catch { /* storage refused */ }
    setInboxHead(h => (h.fresh ? { ...h, fresh: 0 } : h));
  }, []);
  // Settings → View: the table, or The Table's full sheet (a deep link with ?sheet= opens the sheet, as /app/database did).
  const [listView, setListView] = useState(() => { try { return new URLSearchParams(window.location.search).get("sheet") ? "sheet" : "table"; } catch { return "table"; } });
  const [sheetAt, setSheetAt] = useState(null);   // { sheet, jobId } — "I applied" opens the sheet's Pending at that job
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [rowMsg, setRowMsg] = useState("");
  const [runNowState, setRunNowState] = useState({ busy: false, msg: "" });   // ⭐ A166 (2) Run now
  // ⭐ A179 F6: the run processor's health for this person (GET /api/apply/health) — a stalled queue is SAID, never shown
  // as progress. Read on mount and every minute while the panel is open.
  const [runnerHealth, setRunnerHealth] = useState(null);
  useEffect(() => {
    let live = true;
    const read = () => api("/api/apply/health").then(h => { if (live) setRunnerHealth(h || null); }).catch(() => {});
    read();
    const t = setInterval(read, 60 * 1000);
    return () => { live = false; clearInterval(t); };
  }, []);
  const [pickMsg, setPickMsg] = useState("");
  // U4 · "Make it now", per pick: { busy } while it is made, then { ok, message, atsScore }.
  const [madeNow, setMadeNow] = useState({});
  // U5 · a sent row's own action in its lead card: { key, kind: "date" | "note", date, time, note, busy, message }.
  const [rowEdit, setRowEdit] = useState(null);
  const [leftOut, setLeftOut] = useState({});
  const [, rerender] = useState(0);
  // U4: a leaf's data is asked for only when the leaf is opened, once (lib/draftHouseTree.js).
  const answersCache = useRef(null);
  if (!answersCache.current) answersCache.current = createLeafCache((runJobId) => loadAnswers(runJobId));
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(t); }, []);

  const picks = useMemo(() => (d113.runs || []).flatMap(r => r.picks || []), [d113.runs]);
  const nodes = buildNodes({
    pending: applyPending, heldApplications, gatedJobs: applyGatedJobs, inFlight: applyInFlight, line: applyLine,
    brokeApplications, tableRows, picks, questions: applyQuestions, packetFor: handoffPacketFor, companyLabel, now,
  });
  const timeZone = settings?.timeZone;
  const held = !!runBar?.hold?.held;
  const picksOn = settings?.picks === true;
  const nextRunAt = held ? null : (d113.nextRunAt || ((fullAuto || picksOn) ? nextRunFromSettings(settings, now) : null));
  const tree = buildTree({ runs: d113.available ? d113.runs : null, nodes, nextRunAt, timeZone, now });
  // ⭐ D146: the timeline shows every run; filtering and search are the table's.
  const treeShown = treeView(tree, {});
  const view = treeShown;
  const brokenConnections = [...connectionsFromStopped(stoppedItems), ...connections];
  // ⭐ D146 · THE TABLE: one row per job — the nodes and The Table's history, merged (lib/trackerRows.js).
  const rows = trackerRows({ nodes, history, now });
  const periodDays = TRACKER_PERIODS.find(p => p[0] === period)?.[2] ?? null;
  const dayOf = (ms) => { if (!ms) return ""; const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const shownRows = sortRows(trackerView(rows, { filter, q, periodDays, now }), sort).filter(r => !onDate || dayOf(r.at) === onDate);
  const dateMarkers = {};
  for (const r of rows) { const k = dayOf(r.at); if (k) dateMarkers[k] = (dateMarkers[k] || 0) + 1; }
  const fcounts = filterCounts(rows);
  const summary = homeSummary(rows, now);
  const ready = readyToSend(rows);
  // CSV out: exactly the rows shown that The Table knows (D55 (i)).
  const csvRows = shownRows.map(r => r.hist).filter(Boolean);
  const exportExcel = async () => { try { await downloadExcel(user?.username); } catch (e) { setRowMsg(`Export failed: ${e.message}`); } };
  const sendAllReady = () => {
    if (!ready.length) return;
    if (window.confirm(sendAllConfirmText(ready, approvalCap))) decidePending(ready.map(r => r.runJobId), true);
  };

  // U4 · one branch open at a time; Escape closes. Opening from the side scrolls the tree to it.
  const step = (action) => setOpen(o => branchStep(o, action));
  useEffect(() => {
    const onKey = (e) => { if (e.key === "Escape" && !settingsOpen && !applyRunDetailOpen) setOpen(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [settingsOpen, applyRunDetailOpen]);
  // ⭐ D146 · a timeline bubble opens THAT ROW in the table, in place, and scrolls to it (a filter hiding it is cleared).
  const openRow = (key) => {
    if (!shownRows.some(r => r.key === key)) { setFilter("all"); setQ(""); setPeriod("any"); }
    setListView("table"); setPhoneView("table");
    setOpen({ type: "job", key });
    requestAnimationFrame(() => {
      const el = document.querySelector(`[data-tracker-table] [data-row="${CSS.escape(key)}"]`);
      el?.scrollIntoView?.({ block: "center", behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  };
  // A pane belongs to the row it was opened in: opening another row starts with none shown.
  useEffect(() => { setPane(pendingPane.current); pendingPane.current = null; }, [open?.key]);
  // ⛔ An own statement (an attestation, an eligibility answer) is never sent from a value the system seeded.
  useEffect(() => {
    const ask = open?.type === "job" ? nodes.find(n => n.key === open.key)?.question : null;
    if (ask && ask.proposed != null && isOwnStatement(ask, [ask]) && questionDrafts?.[ask.question] === ask.proposed) {
      setQuestionDrafts(prev => ({ ...prev, [ask.question]: "" }));
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // "Full page" — the application's own page (JobWorkspacePanel): beside the tree on a wide screen.
  const openFull = (jobId) => {
    if (jobId == null) return;
    if (sideDetail) setSideJob(String(jobId)); else navigate(`/app/job/for/${encodeURIComponent(jobId)}`);
  };
  const pickAct = async (node, act) => {
    const r = await actOnPick(node.pickId, act);
    setPickMsg(r.message);
    if (r.ok) loadRuns().then(setD113);
  };
  // U4 · "Make it now": the pick's tailored résumé before Apply. The pick stays a pick; nothing is sent.
  const makeNow = async (node) => {
    setMadeNow(m => ({ ...m, [node.pickId]: { busy: true } }));
    const r = await makePickResume(node.pickId);
    setMadeNow(m => ({ ...m, [node.pickId]: { ok: r.ok, message: r.message, atsScore: r.atsScore } }));
    if (r.ok) loadRuns().then(setD113);
  };
  // U5 · Withdraw / Add the date / Note why — each recorded in draft only; ⛔ nothing goes to the employer.
  const afterRowAct = (node, r) => {
    setRowEdit(r.ok ? { key: node.key, kind: "done", message: r.message } : { ...(rowEdit || { key: node.key }), busy: false, message: r.message });
    if (r.ok) loadTableRows().then(setTableRows);
  };
  // ⛔ Withdraw never claims to withdraw: it opens the company's page (the action's link) and asks for "I withdrew it".
  const withdrawRow = (node) => setRowEdit({ key: node.key, kind: "withdraw" });
  const confirmWithdrawnRow = async (node) => {
    setRowEdit({ key: node.key, kind: "withdraw", busy: true });
    afterRowAct(node, await confirmWithdrawn(node.applicationId));
  };
  const saveRowEdit = async (node) => {
    const e = rowEdit;
    setRowEdit({ ...e, busy: true });
    afterRowAct(node, e.kind === "date"
      ? await setInterviewDate(node.applicationId, e.date, e.time, e.timeZone)
      : await saveNoteWhy(node.applicationId, e.note, e.reasons));
  };
  const portalFor = (node) => applyGatePortals.find(p => (applyHandoffPackets || []).some(k => k.expectedOrigin === p.origin && String(k.jobId) === String(node.jobId)));
  const yourself = (row) => row?.applyUrl
    ? [{ id: "yourself", label: "Apply yourself", href: row.applyUrl, onClick: (e) => postingClick(row, e, { intent: "apply" }) }] : [];
  const clearIt = (r) => ({ id: "clear", label: "Clear", disabled: appBusy(r),
    title: "Clear — into the bin for 7 days, restorable, then purged. Not a Pass.", onClick: () => hideApplication(r) });

  /** U5 · the next action per state. Today's obstacle cards became these. */
  const actionsFor = (node) => {
    const r = node.ref;
    switch (node.kind) {
      case "approval": return [
        { id: "approve", label: "Approve & send", kind: "primary", disabled: pendingBusy,
          title: "Approving submits it to the employer and cannot be undone.", onClick: () => decidePending([r.runJobId], true) },
        { id: "reject", label: "Reject", kind: "danger", disabled: pendingBusy, onClick: () => decidePending([r.runJobId], false) },
        // D53: Clear behaves the same in every unsent state — here too.
        { id: "clear", label: "Clear", disabled: binBusy, title: "Clear — into the bin for 7 days, restorable. Not a Pass.",
          onClick: () => clearRunJobs({ runJobIds: [r.runJobId] }) },
      ];
      case "held": {
        const row = r.primary?.row || r;
        // ⭐ A179 F5: every held run can be RUN AGAIN from its own row — a new Draft of the same job (after a profile fix,
        // a saved answer) — not only from the board.
        // ⭐ A181 (5a): a re-run is FREE (draftSlots counts new jobs only) and always uses the current code (a new run).
        const rr = rerunning[rerunKey(row)];
        const runAgain = !r.postingGone ? [{ id: "rerun", label: rr === "busy" ? "Starting…" : rr === "started" ? "Running again…" : "Run again",
          disabled: !!rr,
          title: rr === "started" ? "A new draft of this job is running with draft's current fixes — its result replaces this row."
            : "Draft this job again now with draft's current fixes — free: running a draft again never uses a new one.",
          onClick: () => retryJob(row) }] : [];
        // 46j (owner 11-13: "dont know what answer means when the questions are right there"): no "Answer" button — the
        // stepper (and Ask draft) take the answers and its own Finish saves them.
        if (node.why === "question") return [
          // ⭐ A181 (5b): "Cancel this draft" — out of Needs you, into Cleared (Restore for 7 days); nothing was sent, so its draft comes back.
          ...runAgain, { ...clearIt(r), id: "cancel", label: "Cancel this draft",
            title: "Cancel it — it moves to Cleared, where you can restore it for 7 days. Nothing was sent, so its draft comes back to you." },
        ];
        // D53: one word for one act — a posting that is gone is CLEARED like anything else (Restore is in the bin).
        if (node.why === "gone") return [clearIt(r)];
        if (node.why === "empty") return [
          ...(heldQuestionsFor(node).length ? [] : [{ id: "answer", label: "Answer them", kind: "primary", onClick: () => openApplicationReview(r) }]),
          ...runAgain, ...yourself(row)];
        const packet = handoffPacketFor?.(r.primary?.row) || handoffPacketFor?.(r);
        if (needsEmployerPortal(row) && !packet && row.applyUrl && !r.postingGone) {
          const [portalAction] = yourself(row);
          return [
            { ...portalAction, label: "Open employer portal", kind: "primary" },
            { id: "open", label: "Review application", onClick: () => openApplicationReview(r) },
            clearIt(r),
          ];
        }
        const resumable = !!packet && !packet.postingGone && !packet.stale && !r.postingGone;
        // ⭐ D52: a stale (or never-built) packet is ONE click from fresh — a new Draft of the same job.
        const life = packetLife(packet);
        // Only a packet that EXISTED and went stale: a hold with no packet (a cap, the pause) is not
        // cleared by drafting again.
        const prepare = !resumable && !r.postingGone && !!packet && life.state === "stale";
        if (prepare) return [
          { id: "prepare", label: "Prepare again", kind: "primary",
            title: `${life.line} A new Draft prepares them now and waits for you — it uses one of your drafts.`,
            onClick: () => retryJob(r.primary?.row || r) },
          clearIt(r),
        ];
        return [
          // THE AC1 DEFECT, STILL FIXED: the non-resumable arm is the SCOPED handler.
          { id: "open", label: resumable ? "Open & fill" : "Open", kind: "primary",
            title: resumable
              ? `${life.line} Opens the application in your own browser and fills it with the ${packet.answerCount} answer${packet.answerCount === 1 ? "" : "s"} we already resolved. You review and submit.`
              : "Open this application's review — only this one",
            onClick: resumable ? () => openHandoff(packet, r) : () => openApplicationReview(r) },
          // AB4 requirement 5, with its guard: only where the résumé is what is actually wrong.
          ...(r.primary?.resumeBlocked && !r.primary?.row?.resumeAvailable ? [{ id: "resume", label: "Generate résumé", onClick: () => generateResume(row) }] : []),
          ...runAgain, ...yourself(row), clearIt(r),
        ];
      }
      case "gated": {
        // ⭐ A186-CAPTCHA (1b): a held CHECK (not a sign-in) — Solve it here re-runs it from what was made and shows the
        // check live (components/LiveCheck.jsx starts it; one way to start a re-run). No deadline.
        if (solvableHere(r)) return [
          { id: "solve", label: "Solve it here", kind: "primary",
            title: "Opens the form again with your saved answers and the same résumé, presses Submit, and shows you the check — no new draft is used.",
            onClick: () => window.dispatchEvent(new CustomEvent("draft:solve-check", { detail: { runJobId: r.id } })) },
          ...yourself(r)];
        const portal = portalFor(node);
        if (needsEmployerPortal(r) && !portal && r.applyUrl && !r.postingGone) {
          const [portalAction] = yourself(r);
          return [
            { ...portalAction, label: "Open employer portal", kind: "primary" },
            { id: "open", label: "Review application", onClick: () => openApplicationReview({ ...r, rows: [r] }) },
          ];
        }
        return [{ id: "signin", label: "Sign in again", kind: "primary",
          onClick: portal ? () => openPortalReview(portal) : () => openApplicationReview({ jobId: r.jobId, rows: [r], company: r.company, title: r.title }) },
          ...yourself(r)];
      }
      case "inflight":
        return r.abortable === false ? [] : [{ id: "stop", label: "Stop this one", disabled: historyBusyId === r.id, onClick: () => rowAbort(r) }];
      case "line":
        return [{ id: "remove", label: "Stop this one", disabled: lineBusyId === r.run.id, onClick: () => removeFromLine(r.run.id) }];
      case "broke": {
        const lead = r.primary || {};
        const row = lead.row || r;
        if (node.why === "noconfirm") return [
          row.screenshotAvailable
            ? { id: "check", label: "Check it", kind: "primary", href: artifactUrl(row.id, "screenshot") }
            : { id: "check", label: "Check it", kind: "primary", onClick: () => loadApplyRunDetail(row.runId) },
          { id: "again", label: "Run it again", onClick: () => retryJob(row) }, ...yourself(row)];
        return [
          lead.retryable
            ? { id: "again", label: "Run it again", kind: "primary", title: "Draft it again — a new run, and nothing is sent until you approve it", onClick: () => retryJob(row) }
            : { id: "log", label: "The run's log", kind: "primary", onClick: () => loadApplyRunDetail(row.runId ?? r.runId) },
          ...yourself(row), clearIt(r),
        ];
      }
      case "pick": return node.ring === "pick" ? [
        { id: "apply", label: "Apply", kind: "primary", onClick: () => pickAct(node, "apply") },
        { id: "pass", label: "Pass", onClick: () => pickAct(node, "pass") },
      ] : [];
      // Sent and replied: the application's own page holds the prep, the emails and the outcome.
      // U5: Withdraw, Add the date and Note why act here (on the ladder; nothing is sent to the employer).
      case "sent": return [
        { id: "heard", label: "I heard back", kind: "primary", onClick: () => openFull(node.jobId) },
        // Opens the company's own page for the application in a new tab (LeadCard renders an href as target=_blank).
        { id: "withdraw", label: "Withdraw", ...(r.url ? { href: r.url } : {}),
          title: `Opens ${node.company}'s page. draft cannot withdraw it for you.`, onClick: () => withdrawRow(node) },
      ];
      case "withdrawn": return [];
      case "reply": {
        if (node.status === "rejected") return [{ id: "note", label: "Note why", kind: "primary",
          onClick: () => setRowEdit({ key: node.key, kind: "note", note: r.rejection?.note || "", reasons: r.rejection?.reasons || [] }) }];
        const label = { interview: "Open interview prep", assessment: "Prep for it", offer: "Open it" }[node.status] || "Open it";
        // Add the date — an interview or an assessment; editable (opened with the date already saved).
        return [{ id: "reply", label, kind: "primary", onClick: () => openFull(node.jobId) },
          ...((node.status === "interview" || node.status === "assessment") ? [{ id: "date", label: r.interview ? "Change the date" : "Add the date",
            onClick: () => setRowEdit({ key: node.key, kind: "date", date: r.interview?.ymd || "", time: r.interview?.time || "",
              timeZone: r.interview?.timeZone || viewerTimeZone() }) }] : [])];
      }
      default: return [];
    }
  };

  /** The run-job a node's leaves read (answers, the picture of the form, the résumé). */
  const runJobOf = (node) => node.kind === "approval" ? node.ref.runJobId
    : (node.kind === "held" || node.kind === "broke") ? (node.ref.primary?.row?.id ?? node.ref.rows?.[0]?.id ?? null)
    : (node.kind === "gated" || node.kind === "inflight") ? node.ref.id : null;
  const rowsOf = (node) => (node.kind === "held" || node.kind === "broke") ? (node.ref.rows || [])
    : (node.kind === "gated" || node.kind === "inflight") ? [node.ref] : [];
  const sentAlready = (node) => node.ring === "sent" || node.ring === "reply" || node.kind === "withdrawn";

  const AnswersBody = ({ node }) => {
    const id = runJobOf(node);
    const entry = answersCache.current.get(id);
    useEffect(() => { if (id != null) answersCache.current.open(id, () => rerender(n => n + 1)); }, [id]);
    if (id == null) return <p className="dh-fold__quiet">No form was filled for this one yet.</p>;
    if (entry.state !== "ready") return <p className="dh-fold__quiet">{entry.state === "error" ? entry.error : "Reading the answers…"}</p>;
    const rows = answerRows(entry.data.answers, entry.data.openQuestions);
    if (!rows.length) return <p className="dh-fold__quiet">No answers recorded.</p>;
    return (
      <>
        {rows.map((a, i) => (
          <div key={i} className="dht-r" data-answer-row={a.own ? "own" : a.guess ? "guess" : "plain"}>
            <span>{a.label}{a.guess && <span className="dht-flag"> read this: matched loosely</span>}
              {a.own && <span className="dht-own"> your own statement</span>}</span>
            <span className="dht-r__s">{a.shown}</span>
            {/* ⭐ D165 (5): each answer's source, in plain words. */}
            <small className="dht-r__s" data-answer-source={a.provenance || (a.asked ? "asked" : a.own ? "own" : "draft")}>{answerSource(a)}</small>
          </div>
        ))}
        {node.kind === "approval" && (
          <button type="button" className="dh-btn" onClick={() => openApprovalReview(node.ref)}>Review every answer</button>
        )}
      </>
    );
  };

  const leavesFor = (node) => {
    const id = runJobOf(node);
    const row = node.kind === "approval" ? node.ref : (node.ref?.primary?.row || node.ref?.job || node.ref);
    const rows = rowsOf(node);
    const out = [];
    out.push({ id: "happened", label: "What happened",
      sub: node.kind === "pick" ? "picked" : rows.length ? `${rows.length} attempt${rows.length === 1 ? "" : "s"}${node.ring === "stop" ? ", stopped" : ""}` : "",
      body: () => (
        <>
          {node.kind === "pick" && <p className="dh-fold__quiet">Picked {node.line ? `— ${node.line}` : "for you"}. Nothing is sent until you tap Apply.</p>}
          {node.kind === "approval" && <p className="dh-fold__quiet">Filled and checked. Nothing has been sent.</p>}
          {sentAlready(node) && <p className="dh-fold__quiet">{node.say}</p>}
          {/* An in-flight row is progress: its own line, with Stop and the run's detail. */}
          {node.kind === "inflight" ? (
            <ApplicationRow job={node.ref} theme={theme} variant="inFlight"
              artifactUrl={artifactUrl} onOpenRun={loadApplyRunDetail}
              onAbort={rowAbort} busy={historyBusyId === node.ref.id} />
          ) : rows.map(rw => (
            <AttemptRow key={rw.id} job={rw} theme={theme} artifactUrl={artifactUrl} packetFor={handoffPacketFor}
              onHandoff={openHandoff} onRerun={rerunJob} />
          ))}
          {/* A held application's problems, in the review scoped to it (AC1: never the unscoped one). */}
          {node.kind === "held" && (() => { const r = node.ref; return (
            <button type="button" className="dh-btn" onClick={() => openApplicationReview(r)}>Open its review</button>
          ); })()}
          {(row?.runId != null) && (
            <button type="button" className="dh-btn" onClick={() => loadApplyRunDetail(row.runId)}>The run's log</button>
          )}
        </>
      ) });
    if (node.kind !== "pick" && !sentAlready(node)) {
      out.push({ id: "answers", label: "Answers",
        sub: node.kind === "approval" ? `${node.ref.answerCount} filled${node.ref.guessCount ? ` · ${node.ref.guessCount} to read` : ""}` : "every field and value",
        body: () => <AnswersBody node={node} /> });
      const shot = node.kind === "approval" ? node.ref.screenshotAvailable : row?.screenshotAvailable;
      out.push({ id: "form", label: "The form as filled", sub: "a picture of the page",
        body: () => (
          <>
            {shot && id != null
              ? <a className="dh-btn" href={artifactUrl(id, "screenshot")} target="_blank" rel="noreferrer">What we filled ↗</a>
              : <p className="dh-fold__quiet">No picture of this one.</p>}
            <p className="dh-fold__quiet">Read it before you approve. After sending it is the record of what went out.</p>
          </>
        ) });
    }
    const made = node.kind === "pick" ? (madeNow[node.pickId] || {}) : {};
    const pickReady = node.kind === "pick" && (node.ref?.resumeReady === true || made.ok === true);
    out.push({ id: "resume", label: "Your résumé for it",
      sub: node.kind === "pick" ? (pickReady ? "made" : "made after you tap Apply") : "",
      body: () => node.kind === "pick" ? (
        <>
          {pickReady
            ? <p className="dh-fold__quiet">Made{made.atsScore != null ? <>. Résumé: <AtsInk score={made.atsScore} /></> : ""}. Nothing was sent.</p>
            : <p className="dh-fold__quiet">Not made yet: it is tailored only after you tap Apply.</p>}
          {/* 46j (owner 11-13): no "What we changed" line here — it is a side panel beside the tailored résumé (ResumeEditorHost). */}
          {/* ⭐ D171 FIX 4: the résumé opens in draft's editor, never only a link to Profile. */}
          {pickReady && node.jobId != null && (
            <AttemptResume jobId={node.jobId} company={node.company} artifactUrl={artifactUrl} className="dh-btn" />
          )}
          {/* U4: Make it now — only for a pick still waiting for Apply (after Apply the run makes it). */}
          {!pickReady && node.ring === "pick" && (
            <button type="button" className="dh-btn" data-action="make-now" disabled={!!made.busy}
              title="Tailors it now. Uses one of your drafts. Nothing is sent." onClick={() => makeNow(node)}>
              {made.busy ? "Making it…" : "Make it now"}
            </button>
          )}
          {made.message && !made.ok && <p className="dh-fold__quiet" role="status">{made.message}</p>}
        </>
      ) : (
        <>
          {node.kind === "approval" && (
            <p className="dh-fold__quiet">
              {node.ref.generationDeferred
                ? <>No résumé yet — approving writes the tailored one. Base résumé: <AtsInk score={node.ref.baseAts?.score ?? null} band={node.ref.baseAts?.band ?? null} />.</>
                : <>Résumé: <AtsInk score={node.ref.resume?.atsScore ?? null} />.</>}
              {approvalCap ? ` ${approvalCap.remaining} of ${approvalCap.limit} approvals left today.` : ""}
            </p>
          )}
          {node.kind === "approval" && node.ref.resume?.artifactId != null && (
            <PlausibilityFlags src={`/api/resumes/${encodeURIComponent(node.ref.resume.artifactId)}/plausibility`} title="Does the tailored résumé add up?" />
          )}
          {/* 46j (owner 11-13: "remove this prompt from here, and move the entire what we changed panel as a side panel beside
              the resume tailored for this job"): opening the résumé shows What we changed beside it (ResumeEditorHost). */}
          {/* ⭐ D171 FIX 4 (owner 11-06: "resume on home should open the resume sandbox editor, but its taking me to your
              resumes"): every row's résumé opens in the editor — the attempt's own, else the job's tailored one; read-only
              once it was sent. It was offered on rows waiting for approval only, so the rest showed just the Profile link. */}
          {(runJobOf(node) != null || node.jobId != null) && !(node.kind === "approval" && !node.ref.resume?.available) && (
            <AttemptResume runJobId={runJobOf(node)} jobId={node.jobId ?? null} sent={sentAlready(node)}
              company={node.company} artifactUrl={artifactUrl} className="dh-btn" />
          )}
        </>
      ) });
    out.push({ id: "job", label: "The job", sub: "the job, why it was picked",
      body: () => (
        <>
          {node.line && <p className="dh-fold__quiet">{node.line}</p>}
          {othersLine(row)}
          {/* ⭐ D171 FIX 3: an application's posting opens IN PLACE — the JD as stored when it was made, Open the original,
              and the Résumé beside it to compare. A pick is not an application yet: its posting is the live one. */}
          {node.kind !== "pick" && (runJobOf(node) != null || node.jobId != null) ? (
            <AttemptPosting runJobId={runJobOf(node)} jobId={node.jobId ?? null} fallbackUrl={row?.applyUrl || null}
              className="dh-btn" noteClassName="dh-fold__quiet" actsClassName="dht-acts">
              {!(node.kind === "approval" && !node.ref.resume?.available) && (
                <AttemptResume runJobId={runJobOf(node)} jobId={node.jobId ?? null} sent={sentAlready(node)}
                  company={node.company} artifactUrl={artifactUrl} className="dh-btn" />
              )}
              {node.jobId != null && <a className="dh-btn" href={jobDetailHref(node.jobId)}>On the board</a>}
            </AttemptPosting>
          ) : (<>
            {row?.applyUrl && (
              <a className="dh-btn" href={row.applyUrl} target="_blank" rel="noreferrer" onClick={(e) => postingClick(row, e)}>The job ad ↗</a>
            )}
            {node.jobId != null && <a className="dh-btn" href={jobDetailHref(node.jobId)}>On the board</a>}
          </>)}
        </>
      ) });
    return out;
  };

  // ⭐ D146 · THE OPENED ROW — in place, one at a time: the eyebrow and headline for its stage, the panes on demand,
  // the stage's actions. Its panes are Draft House's leaves, grouped (PANE_LEAVES) — the posting (the job), the résumé,
  // the answers (every field, the form as filled, what happened) — and the application's emails (D103 / D112).
  const PANE_LEAVES = { posting: ["job"], resume: ["resume"], answers: ["answers", "form", "happened"] };
  const profileLink = <button type="button" className="dh-btn" data-profile-link="" onClick={() => navigate("/app/profile")}>Your résumés, in Profile</button>;
  const paneFor = (row) => (id) => {
    if (id === "emails") return <EmailsBody row={row} />;
    if (!row.node) return <HistoryBody row={row} pane={id} />;
    const ls = leavesFor(row.node).filter(l => (PANE_LEAVES[id] || []).includes(l.id));
    return (
      <>
        {ls.map(l => (
          <section key={l.id} className="dht-deep" data-leaf-body={l.id}>
            <b>{l.label}</b>{l.sub && <span className="dht-r__s">{l.sub}</span>}
            {l.body()}
          </section>
        ))}
        {id === "resume" && profileLink}
      </>
    );
  };
  // A Table-only row (an application recorded, imported or sent before Draft House saw it): what the history knows.
  const HistoryBody = ({ row, pane: id }) => {
    const h = row.hist || {};
    // ⭐ D171 FIX 3: the posting opens in place here too — the person's own application's copy, else today's, said so.
    if (id === "posting") return row.jobId != null ? (
      <AttemptPosting jobId={row.jobId} fallbackUrl={h.applyUrl || null}
        className="dh-btn" noteClassName="dh-fold__quiet" actsClassName="dht-acts">
        {!h.imported && <AttemptResume recordId={h.recordId ?? null} jobId={row.jobId} sent company={row.company} className="dh-btn" />}
        {h.postingListed && <a className="dh-btn" href={jobDetailHref(row.jobId)}>On the board</a>}
      </AttemptPosting>
    ) : (
      <div className="dht-acts">
        {h.applyUrl
          ? <a className="dh-btn" href={h.applyUrl} target="_blank" rel="noreferrer" onClick={(e) => postingClick(h, e)}>The job ad ↗</a>
          : <p className="dh-fold__quiet">The job's details weren't saved for this one.</p>}
      </div>
    );
    if (id === "resume") return (
      <>
        {h.imported && <p className="dh-fold__quiet">Sent elsewhere — imported, so draft has no résumé for it.</p>}
        <div className="dht-acts">
          {!h.imported && (h.recordId != null || row.jobId != null) && (
            <AttemptResume recordId={h.recordId ?? null} jobId={row.jobId ?? null} sent company={row.company} className="dh-btn" />
          )}
          <WhatWeSentLink jobId={row.jobId} recordId={h.recordId} jobLabel={row.company} className="dh-btn" />{profileLink}
        </div>
      </>
    );
    return null;
  };
  // The Emails pane: the application's own mail, read when the pane opens (GET /api/pipeline/job-for/:jobId), once.
  const emailsCache = useRef(null);
  if (!emailsCache.current) emailsCache.current = createLeafCache((jobId) => api(`/api/pipeline/job-for/${encodeURIComponent(jobId)}`));
  const EmailsBody = ({ row }) => {
    const id = row.jobId != null ? String(row.jobId) : null;
    const entry = id != null ? emailsCache.current.get(id) : { state: "none" };
    useEffect(() => { if (id != null) emailsCache.current.open(id, () => rerender(n => n + 1)); }, [id]);
    const mail = entry.state === "ready" ? (entry.data?.emails || []) : [];
    return (
      <>
        {entry.state === "loading" || entry.state === "idle" ? <p className="dh-fold__quiet">Reading the emails…</p>
          : mail.length === 0 ? <NoteCard id="no-email" title="No emails yet" data-no-email="">Replies you forward to your draft inbox, or read through Gmail, appear here.</NoteCard>
          : mail.map(m => (
            <div key={m.id} className="dht-r" data-email={m.id}>
              <span><b>{m.subject || "(no subject)"}</b>{m.preview ? <span className="dht-r__s"> {m.preview}</span> : null}</span>
              <span className="dht-r__s">{m.category}{m.receivedAt ? ` · ${new Date(m.receivedAt * 1000).toLocaleDateString()}` : ""}</span>
            </div>
          ))}
        <div className="dht-acts"><button type="button" className="dh-btn" data-open-inbox="" onClick={() => { setOpen(null); setHomeTab("inbox"); }}>The inbox</button></div>
      </>
    );
  };

  // ⭐ D146 · A ROW'S ACTIONS: Draft House's for its node (actionsFor — unchanged), then the stage's own
  // (lib/trackerRows.js stageActions) that the node's set does not already carry, then a Table-only row's.
  const openSheet = (sheet, jobId) => { setSheetAt({ sheet, jobId }); setListView("sheet"); };
  const tableAct = async (row, path, init, done) => {
    setRowMsg("");
    try { await api(path, init); setRowMsg(done); }
    catch (e) { setRowMsg(`Not saved — ${e.message || "try again"}.`); }
    refreshTableRecords(); loadTableRows().then(setTableRows);
  };
  const recordReply = (row, outcome) => tableAct(row, `/api/apply/applications/${encodeURIComponent(row.jobId)}/response`,
    { method: "PATCH", body: JSON.stringify({ outcome, source: "manual" }) },
    outcome === RESPONSE_OUTCOME.NO_RESPONSE ? "Recorded: no reply." : `Recorded: ${RESPONSE_LABELS[outcome]?.label ?? outcome}.`);
  const extraAction = (row, id) => {
    const n = row.node, h = row.hist;
    switch (id) {
      case "edit": return n?.kind === "approval" ? { id, label: "Edit an answer", onClick: () => openApprovalReview(n.ref) } : null;
      case "form": return row.panes.includes("answers") ? { id, label: "See the form", onClick: () => setPane("answers") } : null;
      case "reply_ask": return (h?.ask || row.stage === "no_reply") && row.jobId != null
        ? REPLY_ASK.map(a => ({ id: `reply-${a.outcome}`, label: a.label, onClick: () => recordReply(row, a.outcome) })) : null;
      case "record": return !n && h ? { id, label: "I applied", kind: "primary", title: "Record when and how you applied — in the full sheet's Pending",
        onClick: () => openSheet("pending", row.jobId) } : null;
      case "did_not_apply": return !n && h?.recordState === "pending" ? { id, label: "I did not apply",
        onClick: () => tableAct(row, `/api/applications/pending/${encodeURIComponent(row.jobId)}/withdraw`, { method: "POST" }, "Moved to Not applied.") } : null;
      case "restore": return !n && h ? { id, label: "Restore", kind: "primary", title: "Back to Pending for another 14 days",
        onClick: () => tableAct(row, `/api/applications/not-applied/${encodeURIComponent(row.jobId)}/restore`, { method: "POST" }, "Restored to Pending.") } : null;
      default: return null;
    }
  };
  const rowActions = (row) => {
    const base = row.node ? actionsFor(row.node) : [];
    const have = new Set(base.map(a => a.id));
    const extra = stageActions(row.stage).filter(id => !have.has(id)).flatMap(id => [extraAction(row, id)].flat()).filter(Boolean);
    const n = row.node;
    // The application's own page (JobWorkspacePanel) — what the lead card's "Full page" was.
    // 46j (owner 11-13: "full page is also kinda redundant when we want the user to stay within draft"): no "Full page" on an
    // unsent application — everything it showed is in the opened row and its panes.
    const page = n ? []
      : row.hist?.recordId != null ? [{ id: "page", label: "Its own page", onClick: () => navigate(`/app/job/${row.hist.recordId}`) }] : [];
    return [...base, ...extra, ...page];
  };

  // ⭐ D165 (5) · the held application (held-application-sketch.html): its state's words, the steps the run took, one
  // quiet line for an earlier attempt. The answers' count comes from the approval packet when there is one.
  // ⭐ 46f (D165's "not done"): a FAILED earlier attempt joins the held application's earlier-attempts line — the held rows
  // come from /api/apply/review (held_review only), the failed ones from the stopped list. The held row stays first (it is
  // the application now); the earlier ones follow, newest first. Only the quiet line reads them — the reasons are untouched.
  const attemptsOf = (node) => {
    const own = rowsOf(node);
    if (node?.kind !== "held" || node.jobId == null || !own.length) return own;
    const ids = new Set(own.map(r => r.id));
    const when = (j) => j.finishedAt || j.startedAt || j.createdAt || 0;
    const failed = (applyStopped || []).filter(j => String(j?.jobId) === String(node.jobId) && !ids.has(j.id));   // every stopped attempt of this job (failed, skipped, cancelled …)
    return [own[0], ...[...own.slice(1), ...failed].sort((a, b) => when(b) - when(a))];
  };
  const heldFor = (node) => {
    const h = node ? heldHeadline(node) : null;
    if (!h) return null;
    const counts = node.kind === "approval" && Number.isFinite(node.ref?.answerCount)
      ? { filled: node.ref.answerCount, total: node.ref.answerCount + (node.ref.openCount || 0) } : null;
    // ⭐ 46j (owner 11-13: "we dont need to show all the questions cause we are showing one at a time each"): the row's
    // header no longer lists every held question — the stepper below asks them one at a time (its "See all N" keeps the list).
    return { ...h, steps: runSteps(node, { counts }), earlier: earlierAttempts(attemptsOf(node)), questions: [] };
  };
  const renderRow = (row) => {
    const node = row.node;
    const ask = node?.question;
    const h = heldFor(node);
    const hq = node ? heldQuestionsFor(node) : [];
    // ⛔ owner 12-02 (third pass): the route's stops open what they stand for — so the row's own buttons for the same things go
    // (The posting · Résumé · Answers, Run again · Cancel this draft — the row's button in the table does those), and so does the
    // filled-for-you card (the Filled stop opens the answers)
    const hasRoute = h?.steps?.length > 0;
    const postingUrl = row.applyUrl || row.hist?.applyUrl || null;
    const paneOf = { resume: "resume", attached: "resume", filled: "answers", you: "answers", sent: "emails" };
    // ⛔ owner 12-02: the answers box is on demand — the Filled (form) stop, or You, opens it when the row has questions
    const asksOpen = rowAsk === row.key;
    const onStop = (id) => {
      if (id === "posting") { if (postingUrl) { window.open(postingUrl, "_blank", "noopener,noreferrer"); return; } if (row.panes.includes("posting")) setPane(pane === "posting" ? null : "posting"); return; }
      if ((id === "filled" || id === "you") && hq.length) { setRowAsk(asksOpen ? null : row.key); return; }
      const p = paneOf[id];
      if (p && row.panes.includes(p)) setPane(pane === p ? null : p);
    };
    const canOpen = (id) => (id === "posting" ? !!postingUrl || row.panes.includes("posting")
      : (id === "filled" || id === "you") && hq.length ? true : !!paneOf[id] && row.panes.includes(paneOf[id]));
    const acts = hasRoute ? rowActions(row).filter(a => a.id !== "again" && a.id !== "cancel") : rowActions(row);
    return (
      <RowOpen row={row} pane={pane} onPane={setPane} paneBody={paneFor(row)} actions={acts} onClose={() => step({ type: "close" })}
        hidePanes={hasRoute ? ["posting", "resume", "answers"] : []}
        held={h} route={hasRoute ? <LedgerRoute stops={runStops(h.steps, { answers: hq.filter(x => x.kind !== "draft").length || hq.length })} onStop={onStop} canOpen={canOpen}/> : null}>
        {node && (<>
            {/* D90 P3: the CHANGES, read before Approve & send — nothing to show until the résumé is written. */}
            {node.kind === "approval" && !node.ref.generationDeferred && <ChangesSummaryLine jobId={node.ref.jobId} jobLabel={companyLabel(node.ref.company)} />}
            {/* ⭐ A181 (3b): the held questions ONE AT A TIME, typed (the old single inline box remains for a row whose
                questions were not named). ⛔ The user's own statement never starts filled. */}
            {/* ⛔ owner 12-02 ("the answers box at the top should replace the design inside each applications answer now button"): the
                row's questions in the ledger's answers box — the plate stepper beside what was filled for you; Ask draft on demand */}
            {hq.length > 0 && (asksOpen || !hasRoute) && (
              <div className="pl-lg-needs pl-lg-needs--row" data-row-answers="">
              <div className="pl-lg-ask">
              <HeldQuestionStepper face="plate" jobId={node.jobId} questions={hq} values={questionDrafts || {}}
                kicker={false} onLeave={() => step({ type: "close" })}
                askDraftLink={<button type="button" className="pl-q-link" data-action="open-questions-thread" onClick={() => openQuestionsThread(node)}>Ask draft</button>}
                setValue={(k, v) => setQuestionDrafts(prev => ({ ...prev, [k]: v }))}
                remember={questionRemember || {}} setRemember={(k, v) => setQuestionRemember?.(prev => ({ ...prev, [k]: v }))}
                busy={answersSaving} message={answersMsg}
                onFinish={() => submitApplyAnswers(true, { jobIds: [node.jobId], questions: hq.map(x => x.question) })} />
              </div>
              </div>
            )}
            {/* U5 · a question is answered INLINE. ⛔ The user's own statement never starts filled. */}
            {ask && heldQuestionsFor(node).length === 0 && (
              <div className="dht-ask" data-inline-question="">
                <input aria-label={ask.question} value={inlineAnswerStart(ask, questionDrafts?.[ask.question])}
                  onChange={(e) => setQuestionDrafts(prev => ({ ...prev, [ask.question]: e.target.value }))} />
                {/* D55 (f) + D165 (5): ticked keeps it — a salary for the scope the server names ("Use this for similar
                    jobs (engineering, US) next time"), any other answer for every employer. */}
                <label data-save-for-next-time="" data-save-scope={ask.salary ? (ask.scope || "open") : "all"}>
                  <input type="checkbox" checked={questionRemember[ask.question] !== false}
                    onChange={(e) => setQuestionRemember?.(prev => ({ ...prev, [ask.question]: e.target.checked }))} />
                  {saveForNextTimeLabel(ask)}
                </label>
                {answersMsg && <span className="dh-fold__quiet" role="status">{answersMsg}</span>}
              </div>
            )}
            {/* U5 · Add the date / Note why, inline in the lead card; a result line after any of the three. */}
            {/* U5 · Withdraw: the company's page opened in a new tab; the user confirms here once they have withdrawn. */}
            {rowEdit?.key === node.key && rowEdit.kind === "withdraw" && (
              <div className="dht-ask" data-row-edit="withdraw">
                <span>Withdraw it on {node.company}'s site; then confirm here.</span>
                <div className="dht-acts">
                  <button type="button" className="dh-btn" data-kind="primary" data-action="confirm-withdrawn"
                    disabled={!!rowEdit.busy} onClick={() => confirmWithdrawnRow(node)}>I withdrew it</button>
                  <button type="button" className="dh-btn" onClick={() => setRowEdit(null)}>Cancel</button>
                </div>
              </div>
            )}
            {rowEdit?.key === node.key && (rowEdit.kind === "date" || rowEdit.kind === "note") && (
              <div className="dht-ask" data-row-edit={rowEdit.kind}>
                {rowEdit.kind === "date" ? (
                  <>
                    <input type="date" aria-label="Interview date" value={rowEdit.date}
                      onChange={(e) => setRowEdit({ ...rowEdit, date: e.target.value })} />
                    <input type="time" aria-label="Interview time (optional)" value={rowEdit.time}
                      onChange={(e) => setRowEdit({ ...rowEdit, time: e.target.value })} />
                    <select aria-label="Time zone" value={rowEdit.timeZone}
                      onChange={(e) => setRowEdit({ ...rowEdit, timeZone: e.target.value })}>
                      {timeZoneOptions(rowEdit.timeZone).map(z => <option key={z} value={z}>{z}</option>)}
                    </select>
                  </>
                ) : (
                  <>
                    {/* Quick picks (what D111 may later count) + a short private note — never read by a model. */}
                    {Object.entries(REJECTION_REASONS).map(([k, l]) => (
                      <label key={k} data-reason={k}>
                        <input type="checkbox" checked={rowEdit.reasons.includes(k)}
                          onChange={(e) => setRowEdit({ ...rowEdit, reasons: e.target.checked ? [...rowEdit.reasons, k] : rowEdit.reasons.filter(x => x !== k) })} />
                        {l}
                      </label>
                    ))}
                    <textarea aria-label="Why they said no" rows={3} maxLength={REJECTION_NOTE_MAX} value={rowEdit.note}
                      onChange={(e) => setRowEdit({ ...rowEdit, note: e.target.value })} />
                    <span>{rowEdit.note.length} / {REJECTION_NOTE_MAX}. Private: only you see it.</span>
                  </>
                )}
                <div className="dht-acts">
                  <button type="button" className="dh-btn" data-kind="primary" data-action="save-row-edit"
                    disabled={!!rowEdit.busy || (rowEdit.kind === "date" && !rowEdit.date)} onClick={() => saveRowEdit(node)}>Save</button>
                  <button type="button" className="dh-btn" onClick={() => setRowEdit(null)}>Cancel</button>
                </div>
              </div>
            )}
            {rowEdit?.key === node.key && rowEdit.message && <span className="dh-fold__quiet" role="status">{rowEdit.message}</span>}
        </>)}
        {rowMsg && <span className="dh-fold__quiet" role="status" data-row-msg="">{rowMsg}</span>}
      </RowOpen>
    );
  };

  const seeLeftOut = async (run) => {
    setLeftOut(m => ({ ...m, [run.key]: { state: "loading" } }));
    try {
      const d = await loadLeftOut(run.id);
      setLeftOut(m => ({ ...m, [run.key]: d ? { state: "ready", data: d } : { state: "gone" } }));
    } catch (e) { setLeftOut(m => ({ ...m, [run.key]: { state: "error", error: e.message } })); }
  };
  const renderRunBranch = (run) => {
    const lo = leftOut[run.key];
    return (
      <Branch label={`Run, ${run.day} ${run.time}`}>
        <RunCard run={run} lines={leftOutLines(run.leftOut)} onClose={() => step({ type: "close" })}
          onChangeFilters={(e) => openSettings("jobs", e?.currentTarget)} onSeeLeftOut={() => seeLeftOut(run)}>
          {lo?.state === "loading" && <p className="dh-fold__quiet">Reading what was left out…</p>}
          {lo?.state === "gone" && <p className="dh-fold__quiet">The list is kept for 14 days; this one is gone.</p>}
          {lo?.state === "error" && <p className="dh-fold__quiet">{lo.error}</p>}
          {lo?.state === "ready" && (
            <div className="dht-deep" data-left-out-list="">
              {lo.data.jobs.map(j => (
                <div key={j.jobId} className="dht-r">
                  <a href={jobDetailHref(j.jobId)}>{[j.company, j.title].filter(Boolean).join(" · ") || "A job"}</a>
                  <span className="dht-r__s">{j.reasonLabel || j.reason}</span>
                </div>
              ))}
            </div>
          )}
        </RunCard>
      </Branch>
    );
  };

  const fixConnection = (c) => {
    if (c.fix === "prerequisite") navigate(`/app/${PREREQUISITE_LABELS[c.ref]?.to || "profile"}`);
    else if (c.fix === "portal") openPortalReview(c.ref);
    else openSettings("accounts");
  };

  // U1 · the header: one sentence, the two modes, Pause, Settings.
  const mode = autoToggle(runBar);
  const sub = (runBar?.caps || []).find(c => c.id === "submission");
  const sentence = held ? "Paused. Nothing new is picked or sent until you resume."
    : ["On.", nextRunAt && `Next look at ${timeLabel(nextRunAt, timeZone)}.`,
       sub && `${sub.used} of ${settings?.dailyCap ?? sub.limit} sent today.`,
       fullAuto ? "Good matches are sent for you." : picksOn ? "You tap Apply on each pick." : "Nothing is submitted until you approve it."]
      .filter(Boolean).join(" ");
  // ⭐ 46y · the run's words after "Running" (the ledger's worker card): " · 4 of 10 today · next run at 3:00 pm".
  const autoLine = held ? "" : [sub && ` · ${sub.used} of ${settings?.dailyCap ?? sub.limit} today`,
    nextRunAt && ` · next run at ${timeLabel(nextRunAt, timeZone)}`].filter(Boolean).join("");
  // ⭐ D146 · the timeline's head: "Auto-apply · Runs at 9 AM and 6 PM" (D182: the mode words left), the sentence.
  const runAt = (t) => { const [h, m] = t.split(":").map(Number); return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "AM" : "PM"}`; };
  const runTimes = (Array.isArray(settings?.runTimes) ? settings.runTimes : []).filter(t => /^\d\d:\d\d$/.test(t)).map(runAt);
  const runsWord = !runTimes.length ? "" : `Runs at ${runTimes.length > 1 ? `${runTimes.slice(0, -1).join(", ")} and ${runTimes[runTimes.length - 1]}` : runTimes[0]}`;
  // ⭐ A166 (1) (owner 11-10: "the timeline says it runs at 9am, does it mean the auto apply happens at this time regardless
  // of when i draft it"): the run times are when draft LOOKS for new picks; a Draft you press runs at once. Said plainly.
  const runsNote = runTimes.length ? "A Draft you press runs right away — these are when draft picks new jobs for you." : "";
  // ⭐ A166 (2) · Run now: the scheduled batch at once (POST /api/apply/run-now — the same picks, caps and rules).
  const runNow = async () => {
    setRunNowState({ busy: true, msg: "" });
    try {
      const r = await api("/api/apply/run-now", { method: "POST" });
      const msg = r?.started ? `Started — ${r.started} application${r.started === 1 ? "" : "s"} in this batch.`
        : r?.picked ? `${r.picked} pick${r.picked === 1 ? "" : "s"} ready for you.`
        : r?.skipped === "nothing_new" ? "Nothing new to pick since the last run."
        : r?.skipped === "daily_cap" ? "Today's limit is already reached."
        : r?.skipped ? "Nothing was started." : "Done.";
      setRunNowState({ busy: false, msg });
    } catch (e) { setRunNowState({ busy: false, msg: e.message || "Couldn't start — try again." }); }
  };
  const timelineHead = (
    // ⭐ D149 (11-03) · the sketch's .tl head: "Auto-apply" (15 / 600) over "Ask me first · runs at 9 AM and 6 PM". The
    // running sentence is not on the sketch (shown only while paused). ⭐ 46y (home-sketch.html): Pause — the safety stop —
    // moved to the auto-apply bar above the table, beside the mode (it is also Settings → Pausing, D148).
    <div className="dht-head" data-held={held ? "true" : "false"}>
      <div className="dht-head__top">
        <h3 className="dht-head__t" data-timeline-title="">Auto-apply</h3>
      </div>
      {/* D182 (45n): no mode words here — the header's mode switch already shows Ask me first / Apply for me. */}
      {runsWord && <p className="dht-head__sub">{runsWord}</p>}
      {runsNote && <p className="dht-head__sub" data-runs-note="">{runsNote}</p>}
      {/* ⭐ A179 F5 (owner 11-10: "i cant see run now button anywhere"): shown in BOTH modes — in Ask me first with daily
          picks off it says what Run now starts and how to turn picks on, instead of not being there at all. */}
      {!held && (
        <p className="dht-head__sub" data-run-now-row="">
          <button type="button" className="dht-link" data-run-now="" disabled={runNowState.busy || !runBar}
            title="Start the next batch now — the same picks, limits and rules as a run time" onClick={runNow}>
            {runNowState.busy ? "Starting…" : "Run now"}
          </button>
          {runNowState.msg && <span role="status" data-run-now-msg=""> {runNowState.msg}</span>}
        </p>
      )}
      {held && <p className="dht-head__say" data-house-sentence="">{sentence}</p>}
      {runnerHealth?.stalled && (
        <p className="dht-head__say" role="alert" data-runner-stalled="">
          {`${runnerHealth.waiting} of your drafts ${runnerHealth.waiting === 1 ? "is" : "are"} waiting: draft's form filler has been stuck for ${Math.max(3, Math.round((runnerHealth.oldestWaitMs || 0) / 60000))} minutes. They start on their own once it's back.`}
        </p>
      )}
    </div>
  );
  const chooseAsk = async () => {
    if (fullAuto) await setApplyMode?.("semi");
    const s = await setPicksSwitch(true);
    if (s) setSettings(s);
  };

  // ⭐ D146: the side column's own controls, now under the timeline — Review all (Approve all inside it), the line, Tidy up.
  const timelineExtra = {
    review: (
      <div className="dht-acts" data-review-all-block="">
        {/* THE DELIBERATE "REVIEW ALL" (AB3 requirement 3) — its own control, not what every item's
            Open does. ⛔ Approve all lives INSIDE it, with its second confirm (the modal below). */}
        <button onClick={openEverything} type="button" className="dh-btn" data-kind="primary" data-review-all=""
          title="Every application needing review, in one list.">Review all {reviewAppsCount} →</button>
        {/* ⭐ A181 (5c): bulk — every held draft run again with draft's current fixes (free), or cancelled (credits back). */}
        {heldRerunnableFrom(nodes).length > 0 && (() => {
          const all = heldRerunnableFrom(nodes), chosen = chosenHeldFrom(nodes);
          const some = chosen.length < all.length;   // the words say "selected" only when it isn't every one
          return (<>
            <button type="button" className="dh-btn" data-rerun-held="" disabled={bulkBusy || chosen.length === 0}
              title="Try the waiting drafts again with draft's current fixes. Trying again is free."
              onClick={() => rerunHeld(chosen)}>{bulkBusy ? "Starting…" : `Try ${chosen.length} ${some ? "selected" : "waiting"} again (free)`}</button>
            <button type="button" className="dh-btn" data-cancel-held="" disabled={bulkBusy || binBusy || chosen.length === 0}
              title="Cancel the waiting drafts — they move to Cleared (restore for 7 days); nothing was sent, so their drafts come back."
              onClick={() => { if (window.confirm(`Cancel ${chosen.length} waiting draft${chosen.length === 1 ? "" : "s"}? They stay in Cleared for 7 days.`)) { clearRunJobs({ runJobIds: chosen.map(h => h.runJobId).filter(Boolean) }); setHeldPick(null); } }}>Cancel {chosen.length} {some ? "selected" : "held"}</button>
            {all.length > 1 && (
              <button type="button" className="dht-step__link" data-choose-held="" aria-expanded={choosingHeld} onClick={() => setChoosingHeld(o => !o)}>
                {choosingHeld ? "Done choosing" : "Choose which"}</button>
            )}
            {choosingHeld && all.length > 1 && (
              <fieldset className="dh-held-pick" data-held-pick="">
                <legend className="dh-fold__quiet">Waiting drafts — the two buttons act on the ticked ones</legend>
                {all.map(h => (
                  <label key={h.jobId} className="dh-held-pick__row" data-held-pick-row={h.jobId}>
                    <input type="checkbox" checked={chosen.some(c => c.jobId === h.jobId)} onChange={() => toggleHeld(nodes, h.jobId)} />
                    {" "}{[companyLabel(h.company), h.title].filter(Boolean).join(" · ")}
                  </label>
                ))}
                <span className="dh-fold__quiet">
                  <button type="button" className="dht-step__link" onClick={() => setHeldPick(null)}>All</button>{" · "}
                  <button type="button" className="dht-step__link" onClick={() => setHeldPick(new Set())}>None</button>
                </span>
              </fieldset>
            )}
          </>);
        })()}
        {/* ⭐ A181 (5c): once after an update — the drafts held before it, offered a free re-run with the fixes. */}
        {applySlots?.heldBeforeUpdate > 0 && heldRerunnableFrom(nodes).length > 0 && !bannerGone && (
          <p className="dh-fold__quiet" data-held-before-update="">
            {applySlots.heldBeforeUpdate} draft{applySlots.heldBeforeUpdate === 1 ? " was" : "s were"} stopped before draft's latest update — try {applySlots.heldBeforeUpdate === 1 ? "it" : "them"} again with the fixes (free).{" "}
            <button type="button" className="dht-step__link" onClick={() => { rerunHeld(heldRerunnableFrom(nodes)); setBannerGone(true); }}>Try again</button>{" · "}
            <button type="button" className="dht-step__link" onClick={() => setBannerGone(true)}>Not now</button>
          </p>
        )}
        {/* ⭐ A181 (5d): the limit, where it bites. */}
        {slotLine && <p className="dh-fold__quiet" data-draft-slots-line="">{slotLine}</p>}
        {bulkMsg && <p className="dh-fold__quiet" role="status" data-bulk-msg="">{bulkMsg}</p>}
        {approvalBudgetLine && (
          <p data-approval-budget="" className="dh-fold__quiet" style={{ color: approvalCap.remaining === 0 ? C.DANGER : undefined }}>{approvalBudgetLine}</p>
        )}
      </div>
    ),
    running: (applyLine.waiting || []).length > 0 && (
      /* A59 · the line stays editable until a Draft starts: its tool, its place, whether it stays. */
      <WaitingLine line={applyLine} theme={theme} busyId={lineBusyId} message={lineMsg}
        canUseAPlus={draftTool === A_PLUS_TOOL}
        onTool={setLineTool} onMove={moveInLine} onRemove={removeFromLine} />
    ),
    tidy: (
      <>
        <div className="dht-acts" data-bulk-clear="">
          <button type="button" className="dh-bulk" disabled={binBusy}
            title="Every unsent item drafted more than 7 days ago — into the bin, restorable for 7 days"
            onClick={() => confirmOlder(7)}>Clear older than 7 days</button>
          <button type="button" className="dh-bulk" disabled={binBusy}
            title="Every unsent item drafted more than 30 days ago — into the bin, restorable for 7 days"
            onClick={() => confirmOlder(30)}>Older than 30</button>
        </div>
        {/* ⭐ D53 · CLEARED · 7 DAYS — the bin. Restore puts it back exactly as it was (one the clear had
            stopped comes back as a new Draft); Delete now purges it at once. */}
        {bin.items.length > 0 && (
          <details data-draft-bin="" className="dh-bin">
            <summary>Cleared · {bin.items.length} · {bin.binDays} days</summary>
            <p className="dh-bin__note">
              Cleared items stay here for {bin.binDays} days, then their prepared answers, handoff and
              screenshot are deleted. Clearing is not a Pass — it trains nothing.
            </p>
            <ul className="dh-bin__list">
              {bin.items.map(it => (
                <li key={it.id} data-bin-item={it.id}>
                  <span className="dh-bin__what">
                    <strong>{companyLabel(it.company)}</strong>{it.title ? ` — ${it.title}` : ""}
                    <span className="dh-bin__when">
                      {it.purgesInDays <= 0 ? "purges today" : `purges in ${it.purgesInDays} day${it.purgesInDays === 1 ? "" : "s"}`}
                      {it.stoppedByClear ? " · was stopped — Restore drafts it again" : ""}
                    </span>
                  </span>
                  <button type="button" className="dh-bulk" disabled={binBusy} onClick={() => restoreBinItem(it)}
                    title={it.stoppedByClear ? "Restore — it was stopped when cleared, so it is drafted again (uses one of your drafts)"
                                             : "Restore — back exactly where it was"}>Restore</button>
                  <button type="button" className="dh-bulk" disabled={binBusy}
                    onClick={() => { if (window.confirm(`Delete ${companyLabel(it.company)} for good? It cannot be restored.`)) purgeBinItem(it); }}
                    title="Delete now — its prepared answers and screenshot are deleted and it cannot be restored">Delete now</button>
                </li>
              ))}
            </ul>
          </details>
        )}
        {binMsg && <span role="status" data-bin-msg="" className="dh-fold__quiet">{binMsg}</span>}
      </>
    ),
  };

  // the timeline beside the table, or an opened application's own page (D102 P5) — one element for both faces
  const sideCol = (sideJob && sideDetail ? (
          <aside data-draft-detail="" aria-label="This application" className="dh-detail">
            <div className="dht-acts" style={{ justifyContent: "flex-end" }}>
              <button className="rm-btn rm-btn-ghost rm-btn-sm" onClick={() => navigate(`/app/job/for/${encodeURIComponent(sideJob)}`)}>Its own page</button>
              <button className="rm-btn rm-btn-ghost rm-btn-sm" onClick={() => setSideJob(null)} aria-label="Close">✕ Close</button>
            </div>
            <JobWorkspacePanel jobId={sideJob} embedded />
          </aside>
        ) : (
          <DraftHouseTree view={view.filter(v => !v.run.future && (v.items || []).length > 0)} open={open} onOpen={step} onBubble={(node) => openRow(node.key)} head={timelineHead}
            renderRunBranch={renderRunBranch}
            nextLine={fullAuto ? "Next look. Good matches are sent for you." : "Next look. You'll get one email with the picks."}
            empty={!view.some(v => !v.run.future) ? <p className="dht-empty">No runs yet. Each run's picks show here as they are made.</p> : null}
            footer={(needsYouCount > 0 || timelineExtra.running || bin.items.length > 0 || binMsg) ? (
              <div className="dht-foot" data-timeline-foot="">
                {reviewAppsCount > 0 && timelineExtra.review}
                {timelineExtra.running}
                {timelineExtra.tidy}
              </div>
            ) : <div className="dht-foot" data-timeline-foot="">{timelineExtra.tidy}</div>} />
        ));
  // ⭐ 47h (D197 #3): Home's controls are built ONCE (A93) and placed in the ledger's header; each keeps its data-* hook, its
  // handler and its lock. (⛔ 47j R3: the classic header / auto-apply bar that also placed them is deleted.)
  // The Table's Excel / CSV import and export, unchanged in function (lib/tableExport.js, ApplicationHistory's ImportPanel).
  const importBtn = <button type="button" className="pl-btn" data-import-open="" aria-pressed={importing} onClick={() => setImporting(v => !v)}>Import</button>;
  const exportBtn = <button type="button" className="pl-btn" data-export-open="" aria-pressed={exporting} onClick={() => setExporting(v => !v)}>Export</button>;
  const sendAllBtn = (
    <button type="button" className="pl-btn pl-btn--ink" data-kind="primary" data-send-all-ready="" disabled={!ready.length || pendingBusy}
      title="Approves every application that is Ready to send. Approving submits it to the employer and cannot be undone."
      onClick={sendAllReady}>Send all ready ({ready.length})</button>
  );
  const askBtn = (
    <button type="button" className="pl-btn" data-mode="ask" aria-pressed={!fullAuto}
      disabled={holdBusy || !runBar} onClick={chooseAsk}>Ask me first</button>
  );
  const autoBtn = (
    <button type="button" className="pl-btn" data-mode="auto" aria-pressed={fullAuto}
      data-locked={mode.selectable ? "false" : "true"} disabled={!mode.selectable || holdBusy}
      aria-describedby={mode.selectable ? undefined : "dh-auto-why"}
      onClick={mode.selectable ? () => !fullAuto && setApplyMode?.("auto") : undefined}>Apply for me</button>
  );
  const pauseBtn = (
    <button type="button" className="pl-btn pl-btn--dashed" data-stop-everything="" data-held={held ? "true" : "false"}
      disabled={holdBusy || !runBar} title={`${STOP_DOES} ${STOP_DOES_NOT}`} onClick={() => setStopEverything?.(!held)}>
      {held ? "Resume" : "Pause"}
    </button>
  );
  const settingsBtn = <button type="button" className="pl-btn pl-btn--dashed" data-settings-open="" onClick={(e) => openSettings(null, e.currentTarget)}>Settings</button>;
  const lockWhy = !mode.selectable && <p className="pl-lg-why" id="dh-auto-why" data-auto-locked-reason="">Apply for me is locked: {mode.reason}</p>;
  const holdLine = holdMsg && <p className="pl-lg-why" role="status">{holdMsg}</p>;
  // Settings → View → The full sheet: The Table's own views (D15 / D54 / D55), kept, not on the first screen.
  const fullSheet = (
    <section data-full-sheet="" aria-label="The full sheet" style={{ display: "flex", flexDirection: "column", gap: 8, minHeight: 480 }}>
      <div className="pl-actions"><button type="button" className="pl-btn" data-back-to-table="" onClick={() => { setListView("table"); setSheetAt(null); }}>Back to the register</button></div>
      <DatabasePanel key={sheetAt ? `${sheetAt.sheet}:${sheetAt.jobId}` : "sheet"} user={user} embedded
        sheet={sheetAt?.sheet || null} focusJobId={sheetAt?.jobId || null} />
    </section>
  );
  const inboxEl = <ApplicationInbox theme={theme} onSeen={inboxSeen} />;   // the Inbox is Home's second part — the one ApplicationInbox
  // ── ⭐ D197 Wave 1 #3 (47h) · THE LEDGER — the page's state and handlers in the board's pieces
  // (docs/revamp/ledger.md says where each of Home's features lives now).
  const lgCounts = trackerCounts(rows);
  const lgFront = ledgerFront(rows);
  const lgNode = lgFront?.node || null;
  const lgHeldQs = lgNode ? heldQuestionsFor(lgNode) : [];
  const lgStepsOf = (node) => (node ? heldFor(node)?.steps || runSteps(node) : []);
  // "only you can give": the questions that are yours to state (a free-text one is drafted for you in Ask draft)
  const lgOwnQs = lgHeldQs.filter(x => x.kind !== "draft");
  const lgOwnCount = lgOwnQs.length || lgHeldQs.length;
  const lgStops = lgNode ? runStops(lgStepsOf(lgNode), { answers: lgOwnCount }) : [];
  const lgWho = lgFront ? [companyLabel(lgFront.company), lgFront.title].filter(Boolean).join(" · ").toUpperCase() : "";
  const lgCap = sub ? `${sub.used} OF ${settings?.dailyCap ?? sub.limit} SENT TODAY` : null;
  const lgRunNow = held ? null : {
    kicker: [fullAuto ? "APPLY FOR ME" : "ASK ME FIRST", lgCap, nextRunAt && `NEXT ${timeLabel(nextRunAt, timeZone)}`].filter(Boolean).join(" · ").toUpperCase(),
    line: slots && Number.isFinite(Number(slots.remaining)) ? `${slots.remaining} of ${slots.limit} new drafts left today · re-runs are free` : "The next batch, now — the same picks, limits and rules.",
    busy: runNowState.busy, disabled: runNowState.busy || !runBar, onClick: runNow, title: "Start the next batch now — the same picks, limits and rules as a run time" };
  const lgWorker = runnerHealth?.stalled
    ? { state: "stalled", line: `Stuck · ${runnerHealth.waiting} waiting`,
        sub: `draft's form filler has been stuck for ${Math.max(3, Math.round((runnerHealth.oldestWaitMs || 0) / 60000))} minutes. Your drafts start on their own once it's back.` }
    : held ? { state: "paused", line: "Paused", sub: "Nothing new is picked or sent until you resume." }
    : { state: "running", line: `Running${autoLine}`, sub: "If it stops, this turns red and drafts say so." };
  const lgHeader = (
    <LedgerHeader week={isoWeekOf(new Date(now))} summary={summary}
      cells={countCells(lgCounts, { filter, onFilter: (f) => { setFilter(f); setHomeTab("apps"); setListView("table"); document.getElementById("register")?.scrollIntoView?.({ block: "start" }); } })}
      actions={<>
        <a className="pl-lg-daily" href="/app/atlas/todays-question" data-daily-line="">Today's question · 2 minutes</a>
        <span className="pl-grow"/>
        {importBtn}{exportBtn}{sendAllBtn}
      </>}
      controls={<>
        <div className="pl-lg-mode" role="group" aria-label="Auto-apply" data-ledger-auto="" data-held={held ? "true" : "false"}>{askBtn}{autoBtn}{pauseBtn}{settingsBtn}</div>
        {lockWhy}
        {holdLine}
      </>}
      run={<LedgerRun stops={lgStops} kicker={lgFront ? `THE RUN · ${lgWho}` : "THE RUN"} onOpen={lgFront ? () => openRow(lgFront.key) : undefined}
        runNow={lgRunNow} worker={lgWorker}
        message={runNowState.msg ? <p className="pl-lg-runmsg" role="status" data-run-now-msg="">{runNowState.msg}</p> : null}/>}/>
  );
  // 01 · Needs you: the front application's questions one at a time; else what waits on you; else what's ready to send
  const lgNeedRow = lgFront && (lgFront.stage === "question" || lgFront.stage === "needs") ? lgFront : null;
  const lgReady = !lgNeedRow ? rows.find(r => r.stage === "ready") || null : null;
  const lgAskDraft = lgNeedRow && lgHeldQs.length ? <button type="button" className="pl-q-link" data-action="open-questions-thread" onClick={() => openQuestionsThread(lgNeedRow.node)}>Ask draft</button> : null;
  const lgAnswers = lgNeedRow ? answersCache.current.get(runJobOf(lgNeedRow.node)) : null;
  useEffect(() => {
    const id = lgNeedRow ? runJobOf(lgNeedRow.node) : null;
    if (id != null) answersCache.current.open(id, () => rerender(n => n + 1));
  }, [lgNeedRow?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  const lgFilledRows = lgAnswers?.state === "ready" ? answerRows(lgAnswers.data.answers, lgAnswers.data.openQuestions) : null;
  const lgFilled = lgNeedRow && !(lgFilledRows && !lgFilledRows.some(a => a.value != null)) ? {
    kicker: lgFilledRows ? `FILLED FOR YOU · ${lgFilledRows.filter(a => a.value != null).length} OF ${lgFilledRows.length}` : "FILLED FOR YOU",
    label: "What draft filled for you", foot: "From your résumé and profile. Nothing here is guessed.",
    ...(lgFilledRows ? { rows: lgFilledRows.filter(a => a.value != null).slice(0, 6).map(a => ({ label: a.label, value: a.value })) }
      : lgAnswers?.state === "error" ? { state: "error", errorText: lgAnswers.error } : { state: "loading" }),
  } : null;
  const lgNeeds = (
    <LedgerNeeds
      meta={lgNeedRow ? `NEEDS YOU · ${lgWho}` : lgReady ? `READY TO SEND · ${[companyLabel(lgReady.company), lgReady.title].filter(Boolean).join(" · ").toUpperCase()}` : "NEEDS YOU"}
      title={lgNeedRow && lgHeldQs.length ? `${numWord(lgOwnCount, true)} answer${lgOwnCount === 1 ? "" : "s"} only you can give`
        : lgNeedRow ? `${companyLabel(lgNeedRow.company)} is waiting for you` : lgReady ? "Ready for you to send" : "Nothing needs you right now"}
      lead={lgNeedRow && lgHeldQs.length ? "Everything else is filled. One question at a time; each one goes away once you’ve answered it."
        : lgNeedRow ? lgNeedRow.node?.say || "One step only you can take." : lgReady ? "Everything is filled. Submit when you’re happy." : "Every answer is in. New drafts that need you show here first."}
      ask={lgNeedRow && lgHeldQs.length ? (
        <HeldQuestionStepper face="plate" jobId={lgNeedRow.node.jobId} questions={lgHeldQs} values={questionDrafts || {}}
          setValue={(k, v) => setQuestionDrafts(prev => ({ ...prev, [k]: v }))}
          remember={questionRemember || {}} setRemember={(k, v) => setQuestionRemember?.(prev => ({ ...prev, [k]: v }))}
          busy={answersSaving} message={answersMsg} kicker={(STAGES[lgNeedRow.stage]?.eyebrow || "Only you can answer this").toUpperCase()}
          askDraftLink={lgAskDraft} onLeave={() => openRow(lgNeedRow.key)}
          onFinish={() => submitApplyAnswers(true, { jobIds: [lgNeedRow.node.jobId], questions: lgHeldQs.map(x => x.question) })} />
      ) : lgNeedRow ? (
        <LedgerDone kicker="WAITING FOR YOU" title={companyLabel(lgNeedRow.company)} line={lgNeedRow.headline || lgNeedRow.status} stamp={null} tone="clay"
          attrs={{ "data-home-need": "need" }} actions={<button type="button" className="pl-btn pl-btn--primary" data-need-act="open" onClick={() => openRow(lgNeedRow.key)}>Open it</button>}/>
      ) : lgReady ? (
        <LedgerDone kicker="READY TO SEND" title="Ready to approve" line={[companyLabel(lgReady.company), lgReady.title].filter(Boolean).join(" · ")} attrs={{ "data-home-need": "ready" }}
          actions={<button type="button" className="pl-btn pl-btn--primary" data-need-act="open" onClick={() => openRow(lgReady.key)}>Review and submit</button>}/>
      ) : null}
      filled={lgFilled}/>
  );
  // 02 · the register: Home's tabs, filters and find over the board's register; a row opens IN PLACE (the same RowOpen)
  const lgRows = shownRows.map(r => ({ id: r.key, row: r, company: companyLabel(r.company), role: r.title, region: sectorRegion(r.title),
    steps: squaresOf(r, r.node ? runStops(lgStepsOf(r.node)) : []),
    where: r.headline || r.status, status: tagOf(r), ...lgBubbleButtons(r),
    action: lgActOf(r), attrs: { "data-row": r.key } }));
  // the row's one button = the board's: its stage's cancel / stop / run-again (the same handlers the opened row shows), else View;
  // the company opens the row in place either way
  const lgToggle = (key) => step(open?.type === "job" && open.key === key ? { type: "close" } : { type: "job", key });
  // ⛔ owner 12-02 ("instead of needs you, use the button where the application currently is in progress alongside the resume button and
  // a X as a cancel"): a bubble's three buttons — its current stage (opens the row; at You / Filled with questions, the answers box),
  // its résumé (opens the row on the Résumé pane), ✕ (the row's cancel / stop, when it has one)
  // (function declarations: lgRows, above, calls them while it is built)
  function lgOpenAt(r, paneId = null) {
    if (open?.type === "job" && open.key === r.key) { if (paneId) setPane(paneId); return; }
    pendingPane.current = paneId; step({ type: "job", key: r.key });
  }
  function lgBubbleButtons(r) {
    const STAGE_WORDS = { posting: "Reading the posting", resume: "Tailoring", attached: "Uploading", filled: "Filling the form", you: "Your turn", sent: "Submitted" };
    const stops = r.node ? runStops(lgStepsOf(r.node)) : [];
    const cur = stops.find(s => s.state === "now" || s.state === "underway" || s.state === "fail") || [...stops].reverse().find(s => s.state === "done") || null;
    const qs = r.node ? heldQuestionsFor(r.node) : [];
    const acts = rowActions(r);
    const cancel = acts.find(x => x.id === "cancel" || x.id === "stop" || x.id === "remove");
    return {
      stage: cur ? { id: cur.id, state: cur.state, label: cur.state === "fail" ? `${STAGE_WORDS[cur.id]} · stopped` : STAGE_WORDS[cur.id] || cur.word, title: cur.sub,
        onClick: () => { if ((cur.id === "you" || cur.id === "filled") && qs.length) setRowAsk(r.key); lgOpenAt(r); } } : null,
      resume: r.panes?.includes("resume") ? () => lgOpenAt(r, "resume") : null,
      cancel: cancel && typeof cancel.onClick === "function" ? cancel.onClick : null,
    };
  }
  function lgActOf(r) {
    const acts = rowActions(r);
    const a = acts.find(x => x.id === "cancel" || x.id === "stop" || x.id === "remove") || acts.find(x => x.id === "again");
    if (a && typeof a.onClick === "function") return { label: a.id === "again" ? "Re-run · free" : "Cancel", onClick: a.onClick, attrs: { "data-action": a.id, title: a.label } };
    return { label: actOf(r), onClick: () => lgToggle(r.key) };
  }
  const lgBulk = (kind, ids) => {
    const keys = new Set(ids);
    const jobIds = new Set(rows.filter(r => keys.has(r.key)).map(r => String(r.jobId)));
    const list = heldRerunnableFrom(nodes).filter(h => jobIds.has(String(h.jobId)));
    if (!list.length) { setBulkMsg("Only drafts that are waiting can be re-run or cancelled together — none of the ticked ones is."); return; }
    if (kind === "rerun") rerunHeld(list);
    else if (window.confirm(`Cancel ${list.length} waiting draft${list.length === 1 ? "" : "s"}? They stay in Cleared for 7 days.`)) clearRunJobs({ runJobIds: list.map(h => h.runJobId).filter(Boolean) });
  };
  const lgSorts = [["status:asc", "Sort · status"], ["when:desc", "Sort · newest"], ["when:asc", "Sort · oldest"], ["position:asc", "Sort · company"], ["resume:desc", "Sort · résumé"], ["answers:desc", "Sort · answers"]];
  const lgHeldAll = heldRerunnableFrom(nodes);
  // ⭐ owner 12-02 · HOME, FLIPPED: the key line on top; the tabs (the stat box — each cell a tab) with the search and Run (65 %)
  // beside the apply worker (35 %, folds open into its controls and the timeline); the applications under them. Gone: the page's
  // heading and header, the Needs-you section (its answers box now opens inside each row), the live-check stream and its solve
  // blocks, the identity-check banners, the register's heading and lead, the held-before-update banner, tickets out.
  const [workerOpen, setWorkerOpen] = useState(false);
  const lgTabCells = [
    // ⛔ owner 12-02: the area nav's views are gone — their icons sit in their cells (needs · progress · sent · replies)
    ...TRACKER_FILTERS.map(([id, label]) => ({ key: id, icon: { all: "list", needs: "needs", ready: "check", progress: "progress", sent: "sent", replies: "replies", stopped: "stopped" }[id], label: id === "all" ? "APPLICATIONS" : label.toUpperCase(), value: fcounts[id] ?? 0,
      tone: id === "needs" && fcounts.needs ? "clay" : undefined, pressed: homeTab === "apps" && filter === id,
      aria: `${fcounts[id] ?? 0} ${id === "all" ? "applications" : label.toLowerCase()} — show them`,
      onClick: () => { setHomeTab("apps"); setListView("table"); setFilter(id); }, attrs: { "data-home-tab": id } })),
    { key: "inbox", icon: "messages", label: inboxHead.fresh ? "INBOX · NEW" : "INBOX", value: inboxHead.fresh || inboxHead.total || 0, pressed: homeTab === "inbox",
      aria: "Your inbox — show it", onClick: () => { setOpen(null); setListView("table"); setHomeTab("inbox"); }, attrs: { "data-home-tab": "inbox" } },
  ];
  const lgFindItems = rows.map(r => ({ id: r.key, role: [companyLabel(r.company), r.title].filter(Boolean).join(" · "), sectorName: String(tagOf(r) || ""), count: null }));
  const lgFindPick = (key) => {
    setHomeTab("apps"); setListView("table"); setFilter("all"); setPeriod("any");
    step({ type: "job", key });
    requestAnimationFrame(() => { try { document.querySelector(`[data-row="${CSS.escape(String(key))}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" }); } catch { /* old browser */ } });
  };
  // ⛔ owner 12-02 (second pass): Settings as an icon; Import / Export CSV in the table's own bar; Ask me first / Apply for me
  // only in Settings; the worker always open, beside the tabs AND the table (the table narrows to its 65 %)
  const settingsIcon = (
    <button type="button" className="pl-btn pl-lg-icon" data-settings-open="" aria-label="Settings" title="Settings" onClick={(e) => openSettings(null, e.currentTarget)}>
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>
    </button>
  );
  const regTools = (
    <>
      <button type="button" className="pl-register__barbtn" data-import-open="" aria-pressed={importing} onClick={() => setImporting(v => !v)}>Import CSV</button>
      <button type="button" className="pl-register__barbtn" data-export-kind="csv" disabled={!csvRows.length} title="Download the rows shown as a CSV"
        onClick={() => saveText(csvName(), historyToCsv(csvRows))}>Export CSV</button>
      <button type="button" className="pl-register__barbtn" data-export-kind="excel" title="Download every application as an Excel workbook" onClick={exportExcel}>Export Excel</button>
    </>
  );
  const lgList = listView === "sheet" ? <div>{fullSheet}</div> : homeTab === "inbox" ? <div>{inboxEl}</div> : (
    <div data-tracker-table="" data-ledger-register="">
      {importing && <ImportPanel face="plate" onClose={() => setImporting(false)} onImported={() => { refreshTableRecords(); loadTableRows().then(setTableRows); }} />}
      <LedgerBubbles label="Your applications" rows={lgRows} openId={open?.type === "job" ? open.key : null} renderOpen={(a) => renderRow(a.row)} message={bulkMsg || null}
        onRowOpen={(a) => lgToggle(a.id)} tools={regTools}
        onBulk={lgBulk} {...(rows.length ? {} : { state: "empty", emptyText: nothingYet ? "Nothing drafted yet. Draft jobs from the market." : "Nothing to show yet." })}/>
      {rows.length > 0 && !shownRows.length ? <p className="pl-q-note">Nothing here with this filter or search.</p> : null}
    </div>
  );
  const lgTop = (
    <div className="pl-lg-top" data-home-top="">
      <div className="pl-lg-tabsbox" data-home-tabs="">
        <LedgerTabs label="Show" cells={lgTabCells}/>
        <div className="pl-lg-tools" data-home-tools="">
          {/* ⭐ owner 12-02 ("shrink the sort and search with symbols so that the tab menu above and the utility options below fit in
              the same width"): search and sort are symbols (the search opens into its field), then When and the date; ⚙ last */}
          {homeTab === "apps" && listView !== "sheet" ? <>
            <LedgerFind open={findOpen || !!q} onToggle={() => {
              if (findOpen || q) { setFindOpen(false); setQ(""); return; }
              setFindOpen(true); setTimeout(() => document.querySelector("[data-home-tools] .pl-lg-find input")?.focus(), 0);
            }}>
              <MarketSearch noun="APPLICATION" placeholder="Search your applications" roles={lgFindItems} onPick={lgFindPick} text={q} onText={setQ}/>
            </LedgerFind>
            <LedgerSortIcon value={`${sort.key}:${sort.dir}`} options={lgSorts} onChange={(v) => { const [key, dir] = v.split(":"); setSort({ key, dir }); }}/>
            <select className="pl-q-select pl-lg-sort" aria-label="When" value={period} onChange={(e) => setPeriod(e.target.value)}>
              {TRACKER_PERIODS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select>
            {/* ⭐ owner 12-02: the pre-Atlas Database's calendar — pick a day; days with applications are dotted */}
            <PlateDatePick value={onDate} markers={dateMarkers} onChange={setOnDate}
              format={(iso) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}/>
          </> : null}
          <span className="pl-grow"/>
          {settingsIcon}
        </div>
        {lgList}
      </div>
      <LedgerWorker worker={lgWorker}>
        {/* ⭐ owner 12-02: Run lives in the worker's panel — one ticket, pause / resume as its symbol */}
        <LedgerRunTicket
          run={{ busy: runNowState.busy, disabled: held || runNowState.busy || !runBar, onClick: runNow, line: lgRunNow?.kicker || "PAUSED · RESUME TO RUN",
            title: held ? "Paused — resume to run" : "Start the next batch now — the same picks, limits and rules as a run time" }}
          hold={{ held, disabled: holdBusy || !runBar, onClick: () => setStopEverything?.(!held), title: `${held ? "Resume" : "Pause"} — ${STOP_DOES} ${STOP_DOES_NOT}` }}/>
        {runNowState.msg ? <p className="pl-lg-runmsg" role="status" data-run-now-msg="">{runNowState.msg}</p> : null}
        {holdLine}
        {ready.length ? <div className="pl-actions">{sendAllBtn}</div> : null}
        <div className="pl-lg-after dh-main" data-draft-split="" data-phone-view="timeline" data-detail={sideJob && sideDetail ? "true" : undefined}>{sideCol}</div>
      </LedgerWorker>
    </div>
  );
  // the opened row's "filled for you" (the answers box's right half) — read once per opened row
  const openNode = open?.type === "job" ? rows.find(r => r.key === open.key)?.node || null : null;
  useEffect(() => {
    const id = openNode && heldQuestionsFor(openNode).length ? runJobOf(openNode) : null;
    if (id != null) answersCache.current.open(id, () => rerender(n => n + 1));
  }, [openNode?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  function filledFor(node) {
    const a = answersCache.current?.get(runJobOf(node));
    const fr = a?.state === "ready" ? answerRows(a.data.answers, a.data.openQuestions) : null;
    if (fr && !fr.some(x => x.value != null)) return null;
    const props = { kicker: fr ? `FILLED FOR YOU · ${fr.filter(x => x.value != null).length} OF ${fr.length}` : "FILLED FOR YOU", label: "What draft filled for you",
      foot: "From your résumé and profile. Nothing here is guessed.",
      ...(fr ? { rows: fr.filter(x => x.value != null).slice(0, 6).map(x => ({ label: x.label, value: x.value })) }
        : a?.state === "error" ? { state: "error", errorText: a.error } : { state: "loading" }) };
    return <div className="pl-lg-filled"><FactSheet {...props}/></div>;
  }
  const lgRegister = (
    <LedgerRegister count={rows.length} lead="Each line says what really happened. Re-running a draft is free; cancelling one gives the day’s credit back."
      banner={applySlots?.heldBeforeUpdate > 0 && lgHeldAll.length > 0 && !bannerGone ? (
        <LedgerBanner action={<button type="button" className="pl-btn pl-btn--ink" onClick={() => { rerunHeld(lgHeldAll); setBannerGone(true); }}>Re-run all {lgHeldAll.length}</button>}>
          <b>{applySlots.heldBeforeUpdate} draft{applySlots.heldBeforeUpdate === 1 ? " was" : "s were"} held by a problem we’ve fixed.</b> Re-run {applySlots.heldBeforeUpdate === 1 ? "it" : "them"} with the fix, free.{" "}
          <button type="button" className="pl-q-link pl-lg-notnow" onClick={() => setBannerGone(true)}>Not now</button></LedgerBanner>
      ) : null}
      controls={listView === "sheet" ? null : (
        <div className="pl-lg-controls" data-home-tabs="">
          <FilterChips label="Show" chips={[{ id: "apps", label: "Applications", count: rows.length, on: homeTab === "apps" }, { id: "inbox", label: inboxHead.fresh ? "Inbox · new" : "Inbox", count: inboxHead.fresh || inboxHead.total, on: homeTab === "inbox" }]}
            onToggle={(id) => { if (id === "inbox") setOpen(null); setHomeTab(id); }}/>
          {homeTab === "apps" ? <>
            <FilterChips label="Filter" chips={TRACKER_FILTERS.map(([id, label]) => ({ id, label, count: fcounts[id] ?? 0, on: filter === id }))} onToggle={(id) => setFilter(id)}/>
            {/* 47i: the register's Sort sits with the list's other controls (at 292 px it took its own line in the ink bar) */}
            <select className="pl-q-select pl-lg-sort" aria-label="Sort the register" value={`${sort.key}:${sort.dir}`}
              onChange={(e) => { const [key, dir] = e.target.value.split(":"); setSort({ key, dir }); }}>
              {lgSorts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
            <button type="button" className="pl-btn pl-btn--dashed" aria-expanded={findOpen || !!q || period !== "any"}
              onClick={() => { const on = !(findOpen || !!q || period !== "any"); setFindOpen(on); if (!on) { setQ(""); setPeriod("any"); } }}>Find</button>
            {(findOpen || !!q || period !== "any") && <>
              <PanelSearch theme={theme} value={q} onChange={setQ} width={200} placeholder="Search" />
              <select className="pl-q-select" style={{ width: "auto", minHeight: 44 }} aria-label="When" value={period} onChange={(e) => setPeriod(e.target.value)}>
                {TRACKER_PERIODS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select>
            </>}
          </> : null}
        </div>
      )}
      register={listView === "sheet" ? (
        <div style={{ marginTop: 18 }}>{fullSheet}</div>
      ) : homeTab === "inbox" ? <div style={{ marginTop: 16 }}>{inboxEl}</div> : (
        <div data-tracker-table="">
          <Register label="Your applications" rows={lgRows} openId={open?.type === "job" ? open.key : null} renderOpen={(a) => renderRow(a.row)} message={bulkMsg || null}
            onRowOpen={(a) => lgToggle(a.id)}
            onBulk={lgBulk} {...(rows.length ? {} : { state: "empty", emptyText: nothingYet ? "Nothing drafted yet. Draft jobs from the market." : "Nothing to show yet." })}/>
          {rows.length > 0 && !shownRows.length ? <p className="pl-q-note">Nothing here with this filter.</p> : null}
        </div>
      )}
      after={<div className="pl-lg-after dh-main" data-draft-split="" data-phone-view={phoneView} data-detail={sideJob && sideDetail ? "true" : undefined}>{sideCol}</div>}/>
  );
  return (
    <LedgerPage>
    <div className="dh-page">
      {/* ⭐ owner 12-02: the key line first, then the tabs + the worker, then the applications (lgTop / lgList, above) */}
      {/* ⛔ owner 12-02: the key line is gone — its symbols are in the tab cells */}
      {lgTop}
      {/* ⭐ D148: the drawer opens with the mode (the header switch's own handlers and lock) and Pause everything now. */}
      <AutoSettingsDrawer open={settingsOpen} runBar={runBar} group={settingsGroup} listView={listView} onListView={setListView}
        mode={{ fullAuto, selectable: mode.selectable, reason: mode.reason }} onAsk={runBar ? chooseAsk : null}
        onAuto={mode.selectable ? () => setApplyMode?.("auto") : null} modeBusy={holdBusy} held={held} onPauseNow={setStopEverything}
        onClose={() => { setSettingsOpen(false); settingsOpener.current?.focus?.(); }} />
      {/* ⭐ 47j R3 (w1-retire): the export choices and the import panel's controls in the plate's buttons (one page) */}
      {exporting && (
        <div className="pl-actions" data-export="" role="group" aria-label="Export">
          <button type="button" className="pl-btn pl-btn--secondary" data-export-kind="excel" onClick={exportExcel}>Excel (.xlsx) — every application</button>
          <button type="button" className="pl-btn pl-btn--secondary" data-export-kind="csv" disabled={!csvRows.length}
            title="Download the rows shown as a CSV" onClick={() => saveText(csvName(), historyToCsv(csvRows))}>CSV — the rows shown</button>
        </div>
      )}



      {/* What it said BEFORE a run still matters: autofill unavailable is stated here. */}
      {applyReadiness && !applyReadiness.available && (
        <span className="dh-note">Autofill is unavailable right now ({applyReadiness.reason}) — drafts wait until it is back.</span>
      )}
      {applyMsg && <span className="dh-note" data-tone="accent">{applyMsg}</span>}
      {historyMsg && <span role="status" className="dh-note" data-tone="accent">{historyMsg}</span>}
      {pickMsg && <span role="status" className="dh-note" data-tone="accent">{pickMsg}</span>}
      {pendingMsg && !applyRunDetailOpen && <span role="status" className="dh-note" data-tone="accent">{pendingMsg}</span>}
      {/* THE QUEUE IS CAPPED, AND A CAPPED QUEUE MUST SAY SO: GET /api/apply/gate-packets returns the
          newest 100 unconsumed packets; past that every portal count is short. */}
      {applyGateTruncated && (
        <span className="dh-note">Showing the {applyHandoffPackets.length} most recent of <strong>{applyGateTotal ?? "many"}</strong> queued handoffs. Clear some of these to see the rest.</span>
      )}
      {/* The handoff happens in ANOTHER TAB, so the panel says what to expect there. */}
      {handoffMsg && (
        <div className="dh-handoff" data-kind={handoffMsg.kind}>
          <span>{handoffMsg.text}</span>
          <button type="button" aria-label="Dismiss" onClick={() => setHandoffMsg(null)}>×</button>
        </div>
      )}

      {/* ── ⭐ D146 · a broken connection is one banner line with its fix (it was the side column's first block). ── */}

      {/* ── ⭐ D146 · phones: a switch, Applications · Auto-apply timeline (layout 3). Hidden from 900 px (CSS). ⭐ 46y: on a
          phone it is also home-sketch.html's tabs — Applications · Inbox · Auto-apply timeline, ONE row (.dh-tabs hides). ── */}

      {/* ── ⭐ D146 → D197 #3 · THE REGISTER, AND THE AUTO-APPLY TIMELINE AFTER IT (the register's `after`). ── */}

      {/* ── Apply Runs Review Modal ──────────────────────────────────── */}
      {applyRunDetailOpen && (
        <div
          onClick={e => { if (e.target === e.currentTarget) closeReview() }}
          style={{
            // Named tier rather than the literal 700 it carried. Same class as JobsPanel's
            // resume-enhance modal: a focused takeover over the app, above the filters drawer.
            position:"fixed", inset:0, zIndex:Z.MODAL_SCRIM,
            background:C.SCRIM, display:"flex",
            alignItems:"flex-start", justifyContent:"center",
            paddingTop:48, overflowY:"auto",
          }}
        >
          <div style={{
            background:theme.modalSurface || theme.surface,
            borderRadius:8, width:"min(96vw, 820px)",
            maxHeight:"82vh", display:"flex", flexDirection:"column",
            border:`1px solid ${theme.border}`,
            boxShadow:C.SHADOW_SM,
          }}>
            {/* Header */}
            <div style={{
              padding:"16px 20px", borderBottom:`1px solid ${theme.border}`,
              display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0, gap:12,
            }}>
              <div style={{ fontFamily:"var(--font-display)", fontWeight:400,
                             fontSize:ts(23)}}>
                {/* The popup SAYS what it is about. It used to be titled "Jobs Needing Review"
                    whichever row you opened it from, which is the honest name for a popup that was
                    always showing all of them. */}
                {applyRunDetail
                  ? `Apply Run #${applyRunDetail.run?.id} — ${applyRunDetail.run?.mode || "auto"}`
                  : scope ? scope.label
                  : "Every application needing review"}
              </div>
              {applyRunDetail?.run && (
                <div style={{ display:"flex", gap:10, fontSize:ts(11), flexWrap:"wrap", alignItems:"center" }}>
                  {/* THE RUN'S OWN STATUS. It used to live on the dot of the run-history chip that
                      AC4's dated view replaced — and the chip was the only place a run said whether
                      it had finished, so removing the list would have quietly dropped that. It
                      belongs here anyway: this is the run's detail, and "is this run still going"
                      is the first thing to know when reading one. */}
                  <span style={markStyle(applyRunDetail.run.status === "completed" ? C.SUCCESS
                                   : applyRunDetail.run.status === "running" ? theme.accent
                                   : applyRunDetail.run.status === "queued" ? C.WARNING : theme.textMuted)}>
                    {applyRunDetail.run.status || "—"}
                  </span>
                  {applyRunDetail.run.submittedCount > 0 && (
                    <span style={{ color:C.SUCCESS, fontWeight:700 }}>✓ {applyRunDetail.run.submittedCount} submitted</span>
                  )}
                  {applyRunDetail.run.heldCount > 0 && (
                    <span style={{ color:C.WARNING, fontWeight:700 }}>⏸ {applyRunDetail.run.heldCount} waiting</span>
                  )}
                  {applyRunDetail.run.failedCount > 0 && (
                    <span style={{ color:C.DANGER, fontWeight:700 }}>✗ {applyRunDetail.run.failedCount} failed</span>
                  )}
                  {applyRunDetail.run.startedAt && (
                    <span style={{ color:theme.textDim }}>
                      {new Date(applyRunDetail.run.startedAt).toLocaleString()}
                    </span>
                  )}
                </div>
              )}
              <button
                onClick={() => closeReview()}
                style={{ background:"transparent", border:"none", cursor:"pointer",
                          color:theme.textMuted, fontSize:ts(20), lineHeight:1, padding:"0 4px",
                          marginLeft:"auto", flexShrink:0 }}>
                ×
              </button>
            </div>

            {/* Job list */}
            <div style={{ overflowY:"auto", flex:1, padding:"12px 20px", display:"flex", flexDirection:"column", gap:8 }}>

              {/* ── Queue-then-approve ──────────────────────────────────────────
                  These applications are already filled and have passed every gate. Approving one
                  submits it to a real employer and it cannot be recalled, so this surface is built
                  around reading before deciding: the row says how many answers were GUESSED, and
                  the detail view shows every answer with the rule that produced it, plus the exact
                  resume that will be attached. */}
              {!applyRunDetail && scopedPending.length > 0 && (
                <div style={{ border:`1px solid ${C.INFO}`, borderRadius:6, padding:"12px 14px",
                              background:theme.surfaceHigh, display:"flex", flexDirection:"column", gap:10 }}>
                  <div>
                    <div style={{ fontWeight:800, fontSize:ts(13), color:theme.text }}>
                      {scopedPending.length} application{scopedPending.length === 1 ? "" : "s"} waiting on you
                    </div>
                    <div style={{ fontSize:ts(11), color:theme.textMuted, marginTop:2 }}>
                      Filled and checked, but nothing has been sent. Read one before you approve it —
                      approving submits it to the employer and cannot be undone.
                    </div>
                  </div>

                  {scopedPending.map(p => {
                    const open = pendingDetail?.runJobId === p.runJobId;
                    const btn  = (bg, fg, bd) => ({
                      border:`1px solid ${bd}`, borderRadius:6, padding:"5px 10px", background:bg,
                      color:fg, fontWeight:800, fontSize:ts(11.5),
                      cursor: pendingBusy ? "wait" : "pointer", opacity: pendingBusy ? 0.6 : 1,
                    });
                    return (
                      <div key={p.runJobId} style={{ borderTop:`1px solid ${theme.border}`, paddingTop:10,
                                                     display:"flex", flexDirection:"column", gap:6 }}>
                        <div style={{ display:"flex", alignItems:"flex-start", gap:8, flexWrap:"wrap" }}>
                          <span style={{ fontSize:ts(12), fontWeight:700, color:theme.text, flex:1, minWidth:200 }}>
                            {companyLabel(p.company)}
                            {p.title ? <span style={{ color:theme.textMuted, fontWeight:600 }}> — {p.title}</span> : null}
                          </span>
                          {/* A guess is the thing worth a human's attention; an exact mapping is not. */}
                          {p.guessCount > 0 && (
                            <span title="Answers matched by a fuzzy label match rather than an exact mapping. Read these."
                              style={{ ...markStyle(C.WARNING), flexShrink:0 }}>
                              {p.guessCount} guessed
                            </span>
                          )}
                          {/* ── AL2: WHICH BAND THIS IS, AND WHAT IT IS OF ────────────────────
                              With generation deferred to approval there is no tailored resume yet,
                              so `resume.atsScore` is null on every waiting row. Reading the band
                              off it alone would print "No signal" on 100% of them — the exact
                              shape AJ2 found when Job.matchScore was always null and a correct
                              client rendered "Not enough signal" for every job on the board.
                              So: the BASE resume's band, labelled as the base, which is what the
                              user is actually deciding on. It is an honest floor — tailoring at
                              approval can only raise it. */}
                          <span style={{ fontSize:ts(10), color:theme.textDim, whiteSpace:"nowrap" }}>
                            {p.answerCount} answer{p.answerCount === 1 ? "" : "s"}
                            {p.generationDeferred
                              ? <> · <AtsInk score={p.baseAts?.score ?? null} band={p.baseAts?.band ?? null} /> (base resume)</>
                              : <> · <AtsInk score={p.resume.atsScore ?? null} /></>}
                          </span>
                        </div>

                        {/* AL2 — WHY THERE IS NO RESUME BUTTON ON THIS ROW, and what it will cost.
                            "Not generated yet" and "generation failed" are indistinguishable from a
                            missing button alone, and they need opposite responses from the user.
                            The terms are shown because a band nobody can check is a number to be
                            trusted rather than read. */}
                        {p.generationDeferred && (
                          <div style={{ fontSize:ts(10.5), color:theme.textMuted, lineHeight:1.5 }}>
                            No resume has been written for this application yet — approving is what
                            generates the tailored one. The band above is your base resume against
                            this posting, so tailoring can only improve it.
                            {p.baseAts?.missingCount > 0 && (
                              <span> Not yet covered: {p.baseAts.missing.slice(0, 6).join(", ")}
                                {p.baseAts.missingCount > 6 ? ` +${p.baseAts.missingCount - 6} more` : ""}.</span>
                            )}
                          </div>
                        )}

                        {/* D90 P3: what we changed in the résumé, read before Approve & send. */}
                        {!p.generationDeferred && <ChangesSummaryLine jobId={p.jobId} jobLabel={companyLabel(p.company)} />}

                        <div style={{ display:"flex", gap:8, flexWrap:"wrap", alignItems:"center" }}>
                          <button onClick={() => openPendingDetail(p.runJobId)}
                            style={btn(theme.surface, theme.text, theme.border)}>
                            {open ? "Hide" : "Review"} answers
                          </button>
                          {p.resume.available && (
                            <AttemptResume runJobId={p.runJobId} artifactUrl={artifactUrl}
                              style={btn(theme.surface, theme.text, theme.border)} />
                          )}
                          {/* ── KEPT HERE ON PURPOSE (AE4) ──────────────────────────────────
                              AE4 removed this from held and review rows, where it duplicated facts
                              the row already stated. This is neither: it is the APPROVAL queue, and
                              the button beside it sends a real application to a real employer. The
                              screenshot is the only view of the actual form before that happens, so
                              here it is a decision input rather than a second telling of the row —
                              removing it would leave "Approve & send" as the only unreviewable
                              control in the product. Evidence, not a route: the server submits, and
                              nothing is ever submitted from the picture. */}
                          {p.screenshotAvailable && (
                            <a href={artifactUrl(p.runJobId, "screenshot")} target="_blank" rel="noreferrer"
                              title="A picture of the form as we filled it. Read it before you approve."
                              style={{ ...btn(theme.surface, theme.textMuted, theme.border), textDecoration:"none" }}>
                              What we filled ↗
                            </a>
                          )}
                          <span style={{ flex:1 }}/>
                          <button onClick={() => decidePending([p.runJobId], false)} disabled={pendingBusy}
                            style={btn(theme.surface, C.DANGER, `${C.DANGER}55`)}>
                            Reject
                          </button>
                          <button onClick={() => decidePending([p.runJobId], true)} disabled={pendingBusy}
                            style={btn(C.INFO, C.SURFACE_SOLID, C.INFO)}>
                            Approve &amp; send
                          </button>
                        </div>

                        {open && (
                          <div style={{ border:`1px solid ${theme.border}`, borderRadius:6, padding:"8px 10px",
                                        background:theme.surface, display:"flex", flexDirection:"column", gap:4 }}>
                            {pendingDetail.loading ? (
                              <span style={{ fontSize:ts(11), color:theme.textMuted }}>Loading…</span>
                            ) : (
                              <>
                                <div style={{ fontSize:ts(10), color:theme.textMuted }}>
                                  This is exactly what will be sent. Anything marked GUESS was matched by label,
                                  not by an exact mapping.
                                </div>
                                {(pendingDetail.answers || [])
                                  .filter(a => !a.skipped && !a.policy_rejected)
                                  .map((a, i) => {
                                    const guess = a.provenance === "label_fuzzy";
                                    return (
                                      <div key={i} style={{ display:"flex", gap:8, alignItems:"baseline",
                                                            flexWrap:"wrap", fontSize:ts(11),
                                                            borderTop: i ? `1px solid ${theme.border}` : "none",
                                                            paddingTop: i ? 4 : 0 }}>
                                        <span style={{ color:theme.textMuted, minWidth:150, flex:"0 1 auto" }}>
                                          {a.label || a.name || a.field_id}
                                        </span>
                                        <span style={{ color:theme.text, fontWeight:700, flex:1, minWidth:120,
                                                       wordBreak:"break-word" }}>
                                          {String(a.value ?? "")}
                                        </span>
                                        <span style={markStyle(guess ? C.WARNING : theme.textDim)}>
                                          {guess ? "GUESS" : (a.provenance || "").replace(/_/g, " ") || "—"}
                                        </span>
                                      </div>
                                    );
                                  })}
                                {(pendingDetail.answers || []).filter(a => !a.skipped && !a.policy_rejected).length === 0 && (
                                  <span style={{ fontSize:ts(11), color:theme.textMuted }}>No answers recorded.</span>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", paddingTop:4 }}>
                    {/* Bulk approval is the one place a stray click could send several real
                        applications at once, so it takes two deliberate steps. */}
                    {scopedPending.length > 1 && (
                      confirmApproveAll ? (
                        <>
                          <span style={{ fontSize:ts(11), color:C.DANGER, fontWeight:700 }}>
                            Send all {scopedPending.length} to their employers?
                          </span>
                          <button onClick={() => decidePending(scopedPending.map(p => p.runJobId), true)}
                            disabled={pendingBusy}
                            style={{ border:"none", borderRadius:6, padding:"6px 12px", background:C.DANGER,
                                     color:C.SURFACE_SOLID, fontWeight:800, fontSize:ts(12),
                                     cursor: pendingBusy ? "wait" : "pointer" }}>
                            Yes, send all
                          </button>
                          <button onClick={() => setConfirmApproveAll(false)} disabled={pendingBusy}
                            style={{ border:`1px solid ${theme.border}`, borderRadius:6, padding:"6px 12px",
                                     background:theme.surface, color:theme.text, fontWeight:700, fontSize:ts(12),
                                     cursor:"pointer" }}>
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button onClick={() => setConfirmApproveAll(true)} disabled={pendingBusy}
                          style={{ border:`1px solid ${theme.border}`, borderRadius:6, padding:"6px 12px",
                                   background:theme.surface, color:theme.text, fontWeight:700, fontSize:ts(12),
                                   cursor: pendingBusy ? "wait" : "pointer" }}>
                          Approve all {scopedPending.length}
                        </button>
                      )
                    )}
                    {pendingMsg && (
                      <span style={{ fontSize:ts(11), color:theme.accentText }}>{pendingMsg}</span>
                    )}
                  </div>
                </div>
              )}

              {/* ── Validation-correction loop ──────────────────────────────────
                  A hold used to end the run. These are the fields the resolver refused to fill on
                  its own; answering them is what turns the hold into a completed application. The
                  answers are stored as custom_answers, which is the only exact-by-construction
                  resolution path — so on retry they are used verbatim, never inferred. */}
              {!applyRunDetail && scopedQuestions.length > 0 && (
                <div style={{ border:`1px solid ${theme.accent}`, borderRadius:6, padding:"12px 14px",
                              background:theme.surfaceHigh, display:"flex", flexDirection:"column", gap:10 }}>
                  <div>
                    <div style={{ fontWeight:800, fontSize:ts(13), color:theme.text }}>
                      Answer {scopedQuestions.length} question{scopedQuestions.length === 1 ? "" : "s"}
                      {applyQuestionMeta.blockedJobs > 0 &&
                        ` to unblock ${applyQuestionMeta.blockedJobs} application${applyQuestionMeta.blockedJobs === 1 ? "" : "s"}`}
                    </div>
                    <div style={{ fontSize:ts(11), color:theme.textMuted, marginTop:2 }}>
                      Nothing here was guessed on your behalf — these are the fields we would not fill without you.
                      {applyQuestionMeta.eligibilityCount > 0 &&
                        ` ${applyQuestionMeta.eligibilityCount} of them are attestations to the employer.`}
                    </div>
                  </div>

                  {scopedQuestions.map(q => {
                    const isEligibility = !!q.eligibility;
                    const isConfirm     = q.reason === "low_confidence";
                    const value         = questionDrafts[q.question] ?? "";
                    const setValue      = v => setQuestionDrafts(prev => ({ ...prev, [q.question]: v }));
                    const inputStyle    = { width:"100%", padding:"6px 8px", fontSize:ts(12), borderRadius:4,
                                            border:`1px solid ${theme.border}`, background:theme.surface,
                                            color:theme.text, boxSizing:"border-box" };
                    return (
                      <div key={q.question} style={{ borderTop:`1px solid ${theme.border}`, paddingTop:10,
                                                     display:"flex", flexDirection:"column", gap:5 }}>
                        <div style={{ display:"flex", alignItems:"flex-start", gap:8, flexWrap:"wrap" }}>
                          <span style={{ fontSize:ts(12), fontWeight:700, color:theme.text, flex:1, minWidth:220 }}>
                            {q.question}
                          </span>
                          {isEligibility && (
                            <span title="Submitted to the employer as your own statement. Never inferred from your profile."
                              style={{ ...markStyle(C.DANGER), flexShrink:0 }}>
                              Attestation
                            </span>
                          )}
                          {q.answered && (
                            <span style={{ ...markStyle(C.SUCCESS), flexShrink:0 }}>
                              Saved
                            </span>
                          )}
                        </div>

                        {isEligibility && (
                          <div style={{ fontSize:ts(10), color:C.DANGER }}>
                            You are stating this to the employer yourself. We never answer it from your profile.
                          </div>
                        )}
                        {isConfirm && (
                          <div style={{ fontSize:ts(10), color:theme.textMuted }}>
                            We had a guess{q.proposed ? ` — "${q.proposed}"` : ""} but were not confident enough to send it.
                            Confirm or correct it.
                          </div>
                        )}

                        {Array.isArray(q.options) && q.options.length > 0 ? (
                          <select value={value} onChange={e => setValue(e.target.value)} style={inputStyle}>
                            <option value="">Select…</option>
                            {q.options.map(o => (
                              <option key={o.value} value={o.value}>{o.label || o.value}</option>
                            ))}
                          </select>
                        ) : q.type === "checkbox" || q.type === "toggle" ? (
                          <select value={value} onChange={e => setValue(e.target.value)} style={inputStyle}>
                            <option value="">Select…</option>
                            <option value="Yes">Yes</option>
                            <option value="No">No</option>
                          </select>
                        ) : q.type === "text_area" ? (
                          <textarea rows={2} value={value} onChange={e => setValue(e.target.value)} style={inputStyle}/>
                        ) : (
                          <input value={value} onChange={e => setValue(e.target.value)} style={inputStyle}/>
                        )}

                        {/* D55 (f): "Save this answer for next time?" — ticked keeps it for every
                            employer (the company's name becomes {company}); unticked keeps it for
                            the blocked employer only, so this retry still fills. */}
                        <label data-save-for-next-time="" style={{ display:"flex", alignItems:"center", gap:6,
                                        fontSize:ts(11), color:theme.textMuted, cursor:"pointer" }}>
                          <input type="checkbox"
                            checked={questionRemember[q.question] !== false}
                            onChange={e => setQuestionRemember?.(prev => ({ ...prev, [q.question]: e.target.checked }))}/>
                          {saveForNextTimeLabel(q)}
                          {questionRemember[q.question] === false && (q.blocking || []).length > 0 && (
                            <span style={{ color:theme.textDim }}>
                              — only for {[...new Set(q.blocking.map(b => b.company).filter(Boolean))].join(", ") || "this employer"}
                            </span>
                          )}
                        </label>

                        {(q.blocking || []).length > 0 && (
                          <div style={{ fontSize:ts(10), color:theme.textDim }}>
                            Blocks:{q.blocking.slice(0, 3).map(b => b.company || b.title || b.jobId).join(", ")}
                            {q.blocking.length > 3 ? ` +${q.blocking.length - 3} more` : ""}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", paddingTop:4 }}>
                    <button onClick={() => submitApplyAnswers(true)} disabled={answersSaving}
                      style={{ border:"none", borderRadius:6, padding:"6px 12px", background:theme.accent,
                               color:C.ON_ACCENT, fontWeight:800, fontSize:ts(12),
                               cursor: answersSaving ? "wait" : "pointer", opacity: answersSaving ? 0.6 : 1 }}>
                      {answersSaving ? "Saving…" : "Save & retry"}
                    </button>
                    <button onClick={() => submitApplyAnswers(false)} disabled={answersSaving}
                      style={{ border:`1px solid ${theme.border}`, borderRadius:6, padding:"6px 12px",
                               background:theme.surface, color:theme.text, fontWeight:700, fontSize:ts(12),
                               cursor: answersSaving ? "wait" : "pointer", opacity: answersSaving ? 0.6 : 1 }}>
                      Save only
                    </button>
                    {answersMsg && (
                      <span style={{ fontSize:ts(11), color:theme.accentText }}>{answersMsg}</span>
                    )}
                  </div>
                </div>
              )}

              {/* Sign in once, and everything queued behind that gate is ready. The count is the
                  offer: a ten-second sign-in that releases seven applications is a different
                  product from seven separate reviews. Only shown on the cross-run view, because a
                  single run's detail is about that run. */}
              {/* A portal batch is BY DEFINITION about several applications, so it has no place in a
                  popup scoped to one. Shown only on the review-everything view. */}
              {!applyRunDetail && !scope && applyGatePortals.length > 0 && (
                <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:14 }}>
                  {applyGatePortals.map(p => (
                    <div key={p.origin} style={{
                      border:`1px solid ${theme.border}`, borderRadius:8, padding:"10px 14px",
                      background:theme.surfaceHigh, display:"flex", alignItems:"center", gap:10 }}>
                      <span style={markStyle(C.INFO)}>
                        {p.gateReasons?.includes("captcha_required") ? "verify" : "sign in"}
                      </span>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontSize:ts(12.5), fontWeight:700, color:theme.text,
                                      overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                          Sign in to {p.host} once
                        </div>
                        <div style={{ fontSize:ts(11), color:theme.textMuted }}>
                          {p.count} application{p.count === 1 ? "" : "s"} ready · reviewed one at a time
                        </div>
                      </div>
                      <span style={{ fontSize:ts(18), fontWeight:800, color:theme.text }}>{p.count}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* The guard reads the SCOPED feeds, not the whole ones: a popup scoped to one
                  application whose questions and approvals belong to other jobs would otherwise
                  render nothing at all and say nothing about it. */}
              {modalApplications.length === 0 &&
               (applyRunDetail || (scopedQuestions.length === 0 && scopedPending.length === 0)) && (
                <div style={{ padding:"24px 0", textAlign:"center", color:theme.textMuted, fontSize:ts(12) }}>
                  {applyRunDetail ? "No jobs in this run yet."
                    : scope ? `Nothing left to resolve on ${scope.label}.`
                    : "Nothing is waiting on you."}
                </div>
              )}

              {/* ── AC2: COMPANY → APPLICATION → PROBLEMS ────────────────────────────────────
                  The modal was a FLAT LIST OF PROBLEM-CARDS built from run-job rows. Two problems
                  on one job rendered as two entries; a dead posting for an unrelated job sat
                  between them wearing a "Review" pill and leading nowhere; and nothing on screen
                  said which application was which.

                  Requirement 1 says the modal must match the card summary, which already gets this
                  right — so the modal does not re-describe it. It renders the SAME
                  ApplicationObstacleCard the panel does, under the SAME CompanyHeading, grouped by
                  the SAME groupByApplication / groupByCompany. There is one renderer, so the two
                  surfaces cannot disagree about how many applications there are.

                  The per-ATTEMPT rows the modal used to show at the top level are not lost: they
                  are passed as children and sit behind each application's own disclosure. */}
              {modalCompanies.map(({ company, items }) => (
                <div key={`modal-${company}`} style={{ display:"flex", flexDirection:"column", gap:8 }}>
                  <CompanyHeading company={company} count={items.length} theme={theme} />
                  {items.map(app => {
                    const packet = handoffPacketFor?.(app.primary?.row) || handoffPacketFor?.(app);
                    const resumable = !!packet && !packet.postingGone && !packet.stale && !app.postingGone;
                    const attemptsOpen = !!openAttempts[app.key];
                    return (
                      <ApplicationObstacleCard
                        key={app.key}
                        app={app}
                        theme={theme}
                        artifactUrl={artifactUrl}
                        packet={packet}
                        onRerun={rerunJob}
                        // Same wiring as the panel's cards, and for the same reason (AC1): the
                        // scoped handler, never the unscoped one. Inside a popup already scoped to
                        // this application it re-scopes to itself, which is a no-op — but a no-op
                        // is the correct behaviour, and reaching for `openEverything` here would
                        // reintroduce exactly the defect AC1 removed, one surface along.
                        onResolve={resumable ? () => openHandoff(packet, app) : openApplicationReview}
                        resolveLabel={resumable ? "Open & fill" : "Open"}
                        resolveTitle={resumable
                          ? `Opens the application in your own browser and fills it with the ${packet.answerCount} answer${packet.answerCount === 1 ? "" : "s"} we already resolved. You review and submit.`
                          : "Open this application's review — only this one"}
                        // AC2 requirement 2. The co-resolvable problems, lifted out and counted.
                        plan={planFor(app)}
                        onGroupAction={(item) => resolveGroup(item, app)}
                        // In the panel this opens the popup. Inside the popup there is nothing
                        // further to open, so it toggles the attempts — and says which it is.
                        detailsLabel={`${attemptsOpen ? "Hide" : "Show"} ${app.rows.length} attempt${app.rows.length === 1 ? "" : "s"}`}
                        onDetails={() => setOpenAttempts(o => ({ ...o, [app.key]: !o[app.key] }))}
                        onGenerateResume={app.primary?.row?.resumeAvailable ? null : generateResume}
                      >
                        {attemptsOpen && (
                          <div style={{ display:"flex", flexDirection:"column", gap:6,
                                        borderTop:`1px solid ${theme.border}`, paddingTop:8 }}>
                            {app.rows.map(row => (
                              <AttemptRow key={row.id} job={row} theme={theme}
                                artifactUrl={artifactUrl} packetFor={handoffPacketFor}
                                onHandoff={openHandoff} onRerun={rerunJob} />
                            ))}
                          </div>
                        )}
                      </ApplicationObstacleCard>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Logs section — run detail only */}
            {applyRunDetail?.logs?.length > 0 && (
              <details style={{ flexShrink:0, borderTop:`1px solid ${theme.border}` }}>
                <summary style={{
                  padding:"10px 20px", fontSize:ts(11), fontWeight:700, cursor:"pointer",
                  color:theme.textMuted, textTransform:"uppercase", letterSpacing:"0.06em",
                  userSelect:"none", listStyle:"none",
                }}>
                  ▸ Logs ({applyRunDetail.logs.length})
                </summary>
                <div style={{
                  maxHeight:200, overflowY:"auto", padding:"8px 20px 12px",
                  fontFamily:"monospace", fontSize:ts(10), display:"flex", flexDirection:"column", gap:3,
                }}>
                  {applyRunDetail.logs.map(log => (
                    <div key={log.id} style={{
                      color: log.level === "error" ? C.DANGER : log.level === "warn" ? C.WARNING : theme.textMuted,
                    }}>
                      <span style={{ color:theme.textDim, marginRight:6 }}>
                        {log.createdAt ? new Date(log.createdAt).toLocaleTimeString() : ""}
                      </span>
                      <span style={{
                        color: log.level === "error" ? C.DANGER : log.level === "warn" ? C.WARNING : theme.accent,
                        marginRight:6, fontWeight:700,
                      }}>
                        [{log.event || log.level}]
                      </span>
                      {/* Which application this line is about. Without it a run's log is a list of
                          statements like "7 fields filled" with no way to tell which job or site
                          produced them. */}
                      {(log.company || log.title || log.jobId) && (
                        <span style={{ color:theme.text, marginRight:6 }}>
                          {log.company || log.title || log.jobId}
                          {log.company && log.title ? ` — ${log.title}` : ""}
                          {":"}
                        </span>
                      )}
                      {log.message}
                    </div>
                  ))}
                </div>
              </details>
            )}

            {/* Footer */}
            <div style={{
              padding:"12px 20px", borderTop:`1px solid ${theme.border}`, flexShrink:0,
              display:"flex", justifyContent:"flex-end",
            }}>
              <button className="dbx-depth"
                onClick={() => closeReview()}
                style={{
                  padding:"8px 20px", fontWeight:700, fontSize:ts(12),
                  background:"transparent", color:theme.textMuted,
                  border:`1px solid ${theme.border}`, cursor:"pointer",
                  fontFamily:"inherit",
                }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
    </LedgerPage>
  );
}

export default AutoApplyPanel;
