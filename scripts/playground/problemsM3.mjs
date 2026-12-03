// ⭐ batch v12 · M3 — coding practice for Volume I's security and money lessons (k1 cryptography, fin1 how money moves,
// k3 blockchains, fin2 fintech engineering). Draft's own words; no LeetCode text; no model (D190). Every answer comes from a
// slow `oracle` written a different way.
const W = (name, time, line = "") => ({ name, time, line });
const T = (learn, realWorld, foundations) => ({ learn, realWorld: [realWorld], foundations });

// k3: the toy chain's fingerprint — h = (h · 31 + character code) mod 2³², over the text "prev|data".
const toyHash = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 4294967296; return h; };
const buildChain = (datas) => { const out = []; let prev = 0; for (const data of datas) { out.push({ prev, data }); prev = toyHash(prev + "|" + data); } return out; };
const tamper = (chain, i, fields) => chain.map((b, j) => (j === i ? { ...b, ...fields } : b));

export const PROBLEMS_M3 = [
  { id: "the-toy-rsa-round-trip", title: "The toy RSA round trip", aka: "modular exponentiation (a relative of Super Pow)", lc: "super-pow", diff: "medium",
    pattern: "number-theory", concepts: ["number-theory", "bit-manipulation"], covers: ["super-pow", "count-good-numbers"],
    scenario: ["A classroom RSA key uses p = 61 and q = 53, so n = 3233, the public exponent is e = 17 and the private one is d = 2753. Encrypting the message 65 gives 65¹⁷ mod 3233 = 2790, and 2790²⁷⁵³ mod 3233 brings back 65 — but nobody multiplies 2753 times."],
    statement: ["Write `rsaRoundTrip(n, e, d, m)`: return `[c, back]` where `c = m^e mod n` and `back = c^d mod n`. Exponents can be in the tens of millions, so it must take about log₂(exponent) steps. Keep every value below n before multiplying: n < 2²⁶, so a product of two such values stays below 2⁵² and is exact in a JavaScript number (no BigInt needed)."],
    constraints: ["2 ≤ n < 2²⁶", "0 ≤ m < n", "1 ≤ e, d < 2²⁶"], fn: "rsaRoundTrip", params: ["n", "e", "d", "m"],
    explain: ["The classroom key: 65 encrypts to 2790 and decrypts back to 65.", "A tiny key n = 55 (5 · 11), e = 7, d = 23: 2 → 18 → 2."],
    tests: [{ args: [3233, 17, 2753, 65] }, { args: [55, 7, 23, 2] }, { args: [3233, 17, 2753, 0] }, { args: [3233, 17, 2753, 1] }, { args: [3233, 17, 2753, 3232] },
      { args: [1022117, 65537, 832193, 123456] }, { args: [62615533, 65537, 22993121, 42] }, { args: [62615533, 65537, 22993121, 62615532] }],
    oracle: (n, e, d, m) => { const slow = (b, x) => { let r = 1 % n; for (let i = 0; i < x; i++) r = (r * b) % n; return r; }; const c = slow(m, e); return [c, slow(c, d)]; },
    idea: ["Square-and-multiply: read the exponent's bits from the lowest. Keep a running base that is squared each step (b, b², b⁴, b⁸ …) and multiply it into the result whenever the current bit is 1. Reduce mod n after every multiplication so numbers never grow."],
    time: "O(log e + log d)", space: "O(1)", walk: [W("Multiply e times", "O(e + d)"), W("Square and multiply on the exponent's bits", "O(log e + log d)")],
    teach: T("Modular exponentiation by squaring turns a huge power into a few dozen multiplications by following the exponent's binary digits, reducing mod n at every step.", "RSA and Diffie–Hellman in TLS, signature checks, and primality tests all spend their time in exactly this loop (with 2048-bit numbers instead of toy ones).", "b^e = Π b^(2^i) over the 1-bits of e, and (x · y) mod n = ((x mod n) · (y mod n)) mod n, so every intermediate stays below n² ."),
    js: `function rsaRoundTrip(n, e, d, m) {
  const pow = (b, x) => {
    let r = 1 % n;
    b %= n;
    while (x > 0) {
      if (x % 2 === 1) r = (r * b) % n;
      b = (b * b) % n;
      x = Math.floor(x / 2);
    }
    return r;
  };
  const c = pow(m, e);
  return [c, pow(c, d)];
}`,
    py: `def rsa_round_trip(n, e, d, m):
    c = pow(m, e, n)
    return [c, pow(c, d, n)]` },

  { id: "the-repeating-key-xor-leak", title: "The repeating-key XOR leak", aka: "a relative of Decode XORed Array (plus Repeated Substring Pattern)", lc: "decode-xored-array", diff: "medium",
    pattern: "bit-manipulation", concepts: ["bit-manipulation", "string-matching-and-rolling-hashes"], covers: ["decode-xored-array", "repeated-substring-pattern"],
    scenario: ["A home-made 'cipher' XORs each byte of a message with a short key repeated end to end. An attacker who knows one plaintext and its ciphertext XORs them together, gets the repeated key stream back, and reads off the key — the whole scheme falls to one known message."],
    statement: ["Write `recoverKey(plain, cipher)`: both are arrays of bytes (0–255) of the same length ≥ 1, and `cipher[i] = plain[i] XOR key[i mod k]` for some key. Return the shortest key (an array of bytes) that reproduces `cipher` from `plain` this way."],
    constraints: ["1 ≤ plain.length = cipher.length ≤ 10⁵", "0 ≤ each byte ≤ 255"], fn: "recoverKey", params: ["plain", "cipher"],
    explain: ["The stream is 1, 2, 1, 2, 1: the key [1, 2] repeats (the last copy is cut short).", "Nothing repeats, so the key is as long as the message."],
    tests: [{ args: [[72, 105, 33, 72, 105], [73, 107, 32, 74, 104]] }, { args: [[0, 0, 0], [5, 6, 7]] }, { args: [[200], [55]] }, { args: [[10, 20, 30, 40], [10, 20, 30, 40]] },
      { args: [[1, 2, 3, 4, 5, 6, 7], [1 ^ 9, 2 ^ 8, 3 ^ 9, 4 ^ 9, 5 ^ 8, 6 ^ 9, 7 ^ 9]] }, { args: [[0, 0, 0, 0, 0, 0], [3, 3, 4, 3, 3, 4]] }, { args: [[0, 0, 0, 0], [1, 1, 1, 2]] }],
    oracle: (plain, cipher) => { const s = plain.map((p, i) => p ^ cipher[i]); for (let k = 1; ; k++) { let ok = true; for (let i = 0; i < s.length; i++) if (s[i] !== s[i % k]) ok = false; if (ok) return s.slice(0, k); } },
    idea: ["XOR undoes itself, so plain XOR cipher gives the key stream directly. The key is the stream's shortest period p: the stream must equal itself shifted by p. The longest border (a prefix that is also a suffix), found with the prefix-function in one pass, gives p = length − border."],
    time: "O(n)", space: "O(n)", walk: [W("Try every key length and compare", "O(n²)"), W("XOR, then the prefix-function's longest border", "O(n)")],
    teach: T("A repeating key leaks through XOR: one known plaintext hands back the key stream, and the stream's shortest period is the key.", "Why one-time pads must never repeat, the WEP and 'two-time pad' breaks, and why real ciphers (AES-GCM, ChaCha20) use a fresh keystream per message.", "a XOR k XOR k = a, so plain XOR cipher = key stream; a sequence of length n has period p exactly when it has a border of length n − p."),
    js: `function recoverKey(plain, cipher) {
  const s = plain.map((p, i) => p ^ cipher[i]);
  const pi = new Array(s.length).fill(0);
  for (let i = 1; i < s.length; i++) {
    let j = pi[i - 1];
    while (j > 0 && s[i] !== s[j]) j = pi[j - 1];
    if (s[i] === s[j]) j++;
    pi[i] = j;
  }
  return s.slice(0, s.length - pi[s.length - 1]);
}`,
    py: `def recover_key(plain, cipher):
    s = [p ^ c for p, c in zip(plain, cipher)]
    pi = [0] * len(s)
    for i in range(1, len(s)):
        j = pi[i - 1]
        while j > 0 and s[i] != s[j]:
            j = pi[j - 1]
        if s[i] == s[j]:
            j += 1
        pi[i] = j
    return s[:len(s) - pi[-1]]` },

  { id: "the-card-numbers-last-digit", title: "The card number's last digit", aka: "the Luhn check digit (a relative of Alternating Digit Sum)", lc: "alternating-digit-sum", diff: "easy",
    pattern: "math-and-geometry", concepts: ["math-and-geometry", "arrays-and-hashing"], covers: ["alternating-digit-sum", "add-digits"],
    scenario: ["The last digit of a payment card number is a check digit (the Luhn formula), so a checkout form can catch a mistyped digit before anything is sent to the card network. The test Visa number 4111 1111 1111 1111 ends in the check digit 1 for its first fifteen digits."],
    statement: ["Write `luhnCheckDigit(payload)`: `payload` is a string of digits (the number without its check digit). Starting from the payload's rightmost digit and moving left, double every other digit (the rightmost, the third from the right, …); a doubled value above 9 has 9 taken off. Add up all the digits that result, and return the digit 0–9 that, added to that sum, makes it a multiple of 10."],
    constraints: ["1 ≤ payload.length ≤ 10⁵", "payload holds only the characters 0–9"], fn: "luhnCheckDigit", params: ["payload"],
    explain: ["The classic worked example: the digits of 7992739871 sum to 67 after doubling, so the check digit is 3.", "The test Visa number's first fifteen digits sum to 29 after doubling, so the check digit is 1."],
    tests: [{ args: ["7992739871"] }, { args: ["411111111111111"] }, { args: ["37828224631000"] }, { args: ["555555555555444"] }, { args: ["0"] }, { args: ["1"] }, { args: ["9"] }, { args: ["0000000000"] }],
    oracle: (payload) => { const valid = (s) => { let sum = 0; for (let i = 0; i < s.length; i++) { const posFromRight = s.length - 1 - i; let d = Number(s[i]); if (posFromRight % 2 === 1) { d *= 2; d = Math.floor(d / 10) + (d % 10); } sum += d; } return sum % 10 === 0; }; for (let d = 0; d <= 9; d++) if (valid(payload + d)) return d; return -1; },
    idea: ["Walk the payload from its right end, flipping a 'double this one' switch at every digit and starting with it on. A doubled digit 2d above 9 becomes 2d − 9 (the same as adding its two digits). The check digit is (10 − sum mod 10) mod 10."],
    time: "O(n)", space: "O(1)", walk: [W("Try all ten check digits and validate each full number", "O(10 · n)"), W("One pass from the right, then (10 − sum mod 10) mod 10", "O(n)")],
    teach: T("The Luhn formula weights alternate digits by 2 (folding a two-digit result back to one), so every single-digit typo and most swaps of neighbours change the sum mod 10.", "Card numbers, IMEI numbers on phones, and Canadian social insurance numbers all end in a Luhn digit; checkout forms check it before calling the payment network.", "A check digit chooses the last value so a weighted digit sum is 0 mod 10; doubling d maps 0–9 to a permutation of 0–9 (0,2,4,6,8,1,3,5,7,9), which is why a single wrong digit is always caught."),
    js: `function luhnCheckDigit(payload) {
  let sum = 0, double = true;
  for (let i = payload.length - 1; i >= 0; i--) {
    let d = payload.charCodeAt(i) - 48;
    if (double) { d *= 2; if (d > 9) d -= 9; }
    sum += d;
    double = !double;
  }
  return (10 - (sum % 10)) % 10;
}`,
    py: `def luhn_check_digit(payload):
    total, double = 0, True
    for ch in reversed(payload):
        d = ord(ch) - 48
        if double:
            d *= 2
            if d > 9:
                d -= 9
        total += d
        double = not double
    return (10 - total % 10) % 10` },

  { id: "the-journal-that-must-balance", title: "The journal that must balance", aka: "double-entry posting (a relative of Optimal Account Balancing's net-balance step)", lc: "optimal-account-balancing", diff: "easy",
    pattern: "arrays-and-hashing", concepts: ["arrays-and-hashing", "simulation"], covers: ["richest-customer-wealth", "optimal-account-balancing"],
    scenario: ["In double-entry bookkeeping every journal entry moves money between accounts, and its lines must add up to zero: paying a $12.50 invoice from cash is `[\"cash\", -1250]` and `[\"payables\", 1250]`. A ledger refuses any entry that doesn't balance, or that names an account not on its chart, so the books as a whole can never drift."],
    statement: ["Write `postJournal(accounts, entries)`: `accounts` is a list of `[name, openingCents]`; each entry is a list of lines `[name, cents]` (whole cents, positive or negative). Post an entry — add each line's cents to its account — only if its lines sum to exactly 0 and every name is on the chart; otherwise skip the whole entry. Return `{ balances, rejected }`: the `[name, cents]` balances in the chart's order, and the indices of the skipped entries in order."],
    constraints: ["1 ≤ accounts.length ≤ 10⁴", "0 ≤ entries.length ≤ 10⁵", "1 ≤ lines per entry ≤ 20", "|cents| ≤ 10⁹"], fn: "postJournal", params: ["accounts", "entries"],
    explain: ["Entry 0 balances and posts; entry 1 is off by one cent and is skipped.", "Entry 0 names an account that doesn't exist, so none of its lines post."],
    tests: [{ args: [[["cash", 5000], ["payables", -1250]], [[["cash", -1250], ["payables", 1250]], [["cash", -100], ["payables", 99]]]] },
      { args: [[["cash", 0], ["sales", 0]], [[["cash", 300], ["salse", -300]]]] }, { args: [[["a", 7]], []] },
      { args: [[["cash", 1000], ["rent", 0], ["sales", 0]], [[["cash", -400], ["rent", 400]], [["cash", 250], ["cash", 250], ["sales", -500]], [["rent", 1]], [["cash", 0]]]] },
      { args: [[["x", 0], ["y", 0], ["z", 0]], [[["x", 5], ["y", -2], ["z", -3]], [["x", -5], ["y", 2], ["z", 3]], [["x", 1000000000], ["y", -1000000000]]]] }],
    oracle: (accounts, entries) => {
      const names = accounts.map((a) => a[0]);
      const ok = entries.map((e) => e.reduce((s, l) => s + l[1], 0) === 0 && e.every((l) => names.indexOf(l[0]) !== -1));
      const balances = accounts.map(([name, open]) => { let b = open; entries.forEach((e, i) => { if (ok[i]) for (const l of e) if (l[0] === name) b += l[1]; }); return [name, b]; });
      return { balances, rejected: ok.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0) };
    },
    idea: ["Index the chart once (name → position). For each entry, check both rules before touching any balance — the sum is zero and every name is known — and only then apply its lines. An entry is all or nothing."],
    time: "O(accounts + total lines)", space: "O(accounts)", walk: [W("Scan the chart for every line", "O(accounts · lines)"), W("Index the chart, validate, then apply", "O(accounts + lines)")],
    teach: T("Double entry makes every movement of money a set of lines that sums to zero, so the total of all balances never changes and a missing or one-sided posting is caught at once.", "Every bank core, payment processor and accounting system posts this way; ledgers at card networks and fintechs reject unbalanced journal entries outright.", "If every posted entry sums to 0, Σ balances after = Σ balances before (the books balance); checking all rules before applying any line makes the entry atomic."),
    js: `function postJournal(accounts, entries) {
  const at = new Map(accounts.map((a, i) => [a[0], i]));
  const bal = accounts.map((a) => a[1]);
  const rejected = [];
  entries.forEach((entry, i) => {
    let sum = 0, known = true;
    for (const [name, cents] of entry) { sum += cents; if (!at.has(name)) known = false; }
    if (sum !== 0 || !known) { rejected.push(i); return; }
    for (const [name, cents] of entry) bal[at.get(name)] += cents;
  });
  return { balances: accounts.map((a, i) => [a[0], bal[i]]), rejected };
}`,
    py: `def post_journal(accounts, entries):
    at = {a[0]: i for i, a in enumerate(accounts)}
    bal = [a[1] for a in accounts]
    rejected = []
    for i, entry in enumerate(entries):
        if sum(c for _, c in entry) != 0 or any(n not in at for n, _ in entry):
            rejected.append(i)
            continue
        for name, cents in entry:
            bal[at[name]] += cents
    return {"balances": [[a[0], bal[i]] for i, a in enumerate(accounts)], "rejected": rejected}` },

  { id: "the-first-broken-block", title: "The first broken block", aka: "a relative of Find Substring With Given Hash Value (a polynomial hash, checked link by link)", lc: "find-substring-with-given-hash-value", diff: "medium",
    pattern: "string-matching-and-rolling-hashes", concepts: ["string-matching-and-rolling-hashes", "simulation"], covers: ["find-substring-with-given-hash-value"],
    scenario: ["A toy blockchain stores, in each block, the fingerprint of the block before it, so editing an old block breaks the very next link. Here a block is `{ prev, data }`, and its fingerprint is the polynomial hash of the text `prev + \"|\" + data` (prev written in decimal): start at h = 0 and for each character set h = (h · 31 + its character code) mod 2³²."],
    statement: ["Write `firstBrokenLink(blocks)`: block 0's `prev` must be 0, and every later block's `prev` must equal the fingerprint of the block just before it (computed from that block's stored `prev` and `data`). Return the index of the first block whose `prev` is wrong, or -1 if every link holds. `data` is plain ASCII text."],
    constraints: ["0 ≤ blocks.length ≤ 10⁴", "0 ≤ data.length ≤ 1000", "0 ≤ prev < 2³²"], fn: "firstBrokenLink", params: ["blocks"],
    explain: ["An honest chain of four blocks: every link holds.", "Block 1's data was edited after the fact, so block 2's stored fingerprint no longer matches."],
    tests: [{ args: [buildChain(["genesis", "alice pays bob 5", "bob pays carol 2", "carol pays dan 1"])] },
      { args: [tamper(buildChain(["genesis", "alice pays bob 5", "bob pays carol 2", "carol pays dan 1"]), 1, { data: "alice pays bob 500" })] },
      { args: [[]] }, { args: [buildChain(["only"])] }, { args: [[{ prev: 5, data: "genesis" }]] },
      { args: [tamper(buildChain(["genesis", "a", "b"]), 2, { data: "forged" })] },
      { args: [tamper(buildChain(["genesis", "a", "b", "c", "d"]), 3, { prev: 12345 })] },
      { args: [buildChain(["", "", "x".repeat(200), "|||", "end"])] }],
    oracle: (blocks) => {
      const fp = (s) => { let h = 0n; const M = 4294967296n; for (let j = 0; j < s.length; j++) { let p = 1n; for (let k = 0; k < s.length - 1 - j; k++) p = (p * 31n) % M; h = (h + BigInt(s.charCodeAt(j)) * p) % M; } return Number(h); };
      for (let i = 0; i < blocks.length; i++) { const want = i === 0 ? 0 : fp(String(blocks[i - 1].prev) + "|" + blocks[i - 1].data); if (blocks[i].prev !== want) return i; }
      return -1;
    },
    idea: ["Walk the chain once, computing each block's fingerprint as you go (Horner's rule: multiply by 31, add the character, reduce mod 2³² every step) and comparing it with the next block's stored prev. Note what it shows: an edit to the LAST block is never caught — nothing points at it yet."],
    time: "O(total text length)", space: "O(1)", walk: [W("Expand the polynomial term by term", "O(L²) per block"), W("Horner's rule, reduced every step", "O(L) per block")],
    teach: T("A chain of fingerprints makes history tamper-evident: changing a block changes its fingerprint, which no longer matches the copy stored in the next block.", "Bitcoin and other blockchains link blocks this way (with SHA-256, which unlike this toy hash is built so no one can forge a match); git commits and certificate-transparency logs use the same idea.", "h(s) = Σ s_j · 31^(L−1−j) mod 2³², computed by Horner's rule h ← 31h + c; with h < 2³², 31h + c < 2³⁷ stays exact in a double."),
    js: `function firstBrokenLink(blocks) {
  const fp = (s) => {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 4294967296;
    return h;
  };
  let want = 0;
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].prev !== want) return i;
    want = fp(blocks[i].prev + "|" + blocks[i].data);
  }
  return -1;
}`,
    py: `def first_broken_link(blocks):
    def fp(s):
        h = 0
        for ch in s:
            h = (h * 31 + ord(ch)) % 4294967296
        return h
    want = 0
    for i, b in enumerate(blocks):
        if b["prev"] != want:
            return i
        want = fp(str(b["prev"]) + "|" + b["data"])
    return -1` },

  { id: "the-retry-that-must-not-charge-twice", title: "The retry that must not charge twice", aka: "idempotency keys (a relative of Logger Rate Limiter)", lc: "logger-rate-limiter", diff: "easy",
    pattern: "arrays-and-hashing", concepts: ["arrays-and-hashing", "designing-data-structures"], covers: ["logger-rate-limiter", "design-hashmap"],
    scenario: ["A phone app sends `charge 500 cents` with an idempotency key, the network drops the reply, and the app retries with the same key. The payment API must answer the retry with the first answer and never move the money twice — even if the retry carries a different amount, and even if the first answer was a decline."],
    statement: ["Write `processPayments(balance, requests)`: `balance` is the wallet's starting cents; each request is `[key, cents]`. For a key not seen before: if `cents ≤ balance`, take it off and answer `\"charged <cents>\"`, otherwise answer `\"declined\"`. For a key seen before, answer exactly what that key was first answered and change nothing. Return `{ results, balance }`: the answer to every request in order, and the final balance."],
    constraints: ["0 ≤ requests.length ≤ 10⁵", "0 ≤ balance, cents ≤ 10⁹", "keys are non-empty strings"], fn: "processPayments", params: ["balance", "requests"],
    explain: ["The retry of k1 gets the first answer and the wallet is charged once.", "k1 is declined, and its retry for a smaller amount stays declined (the first answer is final); a new key k2 goes through."],
    tests: [{ args: [1000, [["k1", 500], ["k1", 500], ["k2", 300]]] }, { args: [100, [["k1", 500], ["k1", 50], ["k2", 50]]] }, { args: [0, []] },
      { args: [500, [["a", 500], ["b", 1], ["a", 999]]] }, { args: [10, [["x", 0], ["x", 0], ["y", 10], ["z", 1], ["y", 10]]] },
      { args: [1000, [["p", 300], ["q", 300], ["r", 300], ["s", 300], ["q", 300], ["p", 1]]] }],
    oracle: (balance, requests) => {
      const firstAt = requests.map((r) => requests.findIndex((s) => s[0] === r[0]));
      const answer = [];
      let left = balance;
      requests.forEach(([, cents], i) => { if (firstAt[i] === i) { if (cents <= left) { left -= cents; answer[i] = "charged " + cents; } else answer[i] = "declined"; } });
      return { results: requests.map((_, i) => answer[firstAt[i]]), balance: left };
    },
    idea: ["Keep a record from key to its first answer. Look the key up before doing anything; a hit returns the stored answer untouched, and a miss does the charge (or the decline) and stores the answer before replying."],
    time: "O(requests)", space: "O(distinct keys)", walk: [W("Search all earlier requests for the key", "O(requests²)"), W("One lookup per request", "O(requests)")],
    teach: T("An idempotency key turns 'at least once' delivery into 'exactly once' effects: the server remembers the first outcome per key and replays it for every retry.", "Stripe, Adyen and most payment APIs take an Idempotency-Key header for exactly this; the same idea guards order creation, bank transfers and message consumers.", "An operation is idempotent when doing it twice equals doing it once, f(f(x)) = f(x); storing key → result makes any request idempotent, provided the check and the store happen as one step."),
    js: `function processPayments(balance, requests) {
  const seen = new Map();
  const results = [];
  for (const [key, cents] of requests) {
    if (!seen.has(key)) {
      if (cents <= balance) { balance -= cents; seen.set(key, "charged " + cents); }
      else seen.set(key, "declined");
    }
    results.push(seen.get(key));
  }
  return { results, balance };
}`,
    py: `def process_payments(balance, requests):
    seen, results = {}, []
    for key, cents in requests:
        if key not in seen:
            if cents <= balance:
                balance -= cents
                seen[key] = "charged " + str(cents)
            else:
                seen[key] = "declined"
        results.append(seen[key])
    return {"results": results, "balance": balance}` },
];
