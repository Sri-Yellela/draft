// ⭐ 47q · cdx-03d — THE PLAYGROUND, its own module (owner 11-28: "playground needs to be its own thing not to be twirled with
// interview"), built to the approved board `Playground` (docs/sketches/final/project/Playground.dc.html, generator
// scripts/sketches47l/playground.mjs): ONE column — ⭐ 47s P1 (owner 12-01: "as minimal as possible with as less divided
// sections as possible"): the header (difficulty, your squares, ← All problems / Next problem →; never the pattern's name) ·
// the problem as plain text (the scenario first for 12-01 items, then the task, the examples as one-line rows, the limits as
// one line) · the code window, no label · ONE fold, the solution (opens after your first run — it asks, it never blocks; the
// walk, the idea + code, what it teaches / where it's used / the foundations, then the Atlas entries and Practise elsewhere
// as two quiet lines). The list:
// Problems · By pattern · Your progress (the area nav's views). ⛔ The person's code runs in THEIR browser (runner.js); no
// model anywhere (D190); every problem's text is draft's own.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import PlateRoot from "../../plate/PlateRoot.jsx";
import { GzCard, GzSquares } from "../../plate/Gazetteer.jsx";
import { ErrorLine, Skeleton, Drawer } from "../../plate/PlateState.jsx";
import { api } from "../../lib/api.js";
import { runTests } from "./runner.js";
import { DIFFICULTY, LANGUAGES, PLAYGROUND_PATH, playgroundPath, viewOf, pathOf, lessonOf, lessonBackHref, volumeLessonName, pathProgress, patternName, patternHref, squaresOf, statusWords, byPattern, dueAgain, dueMinutesOf, todayLocal,
  progressTotals, consoleSummary, indentAt } from "./playgroundModel.js";
import "../../plate/playgroundPlate.css";
import PieceQuestions from "../atlas/PieceQuestions.jsx";
import AuditPage from "../audit/AuditPage.jsx";   // ⭐ D209 (c): the 3-minute audit, run in the Playground's Checks
import { ChallengesPanel } from "../atlas/CompetePanels.jsx";
import Logbook from "../atlas/Logbook.jsx";   // ⭐ owner 12-02: practice progress (the Logbook) moved here from Atlas's Your map   // ⭐ D209 (c): Challenges (behind the Compete switch)   // ⭐ D209 (c): a due lesson's review is answered here (the Atlas's one question box)

const CODE_KEY = (id, lang) => `pg:code:${id}:${lang}`;
const readLocal = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const writeLocal = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private window */ } };

function Difficulty({ d }) {
  return <span className="pg-diff" data-d={d}><span className="pg-diff__dot" aria-hidden="true"/>{DIFFICULTY[d] || d}</span>;
}

// ── THE LIST: Problems · By pattern · Your progress ─────────────────────────────────────────────────────────────────
function ProblemRow({ p }) {
  return (
    <li className="pg-row">
      <span className="pg-row__n">{String(p.n).padStart(2, "0")}</span>
      <Link className="pg-row__title" to={playgroundPath(p.id)}>{p.title}</Link>
      <Difficulty d={p.difficulty}/>
      {/* ⭐ 47s P1: a row names its idea only once it's solved — the problem arrives unlabelled */}
      {p.status === "solved" ? <Link className="pg-row__pattern" to={patternHref(p.pattern)}>{patternName(p.pattern)}</Link> : <span className="pg-row__pattern">{p.format === "scenario" ? "A scenario" : ""}</span>}
      <span className="pg-row__sq"><GzSquares n={squaresOf(p.status)} label={statusWords(p.status).toLowerCase()}/></span>
    </li>
  );
}

