# Playground review — problems v7 (scenario format)

> the gaps: SQL and shell written as code, the pandas set over rows, the JavaScript-language set on an explicit clock. Every JS and Python solution passes every test (`node scripts/playground/checkProblems.mjs`); approved by the agent after the checks — un-approve in content/playground/approvals.json.

## 148. Customers who never bought — easy · sql-and-databases

_Covers: customers-who-never-order, employees-with-missing-information, find-customer-referee, big-countries, recyclable-and-low-fat-products, article-views-i, invalid-tweets, replace-employee-id-with-the-unique-identifier, product-sales-analysis-i, customer-who-visited-but-did-not-make-any-transactions_

**Scenario.** A shop exports two tables: `customers` (id, name) and `orders` (id, customerId). Marketing wants a win-back email for everyone who signed up but never placed a single order.

**Task.** Write `neverOrdered(customers, orders)`: return the names of customers with no order, in the customers' order.

**Learn.** An anti-join — 'rows in A with no match in B' — is a set difference on the join key; SQL writes it as LEFT JOIN … IS NULL or NOT EXISTS.

**Used.** Win-back campaigns, orphaned-record checks, finding unbilled accounts, and data-quality reports.

**Foundations.** Relational algebra: A ▷ B (anti-join) = A − (A ⋉ B). A hash on the key makes it linear; a database may also use a sorted merge.

Walk: Nested loops (O(c · o)) → A set of buyers, then filter (O(c + o)) · 4 tests

## 149. The n-th highest pay — medium · sql-and-databases + sorting

_Covers: nth-highest-salary, second-highest-salary, rank-scores, biggest-single-number_

**Scenario.** A pay-equity review needs the n-th highest salary in the company — counting each different amount once, so two people on the same pay share a place. If there aren't n different amounts, the answer is 'none'.

**Task.** Write `nthHighest(salaries, n)`: return the n-th largest DISTINCT value in `salaries`, or `null` if there are fewer than n distinct values.

**Learn.** 'n-th highest, ties share a place' is a dense rank: rank the DISTINCT values. Returning 'none' (NULL) for a missing rank is part of the answer, not an error.

**Used.** Pay and pricing reviews, leaderboards with ties, and 'top n' reports in BI tools.

**Foundations.** DENSE_RANK assigns consecutive ranks to distinct values (1, 2, 2, 3); RANK leaves gaps (1, 2, 2, 4); ROW_NUMBER breaks ties arbitrarily.

Walk: Remove the top n times (O(n · m)) → Distinct, sort, read position n (O(m log m)) · 6 tests

## 150. The top earners in each team — hard · sql-and-databases + sorting + arrays-and-hashing

_Covers: department-top-three-salaries, department-highest-salary, game-play-analysis-i, the-latest-login-in-2020, product-sales-analysis-iii_

**Scenario.** HR keeps `employees` (id, name, salary, teamId) and `teams` (id, name). For a compensation committee they want, in every team, everyone whose salary is among that team's three highest DIFFERENT salaries — so if two people tie for first, both are listed and a third distinct amount can still make the cut.

**Task.** Write `topEarners(employees, teams)`: return `[teamName, employeeName, salary]` for every employee whose salary is one of the top three distinct salaries in their team. The order doesn't matter.

**Learn.** 'Top k per group' is a window function: partition by the group, rank within it, filter on the rank — then join for the readable names.

**Used.** Per-region bestsellers, per-team top performers, per-customer latest orders, and per-category top products in analytics.

**Foundations.** A window function computes over a partition without collapsing rows (unlike GROUP BY). With DENSE_RANK, ties share a rank, so 'rank ≤ 3' keeps everyone on the top three distinct values.

Walk: Count higher salaries per person (O(n²)) → Group by team, top three distinct per group (O(n log n)) · 4 tests

## 151. Three in a row on the log — medium · sql-and-databases + sliding-window

_Covers: consecutive-numbers, human-traffic-of-stadium, rising-temperature, consecutive-available-seats, find-the-start-and-end-number-of-continuous-ranges_

**Scenario.** A factory sensor writes a reading per row: `{ id, code }`, ids increasing by one. Maintenance wants every error code that appeared at least three times in a row — a stuck sensor.

**Task.** Write `stuckCodes(log)`: `log` is ordered by `id` (consecutive ids). Return each `code` that appears in at least three consecutive rows, once each, in the order they first qualify.

