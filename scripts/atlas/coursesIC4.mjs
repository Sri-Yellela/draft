// ⭐ 47s P2 — THE FAN-OUT COURSE LIBRARY (owner 12-01: "i need all the fan out kinda library for grouped courses like system
// design etc and things like everything an amazon ic 4 would know kind of stuff ready to serve"). Writes five courses in the
// D204 format (services/learn/atlasCourses.js) — content/atlas/courses/<id>.json — and the library's groups
// (content/atlas/library-groups.json). Every lesson is draft's OWN text, in the owner's 12-01 order: a scenario first
// (the "setup" step), the idea, the steps, the catch, then where it's used and its foundations (the "recap"). Each course
// carries its full outline; the lessons written so far are walkable, the rest are listed (steps: []) — never hidden.
// ⛔ No company's interview data, no "asked at"; the IC4 group is a TIER ("SDE II / IC4 — FAAMG superset"). No model (D190).
// Then: node scripts/atlas/checkCourses.mjs
import fs from "node:fs";
import path from "node:path";

const OUT = path.resolve("content/atlas/courses");
const S = (title, tag, say, scene, lines, lit = [], callout = null) => ({ title, tag, say, ...(callout ? { callout } : {}), scene, code: { lines, lit } });
const N = (id, label, col, row, kind) => ({ id, label, col, row, ...(kind ? { kind } : {}) });
const G = (nodes, edges = [], lit = [], kicker) => ({ primitive: "graph", state: { nodes, edges, lit, ...(kicker ? { kicker } : {}) } });
const B = (items, lit = []) => ({ primitive: "bars", state: { items: items.map(([label, value]) => ({ label, value })), lit } });
const L = (id, title, minutes, teaches, steps, playground = []) => ({ id, title, minutes, teaches, playground, steps });
const O = (id, title, minutes, teaches = []) => L(id, title, minutes, teaches, []);
const C = (kicker, text) => ({ kicker, text });

