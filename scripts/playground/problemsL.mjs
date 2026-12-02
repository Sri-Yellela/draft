// ⭐ 47s P4 · batch v11 — the last two concepts to ⭐ deep (docs/COVERAGE.md §4): one more shell pipeline and two more data-frame
// reshapes, so shell and data wrangling each have ≥ 5 scenario items. Owner 12-01 format, draft's own words; no LeetCode text;
// no model (D190). Every answer comes from a slow `oracle` written a different way.
const W = (name, time, line = "") => ({ name, time, line });
const T = (learn, realWorld, foundations) => ({ learn, realWorld: [realWorld], foundations });

export const PROBLEMS_L = [
  { id: "the-last-few-errors", title: "The last few errors", aka: "grep … | tail -n (and the tenth line)", lc: "tenth-line", diff: "easy",
    pattern: "shell-scripting", concepts: ["shell-scripting", "queues-and-ring-buffers"], covers: ["tenth-line", "valid-phone-numbers"],
    scenario: ["When a service misbehaves, the first thing anyone types is `grep ERROR app.log | tail -n 5`. The log can be gigabytes, so the tool must not keep every matching line — only the last few it has seen."],
    statement: ["Write `lastMatching(lines, word, n)`: return the last `n` lines that contain `word`, oldest first, keeping at most `n` lines in memory as you go."],
    constraints: ["0 ≤ lines.length ≤ 10⁶", "1 ≤ n ≤ 1000"], fn: "lastMatching", params: ["lines", "word", "n"],
    explain: ["Three ERROR lines; the last two are kept.", "Fewer matches than n: all of them."],
    tests: [{ args: [["ok", "ERROR a", "ok", "ERROR b", "ERROR c"], "ERROR", 2] }, { args: [["x ERROR"], "ERROR", 5] }, { args: [[], "ERROR", 3] }, { args: [["warn", "info"], "ERROR", 1] }, { args: [["e1", "e2", "e3", "e4", "e5", "e6"], "e", 4] }],
    oracle: (lines, word, n) => { const all = lines.filter((l) => l.includes(word)); return all.slice(Math.max(0, all.length - n)); },
    idea: ["Keep a ring of the last n matches: each new match overwrites the oldest slot once the ring is full. At the end, read the ring from its oldest slot."],
    time: "O(total characters)", space: "O(n)", walk: [W("Filter everything, keep the tail", "O(matches) memory"), W("A ring of n slots", "O(n) memory")],
    teach: T("`tail -n` is a bounded queue: keep the last n items in a ring buffer, so memory stays fixed however long the input is.", "Log tailing and incident triage, 'last n events' panels in monitoring, and bounded history in shells and editors.", "A ring of size n with a write index modulo n holds exactly the last n items; reading from (count mod n) gives them oldest first."),
    js: `function lastMatching(lines, word, n) {
  const ring = new Array(n);
  let count = 0;
  for (const l of lines) if (l.includes(word)) ring[count++ % n] = l;
  const out = [];
  for (let i = Math.max(0, count - n); i < count; i++) out.push(ring[i % n]);
  return out;
}`,
    py: `def last_matching(lines, word, n):
    ring, count = [None] * n, 0
    for l in lines:
        if word in l:
            ring[count % n] = l
            count += 1
    return [ring[i % n] for i in range(max(0, count - n), count)]` },

  { id: "months-across-to-rows", title: "Months across, back to rows", aka: "Reshape Data: Melt", lc: "reshape-data-melt", diff: "medium",
    pattern: "data-wrangling", concepts: ["data-wrangling", "matrix-and-grids"], covers: ["reshape-data-melt", "reshape-data-pivot"],
    scenario: ["Finance sends a 'wide' spreadsheet: a header row `[\"product\", \"Q1\", \"Q2\", …]` and one row per product with a sales figure per quarter (blank where nothing sold). The database wants it 'long': one `[product, quarter, sales]` row per filled cell."],
    statement: ["Write `meltRows(table)`: `table[0]` is the header (the first column names the id). Return `[id, column, value]` for every non-null value, in row order then column order."],
    constraints: ["1 ≤ table.length ≤ 10⁴", "1 ≤ columns ≤ 100"], fn: "meltRows", params: ["table"],
    explain: ["Two products × two quarters, one blank.", "Only the header: no rows."],
    tests: [{ args: [[["product", "Q1", "Q2"], ["umbrella", 417, null], ["sunscreen", 120, 300]]] }, { args: [[["id", "a"]]] }, { args: [[["k", "x", "y", "z"], ["r1", null, null, 3], ["r2", 1, 2, null]]] }, { args: [[["city", "Jan"], ["Oslo", -6], ["Lima", 24]]] }],
    oracle: (t) => { const out = []; const head = t[0]; for (let r = 1; r < t.length; r++) for (let c = 1; c < head.length; c++) if (t[r][c] !== null && t[r][c] !== undefined) out.push([t[r][0], head[c], t[r][c]]); return out; },
    idea: ["Walk the grid: for every data row and every value column, a non-blank cell becomes one long row (the row's id, the column's name from the header, the value). It's the inverse of a pivot."],
    time: "O(rows · columns)", space: "O(filled cells)", walk: [W("One long row per filled cell", "O(rows · columns)")],
    teach: T("Melting (wide → long) turns column names into data: each filled cell becomes a (row id, column, value) fact — the shape most databases and plotting tools want.", "Loading spreadsheets into databases, tidy-data pipelines, and preparing charts that facet by a column.", "A wide table is a matrix indexed by (row, column); melting lists its non-null entries as triples. Pivoting those triples recovers the matrix."),
    js: `function meltRows(table) {
  const [head, ...rows] = table, out = [];
  for (const row of rows) for (let c = 1; c < head.length; c++) if (row[c] !== null) out.push([row[0], head[c], row[c]]);
  return out;
}`,
    py: `def melt_rows(table):
    head, rows = table[0], table[1:]
    return [[row[0], head[c], row[c]] for row in rows for c in range(1, len(head)) if row[c] is not None]` },

  { id: "stack-the-exports-then-label", title: "Stack the exports, then label them", aka: "Reshape Data: Concatenate (+ a left join)", lc: "reshape-data-concatenate", diff: "easy",
    pattern: "data-wrangling", concepts: ["data-wrangling", "sql-and-databases"], covers: ["reshape-data-concatenate", "create-a-dataframe-from-list", "select-data"],
    scenario: ["Two regional offices each export their sales as rows `{ store, amount }`. Head office stacks the two exports into one table, then labels each row with its store's region from a lookup table — stores missing from the lookup are labelled \"unknown\"."],
    statement: ["Write `stackAndLabel(a, b, regions)`: `regions` is a list of `{ store, region }`. Return `[store, amount, region]` for every row of `a` followed by every row of `b`."],
    constraints: ["0 ≤ a.length, b.length ≤ 10⁵"], fn: "stackAndLabel", params: ["a", "b", "regions"],
    explain: ["Rows from a, then b; store 9 isn't in the lookup.", "Nothing to stack."],
    tests: [{ args: [[{ store: 1, amount: 10 }], [{ store: 2, amount: 5 }, { store: 9, amount: 7 }], [{ store: 1, region: "North" }, { store: 2, region: "South" }]] }, { args: [[], [], []] },
      { args: [[{ store: 3, amount: 1 }, { store: 3, amount: 2 }], [], [{ store: 3, region: "East" }]] }, { args: [[], [{ store: 4, amount: 0 }], []] }],
    oracle: (a, b, regions) => [...a, ...b].map((r) => { const hit = regions.find((x) => x.store === r.store); return [r.store, r.amount, hit ? hit.region : "unknown"]; }),
    idea: ["Concatenate keeps every row of both, in order. Then a left join adds the region: build a store → region map once, and look each row up, falling back to \"unknown\"."],
    time: "O(rows + regions)", space: "O(regions)", walk: [W("Stack, then look up each store", "O(rows + regions)")],
    teach: T("Concatenation stacks tables with the same columns; a left join keeps every row of the left table and fills what the right one lacks with a default.", "Combining regional or monthly exports, enriching events with lookup tables, and building reporting tables in ETL.", "A left join of R with S on key k returns every row of R, matched to S where possible and null (here \"unknown\") where not; with a hash on S it's linear."),
    js: `function stackAndLabel(a, b, regions) {
  const region = new Map(regions.map((r) => [r.store, r.region]));
  return [...a, ...b].map((r) => [r.store, r.amount, region.has(r.store) ? region.get(r.store) : "unknown"]);
}`,
    py: `def stack_and_label(a, b, regions):
    region = {r["store"]: r["region"] for r in regions}
    return [[r["store"], r["amount"], region.get(r["store"], "unknown")] for r in a + b]` },
];