function ProblemList({ problems, drafts, view }) {
  if (!problems.length) {
    // ⛔ 47q audit: a visitor's words — the review is ours, not theirs to wait on
    return <Drawer kicker="Coming soon" title="The first problems are almost ready."
      text={drafts ? `${drafts} problems, two for every pattern in the Atlas, each with its tests and a worked solution in JavaScript and Python.` : "Nothing here yet."}/>;
  }
  if (view === "pattern") {
    return (
      <div className="pg-groups">
        {byPattern(problems).map((g) => (
          <GzCard key={g.pattern} title={g.name} right={`${g.solved} of ${g.list.length} solved`} data-pattern={g.pattern}>
            <ul className="pg-rows">{g.list.map((p) => <ProblemRow key={p.id} p={p}/>)}</ul>
          </GzCard>
        ))}
      </div>
    );
  }
  if (view === "progress") {
    const t = progressTotals(problems);
    return (
      <GzCard title="Your progress" right={`${t.solved} of ${t.total} solved`}>
        <dl className="pg-totals">
          <div><dt>Solved</dt><dd>{t.solved}</dd></div><div><dt>Attempted</dt><dd>{t.attempted}</dd></div><div><dt>Not started</dt><dd>{t.fresh}</dd></div>
          {Object.entries(t.by).map(([d, x]) => <div key={d}><dt>{DIFFICULTY[d]}</dt><dd>{x.solved} / {x.total}</dd></div>)}
        </dl>
        <ul className="pg-rows">{problems.filter((p) => p.status).map((p) => <ProblemRow key={p.id} p={p}/>)}</ul>
      </GzCard>
    );
  }
  return <GzCard title={`${problems.length} problems`} right="Written by draft"><ul className="pg-rows">{problems.map((p) => <ProblemRow key={p.id} p={p}/>)}</ul></GzCard>;
}

// ── ⭐ D209 (c) · DUE AGAIN (owner 12-02: spaced review kept, "as a due again list inside the Playground"): the lessons whose
// questions come back today, most overdue first; each opens its practice. Signed out, a line says to sign in.
function DueView() {
  const [data, setData] = useState(null), [err, setErr] = useState(null);
  const [open, setOpen] = useState(null);   // the lesson whose review is open here
  const load = useCallback(() => {
    setErr(null);
    Promise.all([api(`/api/learn/checks?day=${todayLocal()}`), api("/api/learn/course/silicon-to-software")])
      .then(([checks, course]) => setData(dueAgain(checks, course)))
      .catch((e) => setErr(e?.status === 401 ? "Sign in to see what's due for review." : e?.message || "The review list didn't load."));
  }, []);
  useEffect(load, [load]);
  if (err) return <ErrorLine text={err} onRetry={load}/>;
  if (!data) return <Skeleton label="Loading what's due" lines={4}/>;
  if (!data.length) return <Drawer kicker="Nothing due" title="You're up to date" text="Lessons you finished come back here when it's time to review them, so you don't forget them."/>;
  const total = data.reduce((n, x) => n + x.due, 0);
  return (
    <GzCard title={`Due again · ${data.length}`} right={`${total} question${total === 1 ? "" : "s"} · about ${dueMinutesOf(total)} min`} data-playground-due="">
      <ul className="pg-rows">
        {data.map((x) => (
          <li key={x.id} className="pg-row pg-row--due" data-due={x.id}>
            <button type="button" className="pg-row__title pg-row__btn" aria-expanded={open === x.id} onClick={() => setOpen(open === x.id ? null : x.id)}>{x.title}</button>
            <span className="pg-k pg-k--tight">{x.due} due{x.region ? ` · Region ${["I", "II", "III", "IV", "V", "VI", "VII", "VIII"][x.region - 1]}` : ""} · <Link to={x.href}>the lesson</Link></span>
            {open === x.id ? <div className="pg-row__review" data-due-review={x.id}><PieceQuestions pieceId={x.id} signedIn/></div> : null}
          </li>
        ))}
      </ul>
    </GzCard>
  );
}