**Learn.** Questions about neighbouring rows are window questions: LAG / LEAD (or a self-join on id ± 1) see the previous and next row in order.

**Used.** Stuck-sensor and repeated-error alerts, streaks in games and fitness apps, and 'three failed logins in a row' security rules.

**Foundations.** With rows ordered by id, a run of equal codes is a maximal interval; a 'gaps and islands' trick (id − ROW_NUMBER() per code) gives each run one group key.

Walk: Self-join on id, id+1, id+2 (O(n) with an index) → A running streak count (O(n)) · 4 tests

## 152. Managers with big teams — medium · sql-and-databases + arrays-and-hashing

_Covers: managers-with-at-least-5-direct-reports, employees-earning-more-than-their-managers, the-number-of-employees-which-report-to-each-employee, classes-more-than-5-students, customer-placing-the-largest-number-of-orders, actors-and-directors-who-cooperated-at-least-three-times_

**Scenario.** An HR table lists `{ id, name, managerId }` (managerId is null for the CEO). For a span-of-control review, leadership wants every manager with at least `k` direct reports.

**Task.** Write `bigTeams(people, k)`: return the names of everyone with at least `k` people whose `managerId` is their `id`, in the table's order.

**Learn.** A self-join relates a table to itself (employee ↔ manager); GROUP BY … HAVING filters on an aggregate after grouping, where WHERE can't reach.

**Used.** Org-chart analytics, span-of-control reviews, referral programmes (who referred the most), and graph-shaped data stored as rows.

**Foundations.** WHERE filters rows before grouping; HAVING filters groups after aggregation. A hash on the grouping key makes GROUP BY one pass.

Walk: Self-join, count per person (O(n²)) → Group by managerId, then filter (O(n)) · 4 tests

## 153. One row per email — easy · sql-and-databases + arrays-and-hashing

_Covers: delete-duplicate-emails, duplicate-emails, find-users-with-valid-e-mails, fix-names-in-a-table_

**Scenario.** A newsletter table `{ id, email }` has the same address signed up several times. Before the next send, keep only the earliest signup (smallest id) for each email and delete the rest.

**Task.** Write `keepFirst(rows)`: return the ids that remain after keeping, for each email, only the row with the smallest id — sorted by id.

**Learn.** De-duplication keeps one representative per key — here MIN(id) per email — and deletes everything else.

**Used.** Cleaning signup and CRM tables, idempotent imports, and 'latest record per key' snapshots in data warehouses.

**Foundations.** GROUP BY email with MIN(id) is the set of survivors; DELETE … WHERE id NOT IN (that set) removes the rest. A unique index then stops it happening again.

Walk: Self-join on email (O(n²)) → Smallest id per email (O(n) + the sort) · 4 tests

## 154. Warmer than yesterday — easy · sql-and-databases

_Covers: rising-temperature, game-play-analysis-iv, average-time-of-process-per-machine_

**Scenario.** A weather table holds `{ id, day, temp }`, where `day` is an ISO date like "2026-01-03". Rows aren't in date order and some days are missing. The almanac wants the ids of days warmer than the calendar day right before them (a missing yesterday doesn't count).

**Task.** Write `warmerDays(rows)`: return the ids whose `temp` is higher than the row for the previous calendar day, sorted by id.

**Learn.** Dates are values with arithmetic: 'the previous day' is a computed key, not 'the previous row' — rows can be missing or out of order.

**Used.** Day-over-day metrics, retention (did they come back the next day?), and anomaly checks in time series.

**Foundations.** Converting a date to a day number makes 'yesterday' = n − 1; leap days and month ends are handled by the calendar arithmetic, not by string tricks.

Walk: Every pair (O(n²)) → Index by date, look up yesterday (O(n) + the sort) · 3 tests

## 155. Swap neighbouring seats — medium · sql-and-databases + simulation

_Covers: exchange-seats, swap-salary, tree-node_

**Scenario.** A seating table lists `{ id, student }` with ids 1, 2, 3 … A teacher swaps every pair of neighbours: 1 ↔ 2, 3 ↔ 4, … With an odd number of students, the last one stays put.

**Task.** Write `swapSeats(seats)`: return the student names in seat order (by id) after the swap.

