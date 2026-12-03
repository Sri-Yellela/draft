# D210 (DRAFT) · One learning path: every lesson is a real lesson, inside a course, inside the Volume

> ⚠ A draft for the owner and the chat assistant to number and approve. The D sequence is theirs (CLAUDE.md); "D210" is
> a placeholder name. Written 2026-12-02 (47t) by the agent, measured from the code and the live site's public API.

## The owner's words (12-02)

> "when i click on a lesson its taking me to a gazeteer page with a bland definition and not an actual lesson. this is
> what is causing the confusion, the learning path is scattered, each lesson should be part of a course and path that
> completes the picture and in place is also part of a bigger picture fitting together, instead we have a gazeteer page
> with a single lane definition without much to offer but asks 4 questions about the topic."
>
> "the nodes on the route order should be clickable and so are the indexed list items, linked directly to the actual
> lesson not back to the map. this is the kind of loop we need to avoid, audit to see if there are any other loops like this."

## ⭐ The owner's answer (12-02, later) — this overrides §2's addresses and §4's routes

> "i like the mock up but where it sits is the question, the gazateer was supposed to be a glossary with directions to the
> lessons and courses not actually house them, the actual things should sit inside the library within their courses and
> sections. also use the drop down menu for the lesson navigation since there are so many, and i think courses should be part
> of the top bar since it has many subsections and that way we can have another subset menu dock like the one we have inside
> library."

- **Where lessons live:** the Library, inside their course and section — a Volume I lesson is a lesson of the course *From
  silicon to software*, its section the region. The Gazetteer is the glossary: a term's entry points to the lessons and
  courses that teach it ("Taught in"), it never houses a lesson.