// ── ⭐ D210 P2 (47t) · ONE LESSON'S PRACTICE (/app/playground?lesson=<id>, the lesson page's "Practise it"): the lesson named in
// the head with the way back to it, its own self-checks (the "explain it" questions moved here from the Gazetteer — the plan's
// Q3), then exactly the problems that teach what it teaches (GET /api/playground/lesson/:id). Nothing is answered on an Atlas page.
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
function LessonPractice({ id, onName }) {
  const [data, setData] = useState(null), [err, setErr] = useState(null), [name, setName] = useState(null);
  const load = useCallback(() => {
    setErr(null); setData(null);
    api(`/api/playground/lesson/${encodeURIComponent(id)}`).then(setData).catch((e) => setErr(e?.message || "The lesson's practice didn't load."));
    api("/api/learn/course/silicon-to-software").then((c) => setName(volumeLessonName(c, id))).catch(() => setName(null));
  }, [id]);
  useEffect(load, [load]);
  const title = data?.course?.title || name?.title || null;
  useEffect(() => { onName?.(title); }, [title, onName]);
  if (err) return <ErrorLine text={err} onRetry={load}/>;
  if (!data) return <Skeleton label="Loading the lesson's practice" lines={5}/>;
  const back = lessonBackHref(id, data.course?.course || null);
  const where = data.course ? data.course.courseTitle : name ? `Volume I · Region ${ROMAN[name.region - 1]}` : null;
  return (
    <div className="pg-groups" data-playground-lesson={id}>
      <p className="pg-route__line" data-lesson-back="">{where ? <span className="pg-k pg-k--tight">{where}</span> : null}{where ? " · " : ""}<Link to={back}>← Back to the lesson</Link></p>
      {!data.course ? (
        <GzCard title="Check yourself" right="Explain it in your own words" data-lesson-checks="">
          <PieceQuestions pieceId={id} signedIn/>
          <p className="pg-k">The questions come back for review when they're due — they're listed under Due again.</p>
        </GzCard>
      ) : null}
      {data.problems.length ? (
        <GzCard title={`${data.problems.length} problem${data.problems.length === 1 ? "" : "s"}`} right={data.concepts.length ? data.concepts.join(" · ") : "From the lesson"} data-lesson-problems="">
          <ul className="pg-rows">{data.problems.map((p) => <ProblemRow key={p.id} p={p}/>)}</ul>
        </GzCard>
      ) : (
        <Drawer kicker="No coding problem yet" title="Nothing in the Playground teaches this lesson's ideas yet"
          text="The lesson's own checks are above. Problems are added a pattern at a time; the lesson page will show them here when they are."/>
      )}
    </div>
  );
}

// ── ⭐ owner 12-02 · YOUR PROGRESS carries the Logbook (your run, the waypoints, the standings with Compete's switch) — practice
// progress is the Playground's, not Atlas's.
function ProgressLogbook() {
  const [compete, setCompete] = useState(null);
  useEffect(() => { let live = true; api("/api/atlas/compete").then((r) => live && setCompete(r)).catch(() => {}); return () => { live = false; }; }, []);
  return <div className="pg-logbook" data-playground-logbook=""><Logbook base="/app/atlas" signedIn compete={compete}/></div>;
}

// ── ⭐ D209 (c) · CHECKS (owner 12-02: "everything goes into playground or a single module"): the 3-minute audit, in place;
// Challenges and the League only while their Compete switch is on (GET /api/atlas/compete), as in Atlas.
function ChecksView() {
  const [compete, setCompete] = useState(null);
  useEffect(() => { let live = true; api("/api/atlas/compete").then((r) => live && setCompete(r)).catch(() => live && setCompete(null)); return () => { live = false; }; }, []);
  return (
    <div className="pg-groups" data-playground-checks="">
      <GzCard title="The 3-minute audit" right="Six questions on what a role's jobs ask for" data-playground-audit="">
        <AuditPage signedIn/>
      </GzCard>
      {compete?.challenges ? <GzCard title="Challenges" data-playground-challenges=""><ChallengesPanel base="/app/atlas"/></GzCard> : null}
      {compete?.league ? (
        <GzCard title="This week's league" data-playground-league="">
          <p><Link to="/app/playground?view=progress#standings">See the standings →</Link></p>
        </GzCard>
      ) : null}
    </div>
  );
}

