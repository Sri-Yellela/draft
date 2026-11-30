// ⭐ 47q · cdx-06 — YOUR PROFILE AS ONE SHEET, EDITED IN PLACE (the approved board YourProfile, docs/sketches/final/project/
// YourProfile.dc.html; owner 11-29: "the older resume like experince style is to be retained … sections that can be edited
// inline … self explanatory and be pieces that fit together" · "integrate the idea of passport into the profile design sort of
// best of both" · "approved design for the profile page"). One sheet read like the person's résumé, no section labels, no
// numbers: the head (photo, name, headline, links, the plain fields) with the visibility control as the one who-sees-it
// control (⛔ D205: no kickers, no seal, no printed name strip); the summary (absent when empty); the road so far leading into the roles in the retained
// style (logo tile, the role bold, the company, the length, bullets with the person's skills in bold), each with its entry
// stamp; skills as chips (a hand-added one stamped ADDED <date>); projects; schooling. Every piece opens IN PLACE; add-seams
// between pieces. The saves are the D101 section saves, unchanged (PUT /api/profile/sections/:section). No model (D190).
import { useState } from "react";
import { BoldTerms, termsRegex } from "../../components/ProfileSections.jsx";
import { durationLabel } from "../../../../shared/durationLabel.js";
import { entryStamp } from "../../../../shared/passportLine.js";
import { projectParts } from "../../../../shared/profileProject.js";   // A255
import "../../plate/profileSheet.css";

export const LEVELS = [["only_me", "Only you"], ["connections", "Connections"], ["public", "Public"]];
export const SEEN_WORD = { only_me: "only you", connections: "connections", public: "the public" };
const RANK = { only_me: 0, connections: 1, public: 2 };
const yr = (ym) => (ym ? String(ym).slice(0, 4) : "");
const TILE_TONES = ["r6", "r3", "r2", "r5", "r4", "r7", "r1", "r8"];

// the entry stamp: one copy with the public page (shared/passportLine.js). ⛔ D205 (2): the machine line is no longer drawn.
export { entryStamp } from "../../../../shared/passportLine.js";

// ── a piece: hover outline + ✎ EDIT; `open` draws it in place, editing ─────────────────────────────────────────────
function Piece({ open, onOpen, editable = true, label, children, editor, hover = false }) {
  return (
    <div className="pf-piece" data-open={open ? "" : undefined} data-editable={editable ? "" : undefined} data-hover={hover ? "" : undefined}>
      {editable && !open ? <button type="button" className="pf-edit" onClick={onOpen} aria-label={`Edit ${label}`}>✎ Edit</button> : null}
      {open ? editor : children}
    </div>
  );
}
const Seam = ({ children, onAdd }) => (
  <div className="pf-seam"><span className="pf-seam__rule"/>{onAdd ? <button type="button" className="pf-seam__add" onClick={onAdd}>{children}</button> : <span className="pf-seam__add">{children}</span>}<span className="pf-seam__rule"/></div>
);

// ── the head: the identity page and the visa stamp ─────────────────────────────────────────────────────────────────
// ⛔ D205 (2): plain labels in sentence case (were FITS · BASED IN · YEARS · OPEN TO in mono caps)
function Printed({ k, v, narrow }) {
  return <span className="pf-printed" data-narrow={narrow ? "" : undefined}><span className="pf-printed__k">{k}</span><span className="pf-printed__v">{v || "—"}</span></span>;
}
// ⛔ D205 (2): the seal is gone — the visibility control alone (Only you · Connections · Public)
function Visa({ level, onChoose, readOnly }) {
  return (
    <div className="pf-visa">
      {readOnly ? <span className="pf-visa__k">Seen by {SEEN_WORD[level]}</span> : (
        <>
          <span className="pf-visa__k" aria-hidden="true">Who can see your profile</span>
          <span role="group" aria-label="Who can see your profile" className="pf-seg">
            {LEVELS.map(([k, w]) => <button key={k} type="button" aria-pressed={level === k} onClick={() => onChoose(k)} data-visa-level={k}>{w}</button>)}
          </span>
        </>
      )}
      <span className="pf-visa__note">Your contact details never show.</span>
    </div>
  );
}
// ⛔ D205 (2): no passport kickers and no printed name strip (decoration that read as noise)
export function SheetHead({ head, level, onChooseLevel, readOnly = false, open, onOpen, editor, photo, hover = false }) {
  return (
    <Piece open={open} onOpen={onOpen} editable={!readOnly} label="your name and details" editor={editor} hover={hover}>
      <div className="pf-head">
        <span aria-hidden="true" className="pf-guilloche"/>
        <div className="pf-head__row">
          <div className="pf-head__main">
            <div className="pf-head__who">
              <span className="pf-photo">{photo ? <img src={photo} alt=""/> : (
                <svg viewBox="0 0 110 136" width="110" height="136" aria-hidden="true"><circle className="pf-photo__fig" cx="55" cy="54" r="24"/><path className="pf-photo__fig" d="M14 136 C 18 98, 92 98, 96 136 Z"/></svg>)}</span>
              <div className="pf-head__words">
                <h1 className="pf-name">{head.name || "Your name"}</h1>
                {head.headline ? <span className="pf-headline">{head.headline}</span> : null}
                {head.links?.length ? <span className="pf-links">{head.links.map((l, i) => <span key={l.url}>{i ? " · " : ""}<a href={l.url} target="_blank" rel="noopener noreferrer">{l.url.replace(/^https?:\/\/(www\.)?/, "")}</a></span>)}</span> : null}
              </div>
            </div>
            <div className="pf-printeds"><Printed k="Fits" v={head.fits}/><Printed k="Based in" v={head.place}/><Printed k="Years" v={head.years != null ? String(head.years) : ""} narrow/><Printed k="Open to" v={head.openTo}/></div>
          </div>
          <Visa level={level} onChoose={onChooseLevel} readOnly={readOnly}/>
        </div>
      </div>
    </Piece>
  );
}

