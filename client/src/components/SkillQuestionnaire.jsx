// ⭐ 47q · cdx-06 — THE SKILLS QUESTIONNAIRE (the approved board SkillQuestionnaire). Opened from the profile's "+ Add a skill"
// and the ATS card's "+ Add to my résumé" beside a skill the posting asks for that the résumé doesn't have. Four questions with a
// progress strip — where · what you did · how recently · in your words — then YOUR RÉSUMÉ, AFTER (the skills line and the line
// under the chosen role, the two changes highlighted) and Add to my résumé / Back. It's theirs: never gated, never checked;
// nothing invented — the line is their words or the fixed template over their choices (shared/skillQuestionnaireLine.js, the
// server's own copy); NO MODEL (D190). The server records it with source 'questionnaire' (POST /api/profile/skills/questionnaire).
import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../lib/api.js";
import { composeLine } from "../../../shared/skillQuestionnaireLine.js";
import "./SkillQuestionnaire.css";

const yr = (ym) => (ym ? String(ym).slice(0, 4) : "");
/** "2022–24", "2024–NOW" — a role's years as the board writes them. */
const span = (r) => [yr(r.start), r.current || !r.end ? "NOW" : yr(r.end).slice(2)].filter(Boolean).join("–");
const DID_CHOICES = [["built", "Built on it", "MADE THINGS WITH IT"], ["production", "Ran it in production", "ON CALL, SCALING"], ["setup", "Set it up", "INSTALLED, CONFIGURED"], ["used", "Used what others built"], ["learned", "Learned it", "NOT AT WORK YET"]];
const RECENCY_CHOICES = [["this_year", "This year"], ["one_to_three", "1–3 years ago"], ["longer", "Longer ago"]];

function Choice({ on, onClick, title, sub }) {
  return (
    <button type="button" className="sq-choice" aria-pressed={on} onClick={onClick}>
      <span className="sq-choice__t">{title}</span>{sub ? <span className="sq-choice__s">{sub}</span> : null}
    </button>
  );
}
function QuizQuestion({ n, title, help, done, children }) {
  return (
    <li className="sq-q">
      <span aria-hidden="true" className="sq-q__n" data-done={done ? "" : undefined}>{String(n).padStart(2, "0")}</span>
      <div className="sq-q__body"><div className="sq-q__head"><span className="sq-q__title">{title}</span><span className="sq-q__help">{help}</span></div>{children}</div>
    </li>
  );
}

