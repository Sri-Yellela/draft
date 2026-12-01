# COVERAGE — concepts × domains × roles × skills × problems (+ the full LeetCode set)

> **What this is (owner 12-01):** *"maintain a separate log to update coverage of concepts across domains, across roles and skills, and across these problems — all of these separate sections — to make sure we can improve coverage and also dedupe easily; this includes a coverage for the full leetcode set as well."*
> The WORKLOG says what was built; **this file says what is covered.** Update it in the same commit as any content batch (Playground problems, course sections, decks, interview questions).

## 0 · Rules (read before editing)

- **One concept, one id.** Every row in every section points at a **concept id** from §1 (kebab-case, e.g. `sliding-window`). A new concept gets its §1 row FIRST; never a second id for the same idea under another name — that is the dedupe key.
- **One reference, one mapping.** Every LeetCode reference problem (§6) maps to a concept id and to the draft item(s) that cover it. A reference covered by an item twice is fine; two draft items that teach the SAME concept the SAME way are a duplicate → §7.
- **Status words:** ⬜ none · 🟡 thin (one or two items, or v1 format only) · 🟢 covered (scenario-format items at easy + medium + hard, real-world use and foundations written) · ⭐ deep (combinations / several scenarios).
- **Format:** `v1 statement` = the 47q problems (draft's words, LeetCode-shaped statement); `scenario` = the 12-01 format (scenario first, unlabelled; what it solves · what you learn · real-world use · foundations · then code — required on every item).
- **Paths never say "asked at <company>"** — company-style paths are tiers (e.g. "FAAMG superset").
- **Counts are measured, not guessed:** regenerate the numbers in §5–§6 from `content/` when they change (a script for it is a P4 task — `scripts/coverage/` — until then, by hand from the JSON).

## 1 · Concept registry (the dedupe key)

Seeded 12-01 from the Playground's 28 patterns (content/playground/problems-v1.json) and the Atlas DSA course's 12 sections (content/atlas/courses/data-structures-and-algorithms.json). Domains beyond DSA (system design, OOD / LLD, distributed systems, databases, networking, OS, concurrency, behavioural / leadership, ML, data) have **no concept rows yet** — add them as P2 / P4 work lands.

| Concept id | Domain | Skill (Atlas pattern) | draft items | LeetCode refs covered | Status |
|---|---|---|---|---|---|
| `arrays-and-hashing` | DSA | arrays and hashing | #1, #2 | 2 | 🟡 2 items (v1 format) |
| `two-pointers` | DSA | two pointers | #3, #4 | 2 | 🟡 2 items (v1 format) |
| `sliding-window` | DSA | sliding window | #5, #6 | 2 | 🟡 2 items (v1 format) |
| `stacks-and-monotonic-stacks` | DSA | stacks and monotonic stacks | #7, #8 | 2 | 🟡 2 items (v1 format) |
| `queues-and-ring-buffers` | DSA | queues and ring buffers | #9, #10 | 2 | 🟡 2 items (v1 format) |
| `prefix-sums` | DSA | prefix sums | #11, #12 | 2 | 🟡 2 items (v1 format) |
| `linked-lists-and-fast-slow-pointers` | DSA | linked lists and fast slow pointers | #13, #14 | 2 | 🟡 2 items (v1 format) |
| `binary-search` | DSA | binary search | #15, #16 | 2 | 🟡 2 items (v1 format) |
| `sorting` | DSA | sorting | #17, #18 | 2 | 🟡 2 items (v1 format) |
| `intervals` | DSA | intervals | #19, #20 | 2 | 🟡 2 items (v1 format) |
| `bit-manipulation` | DSA | bit manipulation | #21, #22 | 2 | 🟡 2 items (v1 format) |
| `trees-and-tree-traversal` | DSA | trees and tree traversal | #23, #24 | 2 | 🟡 2 items (v1 format) |
| `binary-search-trees-and-balanced-trees` | DSA | binary search trees and balanced trees | #25, #26 | 2 | 🟡 2 items (v1 format) |
| `heaps-and-priority-queues` | DSA | heaps and priority queues | #27, #28 | 2 | 🟡 2 items (v1 format) |
| `tries` | DSA | tries | #29, #30 | 2 | 🟡 2 items (v1 format) |
| `segment-trees-and-fenwick-trees` | DSA | segment trees and fenwick trees | #31, #32 | 2 | 🟡 2 items (v1 format) |
| `backtracking` | DSA | backtracking | #33, #34 | 2 | 🟡 2 items (v1 format) |
| `divide-and-conquer` | DSA | divide and conquer | #35, #36 | 2 | 🟡 2 items (v1 format) |
| `graphs-bfs-and-dfs` | DSA | graphs bfs and dfs | #37, #38 | 2 | 🟡 2 items (v1 format) |
| `topological-sort` | DSA | topological sort | #39, #40 | 2 | 🟡 2 items (v1 format) |
| `union-find` | DSA | union find | #41, #42 | 2 | 🟡 2 items (v1 format) |
| `shortest-paths-and-spanning-trees` | DSA | shortest paths and spanning trees | #43, #44 | 2 | 🟡 2 items (v1 format) |
| `dynamic-programming` | DSA | dynamic programming | #45, #46 | 2 | 🟡 2 items (v1 format) |
| `greedy-algorithms` | DSA | greedy algorithms | #47, #48 | 2 | 🟡 2 items (v1 format) |
| `string-matching-and-rolling-hashes` | DSA | string matching and rolling hashes | #49, #50 | 2 | 🟡 2 items (v1 format) |
| `state-machines-and-parsing` | DSA | state machines and parsing | #51, #52 | 2 | 🟡 2 items (v1 format) |
| `math-and-geometry` | DSA | math and geometry | #53, #54 | 2 | 🟡 2 items (v1 format) |
| `designing-data-structures` | DSA | designing data structures | #55, #56 | 2 | 🟡 2 items (v1 format) |

**Atlas DSA course sections → concept ids** (the course's own outline; same ids, no second names): Foundations → (complexity, big-o — ⬜ no concept row yet) · Arrays and strings → `arrays-and-hashing`, `two-pointers`, `sliding-window`, `string-matching-and-rolling-hashes` · Linked lists → `linked-lists-and-fast-slow-pointers` · Stacks and queues → `stacks-and-monotonic-stacks`, `queues-and-ring-buffers` · Hashing → `arrays-and-hashing` · Trees → `trees-and-tree-traversal`, `binary-search-trees-and-balanced-trees`, `tries`, `segment-trees-and-fenwick-trees` · Heaps → `heaps-and-priority-queues` · Graphs → `graphs-bfs-and-dfs`, `topological-sort`, `union-find`, `shortest-paths-and-spanning-trees` · Sorting and searching → `sorting`, `binary-search` · Greedy choices → `greedy-algorithms`, `intervals` · Backtracking → `backtracking` · Dynamic programming → `dynamic-programming`.

## 2 · Coverage by domain

| Domain | Concepts registered | 🟢 / ⭐ | 🟡 | ⬜ | draft items | Notes |
|---|---|---|---|---|---|---|
| DSA (data structures & algorithms) | 28 | 0 | 28 | — | 56 (v1) | every pattern has exactly 2 v1 items (easy + medium); no hard; no scenario-format items yet |
| System design | 0 | 0 | 0 | — | 0 | P2 |
| OOD / low-level design | 0 (+ `designing-data-structures` in DSA) | 0 | 0 | — | 0 | P2 |
| Distributed systems | 0 | 0 | 0 | — | 0 | P2 |
| Databases & storage | 0 | 0 | 0 | — | 0 | P2 |
| Networking | 0 | 0 | 0 | — | 0 | P2 |
| Operating systems & concurrency | 0 | 0 | 0 | — | 0 | P2 |
| Behavioural / leadership | 0 | 0 | 0 | — | 0 | P2 (the IC4 set) |
| Math & probability | 0 (+ `math-and-geometry`, `bit-manipulation` in DSA) | 0 | 0 | — | 0 | P4 scenario framing |

## 3 · Coverage by role

Roles from content/atlas/roles.json (14) + the IC4 set. "Concepts needed" is filled when a role's map is written (P2); until then ⬜.

| Role | Concepts needed | Covered 🟢/⭐ | Thin 🟡 | Missing ⬜ | Path |
|---|---|---|---|---|---|
| SDE II / IC4 (the "everything an Amazon IC4 would know" set) | — | — | — | — | ⬜ P2 (a tier path, e.g. "FAAMG superset" — never "asked at") |
| backend | — | — | — | — | ⬜ |
| ml | — | — | — | — | ⬜ |
| infra | — | — | — | — | ⬜ |
| systems | — | — | — | — | ⬜ |
| data | — | — | — | — | ⬜ |
| design · marketing_brand · writing_comms · sales · consulting · project_management · fpa · accounting_audit · people | — | — | — | — | ⬜ (non-engineering: decide with the owner whether the Playground serves them) |

## 4 · Coverage by skill

Skills = the Atlas patterns (§1's "Skill" column) today; résumé / posting skills (the taxonomy's) map onto concept ids as P4 lands. A skill with no concept row is a gap.

| Skill | Concept id(s) | Status |
|---|---|---|
| (one row per §1 concept today — see §1's Skill column) | | 🟡 |

## 5 · draft items (the problems we serve)

56 items, batch v1 (approved 11-30, content/playground/approvals.json). **Format: all v1 statement — none in the 12-01 scenario format yet.**

| # | draft id | Concept | Diff | LeetCode ref (slug) | Format | Batch |
|---|---|---|---|---|---|---|
| 1 | `pair-sum-target` | `arrays-and-hashing` | easy | `two-sum` | v1 statement | v1 ✅ |
| 2 | `group-anagrams` | `arrays-and-hashing` | medium | `group-anagrams` | v1 statement | v1 ✅ |
| 3 | `reads-the-same` | `two-pointers` | easy | `valid-palindrome` | v1 statement | v1 ✅ |
| 4 | `biggest-tank` | `two-pointers` | medium | `container-with-most-water` | v1 statement | v1 ✅ |
| 5 | `best-day-to-sell` | `sliding-window` | easy | `best-time-to-buy-and-sell-stock` | v1 statement | v1 ✅ |
| 6 | `longest-unique-run` | `sliding-window` | medium | `longest-substring-without-repeating-characters` | v1 statement | v1 ✅ |
| 7 | `balanced-brackets` | `stacks-and-monotonic-stacks` | easy | `valid-parentheses` | v1 statement | v1 ✅ |
| 8 | `warmer-days` | `stacks-and-monotonic-stacks` | medium | `daily-temperatures` | v1 statement | v1 ✅ |
| 9 | `ticket-line` | `queues-and-ring-buffers` | easy | `time-needed-to-buy-tickets` | v1 statement | v1 ✅ |
| 10 | `ring-buffer` | `queues-and-ring-buffers` | medium | `design-circular-queue` | v1 statement | v1 ✅ |
| 11 | `range-totals` | `prefix-sums` | easy | `range-sum-query-immutable` | v1 statement | v1 ✅ |
| 12 | `runs-adding-to-k` | `prefix-sums` | medium | `subarray-sum-equals-k` | v1 statement | v1 ✅ |
| 13 | `turn-a-chain-around` | `linked-lists-and-fast-slow-pointers` | easy | `reverse-linked-list` | v1 statement | v1 ✅ |
| 14 | `drop-from-the-end` | `linked-lists-and-fast-slow-pointers` | medium | `remove-nth-node-from-end-of-list` | v1 statement | v1 ✅ |
| 15 | `find-in-sorted` | `binary-search` | easy | `binary-search` | v1 statement | v1 ✅ |
| 16 | `smallest-after-a-turn` | `binary-search` | medium | `find-minimum-in-rotated-sorted-array` | v1 statement | v1 ✅ |
| 17 | `squares-in-order` | `sorting` | easy | `squares-of-a-sorted-array` | v1 statement | v1 ✅ |
| 18 | `kth-largest` | `sorting` | medium | `kth-largest-element-in-an-array` | v1 statement | v1 ✅ |
| 19 | `no-clashes` | `intervals` | easy | `meeting-rooms` | v1 statement | v1 ✅ |
| 20 | `merge-overlaps` | `intervals` | medium | `merge-intervals` | v1 statement | v1 ✅ |
| 21 | `the-odd-one-out` | `bit-manipulation` | easy | `single-number` | v1 statement | v1 ✅ |
| 22 | `the-one-not-in-three` | `bit-manipulation` | medium | `single-number-ii` | v1 statement | v1 ✅ |
| 23 | `how-deep` | `trees-and-tree-traversal` | easy | `maximum-depth-of-binary-tree` | v1 statement | v1 ✅ |
| 24 | `level-by-level` | `trees-and-tree-traversal` | medium | `binary-tree-level-order-traversal` | v1 statement | v1 ✅ |
| 25 | `bst-range-total` | `binary-search-trees-and-balanced-trees` | easy | `range-sum-of-bst` | v1 statement | v1 ✅ |
| 26 | `is-a-search-tree` | `binary-search-trees-and-balanced-trees` | medium | `validate-binary-search-tree` | v1 statement | v1 ✅ |
| 27 | `smash-the-stones` | `heaps-and-priority-queues` | easy | `last-stone-weight` | v1 statement | v1 ✅ |
| 28 | `nearest-points` | `heaps-and-priority-queues` | medium | `k-closest-points-to-origin` | v1 statement | v1 ✅ |
| 29 | `shared-start` | `tries` | easy | `longest-common-prefix` | v1 statement | v1 ✅ |
| 30 | `word-tree` | `tries` | medium | `implement-trie-prefix-tree` | v1 statement | v1 ✅ |
| 31 | `running-totals` | `segment-trees-and-fenwick-trees` | easy | `running-sum-of-1d-array` | v1 statement | v1 ✅ |
| 32 | `changing-range-totals` | `segment-trees-and-fenwick-trees` | medium | `range-sum-query-mutable` | v1 statement | v1 ✅ |
| 33 | `root-to-leaf-paths` | `backtracking` | easy | `binary-tree-paths` | v1 statement | v1 ✅ |
| 34 | `every-subset` | `backtracking` | medium | `subsets` | v1 statement | v1 ✅ |
| 35 | `the-majority` | `divide-and-conquer` | easy | `majority-element` | v1 statement | v1 ✅ |
| 36 | `raise-to-a-power` | `divide-and-conquer` | medium | `powx-n` | v1 statement | v1 ✅ |
| 37 | `fill-a-region` | `graphs-bfs-and-dfs` | easy | `flood-fill` | v1 statement | v1 ✅ |
| 38 | `count-the-islands` | `graphs-bfs-and-dfs` | medium | `number-of-islands` | v1 statement | v1 ✅ |
| 39 | `the-trusted-one` | `topological-sort` | easy | `find-the-town-judge` | v1 statement | v1 ✅ |
| 40 | `course-order` | `topological-sort` | medium | `course-schedule-ii` | v1 statement | v1 ✅ |
| 41 | `is-there-a-path` | `union-find` | easy | `find-if-path-exists-in-graph` | v1 statement | v1 ✅ |
| 42 | `the-extra-edge` | `union-find` | medium | `redundant-connection` | v1 statement | v1 ✅ |
| 43 | `signal-delay` | `shortest-paths-and-spanning-trees` | medium | `network-delay-time` | v1 statement | v1 ✅ |
| 44 | `cheapest-wiring` | `shortest-paths-and-spanning-trees` | medium | `min-cost-to-connect-all-points` | v1 statement | v1 ✅ |
| 45 | `one-or-two-steps` | `dynamic-programming` | easy | `climbing-stairs` | v1 statement | v1 ✅ |
| 46 | `make-change` | `dynamic-programming` | medium | `coin-change` | v1 statement | v1 ✅ |
| 47 | `hand-out-snacks` | `greedy-algorithms` | easy | `assign-cookies` | v1 statement | v1 ✅ |
| 48 | `best-run-total` | `greedy-algorithms` | medium | `maximum-subarray` | v1 statement | v1 ✅ |
| 49 | `first-match` | `string-matching-and-rolling-hashes` | easy | `find-the-index-of-the-first-occurrence-in-a-string` | v1 statement | v1 ✅ |
| 50 | `repeated-ten-letters` | `string-matching-and-rolling-hashes` | medium | `repeated-dna-sequences` | v1 statement | v1 ✅ |
| 51 | `back-where-you-started` | `state-machines-and-parsing` | easy | `robot-return-to-origin` | v1 statement | v1 ✅ |
| 52 | `read-a-number` | `state-machines-and-parsing` | medium | `string-to-integer-atoi` | v1 statement | v1 ✅ |
| 53 | `happy-numbers` | `math-and-geometry` | easy | `happy-number` | v1 statement | v1 ✅ |
| 54 | `spiral-read` | `math-and-geometry` | medium | `spiral-matrix` | v1 statement | v1 ✅ |
| 55 | `a-set-of-your-own` | `designing-data-structures` | easy | `design-hashset` | v1 statement | v1 ✅ |
| 56 | `least-recently-used` | `designing-data-structures` | medium | `lru-cache` | v1 statement | v1 ✅ |

## 6 · The full LeetCode reference set (the coverage checklist)

The ~2,000+ LeetCode problems are the **reference list** that every concept and variant is covered — never served text (owner 12-01). ⬜ **The snapshot is not stored yet** (P4: title · slug · difficulty · topic tags in `content/playground/reference/` — a stored snapshot, not a live call per view).

| Measure | Value (12-01) |
|---|---|
| Reference problems in the snapshot | ⬜ not stored |
| Mapped to a concept id | 56 (the v1 items' `leetcode` slugs) |
| Covered by a draft item | 56 |
| Covered by a scenario-format item | 0 |
| Unmapped (no concept) | ⬜ unknown until the snapshot lands |
| By difficulty (covered) | easy 27 · medium 29 · hard 0 |

When the snapshot lands, this section gets: per-topic-tag counts (covered / total), the unmapped list, and the reference → item map (in a JSON beside the snapshot, summarised here).

## 7 · Dedupe register

Check before adding any item or concept: (1) the concept id exists? use it. (2) a draft item on that concept at that difficulty already teaches the same idea the same way? → don't add; extend it or make it a combination. (3) the same LeetCode slug mapped to two concepts? → pick one primary, list the other as secondary.

| Date | What | Kind | Resolution |
|---|---|---|---|
| 12-01 | v1's 56 slugs | slug duplicates | none found (56 distinct) |
| 12-01 | `arrays-and-hashing` vs the DSA course's "Hashing" section | concept name vs section name | one concept id; the course section maps to it (§1) |

## 8 · Changelog

- **12-01** — created; seeded from problems-v1 (56 items, 28 concepts) and the DSA course outline; §6 waits for the reference snapshot (P4).