// ── the road so far: employers as stops on one route, the current one filled ──────────────────────────────────────
export function SheetRoad({ roles }) {
  const chrono = [...roles].reverse();
  if (!chrono.length) return null;
  const picks = chrono.length > 3 ? [chrono[0], chrono[chrono.length - 2], chrono[chrono.length - 1]] : chrono;
  const xs = picks.length === 1 ? [790] : picks.length === 2 ? [90, 790] : [90, 440, 790];
  return (
    <div className="pf-road">
      <svg role="img" viewBox="0 0 880 96" aria-label={`The road so far: ${chrono.map((x) => x.company).filter(Boolean).join(", then ")}, where you are now`}>
        <rect className="pf-road__ground" width="880" height="96" rx="12"/>
        <path className="pf-road__edge" d="M90 50 L790 50"/><path className="pf-road__line" d="M90 50 L790 50"/>
        {picks.map((x, i) => {
          const now = i === picks.length - 1 && !!x.current, at = xs[i];   // ⛔ D205 (b) / A255 F2: a missing end is never "now" — only a row marked current
          const anchor = at < 200 ? "start" : at > 700 ? "end" : "middle", dx = at < 200 ? -10 : at > 700 ? 14 : 0;
          return (
            <g key={`${x.company}-${i}`}>
              <circle className={now ? "pf-road__stop pf-road__stop--now" : "pf-road__stop"} cx={at} cy="50" r={now ? 16 : 11}/>
              <text className="pf-road__name" x={at} y={now ? 14 : 82} dx={dx} textAnchor={anchor}>{x.company || x.title}</text>
              <text className="pf-road__when" x={at} y={now ? 27 : 94} dx={dx} textAnchor={anchor}>{now ? `${yr(x.start)} → now` : [yr(x.start), yr(x.end).slice(2)].filter(Boolean).join("–")}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ── a role, in the retained style, with its entry stamp ──────────────────────────────────────────────────────────
function Tile({ x, i, crest = false }) {
  return x.logo ? <span className="pf-tile pf-tile--logo"><img src={x.logo} alt=""/></span>
    : <span aria-hidden="true" className={crest ? "pf-tile pf-tile--crest" : "pf-tile"} data-tone={crest ? undefined : TILE_TONES[i % TILE_TONES.length]}>{String(x.company || x.school || x.title || "?").trim().charAt(0).toUpperCase()}</span>;
}
function EntryStamp({ x, i }) {
  const s = entryStamp(x);
  return (
    <span className="pf-stamp" data-tone={i === 0 ? "v" : TILE_TONES[i % TILE_TONES.length]} data-tilt={i === 0 ? "l" : "r"} aria-label={`${s.inn} to ${s.out}${s.where ? `, ${s.where}` : ""}`}>
      {s.where ? <span className="pf-stamp__k">{s.where}</span> : null}<span className="pf-stamp__when">{s.inn} – {s.out}</span>
    </span>
  );
}
export function RoleView({ x, i, termRe }) {
  const len = x.current || x.end ? durationLabel(x.start, x.current ? null : x.end) : null;   // ⛔ A255: no end + not current is never "to now"
  return (
    <div className="pf-role">
      <Tile x={x} i={i}/>
      <div className="pf-role__body">
        <span className="pf-role__title">{x.title || "—"}</span>
        <span className="pf-role__co">{x.company}</span>
        {len ? <span className="pf-role__len">{len}</span> : null}
        {x.bullets?.length ? <ul className="pf-role__bullets">{x.bullets.map((b, k) => <li key={k}><BoldTerms text={b} re={termRe}/></li>)}</ul> : null}
      </div>
      <EntryStamp x={x} i={i}/>
    </div>
  );
}
// a field drawn where its text stands (the board's: the text on a warm ground with an ink underline); short fields size to their text
function Field({ value, onChange, label, big, wide, area, placeholder }) {
  return area
    ? <textarea className="pf-field pf-field--area" aria-label={label} value={value || ""} placeholder={placeholder} rows={1} onChange={(e) => onChange(e.target.value)}/>
    : <input className={`pf-field${big ? " pf-field--big" : ""}${wide ? " pf-field--wide" : ""}`} aria-label={label} value={value || ""} placeholder={placeholder}
      size={big || wide ? undefined : Math.max(2, String(value || placeholder || "").length)} onChange={(e) => onChange(e.target.value)}/>;
}
/** PURE. A typed date as the save wants it: "2022" → "2022-01" (a start) / "2022-12" (an end); "2022-05" stays; "" → null. */
export function ymOf(v, end = false) {
  const t = String(v || "").trim();
  if (/^\d{4}$/.test(t)) return `${t}-${end ? "12" : "01"}`;
  return /^\d{4}-\d{2}$/.test(t) ? t : (t || null);
}
export function RoleEditor({ x, i, onChange, onDone, onRemove, busy, err }) {
  const set = (k) => (v) => onChange({ ...x, [k]: v });
  const setBullet = (k) => (v) => onChange({ ...x, bullets: x.bullets.map((b, j) => (j === k ? v : b)) });
  return (
    <div className="pf-role">
      <Tile x={x} i={i}/>
      <div className="pf-role__body pf-role__body--open">
        <Field value={x.title} onChange={set("title")} label="Title" big placeholder="Your title"/>
        <Field value={x.company} onChange={set("company")} label="Company" wide placeholder="Company"/>
        <div className="pf-role__dates">
          <Field value={x.start} onChange={set("start")} label="Started (a year, or YYYY-MM)" placeholder="2022"/><span>–</span>
          {/* the end reads "now" for the role you're in — type now to say so (a cleared year is just unknown, D205 b) */}
          <Field value={x.current ? "now" : x.end} onChange={(v) => onChange({ ...x, current: /^now$/i.test(v.trim()), end: /^now$/i.test(v.trim()) ? null : v })} label="Ended (a year, YYYY-MM, or now)" placeholder="now"/>
          <Field value={x.location} onChange={set("location")} label="Where" placeholder="City"/>
        </div>
        <ul className="pf-role__bullets pf-role__bullets--open">{(x.bullets || []).map((b, k) => <li key={k}><Field area value={b} onChange={setBullet(k)} label={`Line ${k + 1}`}/></li>)}</ul>
        {err ? <p className="pf-err" role="alert">{err}</p> : null}
        <div className="pf-actions">
          <button type="button" className="pl-btn pf-btn pf-btn--ink" disabled={busy} onClick={onDone}>Done</button>
          <button type="button" className="pl-btn pf-btn" onClick={() => onChange({ ...x, bullets: [...(x.bullets || []), ""] })}>Add a line</button>
          <button type="button" className="pf-remove" onClick={onRemove}>Remove this job</button>
          <span className="pf-grow"/><span className="pf-role__note">Skills you name show in bold.</span>
        </div>
      </div>
    </div>
  );
}

// ── skills, projects, schooling ───────────────────────────────────────────────────────────────────────────────────
const dayWord = (t) => { const d = new Date(Number(t) * 1000); return `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
export function SheetSkillChips({ skills, added = {}, onAdd, readOnly }) {
  return (
    <div className="pf-chips">
      {skills.map((s) => {
        const at = added[String(s.name).toLowerCase()];
        return <span key={s.name} className="pf-chip">{s.name}{at ? <span className="pf-chip__added">added {dayWord(at)}</span> : null}</span>;
      })}
      {readOnly ? null : <button type="button" className="pf-chip pf-chip--add" onClick={onAdd} data-add-skill="">+ Add a skill</button>}
    </div>
  );
}
// ⭐ A255: a project read from the résumé carries its context · term, its stack and its bullets in the description's one
// shape (shared/profileProject.js); a description typed by hand reads as it always did.
function ProjectBody({ description }) {
  const x = projectParts(description);
  if (!x.line && !x.tech.length && !x.bullets.length) return <span className="pf-project__line">{description}</span>;
  return (
    <>
      {x.line ? <span className="pf-project__line">{x.line}</span> : null}
      {x.tech.length ? <span className="pf-chips" data-project-stack="">{x.tech.map((t) => <span key={t} className="pf-chip">{t}</span>)}</span> : null}
      {x.bullets.length ? <ul className="pf-role__bullets">{x.bullets.map((b, k) => <li key={k}>{b}</li>)}</ul> : null}
      {x.text ? <span className="pf-project__line">{x.text}</span> : null}
    </>
  );
}
export function ProjectCards({ projects }) {
  return (
    <div className="pf-projects">
      {projects.map((p) => (
        <div key={p.id || p.name} className="pf-project">
          <span className="pf-project__head"><b>{p.name}</b>{p.link ? <a href={p.link.url} target="_blank" rel="noopener noreferrer" className="pf-project__link">{p.link.label} ↗</a> : null}</span>
          {p.description ? <ProjectBody description={p.description}/> : null}
        </div>
      ))}
    </div>
  );
}
export function SchoolLine({ education, certificate }) {
  const x = education[0];
  if (!x) return <p className="pf-empty">No school on your résumé yet — Edit to add one.</p>;
  return (
    <div className="pf-school">
      <Tile x={x} i={0} crest/>
      <div className="pf-school__words"><b>{x.school}</b><span>{[x.degree && x.field ? `${x.degree}, ${x.field}` : x.degree || x.field, yr(x.end)].filter(Boolean).join(" · ")}</span></div>
      <span className="pf-grow"/>{certificate ? <span className="pf-school__cert">{certificate}</span> : null}
    </div>
  );
}

// ── under the sheet: what only you see, folded ───────────────────────────────────────────────────────────────────
export function OnlyYou({ rows, open, onOpen }) {
  return (
    <section className="pf-only" aria-label="Only you">
      <div className="pf-only__head"><span className="pf-only__k">Only you see these. They fill in applications and never show on your profile.</span><span aria-hidden="true" className="pf-k pf-k--v">🔒</span></div>
      {rows.map((r) => (
        <div key={r.id} className="pf-fold" data-behind-row={r.id} data-open={open === r.id ? "" : undefined}>
          <button type="button" className="pf-fold__row" aria-expanded={open === r.id} onClick={() => onOpen(open === r.id ? null : r.id)}>
            <b className="pf-fold__title">{r.title}</b><span className="pf-fold__line">{r.line}</span><span aria-hidden="true" className="pf-fold__chev">›</span>
          </button>
          {open === r.id ? <div className="pf-fold__body">{r.body}</div> : null}
        </div>
      ))}
    </section>
  );
}

/** The whole sheet, stateless (the page feeds it; the F5 fixture draws it with the board's data; the public page read-only). */
export function ProfileSheetView({ head, level, onChooseLevel, roles, skills, added, projects, education, certificate, summary, highlight = [],
  readOnly = false, openPiece = null, onOpenPiece = () => {}, editors = {}, photo, onAdd = {}, hoverPiece = null }) {
  const termRe = termsRegex([...new Set([...skills.map((s) => s.name), ...highlight])]);
  const piece = (id, label, view, extra = {}) => (
    <Piece key={id} open={openPiece === id} onOpen={() => onOpenPiece(id)} editable={!readOnly} label={label} editor={editors[id]} hover={hoverPiece === id} {...extra}>{view}</Piece>
  );
  return (
    <article className="pf-sheet" aria-label="Your profile">
      <span aria-hidden="true" className="pf-sheet__edge"/>
      <SheetHead head={head} level={level} onChooseLevel={onChooseLevel} readOnly={readOnly} open={openPiece === "head"} onOpen={() => onOpenPiece("head")} editor={editors.head} photo={photo} hover={hoverPiece === "head"}/>
      {/* ⛔ D205 (3): an empty summary simply doesn't show (no prompt asking for one); it's added from Edit */}
      {summary || openPiece === "summary" ? piece("summary", "your summary", <p className="pf-summary">{summary}</p>)
        : (readOnly ? null : <Seam onAdd={() => onOpenPiece("summary")}>Add a summary</Seam>)}
      {readOnly ? null : <Seam onAdd={onAdd.role}>Add a job</Seam>}
      <SheetRoad roles={roles}/>
      {roles.map((x, i) => piece(`role-${i}`, `${x.title || "the role"} at ${x.company}`, <RoleView x={x} i={i} termRe={termRe}/>))}
      {readOnly ? null : <Seam onAdd={onAdd.skill}>Add a skill</Seam>}
      {piece("skills", "your skills", <SheetSkillChips skills={skills} added={added} onAdd={onAdd.skill} readOnly={readOnly}/>, {})}
      {readOnly ? null : <Seam onAdd={onAdd.project}>Add a project</Seam>}
      {projects.length || !readOnly ? piece("projects", "your projects", projects.length ? <ProjectCards projects={projects}/> : <p className="pf-empty">No projects yet — Edit to add one.</p>) : null}
      {readOnly ? null : <Seam onAdd={onAdd.school}>Add schooling or a certificate</Seam>}
      {piece("school", "your schooling", <SchoolLine education={education} certificate={certificate}/>)}
    </article>
  );
}
export const widens = (from, to) => RANK[to] > RANK[from];