// ════════════════════════════════════════════ SYSTEM DESIGN ════════════════════════════════════════════
const sdNodes = { u: N("u", "users", 0, 1), lb: N("lb", "load balancer", 1, 1), a1: N("a1", "app 1", 2, 0), a2: N("a2", "app 2", 2, 1), a3: N("a3", "app 3", 2, 2), db: N("db", "database", 4, 1, "store"), c: N("c", "cache", 3, 0, "store") };
const SD_NOTE = ["requirements: who, what, how much", "estimate: requests / s, data / day", "draw the boxes and the arrows", "find the bottleneck", "fix it, say what it costs"];
const systemDesign = {
  id: "system-design", title: "System design", region: "IV", kicker: "region IV, systems",
  line: "How a service grows from one box to many: the pieces every design uses, why each exists, and what each one costs.",
  version: 1,
  sections: [
    { n: 1, id: "foundations", title: "Foundations", line: "Requirements, back-of-the-envelope numbers and the shape of a design answer.", lessons: [
      L("from-one-box-to-many", "From one box to many", 8, ["scalability", "load-balancing"], [
        S("A launch day", "setup", ["Your app runs on one server and one database. A newsletter mentions it and traffic goes up 40 times in an hour.", "The server's CPU sits at 100 %; pages take 9 seconds. What do you change first?"],
          G([sdNodes.u, N("one", "one server", 2, 1), sdNodes.db], [["u", "one"], ["one", "db"]], ["one"], "One server takes every request"), SD_NOTE, [1]),
        S("Bigger, or more?", "idea", ["Scaling up buys a bigger machine — simple, but there is a largest machine and it is one point of failure.", "Scaling out runs several copies of the app behind something that spreads the requests between them."],
          G([sdNodes.u, sdNodes.lb, sdNodes.a1, sdNodes.a2, sdNodes.a3, sdNodes.db], [["u", "lb"], ["lb", "a1"], ["lb", "a2"], ["lb", "a3"], ["a1", "db"], ["a2", "db"], ["a3", "db"]], ["lb"], "Scaling out: copies behind a load balancer"), SD_NOTE, [3]),
        S("Keep the copies identical", "step", ["Out only works if any copy can answer any request: no copy keeps a person's session in its own memory.", "Sessions move to a shared store, uploads to object storage — the app servers become stateless and interchangeable."],
          G([sdNodes.lb, sdNodes.a1, sdNodes.a2, N("ss", "session store", 3, 2, "store"), sdNodes.db], [["lb", "a1"], ["lb", "a2"], ["a1", "ss"], ["a2", "ss"], ["a1", "db"], ["a2", "db"]], ["ss"], "Stateless app servers"), SD_NOTE, [3]),
        S("The bottleneck moves", "catch", ["Three app servers now send three times the queries to one database — the slow part has moved, not gone.", "Every design is a chain; the answer is always 'where is the next limit, and what does removing it cost?'"],
          G([sdNodes.a1, sdNodes.a2, sdNodes.a3, sdNodes.db], [["a1", "db"], ["a2", "db"], ["a3", "db"]], ["db"], "The database is the next limit"), SD_NOTE, [4], C("THE CATCH", "Scaling one tier pushes the load onto the next.")),
        S("Where it's used · the foundations", "recap", ["Every web service you use runs stateless copies behind load balancers; the database is where the hard choices start.", "Foundation: throughput adds across identical copies only when they share nothing — Amdahl's law says the shared part caps the gain."],
          B([["one server", 1], ["3 copies", 3], ["10 copies", 10]], ["10 copies"]), SD_NOTE, [5]),
      ]),
      L("numbers-worth-knowing", "Numbers worth knowing", 7, ["latency", "capacity-planning"], [
        S("Will it fit?", "setup", ["A photo app expects 10 million daily users, each uploading 2 photos of 2 MB.", "Before drawing a single box: how much storage a day, and how many uploads a second at peak?"],
          B([["users / day (M)", 10], ["photos each", 2], ["MB each", 2]]), ["10,000,000 users × 2 photos × 2 MB", "= 40 TB a day", "uploads: 20,000,000 / 86,400 s ≈ 230 / s", "peak ≈ 3 × average ≈ 700 / s"], [1]),
        S("Round on purpose", "idea", ["Estimates use powers of ten and round hard: a day is about 100,000 seconds, a year about 30 million.", "The point is the order of magnitude — 40 TB a day, not 39.7 — because it decides the design."],
          B([["seconds / day (×10k)", 9], ["≈ (×10k)", 10]], ["≈ (×10k)"]), ["10,000,000 users × 2 photos × 2 MB", "= 40 TB a day", "uploads: 20,000,000 / 86,400 s ≈ 230 / s", "peak ≈ 3 × average ≈ 700 / s"], [2, 3]),
        S("How far is the data?", "step", ["Reading memory takes about 100 nanoseconds; an SSD read about 100 microseconds; a round trip across a continent about 100 milliseconds.", "Each is roughly a thousand times the one before — which is why caches and putting servers near people matter."],
          B([["memory", 1], ["SSD", 3], ["same datacentre", 5], ["across a continent", 6]], ["across a continent"]), ["memory ≈ 100 ns", "SSD read ≈ 100 µs", "round trip, same datacentre ≈ 0.5 ms", "round trip, across a continent ≈ 100 ms"], [4]),
        S("Peak, not average", "catch", ["Traffic isn't flat: evenings, launches and holidays run several times the daily average.", "Size for the peak you expect, then leave headroom — a system at 100 % has no room for a slow disk or a retry storm."],
          B([["average", 1], ["evening peak", 3], ["launch", 8]], ["launch"]), ["10,000,000 users × 2 photos × 2 MB", "= 40 TB a day", "uploads: 20,000,000 / 86,400 s ≈ 230 / s", "peak ≈ 3 × average ≈ 700 / s"], [4], C("THE CATCH", "An average hides the hour that breaks you.")),
        S("Where it's used · the foundations", "recap", ["Capacity planning, cloud budgets and every design review start with these sums.", "Foundation: Little's law — the number in the system = arrival rate × time each spends — links throughput, latency and how many workers you need."],
          B([["arrivals / s", 700], ["s each", 1]], []), ["in flight = rate × time", "700 / s × 0.2 s = 140 uploads at once", "→ about 140 workers busy at peak"], [1, 2]),
      ]),
      O("requirements-first", "Requirements first: what, who, how much", 6, ["requirements"]),
      O("the-shape-of-an-answer", "The shape of a design answer", 6, []),
    ] },
    { n: 2, id: "building-blocks", title: "Building blocks", line: "The pieces every design is made of, and what each one costs.", lessons: [
      L("caching", "Caching: remembering the answer", 9, ["cache", "cache-invalidation"], [
        S("The same question, a million times", "setup", ["A product page shows the same price and description to everyone, and the database rebuilds it on every view — 50,000 views a minute.", "The answer barely changes. Why ask the database every time?"],
          G([sdNodes.u, sdNodes.a2, sdNodes.db], [["u", "a2"], ["a2", "db", "every view"]], ["db"], "Every view reaches the database"), ["get page(id):", "  page = cache.get(id)", "  if page: return page          # a hit", "  page = db.build(id)           # a miss", "  cache.set(id, page, ttl=60)", "  return page"], [1]),
        S("Look in memory first", "idea", ["A cache keeps recent answers in fast memory. Check it first; only a miss goes to the database, and its answer is kept for next time.", "With 99 % of views hitting the cache, the database sees 1 % of the load."],
          G([sdNodes.u, sdNodes.a2, sdNodes.c, sdNodes.db], [["u", "a2"], ["a2", "c", "1st"], ["a2", "db", "on a miss"]], ["c"], "Cache aside: the app asks the cache first"), ["get page(id):", "  page = cache.get(id)", "  if page: return page          # a hit", "  page = db.build(id)           # a miss", "  cache.set(id, page, ttl=60)", "  return page"], [2, 3, 4, 5]),
        S("When the answer changes", "step", ["A price changes. The cache still holds the old page until its time-to-live runs out — or until the write deletes the cached copy.", "Short TTLs bound how stale it gets; deleting on write keeps it fresh but every writer must remember to."],
          G([sdNodes.a2, sdNodes.c, sdNodes.db], [["a2", "db", "write"], ["a2", "c", "delete key"]], ["a2>c"], "Invalidate on write"), ["update price(id, p):", "  db.update(id, p)", "  cache.delete(id)              # the next read rebuilds it"], [2, 3]),
        S("The stampede", "catch", ["A popular key expires and 5,000 requests miss at the same moment — all 5,000 rebuild it from the database at once.", "Fixes: let one request rebuild while the rest wait or serve the stale copy, and add random jitter to TTLs so keys don't expire together."],
          G([sdNodes.a1, sdNodes.a2, sdNodes.a3, sdNodes.db], [["a1", "db"], ["a2", "db"], ["a3", "db"]], ["db"], "A cache miss storm"), ["get page(id):", "  page = cache.get(id)", "  if page: return page", "  with lock(id):                # one rebuild, the rest wait", "    page = cache.get(id) or db.build(id)"], [4, 5], C("THE CATCH", "A cache that empties at once is worse than none.")),
        S("Where it's used · the foundations", "recap", ["CPU caches, browser caches, CDNs, Redis in front of a database — the same idea at every layer.", "Foundation: locality — recently and frequently used data is likely to be used again (the long tail of popularity, often Zipf-shaped), so a small cache catches most reads."],
          B([["no cache", 100], ["90 % hits", 10], ["99 % hits", 1]], ["99 % hits"]), ["database load = misses", "= views × (1 − hit rate)"], [1, 2]),
      ]),
      L("queues-and-async-work", "Queues: doing it later", 8, ["message-queue", "back-pressure"], [
        S("The slow part of a click", "setup", ["Signing up sends a welcome email, resizes an avatar and updates analytics — 3 seconds, while the person stares at a spinner.", "None of it has to finish before the page says 'Welcome'."],
          G([sdNodes.u, sdNodes.a2, N("em", "email", 4, 0), N("img", "image resize", 4, 1), N("an", "analytics", 4, 2)], [["u", "a2"], ["a2", "em"], ["a2", "img"], ["a2", "an"]], ["a2"], "The request waits on everything"), ["sign up(form):", "  save user", "  queue.put(welcome email)", "  queue.put(resize avatar)", "  return 'Welcome'             # in 80 ms"], [1]),
        S("Write it down, do it after", "idea", ["Put each job on a queue and answer at once. Workers take jobs off the queue at their own pace.", "The request is fast, and a slow or broken email service no longer breaks sign-up."],
          G([sdNodes.u, sdNodes.a2, N("q", "queue", 3, 1, "store"), N("w", "workers", 4, 1)], [["u", "a2"], ["a2", "q", "put"], ["q", "w", "take"]], ["q"], "A queue between the request and the work"), ["sign up(form):", "  save user", "  queue.put(welcome email)", "  queue.put(resize avatar)", "  return 'Welcome'             # in 80 ms"], [3, 4, 5]),
        S("Absorbing a spike", "step", ["When 10,000 sign-ups arrive in a minute, the queue grows and the workers drain it over the next few — nothing falls over.", "The queue's length is the signal: add workers when it grows, remove them when it's empty."],
          B([["arriving / min", 10], ["workers drain / min", 3]], ["arriving / min"]), ["if queue.length > 5,000: add workers", "if queue.length == 0 for 10 min: remove one"], [1, 2]),
        S("At least once", "catch", ["A worker can crash after sending the email but before marking the job done — so the job runs again and the person gets two emails.", "Queues deliver at least once; make every job safe to repeat (idempotent): record 'sent welcome to user 42' and skip it the second time."],
          G([N("q", "queue", 1, 1, "store"), N("w", "worker", 3, 1), N("log", "done log", 3, 2, "store")], [["q", "w", "again"], ["w", "log", "seen?"]], ["log"], "A repeated job, skipped"), ["handle(job):", "  if done_log.has(job.id): return", "  send email", "  done_log.add(job.id)"], [2], C("THE CATCH", "Exactly once is a promise the network can't keep; idempotent jobs make 'at least once' safe.")),
        S("Where it's used · the foundations", "recap", ["Email and notification pipelines, video encoding, order processing, event streams (Kafka, SQS, RabbitMQ).", "Foundation: queueing theory — when arrivals outpace service for long, the queue grows without bound; utilisation near 100 % makes waits explode (waiting time grows like 1 / (1 − utilisation))."],
          B([["50 % busy", 1], ["80 % busy", 4], ["95 % busy", 19]], ["95 % busy"]), ["wait ∝ utilisation / (1 − utilisation)"], [1]),
      ]),
      O("load-balancers", "Load balancers: spreading the requests", 7, ["load-balancing"]),
      O("databases-and-indexes", "Databases and indexes", 9, ["database-index"]),
      O("object-storage-and-cdns", "Object storage and CDNs", 7, ["cdn"]),
    ] },
    { n: 3, id: "data-at-scale", title: "Data at scale", line: "When one database isn't enough: copies, pieces, and how they stay in agreement.", lessons: [
      L("replication", "Replication: copies of the data", 8, ["replication", "read-replica"], [
        S("Reads outnumber writes", "setup", ["A news site's database handles 200 writes a second and 20,000 reads. The reads are what's slowing it down.", "What if other machines could answer the reads?"],
          G([sdNodes.a1, sdNodes.a2, N("p", "primary", 3, 1, "store")], [["a1", "p"], ["a2", "p"]], ["p"], "One database answers everything"), ["writes → primary", "reads  → any replica", "primary → replicas: the change log"], [1]),
        S("One leader, many followers", "idea", ["The primary takes every write and streams its change log to replicas; reads spread over the replicas.", "Twenty thousand reads over five replicas is four thousand each."],
          G([N("p", "primary", 2, 0, "store"), N("r1", "replica 1", 1, 2, "store"), N("r2", "replica 2", 2, 2, "store"), N("r3", "replica 3", 3, 2, "store")], [["p", "r1", "log"], ["p", "r2", "log"], ["p", "r3", "log"]], ["r1", "r2", "r3"], "A primary and its replicas"), ["writes → primary", "reads  → any replica", "primary → replicas: the change log"], [2, 3]),
        S("Reading your own write", "catch", ["A person edits their profile, the page reloads from a replica that's 300 ms behind — and shows the old name.", "Fix: read a person's own recent changes from the primary (or wait until the replica has caught up to that write)."],
          G([N("p", "primary", 1, 1, "store"), N("r1", "replica (behind)", 3, 1, "store")], [["p", "r1", "300 ms late"]], ["r1"], "Replication lag"), ["after a write: read from the primary for 5 s", "or: read from a replica that has seen log position ≥ mine"], [1, 2], C("THE CATCH", "Replicas are slightly in the past — design for it.")),
        S("When the primary fails", "step", ["If the primary dies, a replica is promoted to take writes. Writes the old primary accepted but never sent are lost unless it waited for a replica to confirm.", "Synchronous replication waits (safer, slower); asynchronous doesn't (faster, can lose the last moments)."],
          G([N("p", "primary ✗", 1, 1, "store"), N("r1", "new primary", 3, 0, "store"), N("r2", "replica", 3, 2, "store")], [["r1", "r2", "log"]], ["r1"], "Failover"), ["sync: commit waits for ≥ 1 replica", "async: commit returns at once"], [1, 2]),
        S("Where it's used · the foundations", "recap", ["Read replicas in Postgres and MySQL, MongoDB replica sets, every managed database's 'high availability' switch.", "Foundation: a write is durable only once enough copies have it; how many you wait for trades latency against how much a failure can lose."],
          B([["async", 1], ["sync, 1 replica", 2], ["sync, all", 4]], []), ["writes → primary", "reads  → any replica"], [1]),
      ]),
      O("sharding", "Sharding: splitting the data", 9, ["sharding", "partitioning"]),
      O("consistent-hashing", "Consistent hashing", 8, ["consistent-hashing"], ),
      O("consistency-models", "Consistency: what a reader may see", 9, ["eventual-consistency"]),
    ] },
    { n: 4, id: "patterns", title: "Patterns", line: "Answers that come up in design after design.", lessons: [
      L("rate-limiting", "Rate limiting: a fair share for everyone", 8, ["rate-limiting", "token-bucket"], [
        S("One client, too many calls", "setup", ["A single customer's script calls your API 3,000 times a second and everyone else's requests slow down.", "You want each client held to 100 a second, with short bursts allowed."],
          B([["noisy client", 30], ["everyone else", 2]], ["noisy client"]), ["bucket: capacity 200, refill 100 / s", "on request: refill by elapsed time", "  if tokens ≥ 1: tokens −= 1, allow", "  else: reject with 429, Retry-After"], [1]),
        S("A bucket of tokens", "idea", ["Give each client a bucket that refills at 100 tokens a second, up to 200. Each request spends one token; an empty bucket means 'slow down'.", "Bursts up to 200 pass at once; the long-run rate can't exceed 100."],
          B([["bucket", 200], ["refill / s", 100]], ["bucket"]), ["bucket: capacity 200, refill 100 / s", "on request: refill by elapsed time", "  if tokens ≥ 1: tokens −= 1, allow", "  else: reject with 429, Retry-After"], [2, 3, 4]),
        S("Many servers, one limit", "step", ["With ten API servers, each counting alone lets a client through ten times over.", "Keep the bucket in a shared store (one atomic check-and-spend per request), or give each server a tenth of the rate."],
          G([sdNodes.lb, sdNodes.a1, sdNodes.a2, sdNodes.a3, N("rl", "shared counter", 4, 1, "store")], [["lb", "a1"], ["lb", "a2"], ["lb", "a3"], ["a1", "rl"], ["a2", "rl"], ["a3", "rl"]], ["rl"], "One limit across servers"), ["atomic: tokens = min(cap, tokens + rate × dt) − 1", "allow if tokens ≥ 0"], [1, 2]),
        S("Rejecting kindly", "catch", ["A bare error makes clients retry instantly, which makes it worse.", "Answer 429 with Retry-After; clients back off exponentially with jitter so their retries don't arrive together."],
          B([["retry at once", 8], ["back off + jitter", 1]], ["back off + jitter"]), ["HTTP 429 Too Many Requests", "Retry-After: 2", "client: wait 2^attempt × random(0.5, 1.5) s"], [1, 2, 3], C("THE CATCH", "A limit without back-off just moves the storm.")),
        S("Where it's used · the foundations", "recap", ["Every public API (GitHub, Stripe), login forms against password guessing, network routers shaping traffic.", "Foundation: the token bucket bounds any window of length t to at most capacity + rate × t requests — a guarantee you can state and test."],
          B([["burst", 200], ["per second after", 100]], []), ["in any t seconds: ≤ 200 + 100·t requests"], [1]),
      ], ["worst-delay-each-hour"]),
      O("idempotency-keys", "Idempotency keys: safe to retry", 7, ["idempotency"]),
      O("fan-out", "Fan-out on write, or on read", 8, ["fan-out"]),
      O("pagination", "Pagination that doesn't drift", 6, ["cursor-pagination"]),
    ] },
    { n: 5, id: "case-studies", title: "Case studies", line: "Whole designs, start to finish, in the order an interview runs.", lessons: [
      O("a-link-shortener", "A link shortener", 12, ["hashing"]),
      O("a-news-feed", "A news feed", 14, ["fan-out"]),
      O("a-chat-service", "A chat service", 14, ["websockets"]),
      O("a-ride-matcher", "Matching riders and drivers", 14, ["geohash"]),
    ] },
  ],
};