**Learn.** Rearranging rows is often re-keying them: compute the new position with arithmetic (CASE / MOD), then sort — no row-by-row moves.

**Used.** Re-pairing schedules, swapping columns or keys in migrations, and reordering exports.

**Foundations.** The mapping id → new id is a bijection on 1 … n (pairs swap, a final odd seat is fixed), so sorting by new id lists every student exactly once.

Walk: A CASE on the id's parity, then order (O(n log n)) · 4 tests

## 156. The words that come up most — easy · shell-scripting + arrays-and-hashing + sorting

_Covers: word-frequency_

**Scenario.** An ops engineer would normally pipe a log through `tr | sort | uniq -c | sort -rn`. The job now runs where there is no shell. Given the text, list each word with how many times it appears, most frequent first (ties alphabetical).

**Task.** Write `wordCounts(text)`: words are runs of non-space characters. Return `[word, count]` pairs, by count descending, then by word.

**Learn.** A shell pipeline is a chain of small transforms — split, count, sort; the same chain in code is a map of counts and one sort.

**Used.** Log analysis, top error messages, keyword frequency in support tickets, and quick corpus statistics.

**Foundations.** Counting with a hash map is O(n); sorting the u distinct words is O(u log u). A stable multi-key sort (count desc, word asc) gives a deterministic order.

Walk: Split, count, sort (O(n + u log u)) · 5 tests

## 157. Turn the table sideways — medium · shell-scripting + matrix-and-grids

_Covers: transpose-file_

**Scenario.** A report tool exports a table as lines of space-separated fields, one record per line. A downstream system wants the fields as rows instead — the first line made of every record's first field, and so on. Every line has the same number of fields.

**Task.** Write `transposeLines(lines)`: return the transposed lines, fields joined by single spaces.

**Learn.** Transposing is re-indexing: cell (r, c) moves to (c, r). Streaming tools must buffer the whole input, because the first output line needs the last input line.

**Used.** Pivoting CSV exports, reshaping sensor dumps, and converting row-oriented to column-oriented formats (Parquet, Arrow).

**Foundations.** For an r × c grid the transpose is c × r with Tᵢⱼ = Aⱼᵢ; it is its own inverse.

Walk: A list per column, joined at the end (O(total fields)) · 4 tests

## 158. Lines that are phone numbers — easy · shell-scripting + state-machines-and-parsing

_Covers: valid-phone-numbers, tenth-line_

**Scenario.** A contacts export has one phone number per line, typed by hand. The importer only accepts two shapes — `(123) 456-7890` and `123-456-7890` — and wants the lines that already fit, unchanged and in order (what `grep -E` would print).

**Task.** Write `validPhones(lines)`: return the lines that are exactly `(xxx) xxx-xxxx` or `xxx-xxx-xxxx`, where each x is a digit.

**Learn.** A regular expression is a compact description of a finite-state machine; anchoring it (^ … $) means the whole line must match, not just part of it.

**Used.** Input validation in forms and imports, log filtering with grep, and data cleaning before loading.

**Foundations.** Regular languages are exactly those recognised by finite automata; ^…$ anchors stop a partial match counting as a whole-line match.

Walk: Match each line against the two shapes (O(total characters)) · 4 tests

## 159. Clean the signup export — easy · data-wrangling + arrays-and-hashing

_Covers: create-a-dataframe-from-list, get-the-size-of-a-dataframe, display-the-first-three-rows, select-data, create-a-new-column, drop-duplicate-rows, drop-missing-data, modify-columns, rename-columns, change-data-type, fill-missing-data, method-chaining_

**Scenario.** An events team exports signups as rows `{ name, email, tickets, price }`. Before the finance hand-off it must: drop rows with no name; treat a missing ticket count as 0; keep only the first row for each email; and add the amount owed (tickets × price).

**Task.** Write `cleanSignups(rows)`: apply those steps in that order and return `[name, email, tickets, owed]` for each remaining row, in the original order. Missing values are `null`.

**Learn.** Data cleaning is a pipeline of row filters, column fills, key-based de-duplication and derived columns — and the order of the steps changes the result.

**Used.** ETL jobs, finance and CRM hand-offs, and preparing training data for models.

**Foundations.** Each step is a pure function from table to table, so a chain is their composition; de-duplication with 'keep first' depends on row order, so it isn't commutative with filtering.

Walk: Filter → fill → de-duplicate → derive (O(n)) · 4 tests

