// ⭐ 47s P4 · batch v7 — the gaps the coverage map still had (docs/COVERAGE.md §6): SQL (310 references), shell (4), and the
// untagged LeetCode sets — the pandas data-frame problems and the JavaScript-language set (closures, objects, timers, promises).
// The runner has no database, shell or event loop, so each item is the IDEA in code: a query's join / group / window over rows,
// a text pipeline over lines, a data frame as a list of rows, timers and promises on an explicit clock. Tables arrive as lists
// of row objects; answers are plain lists (never objects, so key order can't fail a correct answer).
// The owner's 12-01 format, draft's own words: scenario first, never naming the idea · the task · what it teaches, where it's
// used, its foundations · code on every item. No LeetCode text; no model (D190). Every answer comes from a slow `oracle`.
const W = (name, time, line = "") => ({ name, time, line });
const T = (learn, realWorld, foundations) => ({ learn, realWorld: [realWorld], foundations });

function designCase(Make, ops, args) {
  let o = null;
  const expected = ops.map((op, i) => {
    if (i === 0) { o = new Make(...args[0]); return null; }
    const r = o[op](...args[i]);
    return r === undefined ? null : r;
  });
  return { ops, args, expected };
}
class SlowTtl {
  constructor() { this.log = []; }
  set(key, value, ttl, now) { const live = this.log.some((e) => e.key === key && e.until > now && !e.gone); this.log.forEach((e) => { if (e.key === key) e.gone = true; }); this.log.push({ key, value, until: now + ttl }); return live; }
  get(key, now) { const e = this.log.find((x) => x.key === key && !x.gone && x.until > now); return e ? e.value : -1; }
  count(now) { return this.log.filter((x) => !x.gone && x.until > now).length; }
}
const FNS = { square: (x) => x * x, double: (x) => 2 * x, inc: (x) => x + 1, neg: (x) => -x };
class SlowMemo {
  constructor() { this.seen = []; this.fresh = 0; }
  call(name, x) { if (!this.seen.some((s) => s[0] === name && s[1] === x)) { this.seen.push([name, x]); this.fresh++; } return FNS[name](x); }
  computed() { return this.fresh; }
}