// ════════════════════════════════════════ OBJECT-ORIENTED / LOW-LEVEL DESIGN ════════════════════════════════════════
const objectDesign = {
  id: "object-oriented-design", title: "Object-oriented and low-level design", region: "VI", kicker: "region VI, design",
  line: "Turning a messy brief into classes with one job each, the patterns that keep them changeable, and the classic whiteboard designs.",
  version: 1,
  sections: [
    { n: 1, id: "principles", title: "Principles", line: "What makes code easy to change.", lessons: [
      L("one-reason-to-change", "One reason to change", 7, ["single-responsibility-principle", "cohesion"], [
        S("The invoice that does everything", "setup", ["An `Invoice` class works out the totals, formats the PDF, emails the customer and saves itself to the database.", "Finance asks for a new tax rule, design asks for a new PDF font — and both edit the same 600-line class."],
          G([N("inv", "Invoice", 2, 1)], [], ["inv"], "One class, four jobs"), ["class Invoice:", "  total()       # money rules", "  to_pdf()      # layout", "  email()       # delivery", "  save()        # storage"], [2, 3, 4, 5]),
        S("Split by who asks for changes", "idea", ["Give each reason to change its own class: the money rules, the layout, the delivery, the storage.", "A tax change now touches one small class, and the PDF can't break because of it."],
          G([N("inv", "Invoice (totals)", 2, 0), N("pdf", "InvoicePdf", 0, 2), N("mail", "InvoiceMailer", 2, 2), N("repo", "InvoiceStore", 4, 2, "store")], [["pdf", "inv", "reads"], ["mail", "pdf", "attaches"], ["repo", "inv", "saves"]], ["inv"], "One reason each"), ["class Invoice:        total()", "class InvoicePdf:     render(invoice)", "class InvoiceMailer:  send(pdf, to)", "class InvoiceStore:   save(invoice)"], [1, 2, 3, 4]),
        S("Too far the other way", "catch", ["Splitting every method into its own class makes a maze nobody can follow.", "The test is change, not size: things that always change together belong together."],
          G([N("a", "TotalA", 0, 1), N("b", "TotalB", 1, 1), N("c", "TotalC", 2, 1), N("d", "TotalD", 3, 1)], [["a", "b"], ["b", "c"], ["c", "d"]], [], "Over-split"), ["class Invoice:        total()"], [1], C("THE CATCH", "Cohesion first: group what changes together, separate what doesn't.")),
        S("Where it's used · the foundations", "recap", ["Every codebase's service, repository and presenter layers are this rule applied.", "Foundation: coupling and cohesion (Constantine, 1970s) — minimise the links between modules, maximise the relatedness within one."],
          B([["one big class", 4], ["four focused", 1]], ["four focused"]), ["edits per change request: 1 class, not 4 jobs' worth"], [1]),
      ]),
      O("depend-on-the-shape", "Depend on the shape, not the thing", 7, ["dependency-inversion"]),
      O("open-for-extension", "Open for extension", 7, ["open-closed-principle"]),
    ] },
    { n: 2, id: "patterns", title: "Patterns", line: "Named shapes that keep showing up.", lessons: [
      L("strategy", "Swap the rule, keep the code", 7, ["strategy-pattern"], [
        S("Shipping prices", "setup", ["A shop charges shipping by weight in one country, a flat fee in another, and free over 50 in a third — one function full of `if country == …`.", "Every new country edits it and risks breaking the others."],
          G([N("co", "checkout", 1, 1), N("ship", "shippingCost()", 3, 1)], [["co", "ship"]], ["ship"], "One function, every rule"), ["shipping(order):", "  if country == 'A': return weight × 2", "  if country == 'B': return 5", "  if country == 'C': return 0 if total > 50 else 4"], [2, 3, 4]),
        S("Each rule an object", "idea", ["Write each rule as its own small object with the same method — `cost(order)` — and let checkout hold whichever one applies.", "A new country is a new class; checkout never changes."],
          G([N("co", "checkout", 0, 1), N("i", "ShippingRule", 2, 1), N("w", "ByWeight", 4, 0), N("f", "Flat", 4, 1), N("fr", "FreeOver", 4, 2)], [["co", "i", "uses"], ["w", "i", "is a"], ["f", "i", "is a"], ["fr", "i", "is a"]], ["i"], "The strategy pattern"), ["interface ShippingRule: cost(order)", "class ByWeight:  cost = weight × 2", "class Flat:      cost = 5", "class FreeOver:  cost = 0 if total > 50 else 4", "checkout(order, rule): … rule.cost(order)"], [1, 5]),
        S("Where it's used · the foundations", "recap", ["Sorting with a comparator, payment providers, pricing rules, retry policies — anything with 'one of several ways'.", "Foundation: polymorphism — code written against an interface works with every implementation, including ones written later."],
          B([["if-chain edits per country", 1], ["edits to checkout", 0]], []), ["new country → new class, zero edits elsewhere"], [1]),
      ]),
      O("observer", "Tell everyone who's listening", 7, ["observer-pattern"]),
      O("state-machines-in-objects", "Objects that change behaviour by state", 8, ["state-pattern"]),
      O("factories", "Factories: one place that decides what to build", 6, ["factory-pattern"]),
    ] },
    { n: 3, id: "classic-designs", title: "Classic designs", line: "The whiteboard rounds, worked through.", lessons: [
      L("a-parking-garage", "A parking garage", 12, ["object-modelling"], [
        S("The brief", "setup", ["A garage has three floors of small, regular and large spaces. Cars, motorbikes and vans arrive; each needs a space its size or bigger; they pay by the hour when they leave.", "Before any code: what are the nouns, and who is responsible for what?"],
          G([N("g", "Garage", 2, 0), N("f", "Floor", 2, 1), N("s", "Space", 2, 2), N("v", "Vehicle", 0, 2), N("t", "Ticket", 4, 2)], [["g", "f", "has"], ["f", "s", "has"], ["t", "s", "for"], ["t", "v", "for"]], [], "The nouns"), ["Garage: floors, park(vehicle) → ticket, leave(ticket) → fee", "Floor: spaces, free_space_for(size)", "Space: size, vehicle?", "Ticket: vehicle, space, entered_at"], [1, 2, 3, 4]),
        S("Who finds the space?", "idea", ["The garage asks each floor for a free space that fits; the floor knows its own spaces. Nobody outside reaches into a floor's list.", "Each class answers questions about its own data — that's encapsulation doing the design for you."],
          G([N("g", "Garage", 1, 1), N("f1", "Floor 1", 3, 0), N("f2", "Floor 2", 3, 1), N("f3", "Floor 3", 3, 2)], [["g", "f1", "free space?"], ["g", "f2", "free space?"], ["g", "f3"]], ["f2"], "Ask, don't reach in"), ["park(vehicle):", "  for floor in floors:", "    space = floor.free_space_for(vehicle.size)", "    if space: return Ticket(vehicle, space, now)", "  raise Full"], [1, 2, 3, 4, 5]),
        S("Fast enough at 3,000 spaces", "step", ["Scanning every space on every arrival is fine for 50 and slow for 3,000.", "Each floor keeps a set of free spaces per size; finding one is a pop, freeing one is a push."],
          B([["scan all", 3000], ["free set per size", 1]], ["free set per size"]), ["Floor: free = {small: set, regular: set, large: set}", "free_space_for(size): pop from the smallest set that fits"], [1, 2]),
        S("The fee rule will change", "catch", ["Weekend rates, monthly passes, the first hour free — the fee is the part that changes most.", "Keep it out of `Garage`: a `FeeRule` strategy (the last lesson's pattern) takes a ticket and an exit time."],
          G([N("g", "Garage", 1, 1), N("fee", "FeeRule", 3, 1), N("h", "Hourly", 4, 0), N("w", "Weekend", 4, 2)], [["g", "fee", "uses"], ["h", "fee"], ["w", "fee"]], ["fee"], "The fee as a strategy"), ["leave(ticket): fee = fee_rule.fee(ticket, now)"], [1], C("THE CATCH", "Find the part most likely to change and give it its own seam.")),
        S("Where it's used · the foundations", "recap", ["The same shape models hotel rooms, cloud instances, cinema seats — any pool of sized resources.", "Foundation: model the domain's nouns as classes with their own invariants (a space holds at most one vehicle) and the verbs as methods on whoever owns the data."],
          G([N("g", "Garage", 2, 0), N("f", "Floor", 2, 1), N("s", "Space", 2, 2), N("t", "Ticket", 4, 2), N("fee", "FeeRule", 0, 1)], [["g", "f"], ["f", "s"], ["t", "s"], ["g", "fee"]], [], "The design"), ["Garage · Floor · Space · Vehicle · Ticket · FeeRule"], [1]),
      ]),
      O("a-cache-with-eviction", "A cache with eviction", 10, ["lru-cache"]),
      O("an-elevator-bank", "An elevator bank", 12, ["scheduling"]),
    ] },
  ],
};

