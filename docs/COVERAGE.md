# COVERAGE — concepts × domains × roles × skills × problems (+ the full LeetCode set)

> **What this is (owner 12-01):** *"maintain a separate log to update coverage of concepts across domains, across roles and skills, and across these problems — all of these separate sections — to make sure we can improve coverage and also dedupe easily; this includes a coverage for the full leetcode set as well."*
> The WORKLOG says what was built; **this file says what is covered.** Update it in the same commit as any content batch (Playground problems, course sections, decks, interview questions).

## 0 · Rules (read before editing)

- **One concept, one id.** Every row in every section points at a **concept id** from §1 (kebab-case, e.g. `sliding-window`). A new concept gets its §1 row FIRST; never a second id for the same idea under another name — that is the dedupe key.
- **One reference, one mapping.** Every LeetCode reference problem (§6) maps to a concept id and to the draft item(s) that cover it. A reference covered by an item twice is fine; two draft items that teach the SAME concept the SAME way are a duplicate → §7.
- **Status words:** ⬜ none · 🟡 thin (one or two items, or v1 format only) · 🟢 covered (scenario-format items at easy + medium + hard, real-world use and foundations written) · ⭐ deep (covered, with ≥ 5 scenario items, ≥ 2 of them combinations).
- **Format:** `v1 statement` = the 47q problems (draft's words, LeetCode-shaped statement); `scenario` = the 12-01 format (scenario first, unlabelled; what it solves · what you learn · real-world use · foundations · then code — required on every item).
- **Paths never say "asked at <company>"** — company-style paths are tiers (e.g. "FAAMG superset").
- **Counts are measured, not guessed:** regenerate the numbers in §5–§6 from `content/` when they change (a script for it is a P4 task — `scripts/coverage/` — until then, by hand from the JSON).

## 1 · Concept registry (the dedupe key)

⭐ 47s: the registry lives in `content/playground/concepts.json` (id · domain · name · the LeetCode tags that map to it, most specific first); the table below is generated from it. Seeded 12-01 from the Playground's 28 patterns (content/playground/problems-v1.json) and the Atlas DSA course's 12 sections (content/atlas/courses/data-structures-and-algorithms.json). Domains beyond DSA (system design, OOD / LLD, distributed systems, databases, networking, OS, concurrency, behavioural / leadership, ML, data) have **no concept rows yet** — add them as P2 / P4 work lands.

<!-- coverage:concepts -->
| Concept id | Domain | Name | draft items | Reference problems landed | Status |
|---|---|---|---|---|---|
| `sql-and-databases` | Databases & storage | SQL and databases | #239, #148, #149, #150, #151, #152, #153, #154, #155 | 323 / 323 | ⭐ deep |
| `shell-scripting` | Operating systems & concurrency | Shell scripting | #219, #237, #156, #157, #158 | 5 / 5 | ⭐ deep |
| `concurrency` | Operating systems & concurrency | Concurrency | #235, #236, #167, #168, #169 | 9 / 9 | ⭐ deep |
| `topological-sort` | DSA | Topological sort | #60, #115, #131, #143, #206 | 43 / 43 | ⭐ deep |
| `union-find` | DSA | Union-find | #223, #224, #75, #132, #144, #207 | 83 / 83 | ⭐ deep |
| `shortest-paths-and-spanning-trees` | DSA | Shortest paths and spanning trees | #225, #61, #133, #145, #208 | 53 / 53 | ⭐ deep |
| `network-flow-and-matching` | DSA | Network flow and matching | #226, #227, #74, #134, #141 | 13 / 13 | ⭐ deep |
| `graph-structure` | DSA | Graph structure (components, bridges, cycles) | #223, #224, #227, #73, #115, #135 | 13 / 13 | ⭐ deep |
| `segment-trees-and-fenwick-trees` | DSA | Segment trees and Fenwick trees | #76, #116, #136, #199, #200 | 112 / 112 | ⭐ deep |
| `tries` | DSA | Tries | #228, #67, #94, #118, #198 | 63 / 63 | ⭐ deep |
| `string-matching-and-rolling-hashes` | DSA | String matching and rolling hashes | #229, #253, #256, #63, #117, #142, #212, #213 | 51 / 51 | ⭐ deep |
| `stacks-and-monotonic-stacks` | DSA | Stacks and monotonic stacks | #64, #91, #104, #107, #128, #176, #177 | 168 / 168 | ⭐ deep |
| `queues-and-ring-buffers` | DSA | Queues and ring buffers | #236, #237, #250, #57, #92, #108, #168, #169, #178, #179 | 45 / 45 | ⭐ deep |
| `heaps-and-priority-queues` | DSA | Heaps and priority queues | #259, #263, #61, #65, #66, #93, #119, #124, #145, #166, #196, #197 | 140 / 140 | ⭐ deep |
| `binary-search-trees-and-balanced-trees` | DSA | Binary search trees and balanced trees | #77, #97, #120, #139, #194, #195 | 50 / 50 | ⭐ deep |
| `linked-lists-and-fast-slow-pointers` | DSA | Linked lists and fast/slow pointers | #78, #95, #121, #146, #182, #183 | 57 / 57 | ⭐ deep |
| `designing-data-structures` | OOD / low-level design | Designing data structures | #221, #235, #257, #79, #137, #146, #164, #165, #167, #169, #217, #218 | 45 / 45 | ⭐ deep |
| `game-theory` | Math & probability | Game theory | #230, #231, #70, #106, #122 | 28 / 28 | ⭐ deep |
| `backtracking` | DSA | Backtracking | #80, #118, #134, #138, #201, #202 | 99 / 99 | ⭐ deep |
| `dynamic-programming` | DSA | Dynamic programming | #225, #228, #230, #233, #234, #269, #62, #63, #69, #70, #102, #105, #114, #122, #125, #127, #147, #164, #209 | 546 / 546 | ⭐ deep |
| `sliding-window` | DSA | Sliding window | #57, #89, #92, #109, #120, #151, #174, #175 | 123 / 123 | ⭐ deep |
| `prefix-sums` | DSA | Prefix sums | #220, #250, #261, #64, #84, #90, #127, #136, #180, #181 | 160 / 160 | ⭐ deep |
| `two-pointers` | DSA | Two pointers | #258, #64, #88, #95, #110, #172, #173 | 168 / 168 | ⭐ deep |
| `binary-search` | DSA | Binary search | #229, #79, #81, #98, #123, #184, #185 | 130 / 130 | ⭐ deep |
| `intervals` | DSA | Intervals | #65, #100, #124, #188, #189 | 18 / 18 | ⭐ deep |
| `trees-and-tree-traversal` | DSA | Trees and tree traversal | #77, #82, #96, #125, #161, #162, #192, #193 | 124 / 124 | ⭐ deep |
| `graphs-bfs-and-dfs` | DSA | Graphs: BFS and DFS | #226, #58, #59, #73, #74, #115, #133, #141, #143, #205 | 77 / 77 | ⭐ deep |
| `divide-and-conquer` | DSA | Divide and conquer | #83, #114, #139, #203, #204 | 38 / 38 | ⭐ deep |
| `greedy-algorithms` | DSA | Greedy algorithms | #259, #84, #99, #108, #126, #210, #211 | 239 / 239 | ⭐ deep |
| `bit-manipulation` | DSA | Bit manipulation | #231, #240, #241, #242, #243, #244, #245, #246, #247, #248, #251, #252, #253, #260, #263, #85, #111, #138, #147, #190, #191 | 96 / 96 | ⭐ deep |
| `number-theory` | Math & probability | Number theory | #232, #243, #247, #249, #251, #252, #68, #86, #106, #112 | 64 / 64 | ⭐ deep |
| `combinatorics-and-probability` | Math & probability | Combinatorics and probability | #233, #234, #69, #105, #127 | 33 / 33 | ⭐ deep |
| `math-and-geometry` | Math & probability | Math and geometry | #232, #240, #249, #254, #262, #264, #265, #266, #267, #268, #86, #103, #113, #216 | 243 / 243 | ⭐ deep |
| `sorting` | DSA | Sorting | #219, #220, #259, #266, #268, #65, #66, #83, #88, #110, #124, #130, #149, #150, #156, #160, #163, #186, #187 | 88 / 88 | ⭐ deep |
| `matrix-and-grids` | DSA | Matrices and grids | #238, #264, #58, #59, #69, #72, #101, #118, #128, #144, #145, #157 | 56 / 56 | ⭐ deep |
| `simulation` | DSA | Simulation | #222, #242, #244, #245, #248, #255, #256, #261, #263, #265, #269, #71, #99, #104, #107, #108, #113, #116, #129, #155, #166 | 74 / 74 | ⭐ deep |
| `state-machines-and-parsing` | DSA | State machines and parsing | #241, #246, #248, #260, #262, #71, #129, #140, #158, #214, #215 | 6 / 6 | ⭐ deep |
| `arrays-and-hashing` | DSA | Arrays and hashing | #219, #232, #250, #254, #255, #257, #258, #266, #267, #66, #87, #109, #111, #120, #130, #131, #146, #150, #152, #153, #156, #159, #160, #163, #170, #171 | 363 / 363 | ⭐ deep |
| `data-wrangling` | Data | Data wrangling (data frames) | #220, #238, #239, #159, #160 | 15 / 15 | ⭐ deep |
| `functions-and-closures` | Language fundamentals | Functions, closures and objects | #221, #222, #161, #162, #163, #164, #165, #166 | 67 / 67 | ⭐ deep |
| `complexity-and-big-o` | DSA | Complexity and Big O | — | 0 | 📘 course, not runnable |
| `system-design` | System design | System design | — | 0 | 📘 course, not runnable |
| `distributed-systems` | System design | Distributed systems | — | 0 | 📘 course, not runnable |
| `operational-excellence` | Operations | Operational excellence | — | 0 | 📘 course, not runnable |
| `behavioural-interviews` | Behavioural | Behavioural interviews | — | 0 | 📘 course, not runnable |
<!-- /coverage:concepts -->

**Atlas DSA course sections → concept ids** (the course's own outline; same ids, no second names): Foundations → (complexity, big-o — ⬜ no concept row yet) · Arrays and strings → `arrays-and-hashing`, `two-pointers`, `sliding-window`, `string-matching-and-rolling-hashes` · Linked lists → `linked-lists-and-fast-slow-pointers` · Stacks and queues → `stacks-and-monotonic-stacks`, `queues-and-ring-buffers` · Hashing → `arrays-and-hashing` · Trees → `trees-and-tree-traversal`, `binary-search-trees-and-balanced-trees`, `tries`, `segment-trees-and-fenwick-trees` · Heaps → `heaps-and-priority-queues` · Graphs → `graphs-bfs-and-dfs`, `topological-sort`, `union-find`, `shortest-paths-and-spanning-trees` · Sorting and searching → `sorting`, `binary-search` · Greedy choices → `greedy-algorithms`, `intervals` · Backtracking → `backtracking` · Dynamic programming → `dynamic-programming`.

## 2 · Coverage by domain

<!-- coverage:domains -->
| Domain | Concepts | With items | Scenario items | Reference landed |
|---|---|---|---|---|
| Databases & storage | 1 | 1 | 9 | 323 / 323 |
| Operating systems & concurrency | 2 | 2 | 10 | 14 / 14 |
| DSA | 31 | 30 | 196 | 3296 / 3296 |
| OOD / low-level design | 1 | 1 | 12 | 45 / 45 |
| Math & probability | 4 | 4 | 30 | 368 / 368 |
| Data | 1 | 1 | 5 | 15 / 15 |
| Language fundamentals | 1 | 1 | 8 | 67 / 67 |
| System design | 2 | 0 | 0 | 0 / 0 |
| Operations | 1 | 0 | 0 | 0 / 0 |
| Behavioural | 1 | 0 | 0 | 0 / 0 |
| System design · distributed systems · operations · behavioural | — | — | — | the course library (§3c — not LeetCode-shaped) |
<!-- /coverage:domains -->

## 3 · Coverage by role

Generated (47s, 12-02): a role's concepts are its upskilling path's stops (content/playground/paths.json); the counts use §1's status. Roles from content/atlas/roles.json (14 families) + the SDE II / IC4 tier. The non-engineering roles have no coding path — ⭐ **agent's pick 12-02 (47t, the standing order; the owner may reverse):** the Playground's problems are code, so none is invented for sales, design and the rest; their practice in the Playground is the role's 3-minute audit in **Checks** (`/app/playground?view=checks`, D209 (c)).

<!-- coverage:roles -->
| Role | Concepts needed | Covered 🟢/⭐ | Thin 🟡 | Missing ⬜ / course | Path |
|---|---|---|---|---|---|
| SDE II / IC4 (the FAAMG superset tier) | 25 | 25 | 0 | 0 | FAAMG superset (`faamg-superset`) |
| backend | 16 | 16 | 0 | 0 | Backend engineer (`backend`) |
| ml | 11 | 11 | 0 | 0 | Machine learning engineer (`ml`) |
| infra | 13 | 13 | 0 | 0 | Infrastructure / SRE (`infra`) |
| systems | 11 | 11 | 0 | 0 | Systems engineer (`systems`) |
| data | 12 | 12 | 0 | 0 | Data engineer (`data`) |
| sales | — | — | — | — | ➡ the Playground's **Checks** (the role's 3-minute audit) — no coding path (agent's pick 12-02, D209 (c)) |
| consulting | — | — | — | — | ➡ the Playground's **Checks** (the role's 3-minute audit) — no coding path (agent's pick 12-02, D209 (c)) |
| project_management | — | — | — | — | ➡ the Playground's **Checks** (the role's 3-minute audit) — no coding path (agent's pick 12-02, D209 (c)) |
| fpa | — | — | — | — | ➡ the Playground's **Checks** (the role's 3-minute audit) — no coding path (agent's pick 12-02, D209 (c)) |
| accounting_audit | — | — | — | — | ➡ the Playground's **Checks** (the role's 3-minute audit) — no coding path (agent's pick 12-02, D209 (c)) |
| people | — | — | — | — | ➡ the Playground's **Checks** (the role's 3-minute audit) — no coding path (agent's pick 12-02, D209 (c)) |
| design | — | — | — | — | ➡ the Playground's **Checks** (the role's 3-minute audit) — no coding path (agent's pick 12-02, D209 (c)) |
| marketing_brand | — | — | — | — | ➡ the Playground's **Checks** (the role's 3-minute audit) — no coding path (agent's pick 12-02, D209 (c)) |
| writing_comms | — | — | — | — | ➡ the Playground's **Checks** (the role's 3-minute audit) — no coding path (agent's pick 12-02, D209 (c)) |
<!-- /coverage:roles -->

## 3b · Paths (content/playground/paths.json — role paths and the FAAMG superset tier, never "asked at")

<!-- coverage:paths -->
| Path | Kind | Stops | Stops with an item | Items |
|---|---|---|---|---|
| FAAMG superset (`faamg-superset`) | tier | 25 | 25 | 181 |
| Backend engineer (`backend`) | role | 16 | 16 | 132 |
| Data engineer (`data`) | role | 12 | 12 | 102 |
| Machine learning engineer (`ml`) | role | 11 | 11 | 105 |
| Infrastructure / SRE (`infra`) | role | 13 | 13 | 99 |
| Systems engineer (`systems`) | role | 11 | 11 | 83 |
<!-- /coverage:paths -->

## 3c · The course library (content/atlas/courses + content/atlas/library-groups.json — the fan-out, P2)

<!-- coverage:courses -->
| Course | Groups | Sections | Lessons | Walkable | Words it teaches | Approved |
|---|---|---|---|---|---|---|
| Behavioural interviews: your stories (`behavioural-stories`) | SDE II / IC4 — the FAAMG superset · How you work | 2 | 5 | 5 | 2 | ✅ agent |
| Data structures and algorithms (`data-structures-and-algorithms`) | SDE II / IC4 — the FAAMG superset · Coding interviews | 12 | 84 | 84 | 29 | ✅ agent |
| Distributed systems, the basics (`distributed-systems-basics`) | SDE II / IC4 — the FAAMG superset · System design | 3 | 8 | 8 | 10 | ✅ agent |
| Object-oriented and low-level design (`object-oriented-design`) | SDE II / IC4 — the FAAMG superset · Design in code | 3 | 10 | 10 | 11 | ✅ agent |
| Operational excellence (`operational-excellence`) | SDE II / IC4 — the FAAMG superset · Running it in production | 3 | 8 | 8 | 11 | ✅ agent |
| System design (`system-design`) | SDE II / IC4 — the FAAMG superset · System design | 5 | 21 | 21 | 25 | ✅ agent |
<!-- /coverage:courses -->

## 3d · The courses' "teaches" words with no Atlas page (47t, 12-02)

The courses (`content/atlas/courses/*.json`) teach **87** words; **24** are patterns (they link `gazetteer/pattern-<id>`). The other **63** link only when a PUBLISHED term has that slug or alias (`services/atlas/atlasTeachLinks.js`); **Measured on production 12-02 (47t, `GET /api/atlas/node/<slug>`): 12 have a page** (big-o-notation · cap-theorem · capacity-planning · cdn · database-index · eventual-consistency · incident-response · lru-cache · observability · rate-limiting · recursion · scalability), **51 do not**. ⭐ **47t, second pass — the boot of `870acdaf` published none of them** (no `[atlas] … drafted definition(s) published` line): none of the 51 has a node on production, and the drafted file only fills existing nodes. **So:** **35 are curated hub entries** in `content/atlas/curated-wiki-v1.json` (the importer creates and publishes the node with its definition — tagged `definition_by 'owner'` by that importer, though the agent wrote them) · **`load-balancing` is an alias** of the live *Load balancer* entry (no second page for one idea) · **15 are held back** — requirements · latency · timeout · retry · rollback · scheduling · pointers · hashing · heartbeat · cohesion · replication · partitioning · raft · quorum · alerting: everyday English, and a published concept is matched in posting text, so each waits in `definitions-drafted.json` batch 6 until it has a sense (cues) and a tested pass. Aliases checked against production (40, one live page — the alias above); four short / everyday aliases dropped (STAR, SRP, playbook, domain modelling). ⚠ The import was not run locally (no test runs) — the next boot's `[atlas] curated` line says what it created.

`alerting` · `back-pressure` · `big-o-notation` · `cache` · `cache-invalidation` · `canary-release` · `cap-theorem` · `capacity-planning` · `cdn` · `cohesion` · `combinatorics-and-probability` · `consistent-hashing` · `cursor-pagination` · `database-index` · `dependency-inversion` · `error-budget` · `eventual-consistency` · `exponential-backoff` · `factory-pattern` · `fan-out` · `feature-flag` · `geohash` · `hashing` · `heartbeat` · `idempotency` · `incident-response` · `lamport-clock` · `latency` · `load-balancing` · `lru-cache` · `message-queue` · `number-theory` · `object-modelling` · `observability` · `observer-pattern` · `on-call` · `open-closed-principle` · `partitioning` · `pointers` · `postmortem` · `quorum` · `raft` · `rate-limiting` · `read-replica` · `recursion` · `replication` · `requirements` · `retry` · `rollback` · `runbook` · `scalability` · `scheduling` · `sharding` · `single-responsibility-principle` · `slo` · `star-method` · `state-pattern` · `story-bank` · `strategy-pattern` · `timeout` · `token-bucket` · `transactional-outbox` · `websockets`

## 4 · Coverage by skill

Generated (47s, 12-02): a skill is a §1 concept; the served scenario items per difficulty, how many combine it with another concept, and its status (⭐ deep = covered with ≥ 5 scenario items, ≥ 2 of them combinations).

<!-- coverage:skills -->
| Skill | Concept id | Easy | Medium | Hard | Combinations | Status |
|---|---|---|---|---|---|---|
| SQL and databases | `sql-and-databases` | 4 | 4 | 1 | 7 | ⭐ deep |
| Shell scripting | `shell-scripting` | 3 | 1 | 1 | 5 | ⭐ deep |
| Concurrency | `concurrency` | 1 | 3 | 1 | 5 | ⭐ deep |
| Topological sort | `topological-sort` | 2 | 2 | 1 | 3 | ⭐ deep |
| Union-find | `union-find` | 1 | 4 | 1 | 3 | ⭐ deep |
| Shortest paths and spanning trees | `shortest-paths-and-spanning-trees` | 1 | 3 | 1 | 4 | ⭐ deep |
| Network flow and matching | `network-flow-and-matching` | 1 | 2 | 2 | 5 | ⭐ deep |
| Graph structure (components, bridges, cycles) | `graph-structure` | 1 | 3 | 2 | 5 | ⭐ deep |
| Segment trees and Fenwick trees | `segment-trees-and-fenwick-trees` | 2 | 2 | 1 | 2 | ⭐ deep |
| Tries | `tries` | 2 | 2 | 1 | 2 | ⭐ deep |
| String matching and rolling hashes | `string-matching-and-rolling-hashes` | 2 | 4 | 2 | 4 | ⭐ deep |
| Stacks and monotonic stacks | `stacks-and-monotonic-stacks` | 3 | 2 | 2 | 4 | ⭐ deep |
| Queues and ring buffers | `queues-and-ring-buffers` | 4 | 4 | 2 | 8 | ⭐ deep |
| Heaps and priority queues | `heaps-and-priority-queues` | 2 | 7 | 3 | 8 | ⭐ deep |
| Binary search trees and balanced trees | `binary-search-trees-and-balanced-trees` | 3 | 2 | 1 | 3 | ⭐ deep |
| Linked lists and fast/slow pointers | `linked-lists-and-fast-slow-pointers` | 2 | 2 | 2 | 2 | ⭐ deep |
| Designing data structures | `designing-data-structures` | 5 | 5 | 2 | 9 | ⭐ deep |
| Game theory | `game-theory` | 2 | 2 | 1 | 5 | ⭐ deep |
| Backtracking | `backtracking` | 3 | 2 | 1 | 3 | ⭐ deep |
| Dynamic programming | `dynamic-programming` | 4 | 10 | 5 | 16 | ⭐ deep |
| Sliding window | `sliding-window` | 3 | 3 | 2 | 5 | ⭐ deep |
| Prefix sums | `prefix-sums` | 5 | 2 | 3 | 7 | ⭐ deep |
| Two pointers | `two-pointers` | 4 | 2 | 1 | 5 | ⭐ deep |
| Binary search | `binary-search` | 2 | 3 | 2 | 2 | ⭐ deep |
| Intervals | `intervals` | 2 | 2 | 1 | 2 | ⭐ deep |
| Trees and tree traversal | `trees-and-tree-traversal` | 2 | 5 | 1 | 4 | ⭐ deep |
| Graphs: BFS and DFS | `graphs-bfs-and-dfs` | 2 | 5 | 3 | 9 | ⭐ deep |
| Divide and conquer | `divide-and-conquer` | 2 | 2 | 1 | 3 | ⭐ deep |
| Greedy algorithms | `greedy-algorithms` | 2 | 4 | 1 | 4 | ⭐ deep |
| Bit manipulation | `bit-manipulation` | 9 | 11 | 1 | 18 | ⭐ deep |
| Number theory | `number-theory` | 4 | 5 | 1 | 8 | ⭐ deep |
| Combinatorics and probability | `combinatorics-and-probability` | 2 | 2 | 1 | 5 | ⭐ deep |
| Math and geometry | `math-and-geometry` | 9 | 4 | 1 | 12 | ⭐ deep |
| Sorting | `sorting` | 4 | 9 | 6 | 17 | ⭐ deep |
| Matrices and grids | `matrix-and-grids` | 2 | 6 | 4 | 10 | ⭐ deep |
| Simulation | `simulation` | 7 | 12 | 2 | 21 | ⭐ deep |
| State machines and parsing | `state-machines-and-parsing` | 5 | 5 | 1 | 8 | ⭐ deep |
| Arrays and hashing | `arrays-and-hashing` | 11 | 10 | 5 | 23 | ⭐ deep |
| Data wrangling (data frames) | `data-wrangling` | 2 | 2 | 1 | 5 | ⭐ deep |
| Functions, closures and objects | `functions-and-closures` | 1 | 6 | 1 | 8 | ⭐ deep |
| Complexity and Big O | `complexity-and-big-o` | 0 | 0 | 0 | 0 | 📘 course, not runnable |
| System design | `system-design` | 0 | 0 | 0 | 0 | 📘 course, not runnable |
| Distributed systems | `distributed-systems` | 0 | 0 | 0 | 0 | 📘 course, not runnable |
| Operational excellence | `operational-excellence` | 0 | 0 | 0 | 0 | 📘 course, not runnable |
| Behavioural interviews | `behavioural-interviews` | 0 | 0 | 0 | 0 | 📘 course, not runnable |
<!-- /coverage:skills -->

## 5 · draft items (the problems we serve)

<!-- coverage:items -->
269 items in 12 batches (v1 ✅ owner · v10 ✅ agent · v11 ✅ agent · v12 ✅ agent · v2 ✅ agent · v3 ✅ agent · v4 ✅ agent · v5 ✅ agent · v6 ✅ agent · v7 ✅ agent · v8 ✅ agent · v9 ✅ agent); 56 v1 items superseded by their scenario rewrite (listed, not served in the list).

| # | draft id | Concepts | Diff | Primary reference | Covers | Format | Batch |
|---|---|---|---|---|---|---|---|
| 1 | `pair-sum-target` → `two-receipts-one-refund` | `arrays-and-hashing` | easy | `two-sum` | 1 | v1 statement | v1 ✅ |
| 2 | `group-anagrams` → `same-letters-same-bin` | `arrays-and-hashing` | medium | `group-anagrams` | 1 | v1 statement | v1 ✅ |
| 3 | `reads-the-same` → `license-plate-mirror` | `two-pointers` | easy | `valid-palindrome` | 1 | v1 statement | v1 ✅ |
| 4 | `biggest-tank` → `two-walls-most-water` | `two-pointers` | medium | `container-with-most-water` | 1 | v1 statement | v1 ✅ |
| 5 | `best-day-to-sell` → `buy-low-sell-later` | `sliding-window` | easy | `best-time-to-buy-and-sell-stock` | 1 | v1 statement | v1 ✅ |
| 6 | `longest-unique-run` → `longest-run-without-repeats` | `sliding-window` | medium | `longest-substring-without-repeating-characters` | 1 | v1 statement | v1 ✅ |
| 7 | `balanced-brackets` → `brackets-that-close` | `stacks-and-monotonic-stacks` | easy | `valid-parentheses` | 1 | v1 statement | v1 ✅ |
| 8 | `warmer-days` → `days-until-warmer` | `stacks-and-monotonic-stacks` | medium | `daily-temperatures` | 1 | v1 statement | v1 ✅ |
| 9 | `ticket-line` → `the-ticket-counter` | `queues-and-ring-buffers` | easy | `time-needed-to-buy-tickets` | 1 | v1 statement | v1 ✅ |
| 10 | `ring-buffer` → `the-fixed-size-sensor-buffer` | `queues-and-ring-buffers` | medium | `design-circular-queue` | 1 | v1 statement | v1 ✅ |
| 11 | `range-totals` → `totals-between-two-dates` | `prefix-sums` | easy | `range-sum-query-immutable` | 1 | v1 statement | v1 ✅ |
| 12 | `runs-adding-to-k` → `stretches-that-hit-the-target` | `prefix-sums` | medium | `subarray-sum-equals-k` | 1 | v1 statement | v1 ✅ |
| 13 | `turn-a-chain-around` → `play-the-chain-backwards` | `linked-lists-and-fast-slow-pointers` | easy | `reverse-linked-list` | 1 | v1 statement | v1 ✅ |
| 14 | `drop-from-the-end` → `remove-the-nth-from-last` | `linked-lists-and-fast-slow-pointers` | medium | `remove-nth-node-from-end-of-list` | 1 | v1 statement | v1 ✅ |
| 15 | `find-in-sorted` → `find-the-booking` | `binary-search` | easy | `binary-search` | 1 | v1 statement | v1 ✅ |
| 16 | `smallest-after-a-turn` → `the-rotated-schedule` | `binary-search` | medium | `find-minimum-in-rotated-sorted-array` | 1 | v1 statement | v1 ✅ |
| 17 | `squares-in-order` → `square-the-readings` | `sorting` | easy | `squares-of-a-sorted-array` | 1 | v1 statement | v1 ✅ |
| 18 | `kth-largest` → `the-kth-best-score` | `sorting` | medium | `kth-largest-element-in-an-array` | 1 | v1 statement | v1 ✅ |
| 19 | `no-clashes` → `can-one-person-attend` | `intervals` | easy | `meeting-rooms` | 1 | v1 statement | v1 ✅ |
| 20 | `merge-overlaps` → `merge-the-busy-times` | `intervals` | medium | `merge-intervals` | 1 | v1 statement | v1 ✅ |
| 21 | `the-odd-one-out` → `the-unpaired-sock` | `bit-manipulation` | easy | `single-number` | 1 | v1 statement | v1 ✅ |
| 22 | `the-one-not-in-three` → `the-odd-one-in-threes` | `bit-manipulation` | medium | `single-number-ii` | 1 | v1 statement | v1 ✅ |
| 23 | `how-deep` → `how-deep-the-chart-goes` | `trees-and-tree-traversal` | easy | `maximum-depth-of-binary-tree` | 1 | v1 statement | v1 ✅ |
| 24 | `level-by-level` → `the-chart-row-by-row` | `trees-and-tree-traversal` | medium | `binary-tree-level-order-traversal` | 1 | v1 statement | v1 ✅ |
| 25 | `bst-range-total` → `rent-between-two-numbers` | `binary-search-trees-and-balanced-trees` | easy | `range-sum-of-bst` | 1 | v1 statement | v1 ✅ |
| 26 | `is-a-search-tree` → `is-the-index-in-order` | `binary-search-trees-and-balanced-trees` | medium | `validate-binary-search-tree` | 1 | v1 statement | v1 ✅ |
| 27 | `smash-the-stones` → `the-last-block-standing` | `heaps-and-priority-queues` | easy | `last-stone-weight` | 1 | v1 statement | v1 ✅ |
| 28 | `nearest-points` → `the-nearest-shops` | `heaps-and-priority-queues` | medium | `k-closest-points-to-origin` | 1 | v1 statement | v1 ✅ |
| 29 | `shared-start` → `the-shared-start` | `tries` | easy | `longest-common-prefix` | 1 | v1 statement | v1 ✅ |
| 30 | `word-tree` → `names-starting-with` | `tries` | medium | `implement-trie-prefix-tree` | 1 | v1 statement | v1 ✅ |
| 31 | `running-totals` → `the-running-total` | `segment-trees-and-fenwick-trees` | easy | `running-sum-of-1d-array` | 1 | v1 statement | v1 ✅ |
| 32 | `changing-range-totals` → `totals-that-keep-changing` | `segment-trees-and-fenwick-trees` | medium | `range-sum-query-mutable` | 1 | v1 statement | v1 ✅ |
| 33 | `root-to-leaf-paths` → `every-route-down-the-chart` | `backtracking` | easy | `binary-tree-paths` | 1 | v1 statement | v1 ✅ |
| 34 | `every-subset` → `every-combination-of-toppings` | `backtracking` | medium | `subsets` | 1 | v1 statement | v1 ✅ |
| 35 | `the-majority` → `the-winning-vote` | `divide-and-conquer` | easy | `majority-element` | 1 | v1 statement | v1 ✅ |
| 36 | `raise-to-a-power` → `compound-growth` | `divide-and-conquer` | medium | `powx-n` | 1 | v1 statement | v1 ✅ |
| 37 | `fill-a-region` → `paint-bucket` | `graphs-bfs-and-dfs` | easy | `flood-fill` | 1 | v1 statement | v1 ✅ |
| 38 | `count-the-islands` → `dry-land-after-the-flood` | `graphs-bfs-and-dfs` | medium | `number-of-islands` | 1 | v1 statement | v1 ✅ |
| 39 | `the-trusted-one` → `who-everyone-trusts` | `topological-sort` | easy | `find-the-town-judge` | 1 | v1 statement | v1 ✅ |
| 40 | `course-order` → `deploy-order` | `topological-sort` | medium | `course-schedule-ii` | 1 | v1 statement | v1 ✅ |
| 41 | `is-there-a-path` → `in-the-same-group` | `union-find` | easy | `find-if-path-exists-in-graph` | 1 | v1 statement | v1 ✅ |
| 42 | `the-extra-edge` → `the-extra-cable` | `union-find` | medium | `redundant-connection` | 1 | v1 statement | v1 ✅ |
| 43 | `signal-delay` → `cheapest-delivery` | `shortest-paths-and-spanning-trees` | medium | `network-delay-time` | 1 | v1 statement | v1 ✅ |
| 44 | `cheapest-wiring` → `wire-up-the-stalls` | `shortest-paths-and-spanning-trees` | medium | `min-cost-to-connect-all-points` | 1 | v1 statement | v1 ✅ |
| 45 | `one-or-two-steps` → `ways-up-the-stairs` | `dynamic-programming` | easy | `climbing-stairs` | 1 | v1 statement | v1 ✅ |
| 46 | `make-change` → `fewest-coins-for-change` | `dynamic-programming` | medium | `coin-change` | 1 | v1 statement | v1 ✅ |
| 47 | `hand-out-snacks` → `snacks-for-the-kids` | `greedy-algorithms` | easy | `assign-cookies` | 1 | v1 statement | v1 ✅ |
| 48 | `best-run-total` → `the-best-stretch-of-results` | `greedy-algorithms` | medium | `maximum-subarray` | 1 | v1 statement | v1 ✅ |
| 49 | `first-match` → `find-the-phrase` | `string-matching-and-rolling-hashes` | easy | `find-the-index-of-the-first-occurrence-in-a-string` | 1 | v1 statement | v1 ✅ |
| 50 | `repeated-ten-letters` → `repeated-gene-fragments` | `string-matching-and-rolling-hashes` | medium | `repeated-dna-sequences` | 1 | v1 statement | v1 ✅ |
| 51 | `back-where-you-started` → `back-to-the-dock` | `state-machines-and-parsing` | easy | `robot-return-to-origin` | 1 | v1 statement | v1 ✅ |
| 52 | `read-a-number` → `read-the-quantity-field` | `state-machines-and-parsing` | medium | `string-to-integer-atoi` | 1 | v1 statement | v1 ✅ |
| 53 | `happy-numbers` → `the-digit-square-game` | `math-and-geometry` | easy | `happy-number` | 1 | v1 statement | v1 ✅ |
| 54 | `spiral-read` → `spiral-label-printer` | `math-and-geometry` | medium | `spiral-matrix` | 1 | v1 statement | v1 ✅ |
| 55 | `a-set-of-your-own` → `the-badge-register` | `designing-data-structures` | easy | `design-hashset` | 1 | v1 statement | v1 ✅ |
| 56 | `least-recently-used` → `the-photo-thumbnail-cache` | `designing-data-structures` | medium | `lru-cache` | 1 | v1 statement | v1 ✅ |
| 219 | `busiest-visitors-each-hour` | `shell-scripting` `sorting` `arrays-and-hashing` | hard | `word-frequency` | 2 | scenario | v10 ✅ |
| 220 | `revenue-with-running-totals` | `data-wrangling` `prefix-sums` `sorting` | hard | `reshape-data-pivot` | 3 | scenario | v10 ✅ |
| 221 | `the-raffle-ticket-tally` | `functions-and-closures` `designing-data-structures` | easy | `counter-ii` | 3 | scenario | v10 ✅ |
| 222 | `wait-for-the-pause` | `functions-and-closures` `simulation` | hard | `debounce` | 5 | scenario | v10 ✅ |
| 223 | `how-many-separate-networks` | `union-find` `graph-structure` | medium | `number-of-connected-components-in-an-undirected-graph` | 3 | scenario | v10 ✅ |
| 224 | `is-it-one-clean-tree` | `graph-structure` `union-find` | medium | `graph-valid-tree` | 2 | scenario | v10 ✅ |
| 225 | `cheapest-trip-with-few-changes` | `shortest-paths-and-spanning-trees` `dynamic-programming` | medium | `cheapest-flights-within-k-stops` | 2 | scenario | v10 ✅ |
| 226 | `most-applicants-placed` | `network-flow-and-matching` `graphs-bfs-and-dfs` | medium | `maximum-number-of-accepted-invitations` | 2 | scenario | v10 ✅ |
| 227 | `fewest-cables-to-cut` | `network-flow-and-matching` `graph-structure` | hard | `critical-connections-in-a-network` | 2 | scenario | v10 ✅ |
| 228 | `split-into-catalogue-words` | `tries` `dynamic-programming` | medium | `word-break` | 3 | scenario | v10 ✅ |
| 229 | `longest-repeated-passage` | `string-matching-and-rolling-hashes` `binary-search` | hard | `longest-duplicate-substring` | 2 | scenario | v10 ✅ |
| 230 | `either-end-of-the-row` | `game-theory` `dynamic-programming` | medium | `predict-the-winner` | 2 | scenario | v10 ✅ |
| 231 | `piles-of-matches` | `game-theory` `bit-manipulation` | easy | `nim-game` | 2 | scenario | v10 ✅ |
| 232 | `the-repeating-decimal` | `number-theory` `math-and-geometry` `arrays-and-hashing` | medium | `fraction-to-recurring-decimal` | 2 | scenario | v10 ✅ |
| 233 | `routes-through-the-grid-city` | `combinatorics-and-probability` `dynamic-programming` | easy | `unique-paths` | 2 | scenario | v10 ✅ |
| 234 | `ways-to-nest-brackets` | `combinatorics-and-probability` `dynamic-programming` | medium | `unique-binary-search-trees` | 2 | scenario | v10 ✅ |
| 235 | `philosophers-and-forks` | `concurrency` `designing-data-structures` | medium | `the-dining-philosophers` | 1 | scenario | v10 ✅ |
| 236 | `wait-until-the-team-is-here` | `concurrency` `queues-and-ring-buffers` | medium | `building-h2o` | 2 | scenario | v10 ✅ |
| 237 | `the-last-few-errors` | `shell-scripting` `queues-and-ring-buffers` | easy | `tenth-line` | 2 | scenario | v11 ✅ |
| 238 | `months-across-to-rows` | `data-wrangling` `matrix-and-grids` | medium | `reshape-data-melt` | 2 | scenario | v11 ✅ |
| 239 | `stack-the-exports-then-label` | `data-wrangling` `sql-and-databases` | easy | `reshape-data-concatenate` | 3 | scenario | v11 ✅ |
| 240 | `the-sensor-byte-that-went-negative` | `bit-manipulation` `math-and-geometry` | easy | `convert-a-number-to-hexadecimal` | 2 | scenario | v12 ✅ |
| 241 | `the-euro-sign-on-the-wire` | `bit-manipulation` `state-machines-and-parsing` | medium | `utf-8-validation` | 2 | scenario | v12 ✅ |
| 242 | `the-eight-bit-adder-on-the-breadboard` | `bit-manipulation` `simulation` | easy | `add-binary` | 2 | scenario | v12 ✅ |
| 243 | `the-flipped-bit-in-the-memory-word` | `bit-manipulation` `number-theory` | medium | `hamming-distance` | 2 | scenario | v12 ✅ |
| 244 | `the-cache-that-forgets-by-address` | `simulation` `bit-manipulation` | medium | `design-hashmap` | 1 | scenario | v12 ✅ |
| 245 | `the-chip-built-from-nand` | `simulation` `bit-manipulation` | easy | `evaluate-boolean-binary-tree` | 2 | scenario | v12 ✅ |
| 246 | `the-router-picks-the-longest-prefix` | `bit-manipulation` `state-machines-and-parsing` | medium | `ip-to-cidr` | 2 | scenario | v12 ✅ |
| 247 | `the-ip-header-checksum` | `bit-manipulation` `number-theory` | easy | `sum-of-two-integers` | 3 | scenario | v12 ✅ |
| 248 | `the-firewall-reads-its-rules-in-order` | `simulation` `bit-manipulation` `state-machines-and-parsing` | medium | `validate-ip-address` | 2 | scenario | v12 ✅ |
| 249 | `the-tone-that-folds-back` | `math-and-geometry` `number-theory` | easy | `angle-between-hands-of-a-clock` | 1 | scenario | v12 ✅ |
| 250 | `smoothing-the-sensor-readings` | `prefix-sums` `queues-and-ring-buffers` `arrays-and-hashing` | easy | `moving-average-from-data-stream` | 2 | scenario | v12 ✅ |
| 251 | `the-crc-on-the-bus` | `bit-manipulation` `number-theory` | medium | `binary-prefix-divisible-by-5` | 2 | scenario | v12 ✅ |
| 252 | `the-toy-rsa-round-trip` | `number-theory` `bit-manipulation` | medium | `super-pow` | 2 | scenario | v12 ✅ |
| 253 | `the-repeating-key-xor-leak` | `bit-manipulation` `string-matching-and-rolling-hashes` | medium | `decode-xored-array` | 2 | scenario | v12 ✅ |
| 254 | `the-card-numbers-last-digit` | `math-and-geometry` `arrays-and-hashing` | easy | `alternating-digit-sum` | 2 | scenario | v12 ✅ |
| 255 | `the-journal-that-must-balance` | `arrays-and-hashing` `simulation` | easy | `optimal-account-balancing` | 2 | scenario | v12 ✅ |
| 256 | `the-first-broken-block` | `string-matching-and-rolling-hashes` `simulation` | medium | `find-substring-with-given-hash-value` | 1 | scenario | v12 ✅ |
| 257 | `the-retry-that-must-not-charge-twice` | `arrays-and-hashing` `designing-data-structures` | easy | `logger-rate-limiter` | 2 | scenario | v12 ✅ |
| 258 | `runs-of-pixels-in-a-scanline` | `two-pointers` `arrays-and-hashing` | easy | `string-compression` | 2 | scenario | v12 ✅ |
| 259 | `bits-for-the-best-prefix-code` | `greedy-algorithms` `heaps-and-priority-queues` `sorting` | medium | `minimum-cost-to-connect-sticks` | 2 | scenario | v12 ✅ |
| 260 | `bytes-into-email-safe-text` | `bit-manipulation` `state-machines-and-parsing` | easy | `encode-and-decode-strings` | 2 | scenario | v12 ✅ |
| 261 | `the-thermostat-that-learns-its-error` | `simulation` `prefix-sums` | easy | `find-the-highest-altitude` | 2 | scenario | v12 ✅ |
| 262 | `how-far-the-cutter-travels` | `math-and-geometry` `state-machines-and-parsing` | easy | `minimum-time-visiting-all-points` | 2 | scenario | v12 ✅ |
| 263 | `who-wins-the-can-bus` | `simulation` `bit-manipulation` `heaps-and-priority-queues` | medium | `merge-k-sorted-lists` | 2 | scenario | v12 ✅ |
| 264 | `shear-then-rotate-the-sprite` | `math-and-geometry` `matrix-and-grids` | easy | `sparse-matrix-multiplication` | 3 | scenario | v12 ✅ |
| 265 | `the-learning-rate-walk` | `math-and-geometry` `simulation` | easy | `sqrtx` | 1 | scenario | v12 ✅ |
| 266 | `label-by-the-nearest-neighbours` | `sorting` `math-and-geometry` `arrays-and-hashing` | medium | `find-k-closest-elements` | 3 | scenario | v12 ✅ |
| 267 | `one-row-of-attention` | `math-and-geometry` `arrays-and-hashing` | medium | `random-pick-with-weight` | 1 | scenario | v12 ✅ |
| 268 | `the-closest-passages` | `sorting` `math-and-geometry` | easy | `top-k-frequent-elements` | 2 | scenario | v12 ✅ |
| 269 | `values-along-the-corridor` | `dynamic-programming` `simulation` | medium | `number-of-ways-to-stay-in-the-same-place-after-some-steps` | 2 | scenario | v12 ✅ |
| 57 | `worst-delay-each-hour` | `queues-and-ring-buffers` `sliding-window` | hard | `sliding-window-maximum` | 3 | scenario | v2 ✅ |
| 58 | `warehouse-robot` | `graphs-bfs-and-dfs` `matrix-and-grids` | medium | `shortest-path-in-binary-matrix` | 5 | scenario | v2 ✅ |
| 59 | `dry-land-after-the-flood` | `graphs-bfs-and-dfs` `matrix-and-grids` | medium | `number-of-islands` | 6 | scenario | v2 ✅ |
| 60 | `deploy-order` | `topological-sort` | medium | `course-schedule-ii` | 5 | scenario | v2 ✅ |
| 61 | `cheapest-delivery` | `shortest-paths-and-spanning-trees` `heaps-and-priority-queues` | medium | `network-delay-time` | 5 | scenario | v2 ✅ |
| 62 | `fewest-coins-for-change` | `dynamic-programming` | medium | `coin-change` | 5 | scenario | v2 ✅ |
| 63 | `did-you-mean` | `dynamic-programming` `string-matching-and-rolling-hashes` | hard | `edit-distance` | 5 | scenario | v2 ✅ |
| 64 | `water-on-the-roofs` | `two-pointers` `stacks-and-monotonic-stacks` `prefix-sums` | hard | `trapping-rain-water` | 3 | scenario | v2 ✅ |
| 65 | `rooms-for-the-day` | `intervals` `heaps-and-priority-queues` `sorting` | medium | `meeting-rooms-ii` | 5 | scenario | v2 ✅ |
| 66 | `top-searches-today` | `heaps-and-priority-queues` `arrays-and-hashing` `sorting` | medium | `top-k-frequent-words` | 4 | scenario | v2 ✅ |
| 67 | `names-starting-with` | `tries` | medium | `implement-trie-prefix-tree` | 5 | scenario | v2 ✅ |
| 68 | `biggest-square-tiles` | `number-theory` | easy | `find-greatest-common-divisor-of-array` | 5 | scenario | v2 ✅ |
| 69 | `routes-around-roadworks` | `dynamic-programming` `combinatorics-and-probability` `matrix-and-grids` | medium | `unique-paths-ii` | 5 | scenario | v2 ✅ |
| 70 | `last-token-wins` | `game-theory` `dynamic-programming` | medium | `nim-game` | 5 | scenario | v2 ✅ |
| 71 | `replay-the-ledger` | `simulation` `state-machines-and-parsing` | medium | `simple-bank-system` | 5 | scenario | v2 ✅ |
| 72 | `spiral-label-printer` | `matrix-and-grids` | medium | `spiral-matrix` | 5 | scenario | v2 ✅ |
| 73 | `cables-you-cant-lose` | `graph-structure` `graphs-bfs-and-dfs` | hard | `critical-connections-in-a-network` | 3 | scenario | v2 ✅ |
| 74 | `placing-the-interns` | `network-flow-and-matching` `graphs-bfs-and-dfs` | hard | `maximum-number-of-accepted-invitations` | 4 | scenario | v2 ✅ |
| 75 | `one-customer-many-records` | `union-find` | medium | `accounts-merge` | 4 | scenario | v3 ✅ |
| 76 | `cheaper-later` | `segment-trees-and-fenwick-trees` | hard | `count-of-smaller-numbers-after-self` | 2 | scenario | v3 ✅ |
| 77 | `kth-lowest-ticket` | `binary-search-trees-and-balanced-trees` `trees-and-tree-traversal` | medium | `kth-smallest-element-in-a-bst` | 2 | scenario | v3 ✅ |
| 78 | `both-ends-playlist` | `linked-lists-and-fast-slow-pointers` | medium | `reorder-list` | 3 | scenario | v3 ✅ |
| 79 | `settings-as-of` | `designing-data-structures` `binary-search` | medium | `time-based-key-value-store` | 2 | scenario | v3 ✅ |
| 80 | `spend-it-exactly` | `backtracking` | medium | `combination-sum` | 1 | scenario | v3 ✅ |
| 81 | `slowest-rate-that-makes-it` | `binary-search` | medium | `koko-eating-bananas` | 4 | scenario | v3 ✅ |
| 82 | `longest-handoff-chain` | `trees-and-tree-traversal` | medium | `diameter-of-binary-tree` | 1 | scenario | v3 ✅ |
| 83 | `surprising-pairs` | `divide-and-conquer` `sorting` | hard | `reverse-pairs` | 2 | scenario | v3 ✅ |
| 84 | `where-to-start-the-loop` | `greedy-algorithms` `prefix-sums` | medium | `gas-station` | 1 | scenario | v3 ✅ |
| 85 | `switches-to-flip` | `bit-manipulation` | easy | `minimum-bit-flips-to-convert-number` | 3 | scenario | v3 ✅ |
| 86 | `stakes-on-one-line` | `math-and-geometry` `number-theory` | hard | `max-points-on-a-line` | 1 | scenario | v3 ✅ |
| 87 | `first-badge-seen-twice` | `arrays-and-hashing` | easy | `contains-duplicate` | 2 | scenario | v4 ✅ |
| 88 | `merge-two-rosters` | `two-pointers` `sorting` | easy | `merge-sorted-array` | 2 | scenario | v4 ✅ |
| 89 | `best-run-of-days` | `sliding-window` | easy | `maximum-average-subarray-i` | 2 | scenario | v4 ✅ |
| 90 | `balance-point` | `prefix-sums` | easy | `find-pivot-index` | 3 | scenario | v4 ✅ |
| 91 | `typed-with-backspaces` | `stacks-and-monotonic-stacks` | easy | `backspace-string-compare` | 3 | scenario | v4 ✅ |
| 92 | `calls-in-the-last-three-seconds` | `queues-and-ring-buffers` `sliding-window` | easy | `number-of-recent-calls` | 2 | scenario | v4 ✅ |
| 93 | `kth-loudest-so-far` | `heaps-and-priority-queues` | easy | `kth-largest-element-in-a-stream` | 1 | scenario | v4 ✅ |
| 94 | `how-many-start-with` | `tries` | easy | `counting-words-with-a-given-prefix` | 3 | scenario | v4 ✅ |
| 95 | `merge-two-queues-of-orders` | `linked-lists-and-fast-slow-pointers` `two-pointers` | easy | `merge-two-sorted-lists` | 1 | scenario | v4 ✅ |
| 96 | `mirror-the-chart` | `trees-and-tree-traversal` | easy | `invert-binary-tree` | 3 | scenario | v4 ✅ |
| 97 | `nearest-locker-number` | `binary-search-trees-and-balanced-trees` | easy | `closest-binary-search-tree-value` | 2 | scenario | v4 ✅ |
| 98 | `first-broken-build` | `binary-search` | easy | `first-bad-version` | 3 | scenario | v4 ✅ |
| 99 | `change-at-the-stall` | `greedy-algorithms` `simulation` | easy | `lemonade-change` | 1 | scenario | v4 ✅ |
| 100 | `seat-ranges-on-the-ticket` | `intervals` | easy | `summary-ranges` | 2 | scenario | v4 ✅ |
| 101 | `both-diagonals` | `matrix-and-grids` | easy | `matrix-diagonal-sum` | 3 | scenario | v4 ✅ |
| 102 | `cheapest-way-up` | `dynamic-programming` | easy | `min-cost-climbing-stairs` | 3 | scenario | v4 ✅ |
| 103 | `spreadsheet-column-number` | `math-and-geometry` | easy | `excel-sheet-column-number` | 2 | scenario | v4 ✅ |
| 104 | `the-scorekeepers-sheet` | `simulation` `stacks-and-monotonic-stacks` | easy | `baseball-game` | 2 | scenario | v4 ✅ |
| 105 | `row-of-the-number-triangle` | `combinatorics-and-probability` `dynamic-programming` | easy | `pascals-triangle-ii` | 2 | scenario | v4 ✅ |
| 106 | `the-number-game` | `game-theory` `number-theory` | easy | `divisor-game` | 2 | scenario | v4 ✅ |
| 107 | `carts-on-one-track` | `stacks-and-monotonic-stacks` `simulation` | medium | `asteroid-collision` | 2 | scenario | v5 ✅ |
| 108 | `the-council-vote` | `queues-and-ring-buffers` `greedy-algorithms` `simulation` | medium | `dota2-senate` | 2 | scenario | v5 ✅ |
| 109 | `longest-run-after-repaints` | `sliding-window` `arrays-and-hashing` | medium | `longest-repeating-character-replacement` | 3 | scenario | v5 ✅ |
| 110 | `three-that-cancel-out` | `two-pointers` `sorting` | medium | `3sum` | 4 | scenario | v5 ✅ |
| 111 | `two-names-no-shared-letter` | `bit-manipulation` `arrays-and-hashing` | medium | `maximum-product-of-word-lengths` | 2 | scenario | v5 ✅ |
| 112 | `prime-locker-codes` | `number-theory` | medium | `count-primes` | 3 | scenario | v5 ✅ |
| 113 | `multiply-on-paper` | `math-and-geometry` `simulation` | medium | `multiply-strings` | 3 | scenario | v5 ✅ |
| 114 | `every-way-to-bracket` | `divide-and-conquer` `dynamic-programming` | medium | `different-ways-to-add-parentheses` | 2 | scenario | v5 ✅ |
| 115 | `rooms-you-can-leave` | `graph-structure` `graphs-bfs-and-dfs` `topological-sort` | medium | `find-eventual-safe-states` | 2 | scenario | v5 ✅ |
| 116 | `most-recent-tools-first` | `segment-trees-and-fenwick-trees` `simulation` | medium | `queries-on-a-permutation-with-key` | 2 | scenario | v5 ✅ |
| 117 | `same-ring-different-start` | `string-matching-and-rolling-hashes` | easy | `rotate-string` | 2 | scenario | v5 ✅ |
| 118 | `words-on-the-letter-grid` | `tries` `backtracking` `matrix-and-grids` | hard | `word-search-ii` | 2 | scenario | v5 ✅ |
| 119 | `running-middle-reading` | `heaps-and-priority-queues` | hard | `find-median-from-data-stream` | 2 | scenario | v5 ✅ |
| 120 | `near-duplicate-readings` | `binary-search-trees-and-balanced-trees` `sliding-window` `arrays-and-hashing` | hard | `contains-duplicate-iii` | 2 | scenario | v5 ✅ |
| 121 | `reverse-in-batches` | `linked-lists-and-fast-slow-pointers` | hard | `reverse-nodes-in-k-group` | 3 | scenario | v5 ✅ |
| 122 | `take-one-two-or-three` | `game-theory` `dynamic-programming` | hard | `stone-game-iii` | 4 | scenario | v5 ✅ |
| 123 | `middle-of-two-sorted-logs` | `binary-search` | hard | `median-of-two-sorted-arrays` | 2 | scenario | v5 ✅ |
| 124 | `tightest-shift-for-each-call` | `intervals` `heaps-and-priority-queues` `sorting` | hard | `minimum-interval-to-include-each-query` | 2 | scenario | v5 ✅ |
| 125 | `best-chain-of-profits` | `trees-and-tree-traversal` `dynamic-programming` | hard | `binary-tree-maximum-path-sum` | 3 | scenario | v5 ✅ |
| 126 | `sweets-for-the-class` | `greedy-algorithms` | hard | `candy` | 1 | scenario | v5 ✅ |
| 127 | `line-ups-with-k-swaps-out-of-order` | `combinatorics-and-probability` `dynamic-programming` `prefix-sums` | hard | `k-inverse-pairs-array` | 2 | scenario | v5 ✅ |
| 128 | `largest-clear-patch` | `matrix-and-grids` `stacks-and-monotonic-stacks` | hard | `maximal-rectangle` | 3 | scenario | v5 ✅ |
| 129 | `set-the-type` | `simulation` `state-machines-and-parsing` | hard | `text-justification` | 2 | scenario | v5 ✅ |
| 130 | `smallest-free-ticket-number` | `arrays-and-hashing` `sorting` | hard | `first-missing-positive` | 3 | scenario | v5 ✅ |
| 131 | `where-the-trip-ends` | `topological-sort` `arrays-and-hashing` | easy | `destination-city` | 2 | scenario | v6 ✅ |
| 132 | `in-the-same-group` | `union-find` | easy | `find-if-path-exists-in-graph` | 2 | scenario | v6 ✅ |
| 133 | `fewest-hops-between-stations` | `shortest-paths-and-spanning-trees` `graphs-bfs-and-dfs` | easy | `open-the-lock` | 2 | scenario | v6 ✅ |
| 134 | `can-everyone-get-a-shift` | `network-flow-and-matching` `backtracking` | easy | `maximum-number-of-accepted-invitations` | 1 | scenario | v6 ✅ |
| 135 | `the-hub-airport` | `graph-structure` | easy | `find-center-of-star-graph` | 2 | scenario | v6 ✅ |
| 136 | `how-many-scored-lower` | `segment-trees-and-fenwick-trees` `prefix-sums` | easy | `how-many-numbers-are-smaller-than-the-current-number` | 2 | scenario | v6 ✅ |
| 137 | `car-park-barrier` | `designing-data-structures` | easy | `design-parking-system` | 2 | scenario | v6 ✅ |
| 138 | `times-on-the-led-clock` | `backtracking` `bit-manipulation` | easy | `binary-watch` | 3 | scenario | v6 ✅ |
| 139 | `balance-the-sorted-list` | `divide-and-conquer` `binary-search-trees-and-balanced-trees` | easy | `convert-sorted-array-to-binary-search-tree` | 2 | scenario | v6 ✅ |
| 140 | `capitals-done-right` | `state-machines-and-parsing` | easy | `detect-capital` | 3 | scenario | v6 ✅ |
| 141 | `most-water-through-the-pipes` | `network-flow-and-matching` `graphs-bfs-and-dfs` | medium | `maximum-number-of-accepted-invitations` | 1 | scenario | v6 ✅ |
| 142 | `repeat-the-pattern` | `string-matching-and-rolling-hashes` | medium | `repeated-string-match` | 3 | scenario | v6 ✅ |
| 143 | `an-unknown-alphabet` | `topological-sort` `graphs-bfs-and-dfs` | hard | `alien-dictionary` | 3 | scenario | v6 ✅ |
| 144 | `islands-as-the-tide-drops` | `union-find` `matrix-and-grids` | hard | `number-of-islands-ii` | 3 | scenario | v6 ✅ |
| 145 | `wading-across-at-low-water` | `shortest-paths-and-spanning-trees` `heaps-and-priority-queues` `matrix-and-grids` | hard | `swim-in-rising-water` | 3 | scenario | v6 ✅ |
| 146 | `cache-that-keeps-the-favourites` | `designing-data-structures` `arrays-and-hashing` `linked-lists-and-fast-slow-pointers` | hard | `lfu-cache` | 3 | scenario | v6 ✅ |
| 147 | `smallest-team-for-the-job` | `bit-manipulation` `dynamic-programming` | hard | `smallest-sufficient-team` | 3 | scenario | v6 ✅ |
| 148 | `customers-who-never-bought` | `sql-and-databases` | easy | `customers-who-never-order` | 10 | scenario | v7 ✅ |
| 149 | `nth-highest-pay` | `sql-and-databases` `sorting` | medium | `nth-highest-salary` | 4 | scenario | v7 ✅ |
| 150 | `top-three-in-each-team` | `sql-and-databases` `sorting` `arrays-and-hashing` | hard | `department-top-three-salaries` | 5 | scenario | v7 ✅ |
| 151 | `three-in-a-row-on-the-log` | `sql-and-databases` `sliding-window` | medium | `consecutive-numbers` | 5 | scenario | v7 ✅ |
| 152 | `managers-with-big-teams` | `sql-and-databases` `arrays-and-hashing` | medium | `managers-with-at-least-5-direct-reports` | 6 | scenario | v7 ✅ |
| 153 | `one-row-per-email` | `sql-and-databases` `arrays-and-hashing` | easy | `delete-duplicate-emails` | 4 | scenario | v7 ✅ |
| 154 | `warmer-than-yesterday` | `sql-and-databases` | easy | `rising-temperature` | 3 | scenario | v7 ✅ |
| 155 | `swap-neighbouring-seats` | `sql-and-databases` `simulation` | medium | `exchange-seats` | 3 | scenario | v7 ✅ |
| 156 | `words-that-come-up-most` | `shell-scripting` `arrays-and-hashing` `sorting` | easy | `word-frequency` | 1 | scenario | v7 ✅ |
| 157 | `turn-the-table-sideways` | `shell-scripting` `matrix-and-grids` | medium | `transpose-file` | 1 | scenario | v7 ✅ |
| 158 | `lines-that-are-phone-numbers` | `shell-scripting` `state-machines-and-parsing` | easy | `valid-phone-numbers` | 2 | scenario | v7 ✅ |
| 159 | `clean-the-signup-export` | `data-wrangling` `arrays-and-hashing` | easy | `drop-duplicate-rows` | 12 | scenario | v7 ✅ |
| 160 | `cities-across-months-down` | `data-wrangling` `arrays-and-hashing` `sorting` | medium | `reshape-data-pivot` | 3 | scenario | v7 ✅ |
| 161 | `unpack-the-nested-boxes` | `functions-and-closures` `trees-and-tree-traversal` | medium | `flatten-deeply-nested-array` | 5 | scenario | v7 ✅ |
| 162 | `same-settings-file` | `functions-and-closures` `trees-and-tree-traversal` | medium | `json-deep-equal` | 11 | scenario | v7 ✅ |
| 163 | `merge-two-exports-by-id` | `functions-and-closures` `arrays-and-hashing` `sorting` | medium | `join-two-arrays-by-id` | 11 | scenario | v7 ✅ |
| 164 | `remember-the-answers` | `functions-and-closures` `dynamic-programming` `designing-data-structures` | medium | `memoize` | 21 | scenario | v7 ✅ |
| 165 | `cache-with-an-expiry` | `functions-and-closures` `designing-data-structures` | medium | `cache-with-time-limit` | 10 | scenario | v7 ✅ |
| 166 | `at-most-n-downloads-at-once` | `functions-and-closures` `heaps-and-priority-queues` `simulation` | medium | `promise-pool` | 7 | scenario | v7 ✅ |
| 167 | `stages-in-order` | `concurrency` `designing-data-structures` | easy | `print-in-order` | 5 | scenario | v8 ✅ |
| 168 | `two-and-one-make-water` | `concurrency` `queues-and-ring-buffers` | medium | `building-h2o` | 2 | scenario | v8 ✅ |
| 169 | `a-queue-that-makes-you-wait` | `concurrency` `queues-and-ring-buffers` `designing-data-structures` | hard | `design-bounded-blocking-queue` | 2 | scenario | v8 ✅ |
| 170 | `two-receipts-one-refund` | `arrays-and-hashing` | easy | `two-sum` | 4 | scenario | v9 ✅ |
| 171 | `same-letters-same-bin` | `arrays-and-hashing` | medium | `group-anagrams` | 3 | scenario | v9 ✅ |
| 172 | `license-plate-mirror` | `two-pointers` | easy | `valid-palindrome` | 3 | scenario | v9 ✅ |
| 173 | `two-walls-most-water` | `two-pointers` | medium | `container-with-most-water` | 2 | scenario | v9 ✅ |
| 174 | `buy-low-sell-later` | `sliding-window` | easy | `best-time-to-buy-and-sell-stock` | 2 | scenario | v9 ✅ |
| 175 | `longest-run-without-repeats` | `sliding-window` | medium | `longest-substring-without-repeating-characters` | 3 | scenario | v9 ✅ |
| 176 | `brackets-that-close` | `stacks-and-monotonic-stacks` | easy | `valid-parentheses` | 3 | scenario | v9 ✅ |
| 177 | `days-until-warmer` | `stacks-and-monotonic-stacks` | medium | `daily-temperatures` | 3 | scenario | v9 ✅ |
| 178 | `the-ticket-counter` | `queues-and-ring-buffers` | easy | `time-needed-to-buy-tickets` | 2 | scenario | v9 ✅ |
| 179 | `the-fixed-size-sensor-buffer` | `queues-and-ring-buffers` | medium | `design-circular-queue` | 2 | scenario | v9 ✅ |
| 180 | `totals-between-two-dates` | `prefix-sums` | easy | `range-sum-query-immutable` | 3 | scenario | v9 ✅ |
| 181 | `stretches-that-hit-the-target` | `prefix-sums` | medium | `subarray-sum-equals-k` | 3 | scenario | v9 ✅ |
| 182 | `play-the-chain-backwards` | `linked-lists-and-fast-slow-pointers` | easy | `reverse-linked-list` | 3 | scenario | v9 ✅ |
| 183 | `remove-the-nth-from-last` | `linked-lists-and-fast-slow-pointers` | medium | `remove-nth-node-from-end-of-list` | 3 | scenario | v9 ✅ |
| 184 | `find-the-booking` | `binary-search` | easy | `binary-search` | 3 | scenario | v9 ✅ |
| 185 | `the-rotated-schedule` | `binary-search` | medium | `find-minimum-in-rotated-sorted-array` | 3 | scenario | v9 ✅ |
| 186 | `square-the-readings` | `sorting` | easy | `squares-of-a-sorted-array` | 2 | scenario | v9 ✅ |
| 187 | `the-kth-best-score` | `sorting` | medium | `kth-largest-element-in-an-array` | 3 | scenario | v9 ✅ |
| 188 | `can-one-person-attend` | `intervals` | easy | `meeting-rooms` | 3 | scenario | v9 ✅ |
| 189 | `merge-the-busy-times` | `intervals` | medium | `merge-intervals` | 3 | scenario | v9 ✅ |
| 190 | `the-unpaired-sock` | `bit-manipulation` | easy | `single-number` | 3 | scenario | v9 ✅ |
| 191 | `the-odd-one-in-threes` | `bit-manipulation` | medium | `single-number-ii` | 2 | scenario | v9 ✅ |
| 192 | `how-deep-the-chart-goes` | `trees-and-tree-traversal` | easy | `maximum-depth-of-binary-tree` | 3 | scenario | v9 ✅ |
| 193 | `the-chart-row-by-row` | `trees-and-tree-traversal` | medium | `binary-tree-level-order-traversal` | 3 | scenario | v9 ✅ |
| 194 | `rent-between-two-numbers` | `binary-search-trees-and-balanced-trees` | easy | `range-sum-of-bst` | 3 | scenario | v9 ✅ |
| 195 | `is-the-index-in-order` | `binary-search-trees-and-balanced-trees` | medium | `validate-binary-search-tree` | 2 | scenario | v9 ✅ |
| 196 | `the-last-block-standing` | `heaps-and-priority-queues` | easy | `last-stone-weight` | 2 | scenario | v9 ✅ |
| 197 | `the-nearest-shops` | `heaps-and-priority-queues` | medium | `k-closest-points-to-origin` | 2 | scenario | v9 ✅ |
| 198 | `the-shared-start` | `tries` | easy | `longest-common-prefix` | 2 | scenario | v9 ✅ |
| 199 | `the-running-total` | `segment-trees-and-fenwick-trees` | easy | `running-sum-of-1d-array` | 2 | scenario | v9 ✅ |
| 200 | `totals-that-keep-changing` | `segment-trees-and-fenwick-trees` | medium | `range-sum-query-mutable` | 2 | scenario | v9 ✅ |
| 201 | `every-route-down-the-chart` | `backtracking` | easy | `binary-tree-paths` | 3 | scenario | v9 ✅ |
| 202 | `every-combination-of-toppings` | `backtracking` | medium | `subsets` | 3 | scenario | v9 ✅ |
| 203 | `the-winning-vote` | `divide-and-conquer` | easy | `majority-element` | 2 | scenario | v9 ✅ |
| 204 | `compound-growth` | `divide-and-conquer` | medium | `powx-n` | 2 | scenario | v9 ✅ |
| 205 | `paint-bucket` | `graphs-bfs-and-dfs` | easy | `flood-fill` | 3 | scenario | v9 ✅ |
| 206 | `who-everyone-trusts` | `topological-sort` | easy | `find-the-town-judge` | 2 | scenario | v9 ✅ |
| 207 | `the-extra-cable` | `union-find` | medium | `redundant-connection` | 2 | scenario | v9 ✅ |
| 208 | `wire-up-the-stalls` | `shortest-paths-and-spanning-trees` | medium | `min-cost-to-connect-all-points` | 2 | scenario | v9 ✅ |
| 209 | `ways-up-the-stairs` | `dynamic-programming` | easy | `climbing-stairs` | 3 | scenario | v9 ✅ |
| 210 | `snacks-for-the-kids` | `greedy-algorithms` | easy | `assign-cookies` | 2 | scenario | v9 ✅ |
| 211 | `the-best-stretch-of-results` | `greedy-algorithms` | medium | `maximum-subarray` | 3 | scenario | v9 ✅ |
| 212 | `find-the-phrase` | `string-matching-and-rolling-hashes` | easy | `find-the-index-of-the-first-occurrence-in-a-string` | 2 | scenario | v9 ✅ |
| 213 | `repeated-gene-fragments` | `string-matching-and-rolling-hashes` | medium | `repeated-dna-sequences` | 2 | scenario | v9 ✅ |
| 214 | `back-to-the-dock` | `state-machines-and-parsing` | easy | `robot-return-to-origin` | 2 | scenario | v9 ✅ |
| 215 | `read-the-quantity-field` | `state-machines-and-parsing` | medium | `string-to-integer-atoi` | 2 | scenario | v9 ✅ |
| 216 | `the-digit-square-game` | `math-and-geometry` | easy | `happy-number` | 2 | scenario | v9 ✅ |
| 217 | `the-badge-register` | `designing-data-structures` | easy | `design-hashset` | 2 | scenario | v9 ✅ |
| 218 | `the-photo-thumbnail-cache` | `designing-data-structures` | medium | `lru-cache` | 2 | scenario | v9 ✅ |
<!-- /coverage:items -->

## 6 · The full LeetCode reference set (the coverage checklist)

The LeetCode problems are the **reference list** that every concept and variant is covered — never served text (owner 12-01). Stored once: `content/playground/reference/leetcode-index.json` (title · slug · difficulty · topic tags · Premium flag · whether github.com/walkccc/LeetCode, MIT, has a reference solution). Regenerated by `node scripts/coverage/buildCoverage.mjs`.

<!-- coverage:reference -->
| Measure | Value |
|---|---|
| Reference problems in the snapshot | 4128 (fetched 2026-12-01; 792 Premium; 3563 with a walkccc reference) |
| Landed on a draft item | 4128 (100 %) |
| …named directly by an item's `covers` | 496 |
| …landed on a scenario-format item | 4128 (100 %) |
| Gaps (concept has no served item) | 0 —  |
| By difficulty (landed / total) | easy 979 / 979 · medium 2154 / 2154 · hard 995 / 995 |

Every reference problem, by concept: [`docs/coverage/leetcode-reference.md`](coverage/leetcode-reference.md); the machine map: `content/playground/reference/coverage.json`.
<!-- /coverage:reference -->

## 7 · Dedupe register

Check before adding any item or concept: (1) the concept id exists? use it. (2) a draft item on that concept at that difficulty already teaches the same idea the same way? → don't add; extend it or make it a combination. (3) the same LeetCode slug mapped to two concepts? → pick one primary, list the other as secondary.

| Date | What | Kind | Resolution |
|---|---|---|---|
| 12-01 | v1's 56 slugs | slug duplicates | none found (56 distinct) |
| 12-01 | `arrays-and-hashing` vs the DSA course's "Hashing" section | concept name vs section name | one concept id; the course section maps to it (§1) |
| 12-01 (47s) | v2 scenario rewrites on the same primary reference as a v1 item: `dry-land-after-the-flood` / `count-the-islands` (number-of-islands) · `deploy-order` / `course-order` (course-schedule-ii) · `cheapest-delivery` / `signal-delay` (network-delay-time) · `fewest-coins-for-change` / `make-change` (coin-change) · `names-starting-with` / `word-tree` (implement-trie-prefix-tree) · `spiral-label-printer` / `spiral-read` (spiral-matrix) | same idea, same way, two formats | the scenario item supersedes (`supersededBy` on the v1 item, set by buildProblems.mjs): the list shows one; the v1 address still opens and its progress is kept |
| 12-01 (47s) | LeetCode tags carrying several concepts (e.g. array + hash-table + dynamic-programming) | one problem, several concept ids | the registry's ORDER decides: most specific first (content/playground/concepts.json); an item's explicit `covers` overrides |

## 8 · Changelog

- **12-01** — created; seeded from problems-v1 (56 items, 28 concepts) and the DSA course outline; §6 waits for the reference snapshot (P4).
- **12-01 (47s P2)** — the fan-out course library: five new courses (system design 21 lessons · object-oriented design 10 · distributed systems 8 · operational excellence 8 · behavioural stories 5; 16 walkable, scenario first, a recap with where it is used and its foundations), the groups (SDE II / IC4 — the FAAMG superset tier + five tracks), §3c generated; all six courses agent-approved after checkCourses.
- **12-01 (47s P4)** — the reference snapshot stored (4,128 LeetCode problems, titles + tags only; walkccc/LeetCode marked where it has a reference solution, the owner's pointer); the registry moved to `content/playground/concepts.json` (38 concepts: +sql-and-databases, shell-scripting, concurrency (taught by a course, not runnable), network-flow-and-matching, graph-structure, game-theory, number-theory, combinatorics-and-probability, matrix-and-grids, simulation); batch v2 — the first 18 SCENARIO items (5 hard), agent-approved after checkProblems; the paths (FAAMG superset tier + 5 role paths); `scripts/coverage/buildCoverage.mjs` generates §1, §2, §3b, §5 and §6.
- **12-02 (47s coverage run, batch v3)** — 12 scenario items, one for each concept that had none: union-find (customer records), Fenwick tree (cheaper later), search-tree order (k-th ticket), linked lists (both ends of a playlist), design (settings as of a moment), backtracking (spend a budget exactly), search on the answer (slowest packing rate), tree diameter (hand-off chain), divide and conquer (surprising pairs), greedy (delivery loop start), bits (switch flips), geometry (stakes on a line) — 3 hard, 8 medium, 1 easy; agent-approved after checkProblems (86 items, every JS + Python solution passes). Reference problems on a scenario item: 1,478 → 2,536 (35.8 % → 61.4 %); every DSA concept now has at least one scenario item.
- **12-02 (47s coverage run, batch v4)** — the EASY rung, 20 scenario items: arrays (first badge seen twice) · two pointers (merge two rosters) · sliding window (best run of days) · prefix sums (balance point) · stacks (typed with backspaces) · queues (calls in the last three seconds) · heaps (k-th loudest so far) · tries (how many start with it) · linked lists (merge two queues of orders) · trees (mirror the chart) · ordered trees (nearest locker) · search (first broken build) · greedy (change at the stall) · intervals (seat ranges) · matrices (both diagonals) · DP (cheapest way up) · math (spreadsheet column number) · simulation (scorekeeper's sheet) · combinatorics (number triangle row) · game theory (the number game); agent-approved (106 items, every JS + Python solution passes). On a scenario item: 2,536 → 3,162 (61.4 % → 76.6 %); 🟢 covered (easy + medium + hard scenarios): dynamic programming, prefix sums, sorting.
- **12-02 (47s coverage run, batch v5)** — the HARD and MEDIUM rungs, 24 scenario items: medium — stacks (carts on one track) · queues (the council vote) · sliding window (longest run after repaints) · two pointers (three that cancel out) · bits (two names, no shared letter) · number theory (prime locker codes) · math (multiply on paper) · divide and conquer (every way to bracket it) · graph structure (rooms you can always leave) · Fenwick (most recent tools first); easy — string matching (the same ring); hard — tries (words on the letter grid) · heaps (the running middle) · ordered sets (near-duplicate readings) · linked lists (reverse in batches) · game theory (take one, two or three) · search (the middle of two sorted logs) · intervals (the tightest shift) · trees (the best chain of profits) · greedy (sweets for the class) · combinatorics (line-ups with k pairs out of order) · matrices (the largest clear patch) · simulation (set the type) · arrays (the smallest free ticket number); agent-approved (130 items, every JS + Python solution passes). On a scenario item: 3,162 → 3,569 (76.6 % → 86.5 %); 🟢 22 concepts.
- **12-02 (47s coverage run, batch v6)** — the last missing rungs, 17 scenario items: easy — where the trip ends (topological) · in the same group? (union-find) · fewest hops between stations (shortest paths + BFS) · can everyone get a shift? (matching) · the hub airport (graph structure) · how many scored lower (Fenwick / counting) · the car-park barrier (design) · times on the LED clock (backtracking) · hang a sorted list evenly (divide and conquer) · capitals done right (state machines); medium — the most water through the pipes (max flow) · repeat the pattern until it fits (KMP); hard — an unknown alphabet (topological) · islands as the tide drops (union-find) · wading across at low water (bottleneck shortest path) · a cache that keeps the favourites (LFU design) · the smallest team for the job (bitmask DP); agent-approved (147 items, every JS + Python solution passes). **🟢 all 35 runnable concepts are covered at easy + medium + hard.** On a scenario item: 3,569 → 3,607 (87.4 %). The remaining gaps are the course-taught concepts (SQL 310, concurrency 9, shell 4) and 149 untagged references.
- **12-02 (47s coverage run, batch v7)** — the gaps, 19 scenario items. The runner has no database, shell or event loop, so each item is the idea in code: **SQL** (8 — customers who never bought · the n-th highest pay · the top earners in each team (hard) · three in a row on the log · managers with big teams · one row per email · warmer than yesterday · swap neighbouring seats), **shell** (3 — word counts · transpose · phone-number lines), **data wrangling**, the untagged pandas set (2 — clean the signup export · cities across, months down), **functions, closures and objects**, the untagged JavaScript set (6 — unpack nested boxes · the same settings file · merge two exports by id · remember the answers · a cache with an expiry · at most n downloads at once, timers and promises on an explicit clock). Tables arrive as row objects; answers are plain lists, so a correct answer never fails on key order. `concepts.json`: SQL and shell are runnable now (the syntax still taught by a course); + `data-wrangling`, `functions-and-closures` (untagged on LeetCode — landed through each item's `covers`). Agent-approved (166 items, every JS + Python solution passes). Landed 3,656 → 4,050 (98.1 %); on a scenario item 3,607 → 4,001 (96.9 %); gaps 472 → 78 (concurrency 9 — the runner is single-threaded — and 69 untagged, mostly 2025–26 problems LeetCode hasn't tagged yet).
- **12-02 (47s coverage run, batch v8)** — concurrency on an explicit scheduler (the runner is single-threaded; each item decides who may proceed and who waits, as a lock / semaphore / condition variable would): stages in order (easy, a chain of signals) · two and one make water (medium, counting semaphores + a barrier) · a queue that makes you wait (hard, the bounded blocking queue with FIFO wake-ups, a ticket per consumer); agent-approved. `concurrency` is runnable now. Landed 4,050 → 4,059 (98.3 %); on a scenario item 4,010 (97.1 %); **the 69 gaps left are all untagged 2025–26 problems** (titles only in the snapshot — their statements aren't known here, so no honest item can be written for them yet; re-fetch the index when LeetCode tags them, and they land on their concept's items automatically).
- **12-02 (47s coverage run, batch v9)** — the scenario REWRITES of the 49 v1 problems still in the 47q statement format (overlays in `scripts/playground/problemsJ.mjs`: each keeps its v1 function, tests and solutions and adds a scenario that never names the idea, what it teaches, where it's used, its foundations and its covered references; the two v1 tasks that named the idea were reworded). Each supersedes its v1 twin (all 56 v1 items now superseded; their addresses still open). Agent-approved (218 items in 9 batches; every JS + Python solution passes). **Every one of the 4,059 landed references now lands on a scenario-format item** (4,059 / 4,128 = 98.3 %; direct `covers` 454).
- **12-02 (47s coverage run)** — §3 by role and §4 by skill are generated now (buildCoverage.mjs): a role's concepts are its path's stops; a skill is a concept with its scenario items per difficulty and its combinations; ⭐ deep = covered with ≥ 5 scenario items, ≥ 2 of them combinations. The paths gained the new concepts (backend + SQL, concurrency, functions; data + SQL, data wrangling; ML + data wrangling; infra + concurrency, shell; systems + concurrency; the FAAMG tier + concurrency, SQL). Six engineering role paths, 9 non-engineering families without one (the owner's call).
- **12-02 (47s coverage run, batch v10)** — depth, 18 scenario items: the thin concepts' missing rungs (shell hard: the busiest visitors each hour · data wrangling hard: revenue with running totals and ranks · functions easy: the raffle tally · functions hard: wait for the pause, a debounce with a maximum wait) and combinations that take covered concepts to ⭐ (separate networks · one clean tree · the cheapest trip with few changes · the most applicants placed · the fewest cables to cut · split into catalogue words · the longest repeated passage · either end of the row · piles of matches · the repeating decimal · routes through a grid city · ways to nest brackets · philosophers and forks · wait until the team is here). Agent-approved (236 items in 10 batches; every JS + Python solution passes). **⭐ deep: 38 of 40 concepts; 🟢 covered: shell, data wrangling.**
- **12-02 (47s coverage run, batch v11)** — the last two to ⭐: the last few errors (shell, a `tail -n` ring) · months across, back to rows (melt) · stack the exports, then label them (concatenate + a left join). Agent-approved (239 items in 11 batches). **⭐ deep: all 40 concepts.** The LeetCode checklist: 4,059 / 4,128 land on a scenario item (98.3 %); the 69 left are untagged 2025–26 problems known by title only.
- **12-02 (47s coverage run)** — the courses link the Playground: 95 lessons that had no practice item now list the scenario items that practise them (77 in the DSA course, 18 across system design, object-oriented design, distributed systems and operational excellence — each lesson's 'A problem that uses it' card), so the course library and the problems cover each other. The registry gains the course-taught concepts as 📘 rows (complexity and Big O, system design, distributed systems, operational excellence, behavioural interviews — not LeetCode-shaped).
- **12-02 (47s coverage run, course lessons 1)** — the DSA course's outline-only lessons start getting written (scripts/atlas/lessonsDsa1.mjs → scripts/atlas/writeLessons.mjs, which fills only empty lessons): all of Arrays and strings, Linked lists, and Stacks and queues — 23 lessons, 4–5 steps each, one scene that changes one thing per step, the pseudocode lit per step, ending on where it's used. DSA course walkable 6 → 29 of 82.
- **12-02 (47s coverage run, course lessons 2)** — Foundations (memory and pointers · recursion · bits and bytes), Trees (8) and Heaps (6): 17 more DSA lessons (tree / heap scenes in the player's level-order layout). DSA course walkable 29 → 46 of 82.
- **12-02 (47s coverage run, course lessons 3)** — Graphs (13: edges, storing, breadth-first, depth-first, islands, waves, prerequisites, cycles, union-find, Dijkstra, step limits, spanning trees, choosing the walk) and Sorting and searching (8): 21 more DSA lessons on one shared six-city map. DSA course walkable 46 → 67 of 82.
- **12-02 (47s coverage run, course lessons 4)** — Greedy choices (3), Backtracking (4), Dynamic programming (8): the last 15. **The DSA course is fully walkable — 82 of 82 lessons** (worked tables checked: edit distance horse → ros = 3, LCS(ABCBD, BDCAB) = 3, min-path [[1,3,1],[1,5,1],[4,2,1]] = 7, coins {1, 2, 5} → 11 = 3, the 0/1 knapsack = 7).
- **12-02 (47s coverage run, course lessons 5)** — System design's 15 outline-only lessons written (requirements first · the shape of an answer · load balancers · databases and indexes · object storage and CDNs · sharding · consistent hashing · consistency models · idempotency keys · fan-out · pagination · and the four case studies: a link shortener, a news feed, a chat service, a ride matcher), each ending on where it's used and its foundations. **System design fully walkable — 21 of 21.** `writeLessons.mjs --replace` revises a module's own lessons.
- **12-02 (47s coverage run, course lessons 6)** — the last 21 outline-only lessons: distributed systems (clocks lie · detecting failure · leaders and consensus · what CAP says · idempotent operations · the outbox), object-oriented design (depend on the shape · open for extension · observer · state machines in objects · factories · a cache with eviction · an elevator bank), operational excellence (alerts that matter · dashboards · feature flags · on-call that lasts · runbooks), behavioural (two-minute versions · the failure story · the conflict story — synthetic examples). **All six courses are fully walkable — 134 of 134 lessons.**
- **12-02 (47s coverage run)** — the DSA course's 76 newly written lessons brought to the 12-01 ending (scripts/atlas/dsaFoundations.mjs, idempotent): each recap is titled 'where it's used' and names its conceptual foundations (induction, amortisation, the cut property, the master theorem, Levenshtein …). The six lessons on the owner-approved AtlasLesson board (Big O, Hashing's five) are left exactly as approved.
- **12-02 (47s coverage)** — the Playground's "Learn it in the Atlas" links resolve (every problem had linked `/app/atlas/gazetteer/<concept>`, an address the Gazetteer never had): the course lessons that list a problem, then its concepts' pattern pages. A new DSA Foundations lesson, **Divisors, primes and the greatest common divisor** (after bits and bytes — square tiles → gcd by Euclid, locker codes → the sieve below 20, the number game → an odd number has only odd divisors), so the number puzzles link a lesson. **All 239 problems link a lesson or a pattern page; the DSA course is 83 lessons, the library 135, all walkable.**
- **12-02 (47s coverage)** — a course's "teaches …" words link real Atlas pages (a pattern page or a published term; a word with neither is drawn unlinked — they had linked `gazetteer/<word>`, which only takes a lesson id). A new DSA lesson, **Counting the ways** (Dynamic programming, after climbing — the one concept with Playground items and no lesson, combinatorics): routes on a grid add the ways in (3 × 3 → 6), a closed block counts zero (→ 2, so 4 of 6 pass the middle), the table's diagonals are Pascal's triangle, and C(4, 2) = 6 counts it directly — until a block closes. **Every concept with Playground items now has a lesson; the DSA course is 84 lessons, the library 136.**
- **12-02 (47t)** — **the 69 untagged references are tagged by us** (owner: *"leet code need not tag them, we can do it based off what the problems pertain to"*): `content/playground/reference/our-tags.json` — 69 entries read from each problem's title and kind (13 SQL → `database`, 2 JavaScript → `functions-and-closures` by name, the rest by their algorithm: DP, sliding window, segment / Fenwick trees, sweep line, number theory, game theory, design, simulation …); `buildCoverage.mjs` uses an entry only while LeetCode's own list is empty. **Gaps 69 → 0: all 4,128 reference problems land on a scenario item.**