## 160. Cities across, months down — medium · data-wrangling + arrays-and-hashing + sorting

_Covers: reshape-data-pivot, reshape-data-melt, reshape-data-concatenate_

**Scenario.** A climate dataset is 'long': one row per `{ city, month, temp }`. A chart wants it 'wide': one row per month, one column per city. Cities and months are text; a missing combination should show `null`.

**Task.** Write `pivotWide(rows)`: return a header row `["month", …cities sorted]`, then one row per month (sorted) with that month's temperature for each city, or `null`.

**Learn.** Pivot (long → wide) and melt (wide → long) are inverse reshapes: the same facts, keyed by (row label, column label) or by one row per fact.

**Used.** Spreadsheet pivot tables, charting libraries' wide format, feature matrices for ML, and tidy-data pipelines.

**Foundations.** A long table is a sparse map (month, city) → value; the wide table is its dense matrix with null for absent keys. Melting the pivot recovers the original rows (minus the nulls).

Walk: Look up every cell (O(m · c · n)) → A month → city → value map, then emit (O(n + m · c)) · 4 tests

## 161. Unpack the nested boxes — medium · functions-and-closures + trees-and-tree-traversal

_Covers: flatten-deeply-nested-array, nested-array-generator, chunk-array, array-prototype-last, snail-traversal_

**Scenario.** A warehouse's packing data nests boxes inside boxes as lists inside lists. For a pick list the warehouse wants the contents unpacked — but only `depth` levels deep, so that pallets (deeper boxes) stay packed.

**Task.** Write `unpack(items, depth)`: replace each nested list with its contents, as long as it is nested at most `depth` levels inside `items`. `depth = 0` returns `items` unchanged.

**Learn.** Nested lists are trees; flattening is a depth-first walk that carries a parameter (here, the remaining depth) down the call.

**Used.** Normalising API payloads, flattening nested menus or comment threads, and unpacking configuration overlays.

**Foundations.** Each list element is visited exactly once, so the cost is linear in the total number of values and lists; recursion depth is bounded by the nesting.

Walk: One level per pass (O(depth · n)) → One walk, carrying the depth (O(n)) · 6 tests

## 162. The same settings file? — medium · functions-and-closures + trees-and-tree-traversal

_Covers: json-deep-equal, differences-between-two-objects, is-object-empty, compact-object, deep-object-filter, undefined-to-null, convert-object-to-json-string, convert-json-string-to-object, make-object-immutable, immutability-helper, deep-merge-of-two-objects_

**Scenario.** A deployment tool must decide whether two JSON settings files say the same thing. Key order doesn't matter in an object, but order does matter in a list, and `1` is not `"1"`.

**Task.** Write `sameSettings(a, b)`: return whether two JSON values are deeply equal — same type; objects with the same keys and deeply equal values; lists of the same length with deeply equal items in order; equal numbers, strings, booleans or both `null`.

**Learn.** Deep equality is a recursive walk over two trees at once, with a rule per kind of node — and the rules (objects unordered, lists ordered, no type coercion) are the specification.

**Used.** Config drift detection, snapshot tests, change detection in UI state, and caching by value.

**Foundations.** Two JSON values are equal iff their canonical forms (objects with sorted keys) are equal; the recursive comparison computes that without building strings, stopping at the first difference.

Walk: Compare by kind, recurse into lists and objects (O(size)) · 8 tests

## 163. Merge two exports by id — medium · functions-and-closures + arrays-and-hashing + sorting

_Covers: join-two-arrays-by-id, group-by, sort-by, create-object-from-two-arrays, inversion-of-object, filter-elements-from-array, apply-transform-over-each-element-in-array, array-reduce-transformation, array-of-objects-to-matrix, array-wrapper, array-prototype-foreach_

**Scenario.** Two systems export customer records as `{ id, …fields }`. The merge rule: one record per id; where both systems have the id, take every field from both, and the second system wins on a field they both set. A record only one system has is kept as it is.

**Task.** Write `mergeById(a, b)`: return the merged records sorted by `id`, each as a list of `[field, value]` pairs sorted by field name (so field order never matters).

**Learn.** Joining by key is a map from key to a growing object; merge order decides who wins on conflicts. Returning sorted [field, value] pairs makes the result independent of object key order.