// ════════════════════════════════════════ DISTRIBUTED SYSTEMS ════════════════════════════════════════
const distributed = {
  id: "distributed-systems-basics", title: "Distributed systems, the basics", region: "IV", kicker: "region IV, systems",
  line: "What changes when the work runs on many machines that can fail on their own, and the tools for agreeing anyway.",
  version: 1,
  sections: [
    { n: 1, id: "failure", title: "Failure is normal", line: "Machines, networks and clocks — what can go wrong.", lessons: [
      L("timeouts-and-retries", "Timeouts and retries", 8, ["timeout", "retry", "exponential-backoff"], [
        S("Silence", "setup", ["Your service calls a payment API and hears nothing for 30 seconds. Did the payment fail, succeed, or never arrive?", "From the outside, a slow server, a dead one and a lost reply all look exactly the same."],
          G([N("you", "your service", 0, 1), N("net", "network", 2, 1), N("pay", "payments", 4, 1)], [["you", "net", "charge"], ["net", "pay", "?"]], ["net"], "Unknown outcome"), ["result = call(payments, timeout=2 s)", "on timeout: the outcome is UNKNOWN", "retry with the same idempotency key"], [2]),
        S("Decide how long to wait", "idea", ["A timeout turns 'forever' into a decision. Set it from the callee's real latency (a little above its slowest normal reply), not a round number.", "When it fires, you don't know what happened — so a retry must be safe to repeat."],
          B([["p50 reply", 1], ["p99 reply", 4], ["timeout", 5]], ["timeout"]), ["result = call(payments, timeout=2 s)", "on timeout: the outcome is UNKNOWN", "retry with the same idempotency key"], [1, 3]),
        S("Retry, but spread out", "step", ["Retrying at once, from every client, hits a struggling server with a second wave just as it tries to recover.", "Back off exponentially (1 s, 2 s, 4 s…), add random jitter, cap the attempts, and give up loudly."],
          B([["attempt 1", 1], ["attempt 2", 2], ["attempt 3", 4], ["attempt 4", 8]], []), ["for attempt in 1..4:", "  try call(...)", "  sleep(2^attempt × random(0.5, 1.5))", "give up: report the failure"], [3]),
        S("Retries multiply", "catch", ["Three layers that each retry 3 times turn one failing call into 27 at the bottom.", "Retry at one layer only, and use a retry budget (say, retries ≤ 10 % of requests) so a bad day can't multiply itself."],
          B([["1 layer", 3], ["2 layers", 9], ["3 layers", 27]], ["3 layers"]), ["retry budget: retries ≤ 10 % of calls"], [1], C("THE CATCH", "Every retry is extra load on the thing that's already failing.")),
        S("Where it's used · the foundations", "recap", ["Every HTTP client, database driver and cloud SDK has these knobs; most outages that cascade have them set wrong.", "Foundation: in an asynchronous network you cannot tell a slow process from a crashed one (the FLP result's root) — timeouts are a guess, which is why the actions behind them must be idempotent."],
          G([N("you", "client", 0, 1), N("pay", "server", 4, 1)], [["you", "pay", "same key, again"]], [], "Safe to repeat"), ["idempotency key: the server does it once, answers every repeat"], [1]),
      ]),
      O("clocks-lie", "Clocks lie: ordering without time", 9, ["lamport-clock"]),
      O("detecting-failure", "Detecting a failed machine", 7, ["heartbeat"]),
    ] },
    { n: 2, id: "agreement", title: "Agreeing on things", line: "Replication, consensus, and what CAP really says.", lessons: [
      L("quorums", "Quorums: enough copies to trust", 9, ["quorum"], [
        S("Three copies, one slow", "setup", ["A value is stored on 3 machines. One is slow today. Must every write wait for all 3, and every read ask all 3?", "Waiting for all is safe but as slow as the slowest; asking one is fast but may read an old value."],
          G([N("c", "client", 0, 1), N("r1", "copy 1", 3, 0, "store"), N("r2", "copy 2", 3, 1, "store"), N("r3", "copy 3 (slow)", 3, 2, "store")], [["c", "r1"], ["c", "r2"], ["c", "r3"]], ["r3"], "Three copies"), ["N = 3 copies", "write waits for W", "read asks R", "R + W > N → every read meets the latest write"], [1]),
        S("Overlap guarantees it", "idea", ["Wait for W copies on a write and ask R on a read. If R + W > N, any read set and any write set share at least one copy — so the read sees the latest write.", "With N = 3: W = 2 and R = 2 tolerate one slow or dead copy for both."],
          G([N("r1", "copy 1 ✓w ✓r", 1, 1, "store"), N("r2", "copy 2 ✓w", 3, 0, "store"), N("r3", "copy 3 ✓r", 3, 2, "store")], [], ["r1"], "The overlap"), ["N = 3 copies", "write waits for W", "read asks R", "R + W > N → every read meets the latest write"], [2, 3, 4]),
        S("Tuning the dial", "step", ["W = N, R = 1: reads are fast, writes wait for everyone. W = 1, R = N: the opposite.", "Pick by which is more common and which must survive a failure."],
          B([["W=3 R=1", 3], ["W=2 R=2", 2], ["W=1 R=3", 1]], ["W=2 R=2"]), ["read-heavy: W = N, R = 1", "balanced: W = R = majority"], [1, 2]),
        S("Overlap isn't everything", "catch", ["Two writers racing, a copy that comes back with old data, a write that reached only one copy before the client gave up — quorums alone don't settle these.", "Real systems add version numbers (or vector clocks) and repair stale copies on read."],
          G([N("a", "writer A", 0, 0), N("b", "writer B", 0, 2), N("r2", "copy 2", 3, 1, "store")], [["a", "r2", "v7"], ["b", "r2", "v7?"]], ["r2"], "A race"), ["each value carries a version", "read repair: write the newest back to stale copies"], [1, 2], C("THE CATCH", "Quorums bound staleness; versions resolve conflicts.")),
        S("Where it's used · the foundations", "recap", ["Cassandra and DynamoDB-style stores expose R and W; Raft and Paxos use majorities to elect leaders and commit entries.", "Foundation: any two majorities of the same set intersect — the pigeonhole fact under every consensus protocol."],
          B([["N", 5], ["majority", 3]], ["majority"]), ["two majorities of 5 share ≥ 1 member"], [1]),
      ], ["placing-the-interns"]),
      O("leaders-and-consensus", "Leaders and consensus", 10, ["raft"]),
      O("what-cap-says", "What CAP really says", 8, ["cap-theorem"]),
    ] },
    { n: 3, id: "exactly-once", title: "Exactly once, really", line: "Idempotency, deduplication and the outbox.", lessons: [
      O("idempotent-operations", "Idempotent operations", 7, ["idempotency"]),
      O("the-outbox", "The outbox: a database write and a message, together", 9, ["transactional-outbox"]),
    ] },
  ],
};

