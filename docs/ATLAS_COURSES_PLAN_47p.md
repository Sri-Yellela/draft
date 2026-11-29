# Atlas courses — the owner's reference, analysed, and how it fits (47p, 11-28)

**The owner (11-28):** *"I have a folder with an idea of how i would like the atlas courses to be structured … analyse thoroughly and see how it can be integrated into current setup, what changes are to be made, do a sample sketch based of it and we can make these changes as needed."* · *"the overall atlas and interview modules are becoming confusing."*

**The course list (11-29, the owner: "the list view matches the model i presented rather adopt it and apply our design to it, looks basic"):** board `AtlasCourse` (`scripts/sketches47l/course.mjs`, https://claude.ai/artifact/1YydkqT5gKUcPU7xVFdRtW) — the model kept, drawn as an atlas contents page: a progress map of every lesson, each section a plate row with its own isometric drawing + outlined numeral + one square per lesson, the open section's lessons as a route; the lesson board's outline restyled to match. Claiming / proving skills are gone from both (owner 11-29: a lesson is done when walked; skills are the person's own, logged, never gated).

**The sample sketch:** canvas board `AtlasLesson` (`scripts/sketches47l/lesson.mjs` → `docs/sketches/final/project/AtlasLesson.dc.html`), review copy https://claude.ai/artifact/CHpQUV4pxUB5WxcsEVHSVV — **a proposal, nothing built**.

## 1 · What the reference is

The folder (`reels_output/k_com_share_r_19rxjn39Zs_…`) is a 24-second reel by *Bytes HQ* (215K views) of the free site **Algo Lab** (`byte-sized-algorithms.vercel.app`): *"learn algorithms and data structures through interactive visualizations … choose a topic like stacks, trees, or greedy algorithms and follow the steps … it also includes notes and code examples."* Read from the 168 scene frames and the transcript:

| Piece | What it does |
| --- | --- |
| **The course** | One course, **14 numbered sections** (01 Foundations · 02 Arrays & Strings · 03 Linked Lists · 04 Stacks & Queues · 05 Hashing · 06 Trees · 07 Heaps · 08 Graphs · 09 Sorting & Searching · 10 Greedy · 11 Backtracking · 12 Dynamic Programming · 13 Bit Manipulation · 14 Hard Problems), **86 lessons**, each section a folder with **done / total** (2/4, 3/10, 1/8 …); the current section's folder is filled red. |
| **A lesson** | Short (4–13 per section), one topic (Prefix Sums, Binary Heaps, Binary Trees, Interval Scheduling, Permutations, N-Queens), an address per lesson **and per step** (`#/binary-trees/3`). |
| **A step** | **STEP n / N** with a **tag** (PROBLEM · PLACE · RESULT …), a short **title** ("Keep a running total", "Choose, explore, un-choose"), **two or three plain sentences**, sometimes a **callout** (⚠ COST: "n! arrangements. 10 items make 3.6 million"), **Back** and **Next: ‹the next step's title›** — the last step's button is **Next lesson: ‹name›**. |
| **The scene** | One isometric drawing per lesson (white blocks on a grid, a red-hatched side), changing per step: the array's running totals rise, the stack's top lifts off, a queen's attacked squares grey out. |
| **Beside the step** | **Pseudocode** in plain words with **this step's lines lit**; a **live state panel** ("Arrangements · found so far: ABC ACB BAC …", "The search"); **"In this lesson"** — the steps as a strip of dots. |
| **Around it** | Top nav **Learn · Practice · Cheatsheets · Challenges · Project**; search ⌘K; a progress count per section. |

**Why it works (the part worth taking):** a lesson teaches *in place* — one picture that changes one thing per step, the words for that change, and the code line that does it, all on one screen. Nothing to leave the page for; done means you walked the steps.

## 2 · What Atlas has today (measured 11-28)

- **Courses are reading lists.** *From silicon to software* (`content/learn/silicon-to-software.json`): 8 parts · 28 phases · 108 steps · 373 items, each item an **outside** book / video / article (113 videos, 71 articles, 47 books …) + explain-it-back checkpoints. *Coding interview patterns*: 28 pattern pages (idea, why, spot it, problems as outside links). Pathways / guides: decks.
- **Routes** draw any of these as stops on the physical map; **progress lives on Gazetteer entries** (three squares) and is earned by explaining it back / answering questions.
- **The one in-place, stepped lesson is the explainer** (D198 Format A, `content/explainers/big-o-acted-out/script.json`): 10 beats, each a `say` line, a `lit` set, an `ask`, an `act` on the drawing — the same idea as the reference's steps, built once.
- **The Gazetteer** = one entry per meaning, linked wiki-style (47o W1–W6). **The Library** = outside sources. **Your map / Your survey** = regions + the skill plot map (claims / proofs — being removed, owner 11-28).
- **Interview** carries the Proving ground, and (cdx-03) was to carry the Playground — **moved out, owner 11-28**.

## 3 · How it fits — the proposal

**One sentence:** Atlas becomes **Courses** (learn) · **Gazetteer** (look up) · **Library** (outside sources); a course is numbered sections of short lessons; a **lesson is the explainer engine grown into a step player** — one plate drawing, a step card, pseudocode with lit lines, the state so far; **practice lives in the Playground** (its own module), linked from each lesson.

| The reference | In draft | Built from |
| --- | --- | --- |
| Course (14 sections, 86 lessons, done/total) | **Courses**: *Data structures and algorithms* first (≈ 12 sections, ≈ 80 lessons — the 28 patterns re-cut into lessons), then *From silicon to software* re-cut the same way | the patterns + silicon-to-software content, rewritten as steps (our own words) |
| A lesson's address per step | `/atlas/courses/<course>/<lesson>/<step>` | new route; the old `/atlas/routes/...` forward |
| Step: n/N · tag · title · 2–3 sentences · callout · Back / Next: ‹title› | **the step card** | the explainer's beat (`say`, `ask`) + `title`, `tag`, `callout` |
| The isometric scene | **a plate drawing per lesson** in our ink and the region's hatch (the sketch: 8 slots, *cat*, *dog* colliding) — a small set of primitives: slots/array, stack, queue, tree, grid, graph, pointer, label | the D196 drawing system + the explainer's `lit` / `act` |
| Pseudocode with lines lit | **pseudocode card** (dark, the lit lines in clay) | new field `code: [{ line, lit: [step…] }]` |
| Live state panel | **"the table so far"** — a small data view per lesson | per-lesson `state` per step |
| "In this lesson" dots | **the step strip** (done green, here ink, ahead dashed) | — |
| Learn · Practice · Cheatsheets · Challenges · Project | Learn = **Courses**; Practice = **the Playground** (own module); Cheatsheets = the **Gazetteer** entry; Challenges / Project = later (D203's timed runs, project routes) | existing |
| Progress done/total | **a lesson is done when its steps are walked** (+ its one check question if it has one); sections show done / total; Gazetteer squares fill from lessons + Playground problems — **no claiming, no proving** | replaces skill claims / proofs |

## 4 · What changes (if the owner approves the sketch)

1. **Navigation (Atlas):** Your map · Gazetteer · Routes · Library · Your survey → **Courses · Gazetteer · Library**. *Routes* fold into Courses (a course is the route); *Your map*'s regions stay as the course outline's colour and the lesson's plate chip; *Your survey* goes with the claim / prove removal. Old addresses forward (`forwardOf`, d178EveryOldAddressRedirects).
2. **Content format** `content/atlas/courses/<course>.json`: `sections[] → lessons[] → steps[]` with `{ title, tag, say[], callout?, scene: { …state }, code: lit lines, state }` — imported at boot as drafts, live on the owner's approval (the deck pattern). The explainer's `script.json` becomes one lesson in this format.
3. **The lesson player** (client): the step card, the scene (drawn by a scene renderer from the step's state), the pseudocode, the state panel, the strip; keyboard ← / →; a step per address; works at 390 (the scene above the card).
4. **The scene renderer:** isometric primitives drawn to the plate (ink lines, region hatch, no colour beyond the ramps) — sketched once per primitive on the canvas before it's built.
5. **Progress table** (one migration): `lesson_progress(person, lesson, steps_walked, done_at)` — in the export and the account merge plan.
6. **The outside links** stay, moved to a lesson's *Read more* (the Library) — not the lesson itself.
7. **The Gazetteer entry** keeps its card set; *Watch it* becomes **Walk through it** (the lesson that teaches it); *Practise it in the Playground* links the problem.
8. **Writing:** ≈ 80 lessons × ≈ 6 steps is the real cost — draft writes them in our words (no copying the reference's text or drawings), batch by batch for review, starting with section 05 Hashing (the sketch's lesson).

## 5 · Questions for the owner

1. **Approve the lesson sketch** (layout: outline left; scene, strip, step card, code + state, onward)?
2. **Atlas's nav → Courses · Gazetteer · Library** (Routes fold in, Your map's regions become course colours, Your survey goes)?
3. **First course: Data structures and algorithms** (re-cut from the 28 patterns), then *From silicon to software*?
4. **A lesson is done when its steps are walked** — or also its check question?