- **Lesson navigation:** a drop-down menu (the course's sections → their lessons), not the long outline list.
- **Courses in the top bar:** its own item in Atlas's area nav, opening a sub-menu panel of the courses and their sections —
  the same kind of menu as the Library's.
- The board ([AtlasVolumeLesson](docs/sketches/final/project/AtlasVolumeLesson.dc.html), 47t) keeps its body (the owner
  liked the mock-up); its outline column becomes the drop-down.

## 1 · What a "lesson" is today, measured

Atlas has **two lesson systems that don't know about each other.**

| | Volume I lessons ("From silicon to software") | D204 course lessons (Courses) |
|---|---|---|
| Where | `content/learn/silicon-to-software.json` → `GET /api/learn/course/silicon-to-software` (8 modules = the 8 regions) | `content/atlas/courses/*.json` (6 courses, all approved) |
| How many | **108** lessons | **136** lessons (DSA 84, system design 21, OOD 10, distributed 8, ops 8, behavioural 5) |
| What one holds | `title`, a one-sentence `goal`, a `phase`, ~3.5 **outside links** (373 in all: 113 videos, 71 articles, 47 books, 40 courses, 64 builds…; 14 of them are search-result URLs, not the thing), `toOpen`, **3 checks** (324 "explain it in your own words" prompts) and, for 58, a `build` | `minutes`, `teaches` (term slugs), `playground` (item ids — 99 of 136 have some), and **`steps`**: each a title, 1–3 sentences, a drawn **scene** (slots, bars, graph, array, stack, queue, tree, heap, grid), pseudocode with this step's lines lit |
| Where a click goes | `learnStepHref` → **`/atlas/gazetteer/<stepId>`** — the Gazetteer entry page | `/atlas/courses/<course>/<lesson>` — the lesson player (`LessonPage`: the drawing that changes one thing a step, Back / Next, the steps rail, Onward) |
| Shown on the map | ✅ — the regions, the terrain, Order, List, the Atlas home's "You are here" | ❌ — only from the Library → Courses shelf, and from 11 Gazetteer entries' "Walk through it" button |

**Why the Volume lesson reads as "a bland definition with 4 questions":** the Gazetteer entry page
(`pages/atlas/AtlasGazetteer.jsx` `GazetteerEntryPage`) was built for a TERM (a word's meaning, where postings ask for it,
its routes). For a lesson it shows the lesson's one-line `goal` as the "meaning", a Watch-it tile (the first video link),
"How it works · questions" = the **3 explain checks + the build** (the "4 questions"), the outside links as Read more, and
the term's compass. There is no teaching on the page itself — the teaching is all behind outside links — and nothing says
which course it belongs to, what came before, or what comes next.

**The two systems barely meet:** of the 108 Volume lessons, 105 name the terms they teach (`/api/learn/circle` →
`pieces[id].teaches`), but only **11** of them share a term with any D204 lesson. Another mismatch: the D204 courses'
`region` tags don't match Volume I's regions (DSA and OOD say VI = "Languages and media"; behavioural says VII =
"Computing in the physical world"; Volume I's algorithms region is III).

The data for "where it fits" already exists: `circle.pieces[id].needs` / `.opens` (the prerequisite graph), the region
(module), the lesson's index within it, `circle.routes`, and the Volume.

## 2 · The target — information architecture

```
Atlas
└─ Volume I · Computing                          /atlas                       (the eight regions on one map)
   └─ Region = a course  (8)                     /atlas/region/<n>            Map · In order · List — every item opens the lesson
      └─ Lesson  (108)                           /atlas/learn/<lessonId>      ⭐ NEW: the one lesson page
         └─ Step (the walk-through)              /atlas/learn/<lessonId>?step=<k>
Volume II · Interviews (the D204 courses)        /atlas/courses/<course>      (DSA, system design, OOD, distributed, ops, behavioural)
   └─ Lesson (136)                               /atlas/courses/<course>/<lesson>   — the same lesson page
Gazetteer (reference)                            /atlas/<slug>                a term's meaning, where it's TAUGHT (links to lessons), where jobs ask for it
Playground (all practice)                        /app/playground?lesson=<id>  the lesson's problems / checks
```

**One lesson page for both systems.** It's `LessonPage` grown into a frame:

1. **Where am I** — `Volume I › Region IV · Systems, networks and radio › Lesson 3 of 18`, the region's squares with
   this one lit; Previous lesson / Next lesson (the region's order); "Needs: …" and "Opens: …" (circle `needs` / `opens`,
   each a link to that LESSON).
2. **What you'll learn** — the goal, then the terms it teaches as glossary chips (each opens its Gazetteer entry —
   reference, not a lesson).
3. **The lesson** — the walk-through steps (scene + words + pseudocode), where written. Until a lesson's steps are
   written: its outside material as **ordered steps** ("1 · Watch — Rob Pike, Concurrency is not parallelism, 31 min",
   "2 · Read — OSTEP part 2", "3 · Try — make a race condition, then fix it"), each opened link ticking the step (the
   `/api/learn/opened` write that exists today).
4. **Worked example** — for a written lesson, its last steps; for an unwritten one, the `build` as the worked task.
5. **Practise it** — ONE handoff: "Practise this in the Playground (n problems)" → `/app/playground?lesson=<id>`
   (the course lessons' `playground` ids; the Volume lessons' via the coverage map's concepts). No questions on the
   lesson page (owner, D209: all practice is the Playground's).
6. **Go deeper** — the remaining outside links (books, courses), with their source and licence class.
7. **Next** — the next lesson in the region (and, at a region's end, the next region's first lesson, ⇄ interchanges).

**The Gazetteer entry is demoted to reference:** meaning, aliases, "Taught in: <Lesson> (Region IV, lesson 3)" as the
primary action, where postings ask for it, the compass, linked-from. No "How it works · questions" block. A lesson id is
never a Gazetteer address again (`/atlas/gazetteer/<stepId>` forwards to `/atlas/learn/<stepId>`).

## 3 · Data — what each part needs and whether it exists

| Need | Exists? | Where / gap |
|---|---|---|
| Volume → region → lesson order | ✅ | the course JSON's modules / lessons |
| Prerequisites / unlocks per lesson | ✅ | `/api/learn/circle` `pieces[id].needs` / `.opens` |
| Terms a lesson teaches | ✅ 105 / 108 | circle `teaches` (3 lessons have none) |
| Outside material, ordered | ✅ | `links` + `toOpen` (14 links are search URLs — replace with the real page) |
| The walk-through steps | ⚠ **11 / 108** reachable | D204 lessons via shared terms; **97 Volume lessons need steps written** |
| Worked example | ⚠ 58 / 108 builds | the rest come with the steps |
| The lesson's Playground items | ⚠ | D204: 99 / 136 have `playground` ids; Volume: derive from `docs/coverage/coverage.json` concept → items; the Playground has **no `?lesson=` filter yet** |
| Progress per lesson | ✅ | `/api/learn/earned` marks (opened links, built); a step walk-through's done-state is D204's |
| Interview courses' place | ⚠ | their `region` tags don't match Volume I — decide (Q2) |

## 4 · Routes

| Route | Today | After |
|---|---|---|
| `/atlas/learn/<lessonId>` | forwards `#step-…` to the Gazetteer | ⭐ **the lesson page** (Volume lessons) |
| `/atlas/gazetteer/<lessonId>` | the lesson as a Gazetteer entry | forwards to `/atlas/learn/<lessonId>` |
| `/atlas/courses/<course>/<lesson>` | D204 player | the same lesson page (Volume II) |
| `/atlas/region/<n>?at=<lessonId>` | the map, the place selected | unchanged — only the explicit "Show on the map" goes there |
| `/app/playground?lesson=<id>` | — | ⭐ the lesson's problems |
| `learnStepHref` (`pages/atlas/atlasPanels.js`) | `/gazetteer/<id>` | `/learn/<id>` — one function, so every lesson link moves at once |

## 5 · Phases, with acceptance checks

**P1 · One lesson page from what exists (no new writing).** `LessonFrame` around the D204 player: where-am-I, prev /
next, needs / opens, what you'll learn, the outside material as ordered steps, the build, Practise it, Go deeper.
`learnStepHref` → `/atlas/learn/<id>`; the Gazetteer lesson address forwards.
✔ Every one of the 108 Volume lessons opens a page that names its region, its number in the region, its previous and
next lesson, and has ≥ 1 ordered step. ✔ No lesson link anywhere in the client resolves to `/atlas/gazetteer/<lessonId>`
(a guard test over `learnStepHref` callers). ✔ A plate piece: drawn as a canvas board first and through F5 ≤ 2 % on the
real shell (D196: no look exemptions).

**P2 · The practice handoff.** The Playground reads `?lesson=<id>` (the D204 `playground` ids; for Volume lessons the
coverage map's concepts → items), with the lesson's name in its head and a way back to the lesson. The lesson page shows
the count. The Gazetteer entry's explain checks leave (they become Playground items under the lesson — Q3).
✔ Each lesson with items opens the Playground filtered to exactly them. ✔ No question is answered on an Atlas page.

**P3 · The Gazetteer as reference.** "Taught in: <lesson>" as the primary action; no "How it works · questions"; a term
taught by several lessons lists each. ✔ Every term with a `learn` step links its lesson. ✔ The entry has no question form.

**P4 · Write the walk-throughs (97).** In D204's format (steps with scenes, pseudocode, `teaches`, `playground`), a
region at a time, `scripts/atlas/checkCourses.mjs` passing, approved by the agent under the 12-01 standing order,
written content only (D190: no model at runtime). The 11 that already exist are linked rather than duplicated. Replace
the 14 search-URL links with the real pages.
✔ 108 / 108 Volume lessons have steps. ✔ checkCourses ok on every one. ✔ No search-result URL in the course.

**P5 · Volume II and the region tags.** The six interview courses as Volume II · Interviews (Q2), shown on the Atlas
home beside Volume I; each D204 lesson's frame names its course and its place in it, and links the Volume I lesson that
teaches its prerequisite (shared terms).
✔ Every D204 lesson's frame shows course › section › lesson k of n and prev / next. ✔ No course carries a Volume I
region it doesn't belong to.

**P6 · The loops guard.** A test that walks every Atlas list / route / index component and fails when an item's link
goes to a map, a list or a tab of the same page instead of the item (the class of bug the owner found).

## 6 · Open questions for the owner — with the recommended answer

1. **One lesson format for both systems?** ⭐ Recommend **yes**: the Volume I lessons become D204-format lessons (one
   player, one frame), so a lesson looks and works the same wherever it's opened.
2. **Where do the six interview courses live?** ⭐ Recommend **Volume II · Interviews** beside Volume I, not forced into
   Volume I's regions (their region tags don't fit, and they're a separate goal: prepare for a round).
3. **The 324 "explain it in your own words" checks?** ⭐ Recommend **move them to the Playground** as each lesson's
   self-checks (Due again keeps them on a schedule); the lesson page ends with one "Practise it" handoff. This follows
   D209 ("all practice in the Playground").
4. **Until a lesson's steps are written, show it at all?** ⭐ Recommend **yes**, as the ordered outside material + the
   build, marked "Walk-through coming" — nothing disappears from the map meanwhile.
5. **Lock order (needs before opens)?** ⭐ Recommend **no locks** (D204: "start anywhere · nothing is locked"); show
   "Needs: …" as links so the person can go back a step themselves.
6. **Who writes the 97 walk-throughs?** ⭐ Recommend **the agent, a region a batch**, approved by checkCourses under
   the 12-01 standing order, with the owner reading one lesson per region as a spot check.
7. **Lesson address?** ⭐ Recommend `/atlas/learn/<lessonId>` for Volume I (short, already reserved) and keep
   `/atlas/courses/<course>/<lesson>` for Volume II; every old address forwards.

## 7 · The loop audit (12-02)

Fixed (Atlas):

| Where | Was | Now |
|---|---|---|
| `plate/AtlasRegion.jsx` Route (In order) | stops not clickable | a stop's dot and name open the lesson (`card.href`) — *parent* |
| `plate/AtlasRegion.jsx` Index (List) | a row switched to the Map tab and selected the place | a row opens the lesson — *parent* |
| `pages/atlas/AtlasVolume.jsx` home tags | "Later: …" and Resume opened the region map (`?at=`) | they open the lesson — *parent* |
| `pages/atlas/AtlasGazetteer.jsx` Route page, Up next | "Try it" → the entry's `#practice` (gone since D209: landed at the top) | "Practise it" → the Playground |
| `pages/atlas/AtlasGazetteer.jsx` Gazetteer index, Where to start | "An interview question" → the whole interview list | the term the question asks about (the list only when it names none) |
| `pages/atlas/AtlasGazetteer.jsx` Gazetteer index, Where to start | "A lesson on the map" → the region map | "A lesson to start" → the lesson |
| `pages/atlas/AtlasGazetteer.jsx` Routes page | "see what's due" → `gazetteer?show=due` (the filter D209 removed: landed on the plain index) | the Playground's Due again |
| `pages/atlas/Logbook.jsx` League, To move up | → `/atlas/your-map#waypoints` (the Logbook left Your map in D209: a dead anchor) | → the Playground's Your progress `#waypoints` |

Not fixed — listed:

| Where | The loop | Fix |
|---|---|---|
| every lesson link (`learnStepHref`) | a lesson opens the Gazetteer entry, a term page | P1 (this plan) |
| `components/AtlasTerm.jsx:66` "Learn it in the Atlas →" | `/atlas/learn#step-<id>` forwards to the Gazetteer entry (two hops to the same bland page) | P1 — the forward becomes the lesson page |
| `pages/atlas/AtlasGazetteer.jsx` entry, `#practice` scroll effect | scrolls to an anchor that no longer exists | delete with P3 |
| `pages/profile/YourProfile.jsx:303–305` "What moves it most" | the moves are bold words, not links; "Fly my route" opens the whole skills map | link each move to its Gazetteer entry (and, after P1, its lesson) |
| Gazetteer entry "Show on the map", the region chip, route rows' region link | open the map on purpose (labelled) | none — these are map links by name |

Checked and clean: Interview (`?tab=prep` opens the job's own prep tab; drills open the Playground), Home (rows open
`/app/job/<id>` / the posting), the Market (the job card's Atlas link opens the term), the Playground (no Atlas loops).