**Used.** Combining CRM and billing exports, upserts into a store, merging API responses, and configuration overlays.

**Foundations.** A full outer join on id, with a right-biased merge on each match: m[k] = b[k] if b has k, else a[k].

Walk: Search both lists per id (O(n²)) → One map by id, b merged over a (O(n log n)) · 5 tests

## 164. Remember the answers — medium · functions-and-closures + dynamic-programming + designing-data-structures

_Covers: memoize, memoize-ii, counter, counter-ii, allow-one-function-call, create-hello-world-function, function-composition, curry, return-length-of-arguments-passed, to-be-or-not-to-be, generate-fibonacci-sequence, factorial-generator, calculator-with-method-chaining, call-function-with-custom-context, bind-function-to-context, partial-function-with-placeholders, infinite-method-object, check-if-object-instance-of-class, repeat-string, generate-circular-array-values, date-range-generator_

**Scenario.** A pricing service calls a handful of slow, pure calculations (same input, same output) thousands of times a minute. Wrap them so each distinct (calculation, input) is computed once and every repeat is answered from memory — and count the real computations so the team can see the saving.

**Task.** Build `Memo()`: `call(name, x)` returns the result of the named calculation on `x` — one of `square`, `double`, `inc`, `neg` — computing it only the first time that (name, x) is seen; `computed()` returns how many real computations have run.

**Learn.** Memoisation trades memory for time: a pure function's results are stored by their arguments, and the cache lives in a closure (or an object) that only the wrapper can see.

**Used.** Caching API and database results, React's useMemo, compilers' and resolvers' caches, and dynamic programming top-down.

**Foundations.** It is only safe for pure functions (same input, same output, no side effects). The cache key must capture every argument — here the pair (name, x).

Walk: A cache keyed by (name, input) (O(1) per repeat) · 4 tests

## 165. A cache with an expiry — medium · functions-and-closures + designing-data-structures

_Covers: cache-with-time-limit, sleep, timeout-cancellation, interval-cancellation, custom-interval, design-cancellable-function, event-emitter, promise-time-limit, debounce, throttle_

**Scenario.** A session store keeps each session for a set lifetime. Setting a key that is still alive replaces it (and says so); a key is gone once its lifetime has passed. The service passes the current time in milliseconds on every call — no real timers.

**Task.** Build `TtlCache()`: `set(key, value, ttl, now)` stores the value until `now + ttl` (exclusive) and returns whether an unexpired value was already there; `get(key, now)` returns the live value or `−1`; `count(now)` returns how many keys are live.

**Learn.** Time is just another argument: passing `now` explicitly makes timer logic (expiry, debounce, throttle) deterministic and testable — the browser's setTimeout or a clock is plugged in later.

**Used.** Session stores, DNS and HTTP caches (TTL), rate limiters, and feature-flag caches.

**Foundations.** An entry is live iff now < setAt + ttl; with a monotone clock, once dead it stays dead, so lazy deletion on read is safe. A priority queue by expiry makes count O(log n).

Walk: Expiry stored with each value (O(1) set / get) · 4 tests

## 166. At most n downloads at once — medium · functions-and-closures + heaps-and-priority-queues + simulation

_Covers: promise-pool, execute-asynchronous-functions-in-parallel, add-two-promises, delay-the-resolution-of-each-promise, parallel-execution-of-promises-for-individual-results-retrieval, convert-callback-based-function-to-promise-based-function, query-batching_

**Scenario.** A photo app uploads a queue of files, at most `n` at a time (more would choke the phone's connection). Each file takes a known number of milliseconds. As soon as an upload finishes, the next file in the queue starts. When is the last one done?

**Task.** Write `allDoneAt(durations, n)`: start the first `n` uploads at time 0; whenever one finishes, start the next in order. Return the time the last one finishes (0 if there are none).

**Learn.** A concurrency limit is a scheduling question: with an explicit clock, 'start the next task when one finishes' is a min-heap of finish times — the same logic a promise pool runs on the event loop.

**Used.** Upload and download managers, connection pools, CI job runners with n workers, and batched API calls.

**Foundations.** List scheduling in order on n identical machines: each task goes to the machine that frees first. The makespan is the largest finish time; a min-heap finds the free machine in O(log n).

Walk: Scan the slots per upload (O(files · n)) → A heap of finish times (O(files · log n)) · 6 tests