export const PROBLEMS_H = [
  // ══ SQL — the query's logic in code ══
  { id: "customers-who-never-bought", title: "Customers who never bought", aka: "Customers Who Never Order", lc: "customers-who-never-order", diff: "easy",
    pattern: "sql-and-databases", concepts: ["sql-and-databases"], covers: ["customers-who-never-order", "employees-with-missing-information", "find-customer-referee", "big-countries", "recyclable-and-low-fat-products", "article-views-i", "invalid-tweets", "replace-employee-id-with-the-unique-identifier", "product-sales-analysis-i", "customer-who-visited-but-did-not-make-any-transactions"],
    scenario: ["A shop exports two tables: `customers` (id, name) and `orders` (id, customerId). Marketing wants a win-back email for everyone who signed up but never placed a single order."],
    statement: ["Write `neverOrdered(customers, orders)`: return the names of customers with no order, in the customers' order."],
    constraints: ["1 ≤ customers.length ≤ 10⁵", "0 ≤ orders.length ≤ 10⁵"], fn: "neverOrdered", params: ["customers", "orders"],
    explain: ["Henry and Max have no orders.", "Everyone ordered."],
    tests: [{ args: [[{ id: 1, name: "Joe" }, { id: 2, name: "Henry" }, { id: 3, name: "Sam" }, { id: 4, name: "Max" }], [{ id: 1, customerId: 3 }, { id: 2, customerId: 1 }]] },
      { args: [[{ id: 1, name: "Ann" }], [{ id: 9, customerId: 1 }]] }, { args: [[{ id: 1, name: "A" }, { id: 2, name: "B" }], []] }, { args: [[{ id: 5, name: "Eve" }, { id: 6, name: "Eve" }], [{ id: 1, customerId: 6 }, { id: 2, customerId: 6 }]] }],
    oracle: (cs, os) => cs.filter((c) => !os.some((o) => o.customerId === c.id)).map((c) => c.name),
    idea: ["**For each customer, scan every order**: O(c · o) — a nested-loop join.", "**The turn.** Put the ids that have ordered into a set first (one pass over orders), then keep the customers whose id isn't in it. That's what a database does for `NOT IN` / `LEFT JOIN … WHERE order IS NULL` with a hash."],
    time: "O(c + o)", space: "O(o)", walk: [W("Nested loops", "O(c · o)"), W("A set of buyers, then filter", "O(c + o)")],
    teach: T("An anti-join — 'rows in A with no match in B' — is a set difference on the join key; SQL writes it as LEFT JOIN … IS NULL or NOT EXISTS.", "Win-back campaigns, orphaned-record checks, finding unbilled accounts, and data-quality reports.", "Relational algebra: A ▷ B (anti-join) = A − (A ⋉ B). A hash on the key makes it linear; a database may also use a sorted merge."),
    js: `function neverOrdered(customers, orders) {
  const bought = new Set(orders.map((o) => o.customerId));
  return customers.filter((c) => !bought.has(c.id)).map((c) => c.name);
}`,
    py: `def never_ordered(customers, orders):
    bought = {o["customerId"] for o in orders}
    return [c["name"] for c in customers if c["id"] not in bought]` },

  { id: "nth-highest-pay", title: "The n-th highest pay", aka: "Nth Highest Salary", lc: "nth-highest-salary", diff: "medium",
    pattern: "sql-and-databases", concepts: ["sql-and-databases", "sorting"], covers: ["nth-highest-salary", "second-highest-salary", "rank-scores", "biggest-single-number"],
    scenario: ["A pay-equity review needs the n-th highest salary in the company — counting each different amount once, so two people on the same pay share a place. If there aren't n different amounts, the answer is 'none'."],
    statement: ["Write `nthHighest(salaries, n)`: return the n-th largest DISTINCT value in `salaries`, or `null` if there are fewer than n distinct values."],
    constraints: ["0 ≤ salaries.length ≤ 10⁵", "1 ≤ n"], fn: "nthHighest", params: ["salaries", "n"],
    explain: ["The distinct amounts are 300, 200, 100: the second is 200.", "Only one distinct amount."],
    tests: [{ args: [[100, 200, 300], 2] }, { args: [[100], 2] }, { args: [[100, 100, 90], 2] }, { args: [[], 1] }, { args: [[5, 5, 5], 1] }, { args: [[7, 3, 9, 9, 1, 3], 3] }],
    oracle: (s, n) => { let rest = [...s]; for (let k = 1; k <= n; k++) { if (!rest.length) return null; const top = Math.max(...rest); if (k === n) return top; rest = rest.filter((x) => x !== top); } return null; },
    idea: ["**Remove the top amount n times**: O(n · m).", "**The turn.** Take the distinct amounts, sort them high to low, read position n. In SQL that's `SELECT DISTINCT … ORDER BY … DESC LIMIT 1 OFFSET n − 1`, or `DENSE_RANK()`."],
    time: "O(m log m)", space: "O(m)", walk: [W("Remove the top n times", "O(n · m)"), W("Distinct, sort, read position n", "O(m log m)")],
    teach: T("'n-th highest, ties share a place' is a dense rank: rank the DISTINCT values. Returning 'none' (NULL) for a missing rank is part of the answer, not an error.", "Pay and pricing reviews, leaderboards with ties, and 'top n' reports in BI tools.", "DENSE_RANK assigns consecutive ranks to distinct values (1, 2, 2, 3); RANK leaves gaps (1, 2, 2, 4); ROW_NUMBER breaks ties arbitrarily."),
    js: `function nthHighest(salaries, n) {
  const distinct = [...new Set(salaries)].sort((a, b) => b - a);
  return n <= distinct.length ? distinct[n - 1] : null;
}`,
    py: `def nth_highest(salaries, n):
    distinct = sorted(set(salaries), reverse=True)
    return distinct[n - 1] if n <= len(distinct) else None` },

  { id: "top-three-in-each-team", title: "The top earners in each team", aka: "Department Top Three Salaries", lc: "department-top-three-salaries", diff: "hard",
    pattern: "sql-and-databases", concepts: ["sql-and-databases", "sorting", "arrays-and-hashing"], covers: ["department-top-three-salaries", "department-highest-salary", "game-play-analysis-i", "the-latest-login-in-2020", "product-sales-analysis-iii"],
    scenario: ["HR keeps `employees` (id, name, salary, teamId) and `teams` (id, name). For a compensation committee they want, in every team, everyone whose salary is among that team's three highest DIFFERENT salaries — so if two people tie for first, both are listed and a third distinct amount can still make the cut."],
    statement: ["Write `topEarners(employees, teams)`: return `[teamName, employeeName, salary]` for every employee whose salary is one of the top three distinct salaries in their team. The order doesn't matter."],
    constraints: ["0 ≤ employees.length ≤ 10⁵"], fn: "topEarners", params: ["employees", "teams"], compare: "unordered",
    explain: ["IT's three distinct top salaries are 90k, 85k, 70k (Joe and Randy share 85k); Sales has only two people.", "One team, four people, three distinct amounts."],
    tests: [{ args: [[{ id: 1, name: "Joe", salary: 85000, teamId: 1 }, { id: 2, name: "Henry", salary: 80000, teamId: 2 }, { id: 3, name: "Sam", salary: 60000, teamId: 2 }, { id: 4, name: "Max", salary: 90000, teamId: 1 }, { id: 5, name: "Janet", salary: 69000, teamId: 1 }, { id: 6, name: "Randy", salary: 85000, teamId: 1 }, { id: 7, name: "Will", salary: 70000, teamId: 1 }], [{ id: 1, name: "IT" }, { id: 2, name: "Sales" }]] },
      { args: [[{ id: 1, name: "A", salary: 3, teamId: 1 }, { id: 2, name: "B", salary: 3, teamId: 1 }, { id: 3, name: "C", salary: 2, teamId: 1 }, { id: 4, name: "D", salary: 1, teamId: 1 }], [{ id: 1, name: "T" }]] },
      { args: [[], [{ id: 1, name: "Empty" }]] }, { args: [[{ id: 1, name: "X", salary: 10, teamId: 2 }, { id: 2, name: "Y", salary: 20, teamId: 2 }, { id: 3, name: "Z", salary: 5, teamId: 2 }, { id: 4, name: "W", salary: 1, teamId: 2 }, { id: 5, name: "V", salary: 7, teamId: 3 }], [{ id: 2, name: "Ops" }, { id: 3, name: "Law" }]] }],
    oracle: (es, ts) => es.filter((e) => new Set(es.filter((o) => o.teamId === e.teamId && o.salary > e.salary).map((o) => o.salary)).size < 3).map((e) => [ts.find((t) => t.id === e.teamId).name, e.name, e.salary]),
    idea: ["**For each employee, count the distinct higher salaries in their team**: O(n²) — fewer than three means they're in.", "**The turn.** Group employees by team once. In each group, take the distinct salaries sorted high to low and keep the first three in a set; an employee is in if their salary is in their team's set. In SQL: `DENSE_RANK() OVER (PARTITION BY team ORDER BY salary DESC) <= 3`, then join the team name."],
    time: "O(n log n)", space: "O(n)", walk: [W("Count higher salaries per person", "O(n²)"), W("Group by team, top three distinct per group", "O(n log n)")],
    teach: T("'Top k per group' is a window function: partition by the group, rank within it, filter on the rank — then join for the readable names.", "Per-region bestsellers, per-team top performers, per-customer latest orders, and per-category top products in analytics.", "A window function computes over a partition without collapsing rows (unlike GROUP BY). With DENSE_RANK, ties share a rank, so 'rank ≤ 3' keeps everyone on the top three distinct values."),
    js: `function topEarners(employees, teams) {
  const name = new Map(teams.map((t) => [t.id, t.name])), byTeam = new Map();
  for (const e of employees) { if (!byTeam.has(e.teamId)) byTeam.set(e.teamId, new Set()); byTeam.get(e.teamId).add(e.salary); }
  const top = new Map([...byTeam].map(([t, s]) => [t, new Set([...s].sort((a, b) => b - a).slice(0, 3))]));
  return employees.filter((e) => top.get(e.teamId).has(e.salary)).map((e) => [name.get(e.teamId), e.name, e.salary]);
}`,
    py: `def top_earners(employees, teams):
    name = {t["id"]: t["name"] for t in teams}
    by_team = {}
    for e in employees:
        by_team.setdefault(e["teamId"], set()).add(e["salary"])
    top = {t: set(sorted(s, reverse=True)[:3]) for t, s in by_team.items()}
    return [[name[e["teamId"]], e["name"], e["salary"]] for e in employees if e["salary"] in top[e["teamId"]]]` },

  { id: "three-in-a-row-on-the-log", title: "Three in a row on the log", aka: "Consecutive Numbers", lc: "consecutive-numbers", diff: "medium",
    pattern: "sql-and-databases", concepts: ["sql-and-databases", "sliding-window"], covers: ["consecutive-numbers", "human-traffic-of-stadium", "rising-temperature", "consecutive-available-seats", "find-the-start-and-end-number-of-continuous-ranges"],
    scenario: ["A factory sensor writes a reading per row: `{ id, code }`, ids increasing by one. Maintenance wants every error code that appeared at least three times in a row — a stuck sensor."],
    statement: ["Write `stuckCodes(log)`: `log` is ordered by `id` (consecutive ids). Return each `code` that appears in at least three consecutive rows, once each, in the order they first qualify."],
    constraints: ["1 ≤ log.length ≤ 10⁵"], fn: "stuckCodes", params: ["log"],
    explain: ["1 appears in rows 1–3.", "No code repeats three times running."],
    tests: [{ args: [[{ id: 1, code: 1 }, { id: 2, code: 1 }, { id: 3, code: 1 }, { id: 4, code: 2 }, { id: 5, code: 1 }, { id: 6, code: 2 }, { id: 7, code: 2 }]] }, { args: [[{ id: 1, code: 3 }, { id: 2, code: 3 }, { id: 3, code: 4 }]] },
      { args: [[{ id: 1, code: 7 }]] }, { args: [[{ id: 1, code: 5 }, { id: 2, code: 5 }, { id: 3, code: 5 }, { id: 4, code: 5 }, { id: 5, code: 6 }, { id: 6, code: 6 }, { id: 7, code: 6 }, { id: 8, code: 5 }, { id: 9, code: 5 }, { id: 10, code: 5 }]] }],
    oracle: (log) => { const out = []; for (let i = 0; i + 2 < log.length; i++) { const c = log[i].code; if (log[i + 1].code === c && log[i + 2].code === c && !out.includes(c)) out.push(c); } return out; },
    idea: ["**Compare each row with the next two**: O(n) — the SQL version joins the table to itself twice (id, id + 1, id + 2), or uses `LAG` / `LEAD`.", "Or keep a running count of the current streak: reset when the code changes; when it reaches 3, record the code (once)."],
    time: "O(n)", space: "O(distinct codes)", walk: [W("Self-join on id, id+1, id+2", "O(n) with an index"), W("A running streak count", "O(n)")],
    teach: T("Questions about neighbouring rows are window questions: LAG / LEAD (or a self-join on id ± 1) see the previous and next row in order.", "Stuck-sensor and repeated-error alerts, streaks in games and fitness apps, and 'three failed logins in a row' security rules.", "With rows ordered by id, a run of equal codes is a maximal interval; a 'gaps and islands' trick (id − ROW_NUMBER() per code) gives each run one group key."),
    js: `function stuckCodes(log) {
  const out = [];
  let streak = 0;
  for (let i = 0; i < log.length; i++) {
    streak = i && log[i].code === log[i - 1].code ? streak + 1 : 1;
    if (streak === 3 && !out.includes(log[i].code)) out.push(log[i].code);
  }
  return out;
}`,
    py: `def stuck_codes(log):
    out, streak = [], 0
    for i, row in enumerate(log):
        streak = streak + 1 if i and row["code"] == log[i - 1]["code"] else 1
        if streak == 3 and row["code"] not in out:
            out.append(row["code"])
    return out` },

  { id: "managers-with-big-teams", title: "Managers with big teams", aka: "Managers with at Least 5 Direct Reports", lc: "managers-with-at-least-5-direct-reports", diff: "medium",
    pattern: "sql-and-databases", concepts: ["sql-and-databases", "arrays-and-hashing"], covers: ["managers-with-at-least-5-direct-reports", "employees-earning-more-than-their-managers", "the-number-of-employees-which-report-to-each-employee", "classes-more-than-5-students", "customer-placing-the-largest-number-of-orders", "actors-and-directors-who-cooperated-at-least-three-times"],
    scenario: ["An HR table lists `{ id, name, managerId }` (managerId is null for the CEO). For a span-of-control review, leadership wants every manager with at least `k` direct reports."],
    statement: ["Write `bigTeams(people, k)`: return the names of everyone with at least `k` people whose `managerId` is their `id`, in the table's order."],
    constraints: ["1 ≤ people.length ≤ 10⁵", "1 ≤ k"], fn: "bigTeams", params: ["people", "k"],
    explain: ["John (id 101) manages five people.", "With k = 1, both managers."],
    tests: [{ args: [[{ id: 101, name: "John", managerId: null }, { id: 102, name: "Dan", managerId: 101 }, { id: 103, name: "James", managerId: 101 }, { id: 104, name: "Amy", managerId: 101 }, { id: 105, name: "Anne", managerId: 101 }, { id: 106, name: "Ron", managerId: 101 }], 5] },
      { args: [[{ id: 1, name: "A", managerId: null }, { id: 2, name: "B", managerId: 1 }, { id: 3, name: "C", managerId: 2 }], 1] }, { args: [[{ id: 1, name: "Solo", managerId: null }], 1] }, { args: [[{ id: 1, name: "A", managerId: null }, { id: 2, name: "B", managerId: 1 }, { id: 3, name: "C", managerId: 1 }, { id: 4, name: "D", managerId: 9 }], 2] }],
    oracle: (ps, k) => ps.filter((p) => ps.filter((q) => q.managerId === p.id).length >= k).map((p) => p.name),
    idea: ["**For each person, count the rows pointing at them**: O(n²) — a self-join.", "**The turn.** One pass counting reports per managerId (GROUP BY managerId HAVING COUNT(*) ≥ k), then keep the people whose id has a big enough count."],
    time: "O(n)", space: "O(n)", walk: [W("Self-join, count per person", "O(n²)"), W("Group by managerId, then filter", "O(n)")],
    teach: T("A self-join relates a table to itself (employee ↔ manager); GROUP BY … HAVING filters on an aggregate after grouping, where WHERE can't reach.", "Org-chart analytics, span-of-control reviews, referral programmes (who referred the most), and graph-shaped data stored as rows.", "WHERE filters rows before grouping; HAVING filters groups after aggregation. A hash on the grouping key makes GROUP BY one pass."),
    js: `function bigTeams(people, k) {
  const reports = new Map();
  for (const p of people) if (p.managerId !== null) reports.set(p.managerId, (reports.get(p.managerId) || 0) + 1);
  return people.filter((p) => (reports.get(p.id) || 0) >= k).map((p) => p.name);
}`,
    py: `def big_teams(people, k):
    reports = {}
    for p in people:
        if p["managerId"] is not None:
            reports[p["managerId"]] = reports.get(p["managerId"], 0) + 1
    return [p["name"] for p in people if reports.get(p["id"], 0) >= k]` },

  { id: "one-row-per-email", title: "One row per email", aka: "Delete Duplicate Emails", lc: "delete-duplicate-emails", diff: "easy",
    pattern: "sql-and-databases", concepts: ["sql-and-databases", "arrays-and-hashing"], covers: ["delete-duplicate-emails", "duplicate-emails", "find-users-with-valid-e-mails", "fix-names-in-a-table"],
    scenario: ["A newsletter table `{ id, email }` has the same address signed up several times. Before the next send, keep only the earliest signup (smallest id) for each email and delete the rest."],
    statement: ["Write `keepFirst(rows)`: return the ids that remain after keeping, for each email, only the row with the smallest id — sorted by id."],
    constraints: ["1 ≤ rows.length ≤ 10⁵"], fn: "keepFirst", params: ["rows"],
    explain: ["john@ appears at ids 1 and 3: 3 goes.", "No duplicates."],
    tests: [{ args: [[{ id: 1, email: "john@example.com" }, { id: 2, email: "bob@example.com" }, { id: 3, email: "john@example.com" }]] }, { args: [[{ id: 4, email: "a@x" }, { id: 2, email: "b@x" }]] },
      { args: [[{ id: 9, email: "z@x" }, { id: 3, email: "z@x" }, { id: 5, email: "z@x" }]] }, { args: [[{ id: 1, email: "a" }, { id: 2, email: "b" }, { id: 3, email: "a" }, { id: 4, email: "b" }, { id: 5, email: "c" }]] }],
    oracle: (rows) => rows.filter((r) => !rows.some((o) => o.email === r.email && o.id < r.id)).map((r) => r.id).sort((a, b) => a - b),
    idea: ["**For each row, look for an earlier row with the same email** (the SQL self-join `p1.email = p2.email AND p1.id > p2.id`): O(n²).", "**The turn.** One pass keeping the smallest id per email in a map; the map's values are the survivors."],
    time: "O(n log n)", space: "O(n)", walk: [W("Self-join on email", "O(n²)"), W("Smallest id per email", "O(n) + the sort")],
    teach: T("De-duplication keeps one representative per key — here MIN(id) per email — and deletes everything else.", "Cleaning signup and CRM tables, idempotent imports, and 'latest record per key' snapshots in data warehouses.", "GROUP BY email with MIN(id) is the set of survivors; DELETE … WHERE id NOT IN (that set) removes the rest. A unique index then stops it happening again."),
    js: `function keepFirst(rows) {
  const first = new Map();
  for (const r of rows) if (!first.has(r.email) || r.id < first.get(r.email)) first.set(r.email, r.id);
  return [...first.values()].sort((a, b) => a - b);
}`,
    py: `def keep_first(rows):
    first = {}
    for r in rows:
        if r["email"] not in first or r["id"] < first[r["email"]]:
            first[r["email"]] = r["id"]
    return sorted(first.values())` },

  { id: "warmer-than-yesterday", title: "Warmer than yesterday", aka: "Rising Temperature", lc: "rising-temperature", diff: "easy",
    pattern: "sql-and-databases", concepts: ["sql-and-databases"], covers: ["rising-temperature", "game-play-analysis-iv", "average-time-of-process-per-machine"],
    scenario: ["A weather table holds `{ id, day, temp }`, where `day` is an ISO date like \"2026-01-03\". Rows aren't in date order and some days are missing. The almanac wants the ids of days warmer than the calendar day right before them (a missing yesterday doesn't count)."],
    statement: ["Write `warmerDays(rows)`: return the ids whose `temp` is higher than the row for the previous calendar day, sorted by id."],
    constraints: ["1 ≤ rows.length ≤ 10⁵", "days distinct"], fn: "warmerDays", params: ["rows"],
    explain: ["Jan 2 (25 > 10) and Jan 4 (30 > 20).", "Jan 3 has no Jan 2 to compare with."],
    tests: [{ args: [[{ id: 1, day: "2015-01-01", temp: 10 }, { id: 2, day: "2015-01-02", temp: 25 }, { id: 3, day: "2015-01-03", temp: 20 }, { id: 4, day: "2015-01-04", temp: 30 }]] },
      { args: [[{ id: 1, day: "2026-01-01", temp: 5 }, { id: 2, day: "2026-01-03", temp: 9 }]] }, { args: [[{ id: 7, day: "2024-03-01", temp: 3 }, { id: 3, day: "2024-02-29", temp: 1 }, { id: 5, day: "2023-12-31", temp: 0 }, { id: 6, day: "2024-01-01", temp: -1 }]] }],
    oracle: (rows) => rows.filter((r) => rows.some((p) => (Date.parse(r.day) - Date.parse(p.day)) === 86400000 && r.temp > p.temp)).map((r) => r.id).sort((a, b) => a - b),
    idea: ["**Compare every pair of rows** for 'one day apart': O(n²) — the SQL self-join on DATEDIFF = 1.", "**The turn.** Index the rows by date; for each row, compute yesterday's date and look it up directly."],
    time: "O(n log n)", space: "O(n)", walk: [W("Every pair", "O(n²)"), W("Index by date, look up yesterday", "O(n) + the sort")],
    teach: T("Dates are values with arithmetic: 'the previous day' is a computed key, not 'the previous row' — rows can be missing or out of order.", "Day-over-day metrics, retention (did they come back the next day?), and anomaly checks in time series.", "Converting a date to a day number makes 'yesterday' = n − 1; leap days and month ends are handled by the calendar arithmetic, not by string tricks."),
    js: `function warmerDays(rows) {
  const day = (s) => Math.round(Date.parse(s + "T00:00:00Z") / 86400000);
  const byDay = new Map(rows.map((r) => [day(r.day), r.temp]));
  return rows.filter((r) => byDay.has(day(r.day) - 1) && r.temp > byDay.get(day(r.day) - 1)).map((r) => r.id).sort((a, b) => a - b);
}`,
    py: `from datetime import date, timedelta

def warmer_days(rows):
    by_day = {date.fromisoformat(r["day"]): r["temp"] for r in rows}
    out = []
    for r in rows:
        y = date.fromisoformat(r["day"]) - timedelta(days=1)
        if y in by_day and r["temp"] > by_day[y]:
            out.append(r["id"])
    return sorted(out)` },

  { id: "swap-neighbouring-seats", title: "Swap neighbouring seats", aka: "Exchange Seats", lc: "exchange-seats", diff: "medium",
    pattern: "sql-and-databases", concepts: ["sql-and-databases", "simulation"], covers: ["exchange-seats", "swap-salary", "tree-node"],
    scenario: ["A seating table lists `{ id, student }` with ids 1, 2, 3 … A teacher swaps every pair of neighbours: 1 ↔ 2, 3 ↔ 4, … With an odd number of students, the last one stays put."],
    statement: ["Write `swapSeats(seats)`: return the student names in seat order (by id) after the swap."],
    constraints: ["1 ≤ seats.length ≤ 10⁵", "ids are 1 … n"], fn: "swapSeats", params: ["seats"],
    explain: ["Pairs swap; Jeames (seat 5) stays.", "One student."],
    tests: [{ args: [[{ id: 1, student: "Abbot" }, { id: 2, student: "Doris" }, { id: 3, student: "Emerson" }, { id: 4, student: "Green" }, { id: 5, student: "Jeames" }]] }, { args: [[{ id: 1, student: "Solo" }]] },
      { args: [[{ id: 2, student: "B" }, { id: 1, student: "A" }]] }, { args: [[{ id: 3, student: "C" }, { id: 1, student: "A" }, { id: 4, student: "D" }, { id: 2, student: "B" }]] }],
    oracle: (s) => { const n = s.length, name = (id) => s.find((r) => r.id === id).student; return Array.from({ length: n }, (_, i) => { const id = i + 1; return name(id % 2 ? (id === n ? id : id + 1) : id - 1); }); },
    idea: ["Compute each seat's new id instead of moving names: odd ids move to id + 1 (unless it's the last seat), even ids to id − 1. Then read the names in new-id order — in SQL a `CASE` on `id % 2`, then `ORDER BY`."],
    time: "O(n log n)", space: "O(n)", walk: [W("A CASE on the id's parity, then order", "O(n log n)")],
    teach: T("Rearranging rows is often re-keying them: compute the new position with arithmetic (CASE / MOD), then sort — no row-by-row moves.", "Re-pairing schedules, swapping columns or keys in migrations, and reordering exports.", "The mapping id → new id is a bijection on 1 … n (pairs swap, a final odd seat is fixed), so sorting by new id lists every student exactly once."),
    js: `function swapSeats(seats) {
  const n = seats.length;
  const moved = seats.map((r) => [r.id % 2 ? (r.id === n ? r.id : r.id + 1) : r.id - 1, r.student]);
  return moved.sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}`,
    py: `def swap_seats(seats):
    n = len(seats)
    moved = [((r["id"] if r["id"] == n else r["id"] + 1) if r["id"] % 2 else r["id"] - 1, r["student"]) for r in seats]
    return [name for _, name in sorted(moved)]` },

  // ══ SHELL — the pipeline's logic in code ══
  { id: "words-that-come-up-most", title: "The words that come up most", aka: "Word Frequency", lc: "word-frequency", diff: "easy",
    pattern: "shell-scripting", concepts: ["shell-scripting", "arrays-and-hashing", "sorting"], covers: ["word-frequency"],
    scenario: ["An ops engineer would normally pipe a log through `tr | sort | uniq -c | sort -rn`. The job now runs where there is no shell. Given the text, list each word with how many times it appears, most frequent first (ties alphabetical)."],
    statement: ["Write `wordCounts(text)`: words are runs of non-space characters. Return `[word, count]` pairs, by count descending, then by word."],
    constraints: ["0 ≤ text.length ≤ 10⁵"], fn: "wordCounts", params: ["text"],
    explain: ["the ×4, is ×3, sunny ×2, day ×1.", "Spaces and line breaks both separate words."],
    tests: [{ args: ["the day is sunny the the\nthe sunny is is"] }, { args: ["a  b\n\nb"] }, { args: [""] }, { args: ["x"] }, { args: ["b a c a b a"] }],
    oracle: (text) => { const words = text.split(/\s+/).filter(Boolean), uniq = [...new Set(words)]; return uniq.map((w) => [w, words.filter((x) => x === w).length]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)); },
    idea: ["The pipeline's steps, in code: split on whitespace (`tr -s ' ' '\\n'`), count each word (`sort | uniq -c`), sort by count then word (`sort -rn`)."],
    time: "O(n + u log u)", space: "O(u)", walk: [W("Split, count, sort", "O(n + u log u)")],
    teach: T("A shell pipeline is a chain of small transforms — split, count, sort; the same chain in code is a map of counts and one sort.", "Log analysis, top error messages, keyword frequency in support tickets, and quick corpus statistics.", "Counting with a hash map is O(n); sorting the u distinct words is O(u log u). A stable multi-key sort (count desc, word asc) gives a deterministic order."),
    js: `function wordCounts(text) {
  const count = new Map();
  for (const w of text.split(/\\s+/)) if (w) count.set(w, (count.get(w) || 0) + 1);
  return [...count].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
}`,
    py: `def word_counts(text):
    count = {}
    for w in text.split():
        count[w] = count.get(w, 0) + 1
    return [[w, c] for w, c in sorted(count.items(), key=lambda x: (-x[1], x[0]))]` },

  { id: "turn-the-table-sideways", title: "Turn the table sideways", aka: "Transpose File", lc: "transpose-file", diff: "medium",
    pattern: "shell-scripting", concepts: ["shell-scripting", "matrix-and-grids"], covers: ["transpose-file"],
    scenario: ["A report tool exports a table as lines of space-separated fields, one record per line. A downstream system wants the fields as rows instead — the first line made of every record's first field, and so on. Every line has the same number of fields."],
    statement: ["Write `transposeLines(lines)`: return the transposed lines, fields joined by single spaces."],
    constraints: ["1 ≤ lines.length ≤ 10⁴"], fn: "transposeLines", params: ["lines"],
    explain: ["The name column becomes the first line.", "One line becomes one field per line."],
    tests: [{ args: [["name age", "alice 21", "ryan 30"]] }, { args: [["a b c"]] }, { args: [["x", "y", "z"]] }, { args: [["1 2", "3 4", "5 6", "7 8"]] }],
    oracle: (lines) => { const g = lines.map((l) => l.split(" ")); const out = []; for (let c = 0; c < g[0].length; c++) { let s = ""; for (let r = 0; r < g.length; r++) s += (r ? " " : "") + g[r][c]; out.push(s); } return out; },
    idea: ["Split each line into fields; field c of every line, in line order, makes output line c (awk keeps an array per column and prints them at END)."],
    time: "O(total fields)", space: "O(total fields)", walk: [W("A list per column, joined at the end", "O(total fields)")],
    teach: T("Transposing is re-indexing: cell (r, c) moves to (c, r). Streaming tools must buffer the whole input, because the first output line needs the last input line.", "Pivoting CSV exports, reshaping sensor dumps, and converting row-oriented to column-oriented formats (Parquet, Arrow).", "For an r × c grid the transpose is c × r with Tᵢⱼ = Aⱼᵢ; it is its own inverse."),
    js: `function transposeLines(lines) {
  const cols = [];
  for (const line of lines) line.split(" ").forEach((f, c) => (cols[c] ||= []).push(f));
  return cols.map((c) => c.join(" "));
}`,
    py: `def transpose_lines(lines):
    rows = [l.split(" ") for l in lines]
    return [" ".join(col) for col in zip(*rows)]` },

  { id: "lines-that-are-phone-numbers", title: "Lines that are phone numbers", aka: "Valid Phone Numbers", lc: "valid-phone-numbers", diff: "easy",
    pattern: "shell-scripting", concepts: ["shell-scripting", "state-machines-and-parsing"], covers: ["valid-phone-numbers", "tenth-line"],
    scenario: ["A contacts export has one phone number per line, typed by hand. The importer only accepts two shapes — `(123) 456-7890` and `123-456-7890` — and wants the lines that already fit, unchanged and in order (what `grep -E` would print)."],
    statement: ["Write `validPhones(lines)`: return the lines that are exactly `(xxx) xxx-xxxx` or `xxx-xxx-xxxx`, where each x is a digit."],
    constraints: ["0 ≤ lines.length ≤ 10⁴"], fn: "validPhones", params: ["lines"],
    explain: ["The middle line has the wrong grouping.", "Nothing fits."],
    tests: [{ args: [["987-123-4567", "123 456 7890", "(123) 456-7890"]] }, { args: [["(12) 345-6789", "1234567890"]] }, { args: [[]] }, { args: [["000-000-0000", "(999) 999-9999 ", "(999) 999-9999", "999-9999-999"]] }],
    oracle: (lines) => lines.filter((l) => { const shape = l.replace(/\d/g, "x"); return shape === "(xxx) xxx-xxxx" || shape === "xxx-xxx-xxxx"; }),
    idea: ["Each allowed shape is a tiny machine: read character by character, digit where a digit must be, the exact punctuation elsewhere, nothing extra at the end. A regular expression writes that machine in one line: `^(\\(\\d{3}\\) |\\d{3}-)\\d{3}-\\d{4}$`."],
    time: "O(total characters)", space: "O(1)", walk: [W("Match each line against the two shapes", "O(total characters)")],
    teach: T("A regular expression is a compact description of a finite-state machine; anchoring it (^ … $) means the whole line must match, not just part of it.", "Input validation in forms and imports, log filtering with grep, and data cleaning before loading.", "Regular languages are exactly those recognised by finite automata; ^…$ anchors stop a partial match counting as a whole-line match."),
    js: `function validPhones(lines) {
  return lines.filter((l) => /^(\\(\\d{3}\\) |\\d{3}-)\\d{3}-\\d{4}$/.test(l));
}`,
    py: `import re

def valid_phones(lines):
    pat = re.compile(r"(\\(\\d{3}\\) |\\d{3}-)\\d{3}-\\d{4}")
    return [l for l in lines if pat.fullmatch(l)]` },

  // ══ DATA WRANGLING — the data frame as a list of rows (the pandas set) ══
  { id: "clean-the-signup-export", title: "Clean the signup export", aka: "the pandas basics (select, drop, fill, rename, new column)", lc: "drop-duplicate-rows", diff: "easy",
    pattern: "data-wrangling", concepts: ["data-wrangling", "arrays-and-hashing"], covers: ["create-a-dataframe-from-list", "get-the-size-of-a-dataframe", "display-the-first-three-rows", "select-data", "create-a-new-column", "drop-duplicate-rows", "drop-missing-data", "modify-columns", "rename-columns", "change-data-type", "fill-missing-data", "method-chaining"],
    scenario: ["An events team exports signups as rows `{ name, email, tickets, price }`. Before the finance hand-off it must: drop rows with no name; treat a missing ticket count as 0; keep only the first row for each email; and add the amount owed (tickets × price)."],
    statement: ["Write `cleanSignups(rows)`: apply those steps in that order and return `[name, email, tickets, owed]` for each remaining row, in the original order. Missing values are `null`."],
    constraints: ["0 ≤ rows.length ≤ 10⁵"], fn: "cleanSignups", params: ["rows"],
    explain: ["The nameless row goes; Ann's second signup goes; Bo's missing tickets count as 0.", "Nothing to clean."],
    tests: [{ args: [[{ name: "Ann", email: "a@x", tickets: 2, price: 10 }, { name: null, email: "n@x", tickets: 1, price: 10 }, { name: "Bo", email: "b@x", tickets: null, price: 10 }, { name: "Ann", email: "a@x", tickets: 5, price: 10 }]] },
      { args: [[{ name: "Cy", email: "c@x", tickets: 1, price: 25 }]] }, { args: [[]] }, { args: [[{ name: null, email: "a@x", tickets: 3, price: 5 }, { name: "Late", email: "a@x", tickets: 4, price: 5 }]] }],
    oracle: (rows) => { let r = rows.filter((x) => x.name !== null); r = r.map((x) => ({ ...x, tickets: x.tickets === null ? 0 : x.tickets })); r = r.filter((x, i) => r.findIndex((y) => y.email === x.email) === i); return r.map((x) => [x.name, x.email, x.tickets, x.tickets * x.price]); },
    idea: ["Each step is one pass over the rows, the way a data frame chains them: filter (dropna on name), map (fillna on tickets), de-duplicate on a key (drop_duplicates keeping the first), derive a column. Order matters: de-duplicating before dropping nameless rows would keep a different 'first'."],
    time: "O(n)", space: "O(n)", walk: [W("Filter → fill → de-duplicate → derive", "O(n)")],
    teach: T("Data cleaning is a pipeline of row filters, column fills, key-based de-duplication and derived columns — and the order of the steps changes the result.", "ETL jobs, finance and CRM hand-offs, and preparing training data for models.", "Each step is a pure function from table to table, so a chain is their composition; de-duplication with 'keep first' depends on row order, so it isn't commutative with filtering."),
    js: `function cleanSignups(rows) {
  const seen = new Set(), out = [];
  for (const r of rows) {
    if (r.name === null) continue;
    const tickets = r.tickets === null ? 0 : r.tickets;
    if (seen.has(r.email)) continue;
    seen.add(r.email);
    out.push([r.name, r.email, tickets, tickets * r.price]);
  }
  return out;
}`,
    py: `def clean_signups(rows):
    seen, out = set(), []
    for r in rows:
        if r["name"] is None:
            continue
        tickets = 0 if r["tickets"] is None else r["tickets"]
        if r["email"] in seen:
            continue
        seen.add(r["email"])
        out.append([r["name"], r["email"], tickets, tickets * r["price"]])
    return out` },

  { id: "cities-across-months-down", title: "Cities across, months down", aka: "Reshape Data: Pivot", lc: "reshape-data-pivot", diff: "medium",
    pattern: "data-wrangling", concepts: ["data-wrangling", "arrays-and-hashing", "sorting"], covers: ["reshape-data-pivot", "reshape-data-melt", "reshape-data-concatenate"],
    scenario: ["A climate dataset is 'long': one row per `{ city, month, temp }`. A chart wants it 'wide': one row per month, one column per city. Cities and months are text; a missing combination should show `null`."],
    statement: ["Write `pivotWide(rows)`: return a header row `[\"month\", …cities sorted]`, then one row per month (sorted) with that month's temperature for each city, or `null`."],
    constraints: ["0 ≤ rows.length ≤ 10⁵", "each (city, month) at most once"], fn: "pivotWide", params: ["rows"],
    explain: ["Two cities × two months.", "Lima has no reading for February."],
    tests: [{ args: [[{ city: "Jacksonville", month: "January", temp: 13 }, { city: "Jacksonville", month: "February", temp: 23 }, { city: "ElPaso", month: "January", temp: 20 }, { city: "ElPaso", month: "February", temp: 6 }]] },
      { args: [[{ city: "Oslo", month: "02", temp: -4 }, { city: "Lima", month: "01", temp: 24 }, { city: "Oslo", month: "01", temp: -6 }]] }, { args: [[]] }, { args: [[{ city: "A", month: "m", temp: 1 }]] }],
    oracle: (rows) => { const cities = [...new Set(rows.map((r) => r.city))].sort(), months = [...new Set(rows.map((r) => r.month))].sort(); return [["month", ...cities], ...months.map((m) => [m, ...cities.map((c) => { const r = rows.find((x) => x.city === c && x.month === m); return r ? r.temp : null; })])]; },
    idea: ["**Look up each (month, city) cell** in the rows: O(months · cities · n).", "**The turn.** One pass putting each reading into a map keyed by month then city; then emit the header and each month's row in sorted order, `null` where a cell is empty. Melting is the reverse: one output row per filled cell."],
    time: "O(n + months · cities)", space: "O(n)", walk: [W("Look up every cell", "O(m · c · n)"), W("A month → city → value map, then emit", "O(n + m · c)")],
    teach: T("Pivot (long → wide) and melt (wide → long) are inverse reshapes: the same facts, keyed by (row label, column label) or by one row per fact.", "Spreadsheet pivot tables, charting libraries' wide format, feature matrices for ML, and tidy-data pipelines.", "A long table is a sparse map (month, city) → value; the wide table is its dense matrix with null for absent keys. Melting the pivot recovers the original rows (minus the nulls)."),
    js: `function pivotWide(rows) {
  const grid = new Map(), cities = new Set();
  for (const r of rows) { cities.add(r.city); if (!grid.has(r.month)) grid.set(r.month, new Map()); grid.get(r.month).set(r.city, r.temp); }
  const cs = [...cities].sort(), months = [...grid.keys()].sort();
  return [["month", ...cs], ...months.map((m) => [m, ...cs.map((c) => (grid.get(m).has(c) ? grid.get(m).get(c) : null))])];
}`,
    py: `def pivot_wide(rows):
    grid, cities = {}, set()
    for r in rows:
        cities.add(r["city"])
        grid.setdefault(r["month"], {})[r["city"]] = r["temp"]
    cs = sorted(cities)
    out = [["month"] + cs]
    for m in sorted(grid):
        out.append([m] + [grid[m].get(c) for c in cs])
    return out` },

  // ══ FUNCTIONS, CLOSURES AND OBJECTS — the JavaScript-language set, in either language ══
  { id: "unpack-the-nested-boxes", title: "Unpack the nested boxes", aka: "Flatten Deeply Nested Array", lc: "flatten-deeply-nested-array", diff: "medium",
    pattern: "functions-and-closures", concepts: ["functions-and-closures", "trees-and-tree-traversal"], covers: ["flatten-deeply-nested-array", "nested-array-generator", "chunk-array", "array-prototype-last", "snail-traversal"],
    scenario: ["A warehouse's packing data nests boxes inside boxes as lists inside lists. For a pick list the warehouse wants the contents unpacked — but only `depth` levels deep, so that pallets (deeper boxes) stay packed."],
    statement: ["Write `unpack(items, depth)`: replace each nested list with its contents, as long as it is nested at most `depth` levels inside `items`. `depth = 0` returns `items` unchanged."],
    constraints: ["0 ≤ total values ≤ 10⁵", "0 ≤ depth ≤ 1000"], fn: "unpack", params: ["items", "depth"],
    explain: ["One level: [1, 2, [3]] inside opens, [3] stays.", "Depth 0 changes nothing."],
    tests: [{ args: [[1, [2, [3]], 4], 1] }, { args: [[1, [2, [3]], 4], 0] }, { args: [[[1, [2, [3, [4]]]]], 10] }, { args: [[], 3] }, { args: [[[[]], [[1]], 2], 1] }, { args: [[0, [1, 2, 3], [4, 5, 6], [7, [8, 9, 10], [11, 12]], [13, 14, 15]], 2] }],
    oracle: (items, depth) => { let a = items; for (let d = 0; d < depth; d++) { const next = []; for (const x of a) if (Array.isArray(x)) next.push(...x); else next.push(x); a = next; } return a; },
    idea: ["**Open one level at a time**, depth times: O(depth · n).", "**The turn.** Walk the boxes once, carrying how deep you are: a list met at depth < `depth` is opened (walk into it one level deeper), otherwise copied as it is. Each value is touched once."],
    time: "O(n)", space: "O(nesting)", walk: [W("One level per pass", "O(depth · n)"), W("One walk, carrying the depth", "O(n)")],
    teach: T("Nested lists are trees; flattening is a depth-first walk that carries a parameter (here, the remaining depth) down the call.", "Normalising API payloads, flattening nested menus or comment threads, and unpacking configuration overlays.", "Each list element is visited exactly once, so the cost is linear in the total number of values and lists; recursion depth is bounded by the nesting."),
    js: `function unpack(items, depth) {
  const out = [];
  const walk = (list, d) => {
    for (const x of list) {
      if (Array.isArray(x) && d < depth) walk(x, d + 1);
      else out.push(x);
    }
  };
  walk(items, 0);
  return out;
}`,
    py: `def unpack(items, depth):
    out = []
    def walk(lst, d):
        for x in lst:
            if isinstance(x, list) and d < depth:
                walk(x, d + 1)
            else:
                out.append(x)
    walk(items, 0)
    return out` },

  { id: "same-settings-file", title: "The same settings file?", aka: "JSON Deep Equal", lc: "json-deep-equal", diff: "medium",
    pattern: "functions-and-closures", concepts: ["functions-and-closures", "trees-and-tree-traversal"], covers: ["json-deep-equal", "differences-between-two-objects", "is-object-empty", "compact-object", "deep-object-filter", "undefined-to-null", "convert-object-to-json-string", "convert-json-string-to-object", "make-object-immutable", "immutability-helper", "deep-merge-of-two-objects"],
    scenario: ["A deployment tool must decide whether two JSON settings files say the same thing. Key order doesn't matter in an object, but order does matter in a list, and `1` is not `\"1\"`."],
    statement: ["Write `sameSettings(a, b)`: return whether two JSON values are deeply equal — same type; objects with the same keys and deeply equal values; lists of the same length with deeply equal items in order; equal numbers, strings, booleans or both `null`."],
    constraints: ["values are valid JSON"], fn: "sameSettings", params: ["a", "b"],
    explain: ["Key order differs; the content is the same.", "A list's order matters."],
    tests: [{ args: [{ x: 1, y: 2 }, { y: 2, x: 1 }] }, { args: [[1, 2], [2, 1]] }, { args: [{ a: [1, { b: null }] }, { a: [1, { b: null }] }] }, { args: [1, "1"] }, { args: [{}, []] }, { args: [{ a: 1 }, { a: 1, b: 2 }] }, { args: [null, null] }, { args: [{ k: [true, false] }, { k: [true, false, false] }] }],
    oracle: (a, b) => { const canon = (v) => (Array.isArray(v) ? "[" + v.map(canon).join(",") + "]" : v && typeof v === "object" ? "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canon(v[k])).join(",") + "}" : JSON.stringify(v)); return canon(a) === canon(b); },
    idea: ["Compare structurally: first the kind of value (null, list, object, or a scalar); scalars compare directly; lists compare item by item; objects compare their key sets, then each key's values — recursively."],
    time: "O(size)", space: "O(depth)", walk: [W("Compare by kind, recurse into lists and objects", "O(size)")],
    teach: T("Deep equality is a recursive walk over two trees at once, with a rule per kind of node — and the rules (objects unordered, lists ordered, no type coercion) are the specification.", "Config drift detection, snapshot tests, change detection in UI state, and caching by value.", "Two JSON values are equal iff their canonical forms (objects with sorted keys) are equal; the recursive comparison computes that without building strings, stopping at the first difference."),
    js: `function sameSettings(a, b) {
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return a === b;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => sameSettings(x, b[i]));
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && sameSettings(a[k], b[k]));
}`,
    py: `def same_settings(a, b):
    if isinstance(a, bool) or isinstance(b, bool):
        return type(a) is type(b) and a == b
    if isinstance(a, list) and isinstance(b, list):
        return len(a) == len(b) and all(same_settings(x, y) for x, y in zip(a, b))
    if isinstance(a, dict) and isinstance(b, dict):
        return a.keys() == b.keys() and all(same_settings(a[k], b[k]) for k in a)
    if type(a) is not type(b) and not (isinstance(a, (int, float)) and isinstance(b, (int, float))):
        return False
    return a == b` },

  { id: "merge-two-exports-by-id", title: "Merge two exports by id", aka: "Join Two Arrays by ID", lc: "join-two-arrays-by-id", diff: "medium",
    pattern: "functions-and-closures", concepts: ["functions-and-closures", "arrays-and-hashing", "sorting"], covers: ["join-two-arrays-by-id", "group-by", "sort-by", "create-object-from-two-arrays", "inversion-of-object", "filter-elements-from-array", "apply-transform-over-each-element-in-array", "array-reduce-transformation", "array-of-objects-to-matrix", "array-wrapper", "array-prototype-foreach"],
    scenario: ["Two systems export customer records as `{ id, …fields }`. The merge rule: one record per id; where both systems have the id, take every field from both, and the second system wins on a field they both set. A record only one system has is kept as it is."],
    statement: ["Write `mergeById(a, b)`: return the merged records sorted by `id`, each as a list of `[field, value]` pairs sorted by field name (so field order never matters)."],
    constraints: ["0 ≤ a.length, b.length ≤ 10⁵", "ids unique within each list"], fn: "mergeById", params: ["a", "b"],
    explain: ["id 1 has fields from both, b's y wins.", "No overlap: both kept."],
    tests: [{ args: [[{ id: 1, x: 1, y: 1 }, { id: 2, x: 9 }], [{ id: 1, y: 5, z: 3 }, { id: 3, x: 0 }]] }, { args: [[{ id: 2, a: "p" }], [{ id: 1, a: "q" }]] }, { args: [[], []] }, { args: [[{ id: 5, n: null }], [{ id: 5, n: 1 }]] }, { args: [[{ id: 3, x: 1 }, { id: 1, x: 2 }], [{ id: 2, y: 3 }, { id: 1, y: 4 }]] }],
    oracle: (a, b) => { const ids = [...new Set([...a, ...b].map((r) => r.id))].sort((x, y) => x - y); return ids.map((id) => { const m = { ...(a.find((r) => r.id === id) || {}), ...(b.find((r) => r.id === id) || {}) }; return Object.keys(m).sort().map((k) => [k, m[k]]); }); },
    idea: ["**For each id, search both lists**: O(n²).", "**The turn.** Index the records by id in one map: put every record from `a`, then merge every record from `b` into the entry for its id (b's fields overwrite). Sort the ids once at the end."],
    time: "O(n log n)", space: "O(n)", walk: [W("Search both lists per id", "O(n²)"), W("One map by id, b merged over a", "O(n log n)")],
    teach: T("Joining by key is a map from key to a growing object; merge order decides who wins on conflicts. Returning sorted [field, value] pairs makes the result independent of object key order.", "Combining CRM and billing exports, upserts into a store, merging API responses, and configuration overlays.", "A full outer join on id, with a right-biased merge on each match: m[k] = b[k] if b has k, else a[k]."),
    js: `function mergeById(a, b) {
  const byId = new Map();
  for (const r of a) byId.set(r.id, { ...r });
  for (const r of b) byId.set(r.id, { ...(byId.get(r.id) || {}), ...r });
  return [...byId.keys()].sort((x, y) => x - y).map((id) => {
    const m = byId.get(id);
    return Object.keys(m).sort().map((k) => [k, m[k]]);
  });
}`,
    py: `def merge_by_id(a, b):
    by_id = {}
    for r in a:
        by_id[r["id"]] = dict(r)
    for r in b:
        by_id.setdefault(r["id"], {}).update(r)
    return [[[k, m[k]] for k in sorted(m)] for _, m in sorted(by_id.items())]` },

  { id: "remember-the-answers", title: "Remember the answers", aka: "Memoize", lc: "memoize", diff: "medium",
    pattern: "functions-and-closures", concepts: ["functions-and-closures", "dynamic-programming", "designing-data-structures"], covers: ["memoize", "memoize-ii", "counter", "counter-ii", "allow-one-function-call", "create-hello-world-function", "function-composition", "curry", "return-length-of-arguments-passed", "to-be-or-not-to-be", "generate-fibonacci-sequence", "factorial-generator", "calculator-with-method-chaining", "call-function-with-custom-context", "bind-function-to-context", "partial-function-with-placeholders", "infinite-method-object", "check-if-object-instance-of-class", "repeat-string", "generate-circular-array-values", "date-range-generator"], kind: "design", fn: "Memo",
    scenario: ["A pricing service calls a handful of slow, pure calculations (same input, same output) thousands of times a minute. Wrap them so each distinct (calculation, input) is computed once and every repeat is answered from memory — and count the real computations so the team can see the saving."],
    statement: ["Build `Memo()`: `call(name, x)` returns the result of the named calculation on `x` — one of `square`, `double`, `inc`, `neg` — computing it only the first time that (name, x) is seen; `computed()` returns how many real computations have run."],
    constraints: ["at most 10⁵ calls"],
    starterJs: "class Memo {\n  constructor() {\n  }\n  call(name, x) {}\n  computed() {}\n}\n", starterPy: "class Memo:\n    def __init__(self):\n        pass\n    def call(self, name, x): pass\n    def computed(self): pass\n",
    explain: ["square(3) twice computes once.", "Different calculations on the same input are different entries."],
    tests: [
      designCase(SlowMemo, ["Memo", "call", "call", "computed"], [[], ["square", 3], ["square", 3], []]),
      designCase(SlowMemo, ["Memo", "call", "call", "call", "computed"], [[], ["double", 4], ["inc", 4], ["double", 4], []]),
      designCase(SlowMemo, ["Memo", "computed", "call", "call", "call", "call", "computed"], [[], [], ["neg", 0], ["neg", 0], ["neg", -5], ["square", -5], []]),
      designCase(SlowMemo, ["Memo", "call", "call", "call", "call", "call", "computed"], [[], ["inc", 1], ["inc", 2], ["inc", 1], ["inc", 2], ["inc", 3], []]),
    ],
    idea: ["Keep a table from (calculation, input) to its result. A call looks the pair up first; only on a miss does it compute, store and count. (In JavaScript the same idea is a closure: a function returned with its private cache.)"],
    time: "O(1) per call (after the first computation)", space: "O(distinct calls)", walk: [W("A cache keyed by (name, input)", "O(1) per repeat")],
    teach: T("Memoisation trades memory for time: a pure function's results are stored by their arguments, and the cache lives in a closure (or an object) that only the wrapper can see.", "Caching API and database results, React's useMemo, compilers' and resolvers' caches, and dynamic programming top-down.", "It is only safe for pure functions (same input, same output, no side effects). The cache key must capture every argument — here the pair (name, x)."),
    js: `class Memo {
  constructor() {
    this.fns = { square: (x) => x * x, double: (x) => 2 * x, inc: (x) => x + 1, neg: (x) => -x };
    this.cache = new Map();
    this.fresh = 0;
  }
  call(name, x) {
    const key = name + ":" + x;
    if (!this.cache.has(key)) { this.cache.set(key, this.fns[name](x)); this.fresh++; }
    return this.cache.get(key);
  }
  computed() { return this.fresh; }
}`,
    py: `class Memo:
    def __init__(self):
        self.fns = {"square": lambda x: x * x, "double": lambda x: 2 * x, "inc": lambda x: x + 1, "neg": lambda x: -x}
        self.cache, self.fresh = {}, 0
    def call(self, name, x):
        key = (name, x)
        if key not in self.cache:
            self.cache[key] = self.fns[name](x)
            self.fresh += 1
        return self.cache[key]
    def computed(self):
        return self.fresh` },

  { id: "cache-with-an-expiry", title: "A cache with an expiry", aka: "Cache With Time Limit", lc: "cache-with-time-limit", diff: "medium",
    pattern: "functions-and-closures", concepts: ["functions-and-closures", "designing-data-structures"], covers: ["cache-with-time-limit", "sleep", "timeout-cancellation", "interval-cancellation", "custom-interval", "design-cancellable-function", "event-emitter", "promise-time-limit", "debounce", "throttle"], kind: "design", fn: "TtlCache",
    scenario: ["A session store keeps each session for a set lifetime. Setting a key that is still alive replaces it (and says so); a key is gone once its lifetime has passed. The service passes the current time in milliseconds on every call — no real timers."],
    statement: ["Build `TtlCache()`: `set(key, value, ttl, now)` stores the value until `now + ttl` (exclusive) and returns whether an unexpired value was already there; `get(key, now)` returns the live value or `−1`; `count(now)` returns how many keys are live."],
    constraints: ["at most 10⁵ calls", "now never decreases"],
    starterJs: "class TtlCache {\n  constructor() {\n  }\n  set(key, value, ttl, now) {}\n  get(key, now) {}\n  count(now) {}\n}\n", starterPy: "class TtlCache:\n    def __init__(self):\n        pass\n    def set(self, key, value, ttl, now): pass\n    def get(self, key, now): pass\n    def count(self, now): pass\n",
    explain: ["Key 1 lives from 0 until 100.", "Re-setting a live key replaces it and returns true."],
    tests: [
      designCase(SlowTtl, ["TtlCache", "set", "get", "count", "get"], [[], [1, 42, 100, 0], [1, 50], [50], [1, 150]]),
      designCase(SlowTtl, ["TtlCache", "set", "set", "get", "count"], [[], [1, 42, 50, 0], [1, 50, 100, 40], [1, 50], [120]]),
      designCase(SlowTtl, ["TtlCache", "set", "set", "count", "get", "count"], [[], [1, 1, 10, 0], [2, 2, 20, 0], [5], [1, 10], [15]]),
      designCase(SlowTtl, ["TtlCache", "set", "set", "get", "count"], [[], [7, 7, 5, 0], [7, 8, 5, 5], [7, 6], [9]]),
    ],
    idea: ["Store each key with its expiry time. A read compares the expiry with `now`; a write first checks whether the old entry was still alive. `count` keeps only the entries still alive (dropping the rest as it goes, so the store doesn't grow without bound)."],
    time: "O(1) per set / get, O(n) per count", space: "O(live keys)", walk: [W("Expiry stored with each value", "O(1) set / get")],
    teach: T("Time is just another argument: passing `now` explicitly makes timer logic (expiry, debounce, throttle) deterministic and testable — the browser's setTimeout or a clock is plugged in later.", "Session stores, DNS and HTTP caches (TTL), rate limiters, and feature-flag caches.", "An entry is live iff now < setAt + ttl; with a monotone clock, once dead it stays dead, so lazy deletion on read is safe. A priority queue by expiry makes count O(log n)."),
    js: `class TtlCache {
  constructor() { this.m = new Map(); }
  set(key, value, ttl, now) {
    const old = this.m.get(key), live = !!old && old.until > now;
    this.m.set(key, { value, until: now + ttl });
    return live;
  }
  get(key, now) {
    const e = this.m.get(key);
    return e && e.until > now ? e.value : -1;
  }
  count(now) {
    for (const [k, e] of this.m) if (e.until <= now) this.m.delete(k);
    return this.m.size;
  }
}`,
    py: `class TtlCache:
    def __init__(self):
        self.m = {}
    def set(self, key, value, ttl, now):
        old = self.m.get(key)
        live = old is not None and old[1] > now
        self.m[key] = (value, now + ttl)
        return live
    def get(self, key, now):
        e = self.m.get(key)
        return e[0] if e and e[1] > now else -1
    def count(self, now):
        for k in [k for k, e in self.m.items() if e[1] <= now]:
            del self.m[k]
        return len(self.m)` },

  { id: "at-most-n-downloads-at-once", title: "At most n downloads at once", aka: "Promise Pool", lc: "promise-pool", diff: "medium",
    pattern: "functions-and-closures", concepts: ["functions-and-closures", "heaps-and-priority-queues", "simulation"], covers: ["promise-pool", "execute-asynchronous-functions-in-parallel", "add-two-promises", "delay-the-resolution-of-each-promise", "parallel-execution-of-promises-for-individual-results-retrieval", "convert-callback-based-function-to-promise-based-function", "query-batching"],
    scenario: ["A photo app uploads a queue of files, at most `n` at a time (more would choke the phone's connection). Each file takes a known number of milliseconds. As soon as an upload finishes, the next file in the queue starts. When is the last one done?"],
    statement: ["Write `allDoneAt(durations, n)`: start the first `n` uploads at time 0; whenever one finishes, start the next in order. Return the time the last one finishes (0 if there are none)."],
    constraints: ["0 ≤ durations.length ≤ 10⁵", "1 ≤ n ≤ 10⁵"], fn: "allDoneAt", params: ["durations", "n"],
    explain: ["Two slots: 300 and 400 start at 0; 200 starts at 300 and ends at 500.", "One slot runs them back to back."],
    tests: [{ args: [[300, 400, 200], 2] }, { args: [[300, 400, 200], 1] }, { args: [[], 3] }, { args: [[50, 50, 50, 50], 4] }, { args: [[10, 1, 1, 1, 1, 1], 2] }, { args: [[5, 9, 3, 8, 2, 7, 4], 3] }],
    oracle: (d, n) => { const slots = new Array(n).fill(0); for (const x of d) { let i = 0; for (let k = 1; k < n; k++) if (slots[k] < slots[i]) i = k; slots[i] += x; } return d.length ? Math.max(...slots) : 0; },
    idea: ["**Scan every slot** for the one that frees first, for each upload: O(files · n).", "**The turn.** Keep the slots' finish times in a min-heap: the next upload starts on the top slot (the earliest to free), at that slot's finish time, and its own finish time goes back in. The answer is the largest finish time."],
    time: "O(files · log n)", space: "O(n)", walk: [W("Scan the slots per upload", "O(files · n)"), W("A heap of finish times", "O(files · log n)")],
    teach: T("A concurrency limit is a scheduling question: with an explicit clock, 'start the next task when one finishes' is a min-heap of finish times — the same logic a promise pool runs on the event loop.", "Upload and download managers, connection pools, CI job runners with n workers, and batched API calls.", "List scheduling in order on n identical machines: each task goes to the machine that frees first. The makespan is the largest finish time; a min-heap finds the free machine in O(log n)."),
    js: `function allDoneAt(durations, n) {
  const h = [];                                   // a min-heap of slot finish times
  const push = (v) => { h.push(v); for (let i = h.length - 1; i > 0; ) { const p = (i - 1) >> 1; if (h[p] <= h[i]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
  const pop = () => { const top = h[0], last = h.pop(); if (h.length) { h[0] = last; for (let i = 0; ; ) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < h.length && h[l] < h[m]) m = l; if (r < h.length && h[r] < h[m]) m = r; if (m === i) break; [h[i], h[m]] = [h[m], h[i]]; i = m; } } return top; };
  let last = 0;
  for (const d of durations) {
    const start = h.length < n ? 0 : pop();
    push(start + d);
    last = Math.max(last, start + d);
  }
  return last;
}`,
    py: `import heapq

def all_done_at(durations, n):
    h, last = [], 0
    for d in durations:
        start = 0 if len(h) < n else heapq.heappop(h)
        heapq.heappush(h, start + d)
        last = max(last, start + d)
    return last` },
];
