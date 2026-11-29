// ⭐ 47q · cdx-03d — THE PLAYGROUND, its own module (owner 11-28: "playground needs to be its own thing not to be twirled with
// interview"), built to the approved board `Playground` (docs/sketches/final/project/Playground.dc.html, generator
// scripts/sketches47l/playground.mjs): ONE column — the header (where it sits, difficulty, the pattern's entry, your squares,
// ← All problems / Next problem →) · 01 THE PROBLEM (statement · examples · constraints side by side) · the code window, no
// label (language as binder tabs, Run the examples / Submit, the line-numbered editor, the console dark under it) · 02 THE
// OPTIMAL SOLUTION (opens after your first run — it asks, it never blocks; the walk from brute force drawn as a route, the
// idea, the code per language) · 03 UNDERSTAND IT IN THE ATLAS (the pattern's entry, Practice elsewhere ↗). The list:
// Problems · By pattern · Your progress (the area nav's views). ⛔ The person's code runs in THEIR browser (runner.js); no
// model anywhere (D190); every problem's text is draft's own.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import PlateRoot from "../../plate/PlateRoot.jsx";
import { GzCard, GzSquares } from "../../plate/Gazetteer.jsx";
import { ErrorLine, Skeleton, Drawer } from "../../plate/PlateState.jsx";
import { api } from "../../lib/api.js";
import { runTests } from "./runner.js";
import { DIFFICULTY, LANGUAGES, playgroundPath, viewOf, patternName, patternHref, squaresOf, statusWords, byPattern,
  progressTotals, consoleSummary, indentAt } from "./playgroundModel.js";
import "../../plate/playgroundPlate.css";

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
      <Link className="pg-row__pattern" to={patternHref(p.pattern)}>{patternName(p.pattern)}</Link>
      <span className="pg-row__sq"><GzSquares n={squaresOf(p.status)} label={statusWords(p.status).toLowerCase()}/></span>
    </li>
  );
}

function ProblemList({ problems, drafts, view }) {
  if (!problems.length) {
    return <Drawer kicker="WAITING ON REVIEW" title="The problems are written and waiting for the owner's review."
      text={drafts ? `${drafts} problems, each with its tests and its solution in JavaScript and Python, go live once they're approved.` : "Nothing here yet."}/>;
  }
  if (view === "pattern") {
    return (
      <div className="pg-groups">
        {byPattern(problems).map((g) => (
          <GzCard key={g.pattern} title={g.name.toUpperCase()} right={`${g.solved} OF ${g.list.length} SOLVED`} data-pattern={g.pattern}>
            <ul className="pg-rows">{g.list.map((p) => <ProblemRow key={p.id} p={p}/>)}</ul>
          </GzCard>
        ))}
      </div>
    );
  }
  if (view === "progress") {
    const t = progressTotals(problems);
    return (
      <GzCard title="YOUR PROGRESS" right={`${t.solved} OF ${t.total} SOLVED`}>
        <dl className="pg-totals">
          <div><dt>Solved</dt><dd>{t.solved}</dd></div><div><dt>Attempted</dt><dd>{t.attempted}</dd></div><div><dt>Not started</dt><dd>{t.fresh}</dd></div>
          {Object.entries(t.by).map(([d, x]) => <div key={d}><dt>{DIFFICULTY[d]}</dt><dd>{x.solved} / {x.total}</dd></div>)}
        </dl>
        <ul className="pg-rows">{problems.filter((p) => p.status).map((p) => <ProblemRow key={p.id} p={p}/>)}</ul>
      </GzCard>
    );
  }
  return <GzCard title={`${problems.length} PROBLEMS · TWO PER PATTERN`} right="WRITTEN BY DRAFT · ITS OWN WORDS"><ul className="pg-rows">{problems.map((p) => <ProblemRow key={p.id} p={p}/>)}</ul></GzCard>;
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
  return (
    <div className="pg-editor">
      <pre className="pg-editor__gutter" aria-hidden="true" ref={gutter}>{Array.from({ length: lines }, (_, i) => i + 1).join("\n")}</pre>
      <textarea ref={ref} className="pg-editor__code" value={value} spellCheck={false} autoCapitalize="off" autoCorrect="off"
        aria-label="Your code" onChange={(e) => onChange(e.target.value)} onKeyDown={onKey}
        onScroll={(e) => { if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop; }} rows={Math.min(Math.max(lines + 1, 10), 28)}/>
    </div>
  );
}

