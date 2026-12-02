# Playground review — problems v11 (scenario format)

> the last two concepts to deep — one more shell pipeline, two more data-frame reshapes. Every JS and Python solution passes every test (`node scripts/playground/checkProblems.mjs`); approved by the agent after the checks — un-approve in content/playground/approvals.json.

## 237. The last few errors — easy · shell-scripting + queues-and-ring-buffers

_Covers: tenth-line, valid-phone-numbers_

**Scenario.** When a service misbehaves, the first thing anyone types is `grep ERROR app.log | tail -n 5`. The log can be gigabytes, so the tool must not keep every matching line — only the last few it has seen.

**Task.** Write `lastMatching(lines, word, n)`: return the last `n` lines that contain `word`, oldest first, keeping at most `n` lines in memory as you go.

**Learn.** `tail -n` is a bounded queue: keep the last n items in a ring buffer, so memory stays fixed however long the input is.

**Used.** Log tailing and incident triage, 'last n events' panels in monitoring, and bounded history in shells and editors.

**Foundations.** A ring of size n with a write index modulo n holds exactly the last n items; reading from (count mod n) gives them oldest first.

Walk: Filter everything, keep the tail (O(matches) memory) → A ring of n slots (O(n) memory) · 5 tests

## 238. Months across, back to rows — medium · data-wrangling + matrix-and-grids

_Covers: reshape-data-melt, reshape-data-pivot_

**Scenario.** Finance sends a 'wide' spreadsheet: a header row `["product", "Q1", "Q2", …]` and one row per product with a sales figure per quarter (blank where nothing sold). The database wants it 'long': one `[product, quarter, sales]` row per filled cell.

**Task.** Write `meltRows(table)`: `table[0]` is the header (the first column names the id). Return `[id, column, value]` for every non-null value, in row order then column order.

**Learn.** Melting (wide → long) turns column names into data: each filled cell becomes a (row id, column, value) fact — the shape most databases and plotting tools want.

**Used.** Loading spreadsheets into databases, tidy-data pipelines, and preparing charts that facet by a column.

**Foundations.** A wide table is a matrix indexed by (row, column); melting lists its non-null entries as triples. Pivoting those triples recovers the matrix.

Walk: One long row per filled cell (O(rows · columns)) · 4 tests

## 239. Stack the exports, then label them — easy · data-wrangling + sql-and-databases

_Covers: reshape-data-concatenate, create-a-dataframe-from-list, select-data_

**Scenario.** Two regional offices each export their sales as rows `{ store, amount }`. Head office stacks the two exports into one table, then labels each row with its store's region from a lookup table — stores missing from the lookup are labelled "unknown".

**Task.** Write `stackAndLabel(a, b, regions)`: `regions` is a list of `{ store, region }`. Return `[store, amount, region]` for every row of `a` followed by every row of `b`.

**Learn.** Concatenation stacks tables with the same columns; a left join keeps every row of the left table and fills what the right one lacks with a default.

**Used.** Combining regional or monthly exports, enriching events with lookup tables, and building reporting tables in ETL.

**Foundations.** A left join of R with S on key k returns every row of R, matched to S where possible and null (here "unknown") where not; with a hash on S it's linear.

Walk: Stack, then look up each store (O(rows + regions)) · 4 tests
