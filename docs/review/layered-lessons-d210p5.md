# D210 P5 · the layered lessons: what the writers fixed, and what is unchecked

233 lessons (Volume I 97 + the six courses 136), 2,614 steps (plain 1,093 · science 702 · math 586 · whole 233), 2,976 worked math lines. Written by agents in batches of 4 consecutive lessons from the s1 model; each batch passed scripts/atlas/checkCourses.mjs. Every "unsure" / "unknown" item below is from the writer's memory and is for the owner's read.

wave 1 (batches 0–7, 32 lessons): fixes — c5 pdb `print total` → `p total`; a3 the miss model's 13.5× vs "several times" (prefetch); n1 YouTube's counter never overflowed (moved to 64-bit first); c1 `#include <stdio.h>`; s3x SP 256 → 258; wav1 only upper UV ionises, "more wiggles" → Shannon C = B log₂(1+S/N); s6 fibre ≈ a hair's width (125 µm), 4 % → 4.5 % per km at 0.2 dB/km; o1 CFS named (weighted), EEVDF 6.6; f1 node names drifted from the late 1990s; s2 / s4 scene cells shortened / real arrays. Unsure (flagged in text as illustrative or to check): cd1 Kuon & Rose 2007 FPGA ratios (from memory); s7 RFID range; o1 µs costs as assumptions; c2 stack defaults.
wave 2 b8: lx1 / o4 / w1 / w4 — no wrong facts; w1 IPv6 "longer" → 128 bits. Unsure: lx1 systemd pid_max 4,194,304; o4 Lambda prices labelled illustrative.
wave 2 b12: hack1 / fin1 / k3 / fin2 — k3 hash rate "trillions a second" → over 10^18 a second; ~7 tx/s now derived. Unsure: fin1 UPI 10 bn a month in 2023; fin2 fraud weights illustrative.
wave 2 b10: rf2 / opt1 / b1 / k1 — no wrong facts; 80 dB FSPL and SHA prefixes re-computed. Example round figures: opt1 6,600 km cable, 64 GBd.
wave 2 b14: m2 / m3 / em1 / em2 — no wrong facts; m3 grid rows turned into cell arrays. Illustrative: m2 quant steps, em1 1 MHz/25 %, em2 screen + 20 MHz.
wave 2 b15: em3 / eml / em4 / dev1 — eml Linux "needs" an MMU → "normally needs". Unsure: em3 Pathfinder fix switched on from Earth (well known, unchecked).
wave 2 b13: fin3 / l1 / l2 / m1 — m1 recap "lossy goes below entropy" reworded (drops detail). Example numbers labelled: fin3 gas/ETH price, l1 JIT/GC, l2 debt growth.
wave 2 b11: sec1 / sec2 / k2 / sec3 — no wrong facts; sec1 added the taught terms DDoS / proxy / Wireshark that were missing. Rough: k2 GPU SHA-256 and bcrypt rates.
wave 2 b9: sig1 / rf1 / w3 / gps1 — no wrong facts; rf1 QAM tied to Wi-Fi 6/7; gps1 38 µs split 45.9 − 7.2. Assumed: w3 BLE battery currents.
wave 3 b16: dev2 / dev3 / dev4 / dev5 — no wrong facts. Example values labelled: dev4 0.1 Ω cable, dev5 gyro drift.
wave 3 b20: hw2 / s8 / h1 / h2 — no wrong facts; hw2 PCR extend written as hash(old ‖ measurement).
wave 3 b23: z2 / z3 / z4 / z5 — z4 "a million physical qubits" → dated range ~20 M (Gidney–Ekerå 2019) to under 1 M (Gidney 2025); z3 grid rows → cells. Unsure: z3 guidance 7.5 default; z4 2025 estimate; z5 boat-racing OpenAI 2016.
wave 3 b18: sc1 / fl1 / fl2 / car1 — no wrong facts. Unsure: fl2 777 three-lane PFCs, ARINC 4-bit gap; car1 AUTOSAR 2003; fl1 57,600 baud common.
wave 3 b22: s10 / s11 / t1 / z1 — t1 invented temperature bars (97 % / 60 %) → computed softmax (86.7 / 66.5 / 50.6 %); z1 grid rows → cells. Rounded: z1 A100 312 TFLOP/s, 2 TB/s.
wave 3 b17: dev6 / dev7 / cnc1 / ind1 — cnc1 G-code `G1 X60 E2.5` pushed ~7.5× too much filament → E0.33 (worked). Unsure (memory): ind1 Stuxnet 1,410/1,064 Hz, Ukraine 225k; dev6 80 ms/try; ind1 safety distance simplified (no C term).
wave 3 b19: med1 / med2 / med3 / hack3 — med3 watches' green light is pulse; oxygen uses red + infrared. Unsure: med3 NEJM 2020 11.7 % vs 3.6 %; med1 Therac counter (Yakima 1987).
wave 3 b21: ml1 / s9 / ml2 / ml3 — s9 "about 13,000" → 13,002 exact; ml3 AlphaGo 2016 mixed value net with play-outs (only Zero dropped them). Unsure: ml2 AlexNet figures from memory.
wave 3 b24: big-o / memory / recursion / bits — big-o list insert O(1) only once at the spot; hash lookup average vs worst O(n). CHECKER GAP: tree as {id,parent} objects and grid cells > 6 chars are not caught — add to validator.
wave 3 b25–b32: divisors (sieve redrawn as grid, 18 > 12 array cap), two-pointers (n² → n(n−1)/2; meet in n−1 moves), fast-slow (no saving in moves, one pass), finding-a-cycle ("Floyd's theorem" → Floyd's cycle detection), sets (O(1) on average), walking-a-grid (two scenes didn't match their text), nodes (list drawn as graph). CHECKER: added tree shape, grid ≤ 8×12, cell fits its box; GridScene widens cells to their labels (GRID_CELL_PX); an-array-in-memory's one long cell split.
b31: putting-a-key-away — "4th key more likely than not to collide" (≤ 3/8) → P(some pair shares) at 4 keys ≈ 59 %.
b30: monotonic-stack n² → n(n−1)/2; next-greater stack state [4,3] never happens → [4]; previous/next smaller/greater stated precisely; "pricing alerts" removed.
b33: BST — B-trees aren't BSTs (many-way cousin); std::map "usually" red-black; balanced — build() missing its list arg; AVL / RB rules stated exactly. Unsure: B-tree 1972 paper vs 1970 Boeing.
b36: breadth-first recap queue [D,E,F] never occurs → real states; depth-first visit order didn't match the stored lists → A B C E F D; edge classes (4 only in directed graphs).
b34: tries / smallest-on-top / pushing / heap-in-array — no wrong facts. TODO: smallest-on-top grid "sorted array pop = 1 step" needs "sorted largest first".
b37: spreading-in-waves — "all sources at once" grid had one source and skipped minute 3 → two-source crate, every minute traced.
b40: rotated-list trace skipped loops → 3 loops shown; intervals "any overlap is between neighbours" → overlaps the last merged block.
b34 TODO done: smallest-on-top's sorted-array pop now says "kept largest first".
b38: spanning-trees — Kruskal takes B–D (5) then skips C–E, not "either"; tree costs 12.
b39: no wrong facts; quick-sort average uses exact 2(n+1)Hₙ − 4n.
b35: top-k heap [5,9,7] never produced → [5,7,9]; merging-streams heap [2,4,3] (replace-top) vs the code's pop-then-push [2,3,4]; trees are connected AND acyclic. Note: the graph scene draws every edge with an arrow (no undirected edge).
b41: greedy batch — no wrong facts; knapsack trap added.
b43: DP batch — no wrong facts; grid rows → cells. Unsure: Bellman 1950s, Pascal 1654, Karp 1972, the pre-decimal 48d example.
b42: every-subset — "after three decisions" drew two levels → full 15-node tree; queens grids → cells.
b46: state-machines — code line read as if shipped orders could be cancelled → fixed; parking-garage "last lesson's pattern" → the strategy lesson. Unsure: Mealy 1955 / Moore 1956.
b44: edit-distance traceback path was invalid → real path; reading-backwards loop `while i>0 and j>0` stopped early → `while (i,j) ≠ (0,0)`.
b45: open-for-extension — `total = sum(d.apply…)` summed the discounts → `off = …`, pay = 100 − 23; depend-on-shape "every DI framework" softened.
b48: no wrong facts; queues spike bars got units. Generalisation: "most queues deliver at least once".
b49: replication recap bars 1/2/4 had no numbers → worked 1/2/71 ms.
b50: consistent-hashing ring trace wrong (nothing between B and D) → D placed after k3; 1/N → 1/(N+1); rate-limiting pseudocode spent a token on rejected requests → spend only if ≥ 1.