const show = (v) => JSON.stringify(v);
function Console({ run, problem }) {
  if (!run) return <div className="pg-console" aria-label="Console"><div className="pg-console__head"><span>NOT RUN YET</span></div><p className="pg-console__line">Run the examples to see each one pass or fail here.</p></div>;
  if (run.busy) return <div className="pg-console" aria-label="Console" aria-busy="true"><div className="pg-console__head"><span>{run.language === "py" ? "LOADING PYTHON AND RUNNING…" : "RUNNING…"}</span></div></div>;
  if (run.error) {
    const words = run.error === "timeout" ? "It ran past the time limit — an endless loop, or far too slow. Stopped." : run.error === "python_unavailable" ? "Python couldn't load in this browser. JavaScript still runs." : `It couldn't run: ${run.error}`;
    return <div className="pg-console" aria-label="Console"><div className="pg-console__head"><span>STOPPED</span></div><p className="pg-console__line" data-bad="">{words}</p></div>;
  }
  const s = consoleSummary(run.results);
  const what = run.kind === "submit" ? `RAN ALL ${s.n} TESTS` : `RAN THE ${s.n} EXAMPLE${s.n === 1 ? "" : "S"}`;
  return (
    <div className="pg-console" aria-label="Console" data-all={s.all ? "" : undefined}>
      <div className="pg-console__head"><span>{what} · {run.ms} MS</span><span className="pg-console__count">{s.pass} OF {s.n} PASS</span></div>
      {run.results.slice(0, run.kind === "submit" ? 12 : 3).map((r, i) => (
        <div key={i} className="pg-console__row" data-ok={r.ok ? "" : undefined}>
          <span className="pg-console__box" aria-label={r.ok ? "passed" : "failed"}/>
          <span className="pg-console__what">{run.kind === "submit" ? `Test ${i + 1}` : `Example ${i + 1}`}{r.ok ? "" : r.error ? ` · ${r.error}` : ` · got ${show(r.got)}, expected ${show(r.expected)}`}</span>
          <span className="pg-console__ms">{r.ms} ms</span>
        </div>
      ))}
      {run.kind !== "submit" && problem ? <div className="pg-console__row" data-hidden=""><span className="pg-console__box"/><span className="pg-console__what">Hidden tests · {problem.tests.hidden.length} more — Submit runs them</span><span/></div> : null}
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
            <text x={x(i)} y="110" dx={dx} textAnchor={anchor} className="pg-walk__cost">{w.time.toUpperCase()}</text>
          </g>
        );
      })}
    </svg>
  );
}