// ── ⭐ 47s P4 · PATHS: role paths and the FAAMG superset tier (owner 12-01 — never "asked at"); a stop is an idea, its items
// the problems that teach it, easiest first. A stop with no item yet says "coming" — it's never hidden.
function PathsView({ search }) {
  const [data, setData] = useState(null), [err, setErr] = useState(null);
  const load = useCallback(() => { setErr(null); api("/api/playground/paths").then(setData).catch((e) => setErr(e?.message || "The paths didn't load.")); }, []);
  useEffect(load, [load]);
  if (err) return <ErrorLine text={err} onRetry={load}/>;
  if (!data) return <Skeleton label="Loading the paths" lines={6}/>;
  const open = data.paths.find((p) => p.id === pathOf(search));
  if (!open) {
    return (
      <ul className="pg-paths" aria-label="Paths">
        {data.paths.map((p) => {
          const t = pathProgress(p);
          return (
            <li key={p.id} className="pg-path" data-kind={p.kind}>
              <Link className="pg-path__name" to={`${PLAYGROUND_PATH}?view=paths&path=${p.id}`}>{p.name}</Link>
              <span className="pg-path__line">{p.line}</span>
              <span className="pg-k pg-k--tight">{t.stops} stops · {t.solved} of {t.items} solved</span>
            </li>
          );
        })}
      </ul>
    );
  }
  const t = pathProgress(open);
  return (
    <section className="pg-route" aria-label={open.name}>
      <p className="pg-route__line">{open.line} <span className="pg-k pg-k--tight">{t.solved} of {t.items} solved</span>
        {t.next ? <> · <Link to={playgroundPath(t.next)}>Next up →</Link></> : null}</p>
      <ol className="pg-stops">
        {open.stops.map((s) => (
          <li key={s.concept} className="pg-stop" data-concept={s.concept}>
            <span className="pg-stop__name">{s.name}</span>
            {s.items.length ? <ul className="pg-rows">{s.items.map((p) => <ProblemRow key={p.id} p={p}/>)}</ul> : <span className="pg-k">Coming</span>}
          </li>
        ))}
      </ol>
      <p><Link to={`${PLAYGROUND_PATH}?view=paths`}>← Every path</Link></p>
    </section>
  );
}