## batch 47 (OOD cache/elevator, SD one-box/numbers)
- from-one-box-to-many: recap bars claimed linear 1/3/10x throughput, contradicting Amdahl; now worked: p=0.9, 3 copies 2.5x, 10 copies ~5.26x, ceiling 10x.
- numbers-worth-knowing: latency bars 1/3/5/6 matched no scale; now log10(ns): 2, 5, 5.7, 8.
- unknown: Redis sampled LRU, Postgres clock-sweep, LOOK elevator variant, Amdahl 1967, S3 2006, Norvig/Dean table credit, Little 1961 (all from memory).

## batch 51 (SD idempotency, fan-out, pagination, link shortener)
- pagination: offset query ORDER BY id vs cursor DESC, now both DESC; "page 200 = OFFSET 4000" wrong at 20/page (3980), now page 201.
- link-shortener: requirement mismatch noted (100 writes/s = ~3.15 B/yr vs 100 M links) shown by the math, not hidden.
- unknown: Stripe keeps keys >= 24 h; Twitter timeline talks ~2013; GitHub GraphQL opaque cursors.

## batch 53 (DS clocks, failure detection, quorums, consensus)
- detecting-failure: recap called "can't tell crashed from slow" the FLP result; now FLP (1985) = no guaranteed consensus in async with one crash, crashed-vs-slow is the reason.
- quorums: "DynamoDB-style stores expose R and W" wrong (DynamoDB doesn't); now Dynamo-style (2007 paper, Cassandra, Riak).
- leaders: clarified ZooKeeper runs Zab, Spanner Paxos.
- unknown: phi accrual in Cassandra/Akka; k8s probe defaults 10 s x 3; Dynamo (3,2,2); Raft 150-300 ms timeouts.

## batch 52 (SD news feed, chat, ride matcher; DS timeouts-and-retries)
- timeouts-and-retries: backoff code slept 2^attempt (2,4,8,16) vs text 1,2,4,8 and slept after the last attempt; now 2^(attempt-1) between attempts only. "3 layers each retry 3 times" = 4^3 = 64, not 27; now "up to 3 attempts" = 27. Bars timeout 5 vs code 2 s; now p50 0.2 / p99 1.6 / timeout 2 s.
- unknown: geohash Niemeyer 2008 and 6-char cell ~1.2 x 0.6 km; RFC 6455 2011 (confident).

## batch 57 (behavioural: two-minute, bank, failure, conflict)
- building-the-bank: "reading notes doesn't help" overstated; now retrieval beats re-reading (Roediger & Karpicke 2006).
- conflict-story: "test both on 10% of traffic" read as 5% per version (judgement call); A/B SE math re-checked by me (0.585 pt, 6.8 SE).
- unknown: 150 wpm rough rate; Schmidt & Hunter 1998 stated as direction only; Cowan ~4 chunks.

## batch 54 (DS CAP, idempotent ops, outbox; OE SLOs)
- slos: "month 99.9 % but last week 99.0 %" impossible for same traffic (one week at 1 % pushes month to ~0.23 %); now one big customer's slice at 99.0 %. "mean 120 / p50 90 / 2 % at 4 s" impossible together; now 98 x 40 ms + 2 x 4,000 ms = mean 119.2, p50 40, p99 4,000.
- unknown: Kafka not in XA two-phase commit; Europe-US ~80 ms RTT; PACELC 2010/2012.

## batch 56 (OE incidents, on-call, runbooks; BS STAR)
- no wrong facts found.
- unknown: ICS 1970s California wildfires; Reason Swiss cheese 1990; SRE book on-call figures (50 % toil cap, 25 % on-call, ~6 h per incident, 8-engineer rotation); WHO checklist 2009 figures (1.5 -> 0.8 % deaths, 11 -> 7 % complications); SRE playbook ~3x MTTR (least sure); Schmidt & Hunter 0.51 vs 0.38.

## batch 55 (OE alerts, dashboards, canaries, feature flags)
- no wrong facts found.
- unknown: SRE Workbook burn thresholds 14.4/1h, 6/6h, 1/3d; Kalman 1960; USE 2012; Tail at Scale 2013; British mine canaries to 1986; Apple phased release 7 days; Accelerate 2018; Hodgson 2017 four flag kinds; Knight Capital 1 Aug 2012 ~45 min ~$440M.