function Solution({ problem, ran, open, onOpen }) {
  const [lang, setLang] = useState("js");
  const s = problem.solution;
  const title = `02 · THE OPTIMAL SOLUTION${ran ? "" : " · OPENS AFTER YOUR FIRST RUN"}`;
  if (!open) {
    return (
      <GzCard id="solution" title={title} right={`${s.time} TIME · ${s.space} SPACE`} label="The optimal solution" tone="region">
        <div className="pg-sol-closed">
          <p>{ran ? "You've run it — the optimal solution is ready when you are." : "Try it first: run the examples once, then the solution opens. It never locks — it just asks."}</p>
          <button type="button" className="pl-btn pl-btn--secondary" onClick={onOpen}>{ran ? "Show the solution" : "Show it anyway"}</button>
        </div>
      </GzCard>
    );
  }
  return (
    <GzCard id="solution" title={title} right={`${s.time} TIME · ${s.space} SPACE`} label="The optimal solution" tone="region">
      <div className="pg-walk-wrap"><Walk walk={s.walk}/></div>
      <div className="pg-sol">
        <div className="pg-sol__idea">
          {s.walk.map((w) => <p key={w.name}><b>{w.name}.</b> {w.line}</p>)}
          <ol className="pg-sol__steps">{s.idea.map((t) => <li key={t}>{t}</li>)}</ol>
          <p className="pg-k">TIME {s.time} · SPACE {s.space}</p>
        </div>
        <div className="pg-sol__code">
          <div className="pg-sol__langs" role="group" aria-label="Solution language">
            {LANGUAGES.map((l) => <button key={l.id} type="button" aria-pressed={lang === l.id} onClick={() => setLang(l.id)}>{l.label.toUpperCase()}</button>)}
          </div>
          <pre>{s.code[lang]}</pre>
        </div>
      </div>
    </GzCard>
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
      setCode(readLocal(CODE_KEY(id, l)) ?? r.progress?.code?.[l] ?? r.problem.starter[l]);
    }).catch((e) => setErr(e?.message || "This problem didn't load."));
  }, [id]);
  useEffect(load, [load]);
  const p = data?.problem;
  const ran = !!(run && !run.busy) || !!data?.progress;
  const pick = (l) => { setLang(l); setCode(readLocal(CODE_KEY(id, l)) ?? data?.progress?.code?.[l] ?? p.starter[l]); setRun(null); };
  const edit = (v) => { setCode(v); writeLocal(CODE_KEY(id, lang), v); };
  const go = async (kind) => {
    const tests = kind === "submit" ? [...p.tests.visible, ...p.tests.hidden] : p.tests.visible;
    setRun({ busy: true, language: lang });
    const r = await runTests({ problem: p, code, tests, language: lang });
    setRun({ ...r, kind, language: lang });
    const solved = kind === "submit" && !r.error && consoleSummary(r.results).all;
    api(`/api/playground/problems/${encodeURIComponent(id)}/run`, { method: "POST", body: JSON.stringify({ language: lang, code, solved }) })
      .then((x) => setData((d) => ({ ...d, progress: x.progress }))).catch(() => {});
  };
  if (err) return <ErrorLine text={err} onRetry={load}/>;
  if (!p) return <Skeleton label="Loading the problem" lines={6}/>;
  const status = data.progress?.status;
  return (
    <div className="pg-page" data-problem={p.id}>
      <header className="pg-head">
        <div className="pg-head__main">
          <span className="pg-k pg-k--region">PLAYGROUND · {patternName(p.pattern).toUpperCase()} · PROBLEM {p.n} OF {data.of}</span>
          <h1 className="pg-head__title">{p.title}</h1>
          <div className="pg-head__facts">
            <Difficulty d={p.difficulty}/><span className="pg-sep">·</span>
            <span className="pl-gz-plate" data-region="III">PL. III</span><Link className="pg-head__entry" to={patternHref(p.pattern)}>{patternName(p.pattern).toLowerCase()}</Link>
            <span className="pg-sep">·</span><span className="pg-head__sq"><GzSquares n={squaresOf(status)}/><span className="pg-k">{statusWords(status)} · {squaresOf(status)} OF 3 SQUARES</span></span>
          </div>
        </div>
        <div className="pg-head__nav">
          <Link className="pl-btn pl-btn--secondary" to={playgroundPath()}>← All problems</Link>
          {data.next ? <button type="button" className="pl-btn pl-btn--secondary" onClick={() => navigate(playgroundPath(data.next))}>Next problem →</button> : null}
        </div>
      </header>

      <GzCard id="problem" title="01 · THE PROBLEM" right="WRITTEN BY DRAFT · ITS OWN WORDS" label="The problem">
        <div className="pg-problem">
          <div className="pg-problem__text">{p.statement.map((t) => <p key={t}>{t.split(/(`[^`]+`)/).map((x, i) => (x.startsWith("`") ? <code key={i}>{x.slice(1, -1)}</code> : x))}</p>)}</div>
          <div className="pg-problem__examples">
            {p.examples.map((e, i) => (
              <div key={i} className="pg-example">
                <div className="pg-example__strip"><span className="pg-k">EXAMPLE {i + 1}</span></div>
                <div className="pg-example__io"><span className="pg-k">IN</span><span>{e.input}</span><span className="pg-k">OUT</span><b>{e.output}</b></div>
                {e.explanation ? <p className="pg-example__why">{e.explanation}</p> : null}
              </div>
            ))}
          </div>
          <div className="pg-problem__limits"><span className="pg-k">CONSTRAINTS</span><ul>{p.constraints.map((c) => <li key={c}>{c}</li>)}</ul></div>
        </div>
      </GzCard>

      <section className="pg-code" aria-label="Your code">
        <div className="pg-code__bar">
          <div className="pg-code__tabs" role="group" aria-label="Language">
            {LANGUAGES.map((l) => <button key={l.id} type="button" className="pg-code__tab" aria-pressed={lang === l.id} onClick={() => pick(l.id)}>{l.label}</button>)}
          </div>
          <span className="pg-code__gap"/>
          <div className="pg-code__actions">
            <button type="button" className="pl-btn pl-btn--secondary pl-btn--paper" disabled={run?.busy} onClick={() => go("run")}>Run the examples</button>
            <button type="button" className="pl-btn pl-btn--primary" disabled={run?.busy} onClick={() => go("submit")}>Submit</button>
          </div>
        </div>
        <div className="pg-code__window">
          <CodeEditor value={code} onChange={edit}/>
          <Console run={run} problem={p}/>
        </div>
        <p className="pg-code__note">Runs in your browser — nothing you type leaves this page until you run it, and only your last code is kept. Tab indents.{" "}
          <button type="button" className="pg-link" onClick={() => edit(p.starter[lang])}>Start over</button></p>
      </section>

      <Solution problem={p} ran={ran} open={open} onOpen={() => setOpen(true)}/>

      <GzCard id="atlas" title="03 · UNDERSTAND IT IN THE ATLAS · EVERY LINK OPENS THE ENTRY" right="LIT SQUARES COUNT HERE TOO" label="Understand it in the Atlas">
        <div className="pg-atlas">
          <div className="pg-atlas__entries">
            <div className="pg-entry">
              <span className="pg-entry__head"><Link to={patternHref(p.pattern)} className="pg-entry__word">{patternName(p.pattern).toLowerCase()}</Link><span className="pl-gz-plate" data-region="III">PL. III</span></span>
              <span className="pg-entry__line">The pattern this problem practises — its entry explains the idea, shows where it's used and links the rest of the Atlas.</span>
              <span className="pg-k">THE PATTERN · {p.alsoKnownAs.toUpperCase()} IS ITS CLASSIC</span>
            </div>
          </div>
          <div className="pg-atlas__side">
            <span className="pg-k">PRACTICE ELSEWHERE · OPENS THEIR SITE</span>
            <div className="pg-atlas__out">
              <a className="pg-out" href={`https://leetcode.com/problems/${p.leetcode}/`} target="_blank" rel="noopener noreferrer">LeetCode ↗</a>
              <a className="pg-out" href="https://neetcode.io/practice" target="_blank" rel="noopener noreferrer">NeetCode ↗</a>
            </div>
          </div>
        </div>
      </GzCard>
    </div>
  );
}

export default function PlaygroundPage({ problemId = null }) {
  const { search } = useLocation();
  const view = viewOf(search);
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
            <span className="pg-k pg-k--region">PLAYGROUND · CODING PRACTICE · RUNS IN YOUR BROWSER</span>
            <h1 className="pg-head__title">{view === "pattern" ? "By pattern" : view === "progress" ? "Your progress" : "Problems"}</h1>
          </div>
        </header>
        <ProblemList problems={list.problems} drafts={list.drafts} view={view}/>
      </div>
    );
  }, [problemId, err, list, view, load]);
  return <PlateRoot className="pl-playground" data-plate-page="playground" data-region="VI">{body}</PlateRoot>;
}