// `inline` draws it in the page flow (the F5 fixture); `initial` = { where, did, recency, line } to open at a given state.
export default function SkillQuestionnaire({ skill: given = "", roles: rolesIn = null, projects: projectsIn = null, skills: skillsIn = null, onClose, onAdded, inline = false, initial = {} }) {
  const [read, setRead] = useState(null);
  useEffect(() => {
    if (rolesIn) return undefined;
    let live = true;
    api("/api/profile/sections").then((r) => live && setRead(r?.sections || {})).catch(() => live && setRead({}));
    return () => { live = false; };
  }, [rolesIn]);
  const roles = rolesIn || read?.experience || [], projects = projectsIn || read?.projects || [], skills = skillsIn || read?.skills || [];
  const [skill, setSkill] = useState(given);
  // every place it fits, in the order chosen; the line goes under the FIRST (the board: "It goes under the one you choose first")
  const [wheres, setWheres] = useState(initial.where ? [initial.where] : []);
  const where = wheres[0] || null;
  const sameWhere = (a, b) => a.kind === b.kind && (a.kind !== "role" || a.index === b.index);
  const toggleWhere = (w) => setWheres(wheres.some((x) => sameWhere(x, w)) ? wheres.filter((x) => !sameWhere(x, w)) : [...wheres, w]);
  const isWhere = (w) => wheres.some((x) => sameWhere(x, w));
  const [did, setDid] = useState(initial.did || []);
  const [recency, setRecency] = useState(initial.recency || null);
  const [line, setLine] = useState(initial.line || "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const ref = useRef(null);
  useEffect(() => { if (inline) return undefined; ref.current?.focus?.(); const onKey = (e) => { if (e.key === "Escape") onClose?.(); }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [onClose, inline]);
  const name = skill.trim();
  const toggleDid = (k) => setDid(did.includes(k) ? did.filter((x) => x !== k) : [...did, k]);
  const done = [!!where, did.length > 0, !!recency, false];
  const current = done.findIndex((d) => !d);
  const bullet = where?.kind === "role" ? composeLine({ skill: name, did, line }) : null;
  const role = where?.kind === "role" ? roles[where.index] : null;
  const after = useMemo(() => [...skills.map((x) => x.name || x).filter((x) => x.toLowerCase() !== name.toLowerCase())], [skills, name]);
  const add = async () => {
    setBusy(true); setErr("");
    try {
      const r = await api("/api/profile/skills/questionnaire", { method: "POST", body: JSON.stringify({ skill: name, where: where || { kind: "other" }, did, recency, line }) });
      onAdded?.(r);
    } catch (e) { setErr(e.message || "It couldn't be added."); } finally { setBusy(false); }
  };
  return (
    <div className={inline ? "sq-inline" : "sq-overlay"} role={inline ? undefined : "dialog"} aria-modal={inline ? undefined : "true"} aria-label={inline ? undefined : `Add ${name || "a skill"} to your résumé`}>
      <div className="sq-stack">
        <section className="sq-sheet" aria-label={`Add ${name || "a skill"} to your résumé`}>
          <div className="sq-sheet__head">
            <div className="sq-sheet__titles"><span className="sq-k sq-k--clay">ADD A SKILL · FOUR QUESTIONS · ABOUT 1 MIN</span>
              {given ? <span className="sq-sheet__title">Add {name} to your résumé</span> : (
                <label className="sq-skill"><span className="sq-sheet__title">Add</span><input ref={ref} className="sq-skill__input" value={skill} placeholder="a skill" aria-label="The skill" maxLength={60} onChange={(e) => setSkill(e.target.value)}/><span className="sq-sheet__title">to your résumé</span></label>
              )}</div>
            <div role="img" aria-label={`Question ${current + 1} of 4`} className="sq-strip">{done.map((d, i) => <span key={i} className="sq-strip__cell" data-s={d ? "done" : i === current ? "here" : undefined}/>)}</div>
          </div>
          <ol className="sq-qs">
            <QuizQuestion n={1} done={done[0]} title={`Where did you use ${name || "it"}?`} help="From your résumé — pick every place it fits. It goes under the one you choose first.">
              <div className="sq-choices">
                {roles.map((r, i) => <Choice key={`${r.company}-${i}`} on={isWhere({ kind: "role", index: i })} onClick={() => toggleWhere({ kind: "role", index: i })}
                  title={r.company} sub={[r.title, span(r)].filter(Boolean).join(" · ").toUpperCase()}/>)}
                {projects.length ? <Choice on={isWhere({ kind: "project" })} onClick={() => toggleWhere({ kind: "project" })} title="A project" sub="ON YOUR RÉSUMÉ"/> : null}
                <Choice on={isWhere({ kind: "other" })} onClick={() => toggleWhere({ kind: "other" })} title="Somewhere else" sub="COURSE, SIDE WORK…"/>
              </div>
            </QuizQuestion>
            <QuizQuestion n={2} done={done[1]} title="What did you do with it?" help="As many as are true. These become the verb of your line.">
              <div className="sq-choices">{DID_CHOICES.map(([k, t, sub]) => <Choice key={k} on={did.includes(k)} onClick={() => toggleDid(k)} title={t} sub={sub}/>)}</div>
            </QuizQuestion>
            <QuizQuestion n={3} done={done[2]} title="How recently?" help="Recruiters read “now” differently from “years ago”.">
              <div className="sq-choices">{RECENCY_CHOICES.map(([k, t]) => <Choice key={k} on={recency === k} onClick={() => setRecency(k)} title={t}/>)}</div>
            </QuizQuestion>
            <QuizQuestion n={4} done={done[3]} title="In your words — one line" help="Optional, and the most useful: what it did and what came of it. We change nothing you type.">
              <label className="sq-line"><span className="sq-sr">Your line</span><textarea className="sq-line__input" rows={3} maxLength={160} value={line} onChange={(e) => setLine(e.target.value)}/></label>
              <span className="sq-k">{line.length} / 160 · LEAVE IT EMPTY AND WE USE ONLY YOUR CHOICES ABOVE</span>
            </QuizQuestion>
          </ol>
        </section>
        <section className="sq-after" aria-label="Your résumé after">
          <div className="sq-after__strip"><span className="sq-k sq-k--ink">YOUR RÉSUMÉ, AFTER</span><span className="sq-k">{bullet ? "THE TWO CHANGES, HIGHLIGHTED" : "THE CHANGE, HIGHLIGHTED"}</span></div>
          <div className="sq-after__body">
            <div className="sq-after__part"><span className="sq-k">SKILLS</span><span>{after.join(" · ")}{after.length ? " · " : ""}<mark className="sq-mark sq-mark--b">{name || "…"}</mark></span></div>
            {role ? (
              <div className="sq-after__part"><span className="sq-k">{[role.company, role.title, span(role)].filter(Boolean).join(" · ").toUpperCase()}</span>
                <ul className="sq-after__bullets">{(role.bullets || []).map((b, i) => <li key={i}>{b}</li>)}{bullet ? <li><mark className="sq-mark">{bullet}</mark></li> : null}</ul>
                {!bullet ? <span className="sq-k">NO LINE — CHOOSE WHAT YOU DID OR WRITE ONE</span> : null}
              </div>
            ) : null}
            {err ? <p className="sq-err" role="alert">{err}</p> : null}
            <div className="sq-after__actions">
              <button type="button" className="pl-btn sq-btn sq-btn--ink" disabled={!name || busy} onClick={add} data-questionnaire-add="">Add to my résumé</button>
              <button type="button" className="pl-btn sq-btn" onClick={onClose}>Back</button>
              <span className="sq-note">You can edit or remove it any time in Your passport.</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
