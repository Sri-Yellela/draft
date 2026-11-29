// ⭐ 47q · cdx-06 — YOUR PROFILE'S F5 BUILD PAGE: the real ProfileSheetView + OnlyYou (pages/profile/ProfileSheet.jsx) drawn with
// the approved YourProfile board's own example person (Maya Chen — synthetic), the identity page hovered and the Fennel Health
// role open in place, as the board draws them; plus the SkillQuestionnaire board's sheet. Compared in scripts/d196Regress.mjs.
import { useState } from "react";
import { MemoryRouter } from "react-router-dom";
import PlateRoot from "./PlateRoot.jsx";
import { ProfileSheetView, RoleEditor, OnlyYou } from "../pages/profile/ProfileSheet.jsx";
import SkillQuestionnaire from "../components/SkillQuestionnaire.jsx";

const ROLES = [
  { company: "Halcyon Data", title: "Backend Engineer", start: "2024-01", end: null, current: true, location: "Boston",
    bullets: ["Own the order-events service: Python workers on Kafka, 40k events a minute at peak.", "Cut the nightly PostgreSQL rollup from 2 hours to 11 minutes with partitioned tables."] },
  { company: "Fennel Health", title: "Software Engineer", start: "2022-01", end: "2024-01", current: false, location: "Boston",
    bullets: ["Rebuilt the ordering API in Python and PostgreSQL for 1,200 restaurants.", "Moved order events from nightly batches to Kafka streams, so kitchen screens updated in under a second."] },
  { company: "Larkspur Analytics", title: "Software Engineer", start: "2021-02", end: "2022-01", current: false, location: "Somerville",
    bullets: ["Built the first dbt models for the analytics team; on call for 14 Airflow DAGs."] },
];
const SKILLS = ["Python", "PostgreSQL", "Kafka", "TypeScript", "Docker", "dbt", "Airflow", "AWS"].map((name) => ({ name }));
const ADDED_AT = Math.floor(new Date(2026, 10, 29, 12).getTime() / 1000);
const HEAD = { name: "Maya Chen", headline: "Backend engineer · Python, SQL and the systems between them", links: [{ url: "https://github.com/mayachen" }, { url: "https://draft.work/in/maya-chen" }],
  fits: "BACKEND · DATA", place: "BOSTON & REMOTE", years: 4, openTo: "FULL-TIME · REFERRALS" };
const PROJECTS = [{ name: "Tip calculator kit", description: "A tiny React library for splitting bills; 2k weekly downloads.", link: { url: "https://github.com/mayachen", label: "GITHUB" } },
  { name: "A11y form audit", description: "Checked 40 restaurant order forms against WCAG; fixes merged upstream.", link: { url: "https://draft.work", label: "WRITE-UP" } }];
const EDUCATION = [{ school: "Northeastern University", degree: "BS", field: "Computer Science", end: "2021-05" }];
const noop = () => {};

export function ProfileBoard() {
  const [draft, setDraft] = useState({ ...ROLES[1], start: "2022", end: "2024" });   // as typed in place — years
  return (
    <MemoryRouter>
      <PlateRoot className="pl-pp"><div className="pf-page">
        <ProfileSheetView head={HEAD} level="connections" onChooseLevel={noop} roles={ROLES} skills={SKILLS} added={{ kafka: ADDED_AT }} projects={PROJECTS}
          education={EDUCATION} certificate="AWS Cloud Practitioner · 2024" hoverPiece="head" openPiece="role-1" onOpenPiece={noop}
          summary="Four years building checkout and ordering systems for restaurant software. I like work where a page has to be fast and right the first time — and the data behind it has to be honest."
          editors={{ "role-1": <RoleEditor x={draft} i={1} onChange={setDraft} onDone={noop} onRemove={noop}/> }}/>
        <OnlyYou open={null} onOpen={noop} rows={[
          { id: "contact", title: "Contact details for forms", line: "Name, email, phone, address, work authorisation" },
          { id: "defaults", title: "Answers forms ask every time", line: "Notice period, salary, relocation — each set or not" },
          { id: "resumes", title: "Your résumés per kind of job", line: "Titles, years and search terms · Your bearings" },
          { id: "tailoring", title: "How your résumés are tailored", line: "The rules a tailored résumé follows for you" },
        ]}/>
      </div></PlateRoot>
    </MemoryRouter>
  );
}

// the SkillQuestionnaire board: "Add Kafka to your résumé" with Fennel Health chosen, Built on it + Ran it in production, 1–3 years,
// the person's own line typed, and the résumé after
const Q_ROLES = [
  { company: "Fennel Health", title: "Software Engineer", start: "2022-01", end: "2024-01", bullets: ["Rebuilt the ordering API in Python and PostgreSQL for 1,200 restaurants."] },
  { company: "Halcyon Data", title: "Backend Engineer", start: "2024-01", end: null, current: true, bullets: [] },
  { company: "Larkspur Analytics", title: "", start: "2021-01", end: "2022-01", bullets: [] },
];
export function QuestionnaireBoard() {
  return (
    <MemoryRouter>
      <PlateRoot className="pl-pp"><div style={{ width: "min(100%, 711px)", marginInline: "auto" }}>
        <SkillQuestionnaire inline skill="Kafka" roles={Q_ROLES} projects={[{ name: "A project" }]} skills={["Python", "PostgreSQL", "TypeScript", "Docker"].map((name) => ({ name }))}
          initial={{ where: { kind: "role", index: 0 }, did: ["built", "production"], recency: "one_to_three",
            line: "Moved order events from nightly batches to Kafka streams, so the kitchen screens updated in under a second." }} onClose={noop} onAdded={noop}/>
      </div></PlateRoot>
    </MemoryRouter>
  );
}

export const PROFILE_FIXTURES = { ProfileBoard, QuestionnaireBoard };