// ════════════════════════════════════════ OPERATIONAL EXCELLENCE ════════════════════════════════════════
const operations = {
  id: "operational-excellence", title: "Operational excellence", region: "V", kicker: "region V, running it",
  line: "Running what you built: measuring it, being paged for it, shipping changes safely, and learning from what breaks.",
  version: 1,
  sections: [
    { n: 1, id: "measuring", title: "Measuring", line: "Knowing it's healthy before a customer tells you.", lessons: [
      L("slos", "Service level objectives", 8, ["slo", "error-budget"], [
        S("Is 99.9 % good?", "setup", ["Your API answered 99.9 % of requests last month. The product team says that's great; a big customer says it's been flaky all week.", "Both can be right. What exactly should you promise, and measure?"],
          B([["month", 999], ["last week", 990]], ["last week"]), ["SLI: % of requests answered OK in < 300 ms", "SLO: 99.9 % over 28 days", "error budget: 0.1 % ≈ 40 min a month"], [1]),
        S("Measure what people feel", "idea", ["An SLI is a ratio of good events to all events — good meaning answered, correctly, fast enough — measured where users are, not on the server's CPU.", "The SLO is the target for that ratio over a window; the gap to 100 % is your error budget."],
          B([["good", 999], ["bad", 1]], ["bad"]), ["SLI: % of requests answered OK in < 300 ms", "SLO: 99.9 % over 28 days", "error budget: 0.1 % ≈ 40 min a month"], [1, 2, 3]),
        S("Spend the budget", "step", ["While budget remains, ship features. When a bad week burns most of it, the team slows releases and spends time on reliability.", "It turns 'is it reliable enough?' from an argument into a number."],
          B([["budget at start", 40], ["after an outage", 8]], ["after an outage"]), ["budget left > 25 %: ship normally", "budget left < 25 %: freeze risky changes"], [1, 2]),
        S("Averages hide the pain", "catch", ["Mean latency of 120 ms can hide 2 % of requests taking 4 seconds — and those 2 % may be your biggest customers.", "Use percentiles (p95, p99) and per-customer views, not averages."],
          B([["mean", 120], ["p50", 90], ["p99", 4000]], ["p99"]), ["alert on p99 latency, not the mean"], [1], C("THE CATCH", "No one experiences the average.")),
        S("Where it's used · the foundations", "recap", ["Site reliability engineering teams run on SLOs and error budgets; cloud providers publish SLAs built from them.", "Foundation: a percentile is a point in the latency distribution; heavy-tailed distributions make the tail, not the mean, decide what users feel."],
          B([["99 %", 432], ["99.9 %", 43], ["99.99 %", 4]], ["99.9 %"]), ["allowed downtime / month: 99 % ≈ 7 h · 99.9 % ≈ 43 min · 99.99 % ≈ 4 min"], [1]),
      ]),
      O("alerts-that-matter", "Alerts that matter", 7, ["alerting"]),
      O("dashboards", "A dashboard per question", 6, ["observability"]),
    ] },
    { n: 2, id: "changing-safely", title: "Changing it safely", line: "Most outages start with a change.", lessons: [
      L("canaries-and-rollbacks", "Canaries and rollbacks", 8, ["canary-release", "rollback"], [
        S("Friday's deploy", "setup", ["A new version goes to every server at once. Ten minutes later checkout errors jump from 0.1 % to 6 %.", "Everyone is affected, and nobody is sure which of the 14 changes in the release did it."],
          B([["errors before", 1], ["errors after", 60]], ["errors after"]), ["deploy to 1 % → watch 10 min", "→ 10 % → watch → 50 % → 100 %", "any SLO breach: roll back automatically"], [1]),
        S("Try it on a few first", "idea", ["Send the new version to 1 % of traffic, compare its error rate and latency with the old version side by side, then widen in steps.", "A bad change hurts 1 % for ten minutes instead of everyone for an hour."],
          G([N("lb", "load balancer", 0, 1), N("old", "old version · 99 %", 3, 0), N("new", "new version · 1 %", 3, 2)], [["lb", "old", "99 %"], ["lb", "new", "1 %"]], ["new"], "A canary"), ["deploy to 1 % → watch 10 min", "→ 10 % → watch → 50 % → 100 %", "any SLO breach: roll back automatically"], [1, 2]),
        S("Rollback is the first move", "step", ["When a canary looks wrong, roll back first and investigate after — restoring service beats finding the cause.", "That only works if every change can be undone: database migrations that add before they remove, feature flags around new paths."],
          B([["debug live", 60], ["roll back, then debug", 5]], ["roll back, then debug"]), ["migration 1: add the new column (old code ignores it)", "deploy code that writes both", "migration 2: remove the old column — later"], [1, 2, 3]),
        S("One change at a time", "catch", ["A release with 14 changes that fails tells you almost nothing. Small, frequent deploys make the bad one obvious.", "Batching changes feels safer and is the opposite."],
          B([["14 changes", 14], ["1 change", 1]], ["1 change"]), ["deploy often, deploy small"], [1], C("THE CATCH", "Big releases are big guesses.")),
        S("Where it's used · the foundations", "recap", ["Continuous delivery pipelines, Kubernetes rollouts, mobile staged releases, feature-flag platforms.", "Foundation: a controlled experiment — the canary and the baseline see the same traffic at the same time, so a difference is the change's effect."],
          B([["baseline errors", 1], ["canary errors", 1]], []), ["compare canary vs baseline, same time, same traffic"], [1]),
      ]),
      O("feature-flags", "Feature flags", 6, ["feature-flag"]),
    ] },
    { n: 3, id: "when-it-breaks", title: "When it breaks", line: "On call, incidents and learning from them.", lessons: [
      L("running-an-incident", "Running an incident", 9, ["incident-response", "postmortem"], [
        S("3 a.m.", "setup", ["You're paged: logins failing for 30 % of users. Four engineers join the call and all start changing things at once.", "Twenty minutes later nobody knows what's been tried."],
          G([N("p", "page", 0, 1), N("ic", "incident lead", 2, 1), N("ops", "fixers", 4, 0), N("com", "comms", 4, 2)], [["p", "ic"], ["ic", "ops", "one task each"], ["ic", "com", "updates"]], ["ic"], "One lead, clear roles"), ["1. declare: severity, a lead, a channel", "2. stop the bleeding (roll back, fail over)", "3. update every 30 min", "4. fix the cause after", "5. write the review, blameless"], [1]),
        S("One lead, clear roles", "idea", ["One person leads and decides; others take one task each and report back; someone keeps customers and the company updated.", "The lead doesn't debug — they keep the picture."],
          G([N("p", "page", 0, 1), N("ic", "incident lead", 2, 1), N("ops", "fixers", 4, 0), N("com", "comms", 4, 2)], [["p", "ic"], ["ic", "ops", "one task each"], ["ic", "com", "updates"]], ["ic>ops", "ic>com"], "One lead, clear roles"), ["1. declare: severity, a lead, a channel", "2. stop the bleeding (roll back, fail over)", "3. update every 30 min", "4. fix the cause after", "5. write the review, blameless"], [1, 3]),
        S("Mitigate before you understand", "step", ["Roll back the last change, fail over, turn off the new feature — whatever restores service fastest, even before the cause is known.", "The root cause can wait until people can log in."],
          B([["find the cause first", 90], ["mitigate first", 12]], ["mitigate first"]), ["1. declare: severity, a lead, a channel", "2. stop the bleeding (roll back, fail over)", "3. update every 30 min", "4. fix the cause after", "5. write the review, blameless"], [2]),
        S("Blame stops the learning", "catch", ["If the review asks 'who did it?', people hide what they did, and the same failure comes back.", "Ask what made the mistake easy to make and hard to catch — then fix that."],
          B([["blame", 1], ["blameless", 5]], ["blameless"]), ["review: timeline · impact · what made it possible · actions with owners"], [1], C("THE CATCH", "The system let it happen; fix the system.")),
        S("Where it's used · the foundations", "recap", ["On-call rotations, incident command (borrowed from fire services), status pages, written postmortems at most large tech companies.", "Foundation: safety science — failures come from several small conditions lining up (the 'Swiss cheese' model), so the fixes are layers, not a person."],
          G([N("a", "change", 0, 1), N("b", "no canary", 1, 1), N("c", "alert too late", 2, 1), N("d", "outage", 4, 1)], [["a", "b"], ["b", "c"], ["c", "d"]], ["d"], "The holes line up"), ["every layer is a chance to stop it"], [1]),
      ]),
      O("on-call-that-lasts", "On call that people can sustain", 6, ["on-call"]),
      O("runbooks", "Runbooks", 5, ["runbook"]),
    ] },
  ],
};