// ── THE CODE WINDOW ────────────────────────────────────────────────────────────────────────────────────────────────
function CodeEditor({ value, onChange }) {
  const ref = useRef(null), gutter = useRef(null);
  const lines = Math.max(1, value.split("\n").length);
  const onKey = (e) => {
    if (e.key !== "Tab") return;
    e.preventDefault();
    const el = e.currentTarget, r = indentAt(el.value, el.selectionStart, el.selectionEnd, e.shiftKey);
    onChange(r.text);
    requestAnimationFrame(() => { el.selectionStart = r.start; el.selectionEnd = r.end; });
  };
  const paint = useRef(null);
  return (
    <div className="pg-editor">
      <pre className="pg-editor__gutter" aria-hidden="true" ref={gutter}>{Array.from({ length: lines }, (_, i) => i + 1).join("\n")}</pre>
      <div className="pg-editor__stack">
        {/* the board's look: keywords bold in the region's colour, comments muted — painted UNDER a transparent textarea */}
        <pre className="pg-editor__paint" aria-hidden="true" ref={paint}>{highlight(value)}{"\n"}</pre>
        <textarea ref={ref} className="pg-editor__code" value={value} spellCheck={false} autoCapitalize="off" autoCorrect="off"
          aria-label="Your code" onChange={(e) => onChange(e.target.value)} onKeyDown={onKey}
          onScroll={(e) => { const t = e.currentTarget.scrollTop; if (gutter.current) gutter.current.scrollTop = t; if (paint.current) { paint.current.scrollTop = t; paint.current.scrollLeft = e.currentTarget.scrollLeft; } }}
          rows={Math.min(Math.max(lines, 8), 28)}/>
      </div>
    </div>
  );
}
/** The solution's code as the board draws it: only comments muted. */
const commentsMuted = (code) => String(code).split("\n").flatMap((line, i) => {
  const c = line.search(/(\/\/|#).*$/), out = i ? ["\n"] : [];
  return c < 0 ? [...out, line] : [...out, line.slice(0, c), <span key={i} className="pg-cm">{line.slice(c)}</span>];
});
const KEYWORDS = /\b(function|return|for|let|const|var|if|else|while|of|in|new|class|def|elif|and|or|not|None|True|False|import|from|lambda|pass)\b/g;
/** One line at a time: a comment (// or #) muted to the end of the line, keywords bold. Pure text otherwise. */
export function highlight(code) {
  return String(code).split("\n").flatMap((line, li) => {
    const out = li ? ["\n"] : [];
    const c = line.search(/(\/\/|#).*$/);
    const head = c >= 0 ? line.slice(0, c) : line, tail = c >= 0 ? line.slice(c) : "";
    let last = 0;
    for (const m of head.matchAll(KEYWORDS)) {
      if (m.index > last) out.push(head.slice(last, m.index));
      out.push(<b key={`${li}-${m.index}`} className="pg-kw">{m[0]}</b>);
      last = m.index + m[0].length;
    }
    if (last < head.length) out.push(head.slice(last));
    if (tail) out.push(<span key={`${li}-c`} className="pg-cm">{tail}</span>);
    return out;
  });
}

const show = (v) => JSON.stringify(v).replace(/,/g, ", ");
/** A console row's words, the board's way: "Example 1 · [4, 8, 2, 7], 11 → [0, 3]". */
function rowWords(run, r, i) {
  const t = run.tests?.[i], label = run.kind === "submit" ? `Test ${i + 1}` : `Example ${i + 1}`;
  const args = t ? (t.ops ? t.ops.slice(1).join(", ") : t.args.map(show).join(", ")) : "";
  if (r.error) return `${label} · ${r.error}`;
  return `${label}${args ? ` · ${args}` : ""} → ${show(r.got)}${r.ok ? "" : `, expected ${show(r.expected)}`}`;
}
function Console({ run, problem }) {
  if (!run) return <div className="pg-console" aria-label="Console"><div className="pg-console__head"><span>Not run yet</span></div><p className="pg-console__line">Run the examples to see each one pass or fail here.</p></div>;
  if (run.busy) return <div className="pg-console" aria-label="Console" aria-busy="true"><div className="pg-console__head"><span>{run.language === "py" ? "Loading Python and running…" : "Running…"}</span></div></div>;
  if (run.error) {
    const words = run.error === "timeout" ? "It ran past the time limit — an endless loop, or far too slow. Stopped." : run.error === "python_unavailable" ? "Python couldn't load in this browser. JavaScript still runs." : `It couldn't run: ${run.error}`;
    return <div className="pg-console" aria-label="Console"><div className="pg-console__head"><span>Stopped</span></div><p className="pg-console__line" data-bad="">{words}</p></div>;
  }
  const s = consoleSummary(run.results);
  const what = run.kind === "submit" ? `Ran all ${s.n} tests` : `Ran the ${s.n} example${s.n === 1 ? "" : "s"}`;
  return (
    <div className="pg-console" aria-label="Console" data-all={s.all ? "" : undefined}>
      <div className="pg-console__head"><span>{what} · {run.ms} ms</span><span className="pg-console__count">{s.pass} of {s.n} passed</span></div>
      {run.results.slice(0, run.kind === "submit" ? 12 : 3).map((r, i) => (
        <div key={i} className="pg-console__row" data-ok={r.ok ? "" : undefined}>
          <span className="pg-console__box" aria-label={r.ok ? "passed" : "failed"}/>
          <span className="pg-console__what">{rowWords(run, r, i)}</span>
          <span className="pg-console__ms">{r.ms} ms</span>
        </div>
      ))}
      {run.kind !== "submit" && problem ? <div className="pg-console__row" data-hidden=""><span className="pg-console__box"/><span className="pg-console__what">{run.hiddenLine || `Hidden tests · ${problem.tests.hidden.length} more — Submit runs them`}</span><span/></div> : null}
    </div>
  );
}

// ── 02 · THE OPTIMAL SOLUTION ─────────────────────────────────────────────────────────────────────────────────────
function Walk({ walk }) {
  const W = 980, n = walk.length, x = (i) => (n === 1 ? W / 2 : 80 + (i * (W - 160)) / (n - 1));
  return (
    <svg className="pg-walk" role="img" viewBox={`0 0 ${W} 120`} aria-label={`The walk to the optimal solution: ${walk.map((w) => w.name).join(", then ")} — the last one the optimal`}>
      <path d={`M80 50 L${W - 80} 50`} className="pg-walk__road-edge"/><path d={`M80 50 L${W - 80} 50`} className="pg-walk__road"/>
      {walk.map((w, i) => {
        const here = i === n - 1, anchor = i === 0 ? "start" : here ? "end" : "middle", dx = i === 0 ? -14 : here ? 14 : 0;
        return (
          <g key={w.name}>
            <circle cx={x(i)} cy="50" r={here ? 17 : 13} className={here ? "pg-walk__stop pg-walk__stop--here" : "pg-walk__stop"}/>
            {here ? null : <path d={`M${x(i) - 6} 50 l4 4 8-9`} className="pg-walk__tick"/>}
            <text x={x(i)} y="92" dx={dx} textAnchor={anchor} className="pg-walk__name">{w.name}</text>
            <text x={x(i)} y="110" dx={dx} textAnchor={anchor} className="pg-walk__cost">{w.time}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** **bold** and `code` inside a written line. */
const inline = (t) => String(t).split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((x, k) => (x.startsWith("**") ? <b key={k}>{x.slice(2, -2)}</b> : x.startsWith("`") ? <code key={k}>{x.slice(1, -1)}</code> : x));
const lines = (v) => (Array.isArray(v) ? v : v ? [v] : []);

// ⭐ 47s P1 (owner 12-01: "let the ui be as minimal as possible with as less divided sections as possible") — ONE fold under
// the code: closed, a line and a button; open, the walk, the idea + the code, then (the 12-01 format) what it teaches, where
// it's used and the foundations, then the Atlas entries and Practise elsewhere as two quiet lines — the old "03 · Learn the
// idea in Atlas" card folded in. The pattern's name first appears HERE (a scenario arrives unlabelled).
function Solution({ problem, entries, ran, open, onOpen }) {
  const [lang, setLang] = useState("js");
  const s = problem.solution, teach = problem.teach || {};
  if (!open) {
    return (
      <section id="solution" className="pg-fold" aria-label="The solution">
        <p>{ran ? "You've run it — the solution, and the idea behind it, are ready when you are." : "Try it first: run the examples once. The solution never locks — it just asks."}</p>
        <button type="button" className="pl-btn pg-btn" onClick={onOpen}>{ran ? "Show the solution" : "Show it anyway"}</button>
      </section>
    );
  }
  const TEACH = [["What you learn", teach.learn], ["Where it's used", teach.realWorld], ["The foundations", teach.foundations]].filter(([, v]) => lines(v).length);
  return (
    <section id="solution" className="pg-fold pg-fold--open" aria-label="The solution">
      <div className="pg-fold__head">
        <h2 className="pg-fold__title">The solution</h2>
        <span className="pg-fold__meta">{patternName(problem.pattern)} · time {s.time} · space {s.space}</span>
      </div>
      {s.walk?.length ? <div className="pg-walk-wrap"><Walk walk={s.walk}/></div> : null}
      <div className="pg-sol">
        <div className="pg-sol__idea">
          {s.idea.map((t) => <p key={t}>{inline(t)}</p>)}
          {s.trade ? <p className="pg-k pg-k--10">{s.trade}</p> : null}
        </div>
        <div className="pg-sol__code">
          <div className="pg-sol__langs" role="group" aria-label="Solution language">
            {LANGUAGES.map((l) => <button key={l.id} type="button" aria-pressed={lang === l.id} onClick={() => setLang(l.id)}>{l.label.toUpperCase()}</button>)}
          </div>
          <pre>{commentsMuted(s.code[lang])}</pre>
        </div>
      </div>
      {TEACH.length ? (
        <dl className="pg-teach">
          {TEACH.map(([k, v]) => <div key={k}><dt>{k}</dt>{lines(v).map((t) => <dd key={t}>{inline(t)}</dd>)}</div>)}
        </dl>
      ) : null}
      <p className="pg-more" id="atlas">
        <span className="pg-more__k">Learn it in the Atlas</span>
        {entries.map((e, i) => <span key={e.word}>{i ? <span className="pg-sep"> · </span> : null}<Link to={e.href} className="pg-more__word" title={e.line}>{e.word}</Link></span>)}
        <span className="pg-more__k pg-more__k--out">Practise elsewhere</span>
        {problem.leetcode ? <a href={`https://leetcode.com/problems/${problem.leetcode}/`} target="_blank" rel="noopener noreferrer">LeetCode ↗</a> : null}
        <a href="https://neetcode.io/practice" target="_blank" rel="noopener noreferrer">NeetCode ↗</a>
      </p>
    </section>
  );
}

// ── ONE PROBLEM ───────────────────────────────────────────────────────────────────────────────────────────────────
function ProblemPage({ id }) {
  const navigate = useNavigate();
  const [data, setData] = useState(null), [err, setErr] = useState(null);
  const [lang, setLang] = useState("js");
  const [code, setCode] = useState("");
  const [run, setRun] = useState(null);
  const [open, setOpen] = useState(false);
  const load = useCallback(() => {
    setErr(null); setData(null); setRun(null); setOpen(false);
    api(`/api/playground/problems/${encodeURIComponent(id)}`).then((r) => {
      setData(r);
      const l = r.progress?.language || "js";
      setLang(l);
      setCode(readLocal(CODE_KEY(id, l)) ?? r.problem.starter[l]);
    }).catch((e) => setErr(e?.message || "This problem didn't load."));
  }, [id]);
  useEffect(load, [load]);
  const p = data?.problem;
  const ran = !!(run && !run.busy) || !!data?.progress;
  const pick = (l) => { setLang(l); setCode(readLocal(CODE_KEY(id, l)) ?? p.starter[l]); setRun(null); };
  const edit = (v) => { setCode(v); writeLocal(CODE_KEY(id, lang), v); };
  const go = async (kind) => {
    const tests = kind === "submit" ? [...p.tests.visible, ...p.tests.hidden] : p.tests.visible;
    setRun({ busy: true, language: lang });
    const r = await runTests({ problem: p, code, tests, language: lang });
    setRun({ ...r, kind, language: lang, tests });
    const solved = kind === "submit" && !r.error && consoleSummary(r.results).all;
    api(`/api/playground/problems/${encodeURIComponent(id)}/run`, { method: "POST", body: JSON.stringify({ language: lang, solved }) }   /* the code stays in this browser (localStorage); only attempted / solved is stored */)
      .then((x) => setData((d) => ({ ...d, progress: x.progress }))).catch(() => {});
  };
  if (err) return <ErrorLine text={err} onRetry={load}/>;
  if (!p) return <Skeleton label="Loading the problem" lines={6}/>;
  return <ProblemView data={data} lang={lang} code={code} run={run} open={open} ran={ran} onPick={pick} onEdit={edit} onGo={go}
    onOpen={() => setOpen(true)} onNext={() => navigate(playgroundPath(data.next))}/>;
}

/** The problem page itself, stateless — the page above feeds it, and the F5 fixture (plate/playgroundFixtures.jsx) draws it
 *  with the approved board's example data. */
export function ProblemView({ data, lang, code, run, open, ran, onPick, onEdit, onGo, onOpen, onNext }) {
  const p = data.problem, status = data.progress?.status;
  const pick = onPick, edit = onEdit, go = onGo;
  const entries = data.entries || [{ word: patternName(p.pattern).toLowerCase(), href: data.entry?.href || patternHref(p.pattern), line: "The idea this problem practises." }];
  // ⭐ 47s P1: the header never names the pattern (owner 12-01: a scenario "triggers logic and problem solving before they get
  // to the code part" — the idea's name would give it away); it shows in the solution once it opens.
  return (
    <div className="pg-page pg-page--one" data-problem={p.id} data-format={p.format || "statement"}>
      <header className="pg-head">
        <div className="pg-head__main">
          <span className="pg-k pg-k--region">Playground · problem {p.n} of {data.of}</span>
          <h1 className="pg-head__title">{p.title}</h1>
          <div className="pg-head__facts">
            <Difficulty d={p.difficulty}/><span className="pg-sep">·</span>
            <span className="pg-head__sq"><GzSquares n={squaresOf(status)}/><span className="pg-k pg-k--tight">{statusWords(status)}</span></span>
          </div>
        </div>
        <div className="pg-head__nav">
          <Link className="pl-btn pg-btn" to={playgroundPath()}>← All problems</Link>
          {data.next ? <button type="button" className="pl-btn pg-btn" onClick={onNext}>Next problem →</button> : null}
        </div>
      </header>

      <section id="problem" className="pg-sheet" aria-label="The problem">
        {lines(p.scenario).length ? <div className="pg-sheet__scene">{lines(p.scenario).map((t) => <p key={t}>{inline(t)}</p>)}</div> : null}
        <div className="pg-sheet__task">{p.statement.map((t) => <p key={t}>{inline(t)}</p>)}</div>
        <ol className="pg-ex" aria-label="Examples">
          {p.examples.map((e, i) => (
            <li key={i} className="pg-ex__row">
              <code className="pg-ex__in">{e.input}</code><span className="pg-ex__to" aria-label="gives">→</span><code className="pg-ex__out">{e.output}</code>
              {e.explanation ? <span className="pg-ex__why">{e.explanation}</span> : null}
            </li>
          ))}
        </ol>
        {p.constraints?.length ? <p className="pg-sheet__limits">{p.constraints.join(" · ")}</p> : null}
      </section>

      <section className="pg-code" aria-label="Your code">
        <div className="pg-code__bar">
          <div className="pg-code__tabs" role="group" aria-label="Language">
            {LANGUAGES.map((l) => <button key={l.id} type="button" className="pg-code__tab" aria-pressed={lang === l.id} onClick={() => pick(l.id)}>{l.label}</button>)}
          </div>
          <span className="pg-code__gap"/>
          <div className="pg-code__actions">
            <button type="button" className="pl-btn pg-btn" disabled={run?.busy} onClick={() => go("run")}>Run the examples</button>
            <button type="button" className="pl-btn pg-btn pg-btn--ink" disabled={run?.busy} onClick={() => go("submit")}>Submit</button>
          </div>
        </div>
        <div className="pg-code__window">
          <CodeEditor value={code} onChange={edit}/>
          <Console run={run} problem={p}/>
        </div>
        <p className="pg-code__note">Runs in your browser — nothing you type leaves this page. Tab indents; your last code is kept per problem.{" "}
          <button type="button" className="pg-link" onClick={() => edit(p.starter[lang])}>Start over</button></p>
      </section>

      <Solution problem={p} entries={entries} ran={ran} open={open} onOpen={onOpen}/>
    </div>
  );
}

// ⭐ 47q (owner 11-29: "the phone gets no playground"): below the shell's rail breakpoint (980 px, the phone's bottom bar) the
// Playground says where it lives instead of drawing a code editor on a phone.
const WIDE_QUERY = "(min-width: 980px)";
function useWide() {
  const get = () => (typeof window === "undefined" || !window.matchMedia ? true : window.matchMedia(WIDE_QUERY).matches);
  const [wide, setWide] = useState(get);
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const m = window.matchMedia(WIDE_QUERY), on = () => setWide(m.matches);
    m.addEventListener?.("change", on);
    return () => m.removeEventListener?.("change", on);
  }, []);
  return wide;
}

export default function PlaygroundPage({ problemId = null }) {
  const wide = useWide();
  const { search } = useLocation();
  const view = viewOf(search), lesson = lessonOf(search);   // ⭐ D210 P2: ?lesson= filters the Playground to one lesson
  const [lessonTitle, setLessonTitle] = useState(null);
  const [list, setList] = useState(null), [err, setErr] = useState(null);
  const load = useCallback(() => { setErr(null); api("/api/playground/problems").then(setList).catch((e) => setErr(e?.message || "The problems didn't load.")); }, []);
  useEffect(() => { if (!problemId) load(); }, [problemId, load]);
  const body = useMemo(() => {
    if (problemId) return <ProblemPage id={problemId}/>;
    if (err) return <ErrorLine text={err} onRetry={load}/>;
    if (!list) return <Skeleton label="Loading the problems" lines={8}/>;
    return (
      <div className="pg-page">
        <header className="pg-head">
          <div className="pg-head__main">
            <span className="pg-k pg-k--region">Playground · coding practice that runs in your browser</span>
            <h1 className="pg-head__title">{lesson ? (lessonTitle ? `Practise · ${lessonTitle}` : "Practise this lesson") : view === "paths" ? "Paths" : view === "pattern" ? "By pattern" : view === "progress" ? "Your progress" : view === "due" ? "Due again" : view === "checks" ? "Checks" : "Problems"}</h1>
          </div>
        </header>
        {lesson ? <LessonPractice id={lesson} onName={setLessonTitle}/> : view === "paths" ? <PathsView search={search}/> : view === "due" ? <DueView/> : view === "checks" ? <ChecksView/> : view === "progress" ? <><ProblemList problems={list.problems} drafts={list.drafts} view={view}/><ProgressLogbook/></>
          : <ProblemList problems={list.problems} drafts={list.drafts} view={view}/>}
      </div>
    );
  }, [problemId, err, list, view, search, load, lesson, lessonTitle]);
  if (!wide) {
    return <PlateRoot className="pl-playground" data-plate-page="playground" data-region="VI"><div className="pg-page"><Drawer kicker="Best on a bigger screen" title="The Playground is made for a keyboard" text="Open it on a computer: write the code, run the examples, then read the optimal solution and the Atlas entries that explain it."/></div></PlateRoot>;
  }
  return <PlateRoot className="pl-playground" data-plate-page="playground" data-region="VI">{body}</PlateRoot>;
}
