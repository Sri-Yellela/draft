// ⭐ D197 Wave 1 #3 (47h) · THE LEDGER — Home in plates, to the approved `Ledger` board (docs/sketches/final/project/
// Ledger.dc.html): the header (D200 Rule 3 — one plain serif line + a mono kicker, the counts that filter), the run (the
// front application's route, Run now, the worker), 01 Needs you (one question at a time + what was filled for you),
// 02 the register, 03 tickets out (D199 C1: the market's old third section lives here now).
// Presentational only: panels/AutoApplyPanel.jsx keeps every read, state and handler (D200 Rule 1 — docs/revamp/ledger.md
// lists where each of today's Home features lives in these pieces).
import { useEffect, useRef, useState } from "react";
import PlateRoot from "./PlateRoot.jsx";
import { Kickers } from "./Marks.jsx";
import { LegHeader, StatsStrip } from "./Plates.jsx";
import { Ticket } from "./Tickets.jsx";
import { RegisterKey } from "./Lists.jsx";
import { FactSheet } from "./Cards.jsx";
import { NoData } from "./PlateState.jsx";
import { usePlateMotion } from "./motion.js";
import { DateCalendar } from "../components/ui/DateCalendar.jsx";
import { Icon } from "./icons.jsx";
import { StatusTag } from "./Marks.jsx";
import "./sheets.css";

/** The page's root (paper, the plate tokens) — Home's own blocks that stay in the app's look sit inside it unchanged. */
export function LedgerPage({ children }) {
  return <PlateRoot className="pl-ledgerpage" data-plate-page="ledger">{children}</PlateRoot>;
}

/** The header: the kicker, ONE plain serif line, the summary, the counts (each filters the register), the page's actions. */
export function LedgerHeader({ week, summary, cells = [], actions = null, controls = null, run = null }) {
  return (
    <section className="pl-hero pl-lg-hero" aria-labelledby="lg-title" data-house-header="">
      <div className="pl-hero__main">
        <Kickers parts={["THE LEDGER", "YOUR APPLICATIONS", week ? `WEEK ${week}` : null].filter(Boolean)}/>
        <h1 id="lg-title" className="pl-lg-title" data-ledger-title="">Your applications</h1>
        {summary ? <p className="pl-lg-summary" data-home-summary="">{summary}</p> : null}
        <StatsStrip label="Your applications" cells={cells}/>
        {actions ? <div className="pl-actions pl-lg-actions">{actions}</div> : null}
        {controls}
      </div>
      {run}
    </section>
  );
}