// ════════════════════════════════════════ BEHAVIOURAL STORIES ════════════════════════════════════════
const STAR = ["Situation: one or two sentences of context", "Task: what was yours to do", "Action: what YOU did, in order", "Result: what changed, with a number", "What you'd do differently"];
const behavioural = {
  id: "behavioural-stories", title: "Behavioural interviews: your stories", region: "VII", kicker: "region VII, people",
  line: "Turning what you've actually done into short, specific stories — a bank of them, ready for any question about how you work.",
  version: 1,
  sections: [
    { n: 1, id: "the-shape-of-a-story", title: "The shape of a story", line: "A structure that keeps you specific.", lessons: [
      L("situation-task-action-result", "Situation, task, action, result", 8, ["star-method"], [
        S("'Tell me about a time…'", "setup", ["Asked about a time you handled a hard deadline, most people talk about their team for three minutes and never say what they did.", "The interviewer is listening for one thing: your actions, and what came of them."],
          B([["context", 70], ["your actions", 10], ["result", 20]], ["context"]), STAR, [1]),
        S("Four parts, weighted to the action", "idea", ["Situation and task in two or three sentences; most of the time on the action — what you did, in order, and why; then the result, with a number if there is one.", "Say 'I', not 'we', for the parts that were yours."],
          B([["situation + task", 15], ["action", 60], ["result", 25]], ["action"]), STAR, [3]),
        S("A number makes it real", "step", ["'It went well' is forgettable; 'the release shipped two days early and support tickets fell by a third' is a result.", "If there's no number, say what changed for someone."],
          B([["vague", 1], ["specific", 5]], ["specific"]), STAR, [4]),
        S("Leave room for the lesson", "catch", ["A story where everything went perfectly sounds rehearsed and teaches nothing.", "End with what you learned or would do differently — it shows judgement, the thing being tested."],
          B([["perfect story", 2], ["with a lesson", 5]], ["with a lesson"]), STAR, [5], C("THE CATCH", "The reflection is often what's actually scored.")),
        S("Where it's used · the foundations", "recap", ["Structured behavioural interviews at most large companies score exactly these parts; performance reviews and promotion cases use the same shape.", "Foundation: past behaviour in similar situations is among the better predictors of future behaviour — which is why the questions ask for real examples, not hypotheticals."],
          B([["hypothetical", 1], ["real example", 4]], ["real example"]), STAR, [1, 2, 3, 4]),
      ]),
      O("two-minute-versions", "The two-minute version", 6, []),
    ] },
    { n: 2, id: "the-story-bank", title: "The story bank", line: "Eight to ten stories that cover the themes interviews ask about.", lessons: [
      L("building-the-bank", "Building the bank", 9, ["story-bank"], [
        S("Twenty questions, ten stories", "setup", ["Interview loops ask about conflict, failure, ownership, ambiguity, a tight deadline, a customer, influencing without authority…", "You can't prepare twenty stories — but most good stories answer several of those questions."],
          G([N("s1", "the migration", 0, 0), N("s2", "the outage", 0, 2), N("t1", "ownership", 3, 0), N("t2", "failure", 3, 1), N("t3", "deadline", 3, 2), N("t4", "conflict", 4, 1)], [["s1", "t1"], ["s1", "t3"], ["s2", "t2"], ["s2", "t1"], ["s1", "t4"]], ["s1"], "One story, several themes"), ["story · themes it can answer · the number", "the migration · ownership, deadline, conflict · 3 weeks early", "the outage · failure, ownership · 40 min → 6 min"], [1]),
        S("Map stories to themes", "idea", ["List 8–10 real situations from work, projects or study. For each, mark which themes it can answer.", "Fill the gaps: a theme with no story is the one to think about before the interview."],
          G([N("s1", "the migration", 0, 0), N("s2", "the outage", 0, 2), N("t1", "ownership", 3, 0), N("t2", "failure", 3, 1), N("t3", "deadline", 3, 2), N("t4", "conflict", 4, 1)], [["s1", "t1"], ["s1", "t3"], ["s2", "t2"], ["s2", "t1"], ["s1", "t4"]], ["t1", "t2", "t3", "t4"], "The themes covered"), ["story · themes it can answer · the number", "the migration · ownership, deadline, conflict · 3 weeks early", "the outage · failure, ownership · 40 min → 6 min"], [2, 3]),
        S("The themes", "step", ["Common ones: owning an outcome end to end · working back from what the customer needs · digging into details · disagreeing, then committing · delivering under pressure · learning from a failure · raising the bar for a team · making a call with too little information.", "Each is a value a company states; your story shows it rather than claims it."],
          B([["ownership", 3], ["customer", 2], ["details", 2], ["disagree", 1], ["failure", 1], ["ambiguity", 0]], ["ambiguity"]), ["a theme with 0 stories → find one before the loop"], [1]),
        S("Honest beats impressive", "catch", ["Inflating your part is easy to spot: two follow-up questions and the details run out.", "Pick stories where you can answer 'why?' three times."],
          B([["inflated", 1], ["true and specific", 5]], ["true and specific"]), STAR, [3], C("THE CATCH", "Follow-ups test whether it really happened the way you tell it.")),
        S("Where it's used · the foundations", "recap", ["Every behavioural round, the 'tell me about yourself' opener, promotion packets, even salary conversations.", "Foundation: retrieval practice — rehearsing a story out loud a few times makes it come back under pressure; reading notes doesn't."],
          B([["read notes", 1], ["said aloud 3×", 4]], ["said aloud 3×"]), ["practise each story aloud, 2 minutes, then take questions"], [1]),
      ]),
      O("the-failure-story", "The failure story", 7, []),
      O("the-conflict-story", "The conflict story", 7, []),
    ] },
  ],
};