/** One application as a route: six stops, lit only when the worker reported them (plate/ledgerModel.js runStops). */
export function RunRoute({ stops: given = [], kicker, width = 640 }) {
  // ⭐ owner 12-02: `width` widens the drawing (same height, the stops spread across it) — the opened row's route fills its row
  const X = (v) => (width === 640 ? v : 60 + ((v - 60) * (width - 120)) / 520);
  const stops = given.map((s) => ({ ...s, x: X(s.x ?? 60) }));
  const motion = usePlateMotion();
  const ink = { stroke: "var(--pl-ink)" };
  const lastDone = stops.reduce((k, s, i) => (s.state === "done" && (i === 0 || stops[i - 1].state === "done") ? i : k), -1);
  const now = stops.findIndex((s) => s.state === "now");
  const firstOpen = lastDone + 1;
  const x = (i) => stops[i]?.x ?? 60;
  const label = stops.length ? `One application as a route: ${stops.map((s) => `${s.word.toLowerCase()} — ${s.sub}${s.state === "done" ? ", done" : s.state === "now" ? ", waiting for you" : s.state === "underway" ? ", underway" : ""}`).join("; ")}` : "No application on its way yet";
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${width} 220`} width="100%" style={{ display: "block" }}>
      <rect width={width} height="220" style={{ fill: "var(--pl-paper-warm)" }}/>
      <g strokeWidth="0.5" opacity="0.14" style={ink}>
        {Array.from({ length: Math.ceil(width / 20) + 1 }, (_, i) => <line key={`x${i}`} x1={i * 20} y1="0" x2={i * 20} y2="220"/>)}
        {Array.from({ length: 12 }, (_, i) => <line key={`y${i}`} x1="0" y1={i * 20} x2={width} y2={i * 20}/>)}
      </g>
      {stops.length ? <>
        {lastDone >= 0 ? <>
          <path d={`M60 120 L${x(lastDone)} 120`} strokeWidth="16" strokeLinecap="round" style={ink}/>
          <path className="at-draw" d={`M60 120 L${x(lastDone)} 120`} strokeWidth="10" strokeLinecap="round" fill="none" style={{ stroke: "var(--pl-lit)" }}/>
        </> : null}
        {lastDone < stops.length - 1 ? <>
          <path d={`M${x(Math.max(0, lastDone))} 120 L${width - 60} 120`} strokeWidth="16" strokeLinecap="round" style={ink}/>
          <path d={`M${x(Math.max(0, lastDone))} 120 L${width - 60} 120`} strokeWidth="10" strokeLinecap="round" style={{ stroke: "var(--pl-paper)" }}/>
        </> : null}
        {now > firstOpen ? <path className="at-march" d={`M${x(firstOpen)} 120 L${x(now)} 120`} strokeWidth="3" strokeDasharray="7 7" fill="none" style={{ stroke: "var(--pl-clay)" }}/> : null}
        {stops.map((s) => (
          <g key={s.id}>
            {s.state === "done" ? <>
              <circle cx={s.x} cy="120" r="14" strokeWidth="2" style={{ fill: "var(--pl-lit)", ...ink }}/>
              <path d={`M${s.x - 6} 120 l4 4 8-9`} fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: "var(--pl-on-clay)" }}/>
            </> : s.state === "underway" ? <>
              <circle cx={s.x} cy="120" r="14" strokeWidth="2" style={{ fill: "var(--pl-card)", ...ink }}/>
              <circle cx={s.x} cy="120" r="4" style={{ fill: "var(--pl-ink)" }}/>
            </> : s.state === "now" ? <>
              <circle cx={s.x} cy="120" r="17" fill="none" strokeWidth="2" style={{ stroke: "var(--pl-clay)" }}>
                {motion && <><animate attributeName="r" values="17;30" dur="2s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.9;0" dur="2s" repeatCount="indefinite"/></>}
              </circle>
              <circle cx={s.x} cy="120" r="17" strokeWidth="2" style={{ fill: "var(--pl-clay)", ...ink }}/>
              <path d={`M${s.x} 92 L${s.x} 64`} strokeWidth="2" style={ink}/>
              <path d={`M${s.x} 64 L${s.x + 22} 70 L${s.x} 78 Z`} strokeWidth="1.4" style={{ fill: "var(--pl-clay)", ...ink }}/>
            </> : s.state === "fail" ? <>
              <circle cx={s.x} cy="120" r="14" strokeWidth="2" style={{ fill: "var(--pl-card)", stroke: "var(--pl-clay)" }}/>
              <path d={`M${s.x - 5} 115 l10 10 M${s.x + 5} 115 l-10 10`} strokeWidth="2.4" strokeLinecap="round" style={{ stroke: "var(--pl-clay)" }}/>
            </> : (
              <circle cx={s.x} cy="120" r="14" strokeWidth="2" strokeDasharray="4 3" style={{ fill: "var(--pl-paper)", ...ink }}/>
            )}
            <text x={s.x} y="160" textAnchor="middle" fontSize="10" fontWeight="700" letterSpacing="1.2" style={{ fontFamily: "var(--pl-mono)", fill: "var(--pl-ink)" }}>{s.word}</text>
            <text x={s.x} y="178" textAnchor="middle" fontSize="12" style={{ fontFamily: "var(--pl-sans)", fill: "var(--pl-ink-soft)" }}>{s.sub}</text>
          </g>
        ))}
      </> : <text x={width / 2} y="124" textAnchor="middle" fontSize="10" fontWeight="700" letterSpacing="1.2" style={{ fontFamily: "var(--pl-mono)", fill: "var(--pl-muted)" }}>NOTHING ON ITS WAY YET — DRAFT ONE FROM THE MARKET</text>}
      <text x="20" y="30" fontSize="10" fontWeight="700" letterSpacing="1.4" style={{ fontFamily: "var(--pl-mono)", fill: "var(--pl-ink)" }}>{kicker}</text>
      <text x="20" y="48" fontStyle="italic" fontSize="15" style={{ fontFamily: "var(--pl-serif)", fill: "var(--pl-muted)" }}>each stop lights only when the worker reports it done</text>
    </svg>
  );
}

/**
 * The run: the route (a press opens that application in the register), Run now (the clay ticket — the scheduled batch at
 * once), the worker (running / paused / stuck, said in words).
 */
export function LedgerRun({ stops = [], kicker = "THE RUN", onOpen, runNow = null, worker = null, message = null }) {
  return (
    <figure className="pl-lg-run" data-ledger-run="">
      <div className="pl-lg-route">
        {onOpen ? <button type="button" className="pl-lg-routebtn" onClick={onOpen} aria-label="Open this application in the register"><RunRoute stops={stops} kicker={kicker}/></button>
          : <RunRoute stops={stops} kicker={kicker}/>}
      </div>
      <div className="pl-lg-runrow">
        {runNow ? (
          <button type="button" className="pl-lg-runnow" data-run-now="" disabled={runNow.disabled} onClick={runNow.onClick} title={runNow.title}>
            <span className="pl-label">{runNow.kicker}</span>
            <span className="pl-lg-runnow__t">{runNow.busy ? "Starting…" : "Run now"}</span>
            <span className="pl-lg-runnow__l">{runNow.line}</span>
          </button>
        ) : null}
        {worker ? (
          <div className="pl-lg-worker" data-worker={worker.state} role={worker.state === "stalled" ? "alert" : undefined} {...(worker.state === "stalled" ? { "data-runner-stalled": "" } : {})}>
            <span className="pl-label">THE WORKER</span>
            <span className="pl-lg-worker__st"><span aria-hidden="true" className={`pl-lg-dot${worker.state === "running" ? " at-tick" : ""}`} data-s={worker.state}/>{worker.line}</span>
            <span className="pl-lg-worker__sub">{worker.sub}</span>
          </div>
        ) : null}
      </div>
      {message}
    </figure>
  );
}

/** ⭐ owner 12-02 · THE APPLY WORKER as a box beside the tabs: its state in words; pressed, it opens into the worker's controls and
 *  the auto-apply timeline (`children`). */
export function LedgerWorker({ worker, open = false, onToggle = null, children }) {
  const stalled = worker?.state === "stalled";
  // ⛔ owner 12-02 ("let the apply worker be always open"): with no onToggle the box is always open — a plain head, no fold
  if (!onToggle) {
    return (
      <section className="pl-lg-workerbox" aria-label="The apply worker" data-worker-box="" data-open="true"
        role={stalled ? "alert" : undefined} {...(stalled ? { "data-runner-stalled": "" } : {})}>
        {/* ⛔ owner 12-02 ("remove all of this from the apply worker just the run button is good"): no heading, state line or
            sub-line — the box is the Run ticket and the timeline; only a STUCK worker still says so (the safety signal) */}
        {stalled ? (
          <div className="pl-lg-workerbox__head" data-worker={worker?.state}>
            <span className="pl-lg-worker__st"><span aria-hidden="true" className="pl-lg-dot" data-s={worker?.state}/>{worker?.line}</span>
            <span className="pl-lg-worker__sub">{worker?.sub}</span>
          </div>
        ) : null}
        <div className="pl-lg-workerbox__body">{children}</div>
      </section>
    );
  }
  return (
    <section className="pl-lg-workerbox" aria-label="The apply worker" data-worker-box="" data-open={open ? "true" : "false"}
      role={stalled ? "alert" : undefined} {...(stalled ? { "data-runner-stalled": "" } : {})}>
      <button type="button" className="pl-lg-workerbox__head" aria-expanded={open} onClick={onToggle} data-worker={worker?.state}>
        <span className="pl-label">THE APPLY WORKER</span>
        <span className="pl-lg-workerbox__chev" aria-hidden="true">{open ? "▴" : "▾"}</span>
        <span className="pl-lg-worker__st"><span aria-hidden="true" className={`pl-lg-dot${worker?.state === "running" ? " at-tick" : ""}`} data-s={worker?.state}/>{worker?.line}</span>
        <span className="pl-lg-worker__sub">{open ? worker?.sub : "Open it for the controls and the timeline."}</span>
      </button>
      {open ? <div className="pl-lg-workerbox__body">{children}</div> : null}
    </section>
  );
}

/** ⭐ owner 12-02 ("move the pause resume as symbols inside the run button, punch a half hole into one side of the button like a
 *  ticket and move the run button inside the auto apply worker panel"): ONE ticket — Run (the next batch now) on the stub, a
 *  dashed tear line, then the pause / resume symbol; a half hole punched in its left edge. Two real buttons inside one shape
 *  (a button may not hold a button). `run` = { busy, disabled, onClick, title, line }; `hold` = { held, disabled, onClick, title }. */
export function LedgerRunTicket({ run, hold }) {
  const held = !!hold?.held;
  return (
    <div className="pl-lg-ticket" role="group" aria-label="Run the apply worker" data-run-ticket="" data-held={held ? "true" : "false"}>
      <span className="pl-lg-ticket__hole" aria-hidden="true"/>
      <button type="button" className="pl-lg-ticket__run" data-run-now="" disabled={run?.disabled} onClick={run?.onClick} title={run?.title}>
        <span className="pl-lg-ticket__t">{run?.busy ? "Starting…" : "Run"}</span>
        {run?.line ? <span className="pl-lg-ticket__l">{run.line}</span> : null}
      </button>
      <span className="pl-lg-ticket__tear" aria-hidden="true"/>
      <button type="button" className="pl-lg-ticket__hold" data-stop-everything="" data-held={held ? "true" : "false"} disabled={hold?.disabled}
        aria-label={held ? "Resume auto-apply" : "Pause auto-apply"} title={hold?.title} onClick={hold?.onClick}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" style={{ fill: "currentColor" }}>
          {held ? <path d="M7 4l13 8-13 8z"/> : <path d="M6 4h4v16H6zM14 4h4v16h-4z"/>}
        </svg>
      </button>
    </div>
  );
}

/** ⭐ owner 12-02 ("shrink the sort and search with symbols"): the search as a magnifier that opens into the field (open while
 *  it holds words); `children` is the field. */
export function LedgerFind({ open, onToggle, children }) {
  return (
    <span className="pl-lg-find" data-open={open ? "true" : "false"}>
      <button type="button" className="pl-btn pl-lg-icon" aria-label={open ? "Close the search" : "Search your applications"} title="Search" aria-expanded={open} onClick={onToggle} data-home-find="">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"/></svg>
      </button>
      {open ? children : null}
    </span>
  );
}

/** The sort as a symbol: the native list (keyboard and screen readers keep it) laid over a sort glyph; `options` = [[value, label]]. */
export function LedgerSortIcon({ value, options = [], onChange, label = "Sort the register" }) {
  const cur = options.find(([v]) => v === value)?.[1] || "";
  return (
    <span className="pl-btn pl-lg-icon pl-lg-sorticon" title={cur || label}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/></svg>
      <select className="pl-lg-sorticon__sel" aria-label={label} value={value} onChange={(e) => onChange?.(e.target.value)}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    </span>
  );
}

/** ⭐ owner 12-02 · one application's steps as the route (the checked ground) with a horizontal meter under it — in place of
 *  the opened row's list of steps going down. */
// ⛔ owner 12-02 (third pass: "inside the progress diagram, remove everything except for the progress bar, replace each node with a
// symbol representing each section … retaining the score change info … and make the nodes clickable"): THE BAR ALONE — the route's
// line, each stop a symbol (read · tailored · uploaded · filled · you · sent) in its state's colours, the ATS change under the résumé's.
// `onStop(id)` makes a stop a button (Home: the posting → the original, the résumé → its tailored résumé, filled → its answers).
const STOP_ICON = {
  posting: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></>,
  resume: <><path d="M6 2h9l5 5v15H6z"/><path d="M15 2v5h5M9 13h8M9 17h6"/></>,
  attached: <path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>,
  filled: <><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/></>,
  you: <><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></>,
  sent: <path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>,
};
const STOP_NAME = { posting: "The posting", resume: "The tailored résumé", attached: "Uploaded", filled: "The filled answers", you: "Your answers", sent: "Submitted" };
export function LedgerRoute({ stops = [], onStop = null, canOpen = () => true }) {
  const motion = usePlateMotion();   // ⛔ owner 12-02: the current stop pulses (not under Reduce motion)
  const ref = useRef(null);
  const [w, setW] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(([e]) => { const cw = e.contentRect.width; if (cw > 0) setW(Math.max(320, Math.round(cw))); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const n = stops.length;
  const X = (i) => (n > 1 ? 40 + (i * (w - 80)) / (n - 1) : w / 2);
  const lastDone = stops.reduce((k, s, i) => (s.state === "done" && (i === 0 || stops[i - 1].state === "done") ? i : k), -1);
  const ink = { stroke: "var(--pl-ink)" };
  const score = (s) => (s.id === "resume" && /→/.test(s.sub) ? s.sub : "");
  const done = stops.filter((s) => s.state === "done").length;
  return (
    <figure className="pl-lg-rowroute" data-run-route="" ref={ref}>
      <svg role="group" aria-label={`${done} of ${n} steps done`} viewBox={`0 0 ${w} 100`} width="100%" height="100" style={{ display: "block" }}>
        <path d={`M40 44 L${w - 40} 44`} strokeWidth="14" strokeLinecap="round" style={ink}/>
        <path d={`M40 44 L${w - 40} 44`} strokeWidth="8" strokeLinecap="round" style={{ stroke: "var(--pl-paper)" }}/>
        {lastDone > 0 ? <path className="at-draw" d={`M40 44 L${X(lastDone)} 44`} strokeWidth="8" strokeLinecap="round" fill="none" style={{ stroke: "var(--pl-lit)" }}/> : null}
        {stops.map((s, i) => {
          const x = X(i);
          const fill = s.state === "done" ? "var(--pl-lit)" : s.state === "now" ? "var(--pl-clay)" : s.state === "ahead" ? "var(--pl-paper)" : "var(--pl-card)";
          const line = s.state === "done" || s.state === "now" ? "var(--pl-on-clay)" : s.state === "fail" ? "var(--pl-clay)" : "var(--pl-ink)";
          const open = onStop && canOpen(s.id);
          const name = `${STOP_NAME[s.id] || s.word} — ${s.sub}${s.state === "done" ? ", done" : s.state === "now" ? ", waiting for you" : s.state === "underway" ? ", underway" : s.state === "fail" ? ", failed" : ", not yet"}`;
          return (
            <g key={s.id} data-stop={s.id} data-stop-state={s.state} {...(open ? { role: "button", tabIndex: 0, "aria-label": `${name} — open it`, style: { cursor: "pointer" },
              onClick: () => onStop(s.id), onKeyDown: (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onStop(s.id); } } } : { role: "img", "aria-label": name })}>
              <title>{name}</title>
              {s.state === "now" ? (
                <circle cx={x} cy="44" r="19" fill="none" strokeWidth="2" style={{ stroke: "var(--pl-clay)" }}>
                  {motion ? <><animate attributeName="r" values="19;30" dur="1.8s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.9;0" dur="1.8s" repeatCount="indefinite"/></> : null}
                </circle>
              ) : null}
              <circle cx={x} cy="44" r="19" strokeWidth="2" strokeDasharray={s.state === "ahead" ? "4 3" : undefined}
                style={{ fill, stroke: s.state === "fail" ? "var(--pl-clay)" : "var(--pl-ink)" }}/>
              <g transform={`translate(${x - 9} 35) scale(.75)`} fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ stroke: line }}>{STOP_ICON[s.id] || null}</g>
              {score(s) ? <text x={x} y="86" textAnchor="middle" fontSize="11" fontWeight="700" style={{ fontFamily: "var(--pl-mono)", fill: "var(--pl-ink)" }}>{score(s)}</text> : null}
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

// ⭐ owner 12-02 ("restyle the calendar to match the plate theme"): the Database's calendar (DateCalendar, the same widget) drawn
// INSIDE the plate — a pl-btn that opens a plate card under it (the plate's tokens, so every theme) — not in the body-level portal,
// where the plate's colours don't reach. Outside press / Esc closes it.
const PLATE_CAL = { border: "var(--pl-rule)", text: "var(--pl-ink)", textMuted: "var(--pl-muted)", accent: "var(--pl-clay)", accentText: "var(--pl-clay-text)", onAccent: "var(--pl-on-clay)" };
export function PlateDatePick({ value = "", onChange, markers, label = "Pick a date", format = (iso) => iso }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const down = (e) => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const key = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [open]);
  return (
    <div className="pl-datepick" ref={ref} data-date-pick="">
      <button type="button" className="pl-btn pl-datepick__btn" aria-expanded={open} aria-haspopup="dialog" data-on={value ? "true" : "false"} onClick={() => setOpen((o) => !o)}>
        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>
        {value ? format(value) : label}
      </button>
      {value ? <button type="button" className="pl-datepick__clear" aria-label="Clear the date" onClick={() => onChange?.("")}>✕</button> : null}
      {open ? (
        <div className="pl-datepick__pop" role="dialog" aria-label="Pick a date">
          <DateCalendar theme={PLATE_CAL} value={value || ""} markers={markers} onChange={(iso) => onChange?.(iso)} onClose={() => setOpen(false)}/>
        </div>
      ) : null}
    </div>
  );
}

/** ⛔ owner 12-02 ("make the stat box a single lane tab switcher, showing number and symbols only and only the current section reading
 *  out"): one lane of depth tabs — a symbol and the number; the current tab also says its name and sits deepest. `cells` = the
 *  StatsStrip cells ({ key, icon, label, value, pressed, onClick, aria, tone, attrs }). */
export function LedgerTabs({ cells = [], label = "Show" }) {
  return (
    <div className="pl-lg-tabs" role="tablist" aria-label={label} data-ledger-tabs="">
      {cells.map((c) => (
        <button key={c.key} type="button" role="tab" aria-selected={!!c.pressed} className="pl-lg-tab" data-tone={c.tone} title={c.label}
          aria-label={c.aria || `${c.value} ${String(c.label).toLowerCase()}`} onClick={c.onClick} {...c.attrs}>
          {c.icon ? <Icon name={c.icon} size={18}/> : null}
          <span className="pl-lg-tab__n">{c.value == null ? "—" : Number(c.value).toLocaleString("en-US")}</span>
          {/* ⛔ owner 12-02 ("use the hide and show from the dock"): the name is always in the tab, shown only on the current one — the
              dock's fade and drop (opacity + a 4 px lift, .18 s), with its width opening so the lane glides */}
          <span className="pl-lg-tab__l" aria-hidden={c.pressed ? undefined : "true"}>{c.label}</span>
        </button>
      ))}
    </div>
  );
}

// ⛔ owner 12-02 ("use the bubbles system from the draft tab for the listings to open and show the progress bar and remove the progress
// squares on each listing"): the applications as the market's bubbles (two to a row, the hovered or opened one widens), no squares; an
// opened bubble's detail (the route first) opens under its row, across. The bar keeps select-all, the page's tools and the bulk.
const BUB_TONES = ["iv", "vi", "rose", "iii", "ii", "lit"];
const bubTone = (name) => BUB_TONES[[...String(name || "?")].reduce((n, ch) => n + ch.charCodeAt(0), 0) % BUB_TONES.length];
export function LedgerBubbles({ rows = [], openId = null, onRowOpen, renderOpen, onBulk, tools = null, message = null, label = "Your applications", state = null, emptyText = "", groupBy = null }) {
  const [sel, setSel] = useState(() => new Set());
  const all = rows.length > 0 && sel.size === rows.length;
  const toggle = (id) => setSel((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  // ⛔ owner 12-02 ("lets do one posting per row, labelled by company and then role, can be grouped by company"): one application
  // per row; `groupBy="company"` puts them under a heading per company, in the order the sort gives (a company's first row)
  const groups = [];
  if (groupBy === "company") {
    const at = new Map();
    for (const r of rows) { const k = r.company || "—"; if (!at.has(k)) { at.set(k, groups.length); groups.push({ name: k, rows: [] }); } groups[at.get(k)].rows.push(r); }
  } else groups.push({ name: null, rows });
  const pairs = groups.flatMap((g) => g.rows.map((r, i) => ({ head: g.name && i === 0 ? { name: g.name, n: g.rows.length } : null, list: [r] })));
  const stop = (fn) => (e) => { e.stopPropagation(); fn?.(); };
  return (
    <section className="pl-lg-bubs" aria-label={label} data-ledger-bubbles="">
      <div className="pl-register__bar">
        <label className="pl-register__selectall">
          <input type="checkbox" className="pl-check" style={{ accentColor: "var(--pl-clay)" }} checked={all} aria-label="Select all"
            onChange={() => setSel(all ? new Set() : new Set(rows.map((r) => r.id)))}/>
        </label>
        {tools}
        <span className="pl-grow"/>
        <button type="button" className="pl-register__barbtn" disabled={!sel.size} onClick={() => onBulk?.("rerun", [...sel])}>Re-run selected · free</button>
        <button type="button" className="pl-register__barbtn" data-dashed="" disabled={!sel.size} onClick={() => onBulk?.("cancel", [...sel])}>Cancel selected</button>
        {message ? <span className="pl-register__msg" role="status">{message}</span> : null}
      </div>
      {state === "empty" ? <p className="pl-q-note pl-lg-bubs__empty">{emptyText}</p> : (
        <div className="pl-bubs pl-lg-bubs__list">
          {pairs.map(({ head, list: p }, i) => {
            const opened = p.find((a) => a.id === openId);
            return (
              <div key={i} style={{ display: "contents" }}>
                {head ? <h3 className="pl-lg-bubs__group" data-company-group={head.name}>{head.name}<span className="pl-lg-bubs__groupn">{head.n}</span></h3> : null}
                <div className="pl-bubs__row">
                  {p.map((a) => (
                    <article key={a.id} className="pl-bub pl-lg-bub" tabIndex={0} aria-expanded={openId === a.id} data-hover={openId === a.id ? "" : undefined}
                      data-picked={sel.has(a.id) ? "" : undefined} {...a.attrs}
                      aria-label={`${a.company}${a.role ? `, ${a.role}` : ""} — ${a.status}`}
                      onClick={() => onRowOpen?.(a)} onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) { e.preventDefault(); onRowOpen?.(a); } }}>
                      <input type="checkbox" className="pl-check pl-lg-bub__check" aria-label={`Select ${a.company}`} checked={sel.has(a.id)}
                        onClick={(e) => e.stopPropagation()} onChange={() => toggle(a.id)}/>
                      <span className="pl-bub__logo" data-tone={bubTone(a.company)} aria-hidden="true">{a.logo ? <img src={a.logo} alt=""/> : String(a.company || a.role || "?").trim().charAt(0).toUpperCase()}</span>
                      <span className="pl-bub__words">
                        <span className="pl-bub__title">{a.company || a.role}</span>
                        {a.company && a.role ? <span className="pl-bub__co">{a.role}</span> : null}
                        {a.where ? <span className="pl-bub__pay">{a.where}</span> : null}
                      </span>
                      {a.action && !a.cancel ? <span className="pl-bub__acts"><button type="button" className="pl-dbx" onClick={stop(a.action.onClick)} {...a.action.attrs}>{a.action.label}</button></span> : null}
                      {/* ⛔ owner 12-02 ("do not show any buttons or selection box on home items until hover"): at rest the item says its
                          stage in a plain word; hovered, focused, opened or selected, the checkbox and the buttons take its place (sheets.css) */}
                      <span className="pl-lg-bub__rest" aria-hidden="true" data-stage-state={a.stage?.state}>{a.stage ? a.stage.label : a.status}</span>
                      {/* ⛔ owner 12-02: in place of the status word — the stage it is at (a button that opens it there), its résumé, and ✕ to cancel */}
                      <span className="pl-lg-bub__btns">
                        {a.stage ? (
                          <button type="button" className="pl-dbx pl-lg-bub__stage" data-stage={a.stage.id} data-stage-state={a.stage.state} title={a.stage.title}
                            aria-label={`${a.stage.label} — ${a.company}: open it`} onClick={stop(a.stage.onClick)}>
                            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{STOP_ICON[a.stage.id] || null}</svg>
                            <span>{a.stage.label}</span>
                          </button>
                        ) : <span className="pl-lg-bub__status"><StatusTag>{a.status}</StatusTag></span>}
                        {a.resume ? (
                          <button type="button" className="pl-dbx pl-dbx--sq" data-bub-resume="" title="The résumé for it" aria-label={`The résumé for ${a.company}`} onClick={stop(a.resume)}>
                            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{STOP_ICON.resume}</svg>
                          </button>
                        ) : null}
                        {a.cancel ? (
                          <button type="button" className="pl-dbx pl-dbx--sq" data-action="cancel" title="Cancel this draft" aria-label={`Cancel ${a.company}`} onClick={stop(a.cancel)}>
                            <span aria-hidden="true">✕</span>
                          </button>
                        ) : null}
                      </span>
                    </article>
                  ))}
                </div>
                {opened && renderOpen ? <div className="pl-lg-bubopen" data-bubble-open={opened.id}>{renderOpen(opened)}</div> : null}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

/** 01 · Needs you: the question (the stepper, one at a time) beside what was filled for you. */
export function LedgerNeeds({ meta, title, lead, ask, filled = null }) {
  return (
    <section className="pl-section" data-home-needs="">
      <LegHeader n={1} id="needs" meta={meta} title={title}/>
      {lead ? <p className="pl-lead pl-lead--body">{lead}</p> : null}
      <div className="pl-lg-needs">
        <div className="pl-lg-ask">{ask}</div>
        {filled ? <div className="pl-lg-filled"><FactSheet {...filled}/></div> : null}
      </div>
    </section>
  );
}

/** The done card: every question answered — the board's *Ready to approve*, with the stage's own actions. */
export function LedgerDone({ kicker = "ALL ANSWERED", title = "Ready to approve", line, actions, stamp = "READY", tone = "lit", attrs }) {
  return (
    <article className="pl-lg-done pl-in" data-tone={tone} {...(attrs || { "data-held-all-answered": "" })}>
      <div className="pl-lg-done__text"><span className={`pl-label ${tone === "lit" ? "pl-tone-lit" : "pl-tone-clay"}`}>{kicker}</span><span className="pl-lg-done__t">{title}</span>{line ? <span className="pl-lg-done__l">{line}</span> : null}</div>
      <div className="pl-actions">{actions}</div>
      {stamp ? <span className="pl-lg-ready at-stamp" aria-hidden="true">{stamp}</span> : null}
    </article>
  );
}

/** 02 · the register: the banner, the page's own controls (tabs, filters, find), the register, its key, what follows. */
export function LedgerRegister({ count, lead, banner = null, controls = null, register, after = null }) {
  return (
    <section className="pl-section pl-lg-register" data-ledger-register="">
      <LegHeader n={2} id="register" meta={`THE REGISTER · ${count} APPLICATION${count === 1 ? "" : "S"}`} title="Every application, as it stands"/>
      {lead ? <p className="pl-lead pl-lead--body">{lead}</p> : null}
      {banner}
      {controls}
      {register}
      <RegisterKey/>
      {after}
    </section>
  );
}

/** The blue banner over the register (A181 5c: drafts held before an update, offered a free re-run with the fix). */
export function LedgerBanner({ children, action }) {
  return <div className="pl-lg-banner pl-in" data-held-before-update=""><span className="pl-lg-banner__t">{children}</span>{action}</div>;
}

/** 03 · tickets out — each drawn only when the page can back it. `tickets` = [{ key, kicker, title, line, go, href, onClick, tone }]. */
export function LedgerTickets({ tickets = [] }) {
  return (
    <section className="pl-section pl-section--last" aria-labelledby="lg-onward" data-ledger-tickets="">
      <LegHeader n={3} meta="ONWARD · FROM HOME" title={<span id="lg-onward">Tickets out</span>}/>
      <p className="pl-lead pl-lead--body">Where this page leads next — the market’s tickets now live here too.</p>
      <div className="pl-tickets">
        {tickets.length ? tickets.map(({ key, ...t }) => <Ticket key={key} {...t}/>) : <NoData>NOWHERE ONWARD YET</NoData>}
      </div>
    </section>
  );
}