const COURSES = [systemDesign, objectDesign, distributed, operations, behavioural];
for (const c of COURSES) fs.writeFileSync(path.join(OUT, `${c.id}.json`), JSON.stringify(c, null, 2) + "\n");

// ════════════════════════════════════════ THE LIBRARY'S GROUPS (the fan-out) ════════════════════════════════════════
const groups = {
  note: "⭐ 47s P2 — the course library's GROUPS (owner 12-01: \"the fan out kinda library for grouped courses like system design etc and things like everything an amazon ic 4 would know\"). A group fans out to courses (content/atlas/courses/<id>.json) and, where it fits, a Playground path (content/playground/paths.json). ⛔ A company-style group is a TIER, never 'asked at <company>'. Written by scripts/atlas/coursesIC4.mjs.",
  groups: [
    { id: "sde-ii-ic4", kind: "tier", title: "SDE II / IC4 — the FAAMG superset", line: "Everything a mid-level software engineer at a large tech company is expected to know, in one place: coding, design, systems, running it, and how you work.",
      courses: ["data-structures-and-algorithms", "system-design", "object-oriented-design", "distributed-systems-basics", "operational-excellence", "behavioural-stories"], path: "faamg-superset" },
    { id: "coding", kind: "track", title: "Coding interviews", line: "The data structures and algorithms the coding rounds lean on, then practice that runs in your browser.", courses: ["data-structures-and-algorithms"], path: "faamg-superset" },
    { id: "system-design", kind: "track", title: "System design", line: "From one server to many: the building blocks, data at scale, and whole designs worked through.", courses: ["system-design", "distributed-systems-basics"] },
    { id: "design-in-code", kind: "track", title: "Design in code", line: "Classes, patterns and the classic low-level design rounds.", courses: ["object-oriented-design"] },
    { id: "running-it", kind: "track", title: "Running it in production", line: "SLOs, safe deploys, incidents and learning from them.", courses: ["operational-excellence"] },
    { id: "how-you-work", kind: "track", title: "How you work", line: "Your stories, told specifically — for behavioural rounds and beyond.", courses: ["behavioural-stories"] },
  ],
};
fs.writeFileSync(path.resolve("content/atlas/library-groups.json"), JSON.stringify(groups, null, 2) + "\n");
const walk = COURSES.map(c => `${c.id}: ${c.sections.reduce((n, s) => n + s.lessons.length, 0)} lessons, ${c.sections.reduce((n, s) => n + s.lessons.filter(l => l.steps.length).length, 0)} walkable`);
console.log(walk.join("\n"));
