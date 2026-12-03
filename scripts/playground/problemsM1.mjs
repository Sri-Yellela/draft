// Playground batch v12 · M1 — Volume I, bits and the physical machine (lessons n1, s2, s5, a3, s3): signed bit patterns,
// UTF-8 bytes, a ripple-carry adder, Hamming(7,4) repair, a direct-mapped cache and a gate netlist. Draft's own words; no
// LeetCode text; no model (D190). Every answer comes from a slow `oracle` written a different way.
const W = (name, time, line = "") => ({ name, time, line });
const T = (learn, realWorld, foundations) => ({ learn, realWorld: [realWorld], foundations });

export const PROBLEMS_M1 = [
  { id: "the-sensor-byte-that-went-negative", title: "The sensor byte that went negative", aka: "Two's complement decoding (a relative of Convert a Number to Hexadecimal)", lc: "convert-a-number-to-hexadecimal", diff: "easy",
    pattern: "bit-manipulation", concepts: ["bit-manipulation", "math-and-geometry"], covers: ["convert-a-number-to-hexadecimal", "number-complement"],
    scenario: ["A temperature sensor sends its reading as one 8-bit two's complement byte over a serial line. The logger received `11111011` and printed 251 °C — the reading was really −5 °C, because the top bit of a signed pattern counts as −128, not +128."],
    statement: ["Write `signedValue(bits)`: `bits` is a string of 0s and 1s, most significant bit first, of any length n ≥ 1. Return the number it stands for when read as an n-bit two's complement integer."],
    constraints: ["1 ≤ bits.length ≤ 31", "bits contains only '0' and '1'"], fn: "signedValue", params: ["bits"],
    explain: ["The top bit is set: 251 − 256 = −5.", "Top bit clear: an ordinary positive number, 5."],
    tests: [{ args: ["11111011"] }, { args: ["00000101"] }, { args: ["10000000"] }, { args: ["01111111"] }, { args: ["1"] }, { args: ["0"] }, { args: ["1111111111111111"] }, { args: ["1000000000000001"] }, { args: ["0111"] }],
    oracle: (bits) => { const n = bits.length; let v = 0; for (let i = 0; i < n; i++) if (bits[i] === "1") v += (i === 0 ? -1 : 1) * 2 ** (n - 1 - i); return v; },
    idea: ["Read the pattern as an unsigned number u. If the top bit is 0 that is the answer; if it is 1, the pattern stands for u − 2ⁿ, because the top bit weighs −2ⁿ⁻¹ instead of +2ⁿ⁻¹."],
    time: "O(n)", space: "O(1)", walk: [W("Weigh each bit, the top one negatively", "O(n)"), W("Unsigned value, then subtract 2ⁿ if the top bit is set", "O(n)")],
    teach: T("In two's complement the most significant bit has weight −2ⁿ⁻¹ and every other bit its usual positive weight, so one adder serves signed and unsigned numbers alike.", "Decoding signed sensor readings, audio samples and network fields; sign-extending a byte into a wider register; spotting 'impossible' huge values in logs.", "An n-bit pattern with unsigned value u means u when u < 2ⁿ⁻¹ and u − 2ⁿ otherwise; the range is −2ⁿ⁻¹ … 2ⁿ⁻¹ − 1, and negating is 'flip every bit, add one'."),
    js: `function signedValue(bits) {
  const n = bits.length;
  const u = parseInt(bits, 2);
  return bits[0] === "1" ? u - 2 ** n : u;
}`,
    py: `def signed_value(bits):
    n = len(bits)
    u = int(bits, 2)
    return u - (1 << n) if bits[0] == "1" else u` },

  { id: "the-euro-sign-on-the-wire", title: "The euro sign on the wire", aka: "UTF-8 encoding (the other half of UTF-8 Validation)", lc: "utf-8-validation", diff: "medium",
    pattern: "bit-manipulation", concepts: ["bit-manipulation", "state-machines-and-parsing"], covers: ["utf-8-validation", "encode-and-decode-strings"],
    scenario: ["A web form sends the price \"€5\" to a server that stores raw bytes. The euro sign is code point U+20AC (8364); UTF-8 sends it as three bytes, 0xE2 0x82 0xAC — a lead byte 1110xxxx that says 'three bytes', then two 10xxxxxx continuation bytes carrying six bits each."],
    statement: ["Write `utf8Bytes(cp)`: given a Unicode code point `cp` (0 … 0x10FFFF), return the list of its UTF-8 bytes as numbers. 0–0x7F take 1 byte, up to 0x7FF take 2, up to 0xFFFF take 3, and the rest take 4."],
    constraints: ["0 ≤ cp ≤ 1114111"], fn: "utf8Bytes", params: ["cp"],
    explain: ["8364 needs 3 bytes: [226, 130, 172] is E2 82 AC.", "'A' (65) is plain ASCII: one byte, unchanged."],
    tests: [{ args: [8364] }, { args: [65] }, { args: [0] }, { args: [127] }, { args: [128] }, { args: [233] }, { args: [2047] }, { args: [2048] }, { args: [65535] }, { args: [65536] }, { args: [128512] }, { args: [1114111] }],
    oracle: (cp) => {
      const b = cp.toString(2);
      if (cp < 0x80) return [cp];
      const n = cp < 0x800 ? 2 : cp < 0x10000 ? 3 : 4;
      const s = b.padStart(n === 2 ? 11 : n === 3 ? 16 : 21, "0");
      const firstLen = 7 - n;
      const out = [parseInt("1".repeat(n) + "0" + s.slice(0, firstLen), 2)];
      for (let i = firstLen; i < s.length; i += 6) out.push(parseInt("10" + s.slice(i, i + 6), 2));
      return out;
    },
    idea: ["Pick the length from the code point's range. The lead byte holds the length marker (0, 110, 1110 or 11110) and the highest bits; each continuation byte is 10 followed by the next six bits, taken from the top down with shifts and masks."],
    time: "O(1)", space: "O(1)", walk: [W("Write the bits as text and slice them into groups", "O(1)"), W("Shift right by 6·k and mask with 0x3F", "O(1)")],
    teach: T("UTF-8 packs a code point into 1–4 bytes: a lead byte whose leading 1s count the bytes, then continuation bytes marked 10 that carry six bits each, so ASCII stays one byte.", "Every web page, JSON file and source file on disk; databases and terminals that mangle accents when they treat UTF-8 bytes as single characters.", "A k-byte sequence carries 7, 11, 16 or 21 payload bits; byte j from the end holds bits 6j … 6j+5, extracted as (cp >> 6j) & 0x3F and tagged with 0x80."),
    js: `function utf8Bytes(cp) {
  if (cp < 0x80) return [cp];
  if (cp < 0x800) return [0xc0 | (cp >> 6), 0x80 | (cp & 0x3f)];
  if (cp < 0x10000) return [0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f)];
  return [0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f)];
}`,
    py: `def utf8_bytes(cp):
    if cp < 0x80:
        return [cp]
    if cp < 0x800:
        return [0xC0 | (cp >> 6), 0x80 | (cp & 0x3F)]
    if cp < 0x10000:
        return [0xE0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F)]
    return [0xF0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3F), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F)]` },

  { id: "the-eight-bit-adder-on-the-breadboard", title: "The eight-bit adder on the breadboard", aka: "Add Binary, built from gates", lc: "add-binary", diff: "easy",
    pattern: "bit-manipulation", concepts: ["bit-manipulation", "simulation"], covers: ["add-binary", "sum-of-two-integers"],
    scenario: ["A student wires eight full adders in a row on a breadboard: each one takes two bits and the carry from its right-hand neighbour, and passes its own carry left. Adding 01111111 + 00000001 leaves the carry-out LED dark but lights the overflow LED — 127 + 1 does not fit in a signed byte."],
    statement: ["Write `rippleAdd(a, b)`: `a` and `b` are arrays of 0/1 of the same length n, most significant bit first. Using only AND, OR and XOR on single bits, return `[sum, carryOut, overflow]`: `sum` is the n-bit result (most significant first), `carryOut` the carry leaving the top bit, and `overflow` 1 when the carry into the top bit differs from the carry out of it (the signed result is wrong), else 0."],
    constraints: ["1 ≤ n ≤ 64", "a.length = b.length"], fn: "rippleAdd", params: ["a", "b"],
    explain: ["127 + 1 = 128: no carry out, but a signed byte overflows.", "1 + 1 in one bit: sum 0, carry 1; the carry into the top bit (0) differs from the carry out (1), so overflow too: −1 + −1 = −2 doesn't fit in one signed bit."],
    tests: [{ args: [[0, 1, 1, 1, 1, 1, 1, 1], [0, 0, 0, 0, 0, 0, 0, 1]] }, { args: [[1], [1]] }, { args: [[1, 1, 1, 1], [0, 0, 0, 1]] }, { args: [[1, 0, 0, 0], [1, 0, 0, 0]] }, { args: [[0, 0, 0, 0], [0, 0, 0, 0]] }, { args: [[1, 0, 1, 1], [0, 1, 1, 0]] }, { args: [[1, 1, 0, 0], [1, 1, 0, 0]] }, { args: [[0], [1]] }],
    oracle: (a, b) => {
      const n = a.length, val = (x) => x.reduce((v, bit) => v * 2 + bit, 0), signed = (x) => val(x) - (x[0] ? 2 ** n : 0);
      const total = val(a) + val(b), sum = [];
      for (let i = n - 1; i >= 0; i--) sum.push(Math.floor(total / 2 ** i) % 2);
      const s = signed(a) + signed(b);
      return [sum, total >= 2 ** n ? 1 : 0, s < -(2 ** (n - 1)) || s > 2 ** (n - 1) - 1 ? 1 : 0];
    },
    idea: ["Walk from the least significant bit with a carry c = 0. Each full adder gives sum = a ⊕ b ⊕ c and carry = (a ∧ b) ∨ (c ∧ (a ⊕ b)). Remember the carry going into the top bit; overflow is that carry XOR the final carry."],
    time: "O(n)", space: "O(n)", walk: [W("Convert to integers, add, convert back", "O(n)"), W("One full adder per bit, carry rippling left", "O(n)")],
    teach: T("A ripple-carry adder chains full adders: each bit's sum is a XOR b XOR carry, and the carry passes on when at least two of the three inputs are 1. The same circuit adds signed numbers; overflow shows up as the top bit's carry-in and carry-out disagreeing.", "Every CPU's ALU and its status flags (carry and overflow on x86 and ARM), FPGA arithmetic, and checksums computed in hardware.", "For a full adder, sum = a ⊕ b ⊕ c and carry = ab + c(a ⊕ b); the carry must travel through all n stages, which is why fast CPUs use carry-lookahead instead. Signed overflow = carry-in(top) ⊕ carry-out(top)."),
    js: `function rippleAdd(a, b) {
  const n = a.length, sum = new Array(n);
  let carry = 0, intoTop = 0;
  for (let i = n - 1; i >= 0; i--) {
    if (i === 0) intoTop = carry;
    const x = a[i] ^ b[i];
    sum[i] = x ^ carry;
    carry = (a[i] & b[i]) | (carry & x);
  }
  return [sum, carry, intoTop ^ carry];
}`,
    py: `def ripple_add(a, b):
    n = len(a)
    s = [0] * n
    carry = into_top = 0
    for i in range(n - 1, -1, -1):
        if i == 0:
            into_top = carry
        x = a[i] ^ b[i]
        s[i] = x ^ carry
        carry = (a[i] & b[i]) | (carry & x)
    return [s, carry, into_top ^ carry]` },

  { id: "the-flipped-bit-in-the-memory-word", title: "The flipped bit in the memory word", aka: "Hamming(7,4) correction (a relative of Hamming Distance)", lc: "hamming-distance", diff: "medium",
    pattern: "bit-manipulation", concepts: ["bit-manipulation", "number-theory"], covers: ["hamming-distance", "single-number"],
    scenario: ["A memory chip stores each 4-bit nibble as a 7-bit Hamming(7,4) codeword: positions 1, 2 and 4 hold parity bits, and positions 3, 5, 6, 7 hold the data. The parity bit at position p makes the count of 1s even across every position whose number has bit p set (position 1 checks 1, 3, 5, 7; position 2 checks 2, 3, 6, 7; position 4 checks 4, 5, 6, 7). A cosmic ray can flip one bit; the controller must find it and hand back the right nibble."],
    statement: ["Write `fixCodeword(word)`: `word` is an array of 7 bits, `word[0]` being position 1. At most one bit is wrong. Return `[position, data]`: the position (1–7) of the flipped bit, or 0 if none, and the corrected data bits `[d3, d5, d6, d7]` (positions 3, 5, 6, 7)."],
    constraints: ["word.length = 7", "at most one bit flipped"], fn: "fixCodeword", params: ["word"],
    explain: ["Data 1011 encodes as 0110011; here position 5 was flipped. The checks for 1 and 4 fail: 1 + 4 = 5.", "A clean codeword: every check passes, nothing to fix."],
    tests: [{ args: [[0, 1, 1, 0, 1, 1, 1]] }, { args: [[0, 1, 1, 0, 0, 1, 1]] }, { args: [[0, 0, 0, 0, 0, 0, 0]] }, { args: [[1, 1, 1, 1, 1, 1, 1]] }, { args: [[1, 0, 0, 0, 0, 0, 0]] }, { args: [[1, 1, 1, 1, 1, 1, 0]] }, { args: [[1, 1, 0, 1, 0, 0, 1]] }, { args: [[0, 0, 1, 1, 0, 0, 1]] }, { args: [[0, 1, 0, 1, 0, 1, 0]] }],
    oracle: (word) => {
      const ok = (w) => [1, 2, 4].every((p) => w.filter((bit, i) => ((i + 1) & p) !== 0 && bit === 1).length % 2 === 0);
      for (let pos = 0; pos <= 7; pos++) {
        const w = word.slice();
        if (pos > 0) w[pos - 1] ^= 1;
        if (ok(w)) return [pos, [w[2], w[4], w[5], w[6]]];
      }
      return null;
    },
    idea: ["XOR together the position numbers of every 1 bit. In a valid codeword that comes to 0; with one flipped bit it comes to exactly that bit's position (the syndrome). Flip it back and read positions 3, 5, 6, 7."],
    time: "O(1)", space: "O(1)", walk: [W("Try flipping each of the 7 positions and re-check parity", "O(7²)"), W("Recompute the three checks; their failures spell the position", "O(7)"), W("XOR of the positions holding a 1", "O(7)")],
    teach: T("Hamming codes place parity bits at the powers of two so that the failing checks, read as a binary number, name the position of a single flipped bit — the code can both detect and fix it.", "ECC memory in servers, flash and SSD controllers, and spacecraft telemetry links; the same parity-check idea underlies stronger codes used in storage and QR codes.", "With checks at 1, 2, 4, the syndrome is the XOR of the positions of all 1 bits; it is 0 for a codeword and equals i after bit i flips. Codewords differ in at least 3 positions, so one error is always correctable."),
    js: `function fixCodeword(word) {
  let syndrome = 0;
  for (let i = 0; i < 7; i++) if (word[i]) syndrome ^= i + 1;
  const w = word.slice();
  if (syndrome) w[syndrome - 1] ^= 1;
  return [syndrome, [w[2], w[4], w[5], w[6]]];
}`,
    py: `def fix_codeword(word):
    syndrome = 0
    for i, bit in enumerate(word):
        if bit:
            syndrome ^= i + 1
    w = list(word)
    if syndrome:
        w[syndrome - 1] ^= 1
    return [syndrome, [w[2], w[4], w[5], w[6]]]` },

  { id: "the-cache-that-forgets-by-address", title: "The cache that forgets by address", aka: "Direct-mapped cache simulation (a relative of Design HashMap)", lc: "design-hashmap", diff: "medium",
    pattern: "simulation", concepts: ["simulation", "bit-manipulation"], covers: ["design-hashmap"],
    scenario: ["A small CPU has a direct-mapped data cache of 4 lines, 16 bytes each. Byte address 0x24 (36) lives in memory block 36 / 16 = 2, and block 2 can sit only in line 2 mod 4 = 2; when block 6 arrives it lands in the same line and pushes block 2 out. Engineers replay a program's address trace to count how often the cache answers."],
    statement: ["Write `cacheHits(addresses, lineSize, numLines)`: the cache starts empty. For each byte address in order, its block is floor(address / lineSize) and its line is block mod numLines. If that line holds that block it is a hit; otherwise it is a miss and the line now holds that block. Return `[hits, misses]`."],
    constraints: ["0 ≤ addresses.length ≤ 10⁵", "0 ≤ address < 2³¹", "1 ≤ lineSize, numLines ≤ 4096"], fn: "cacheHits", params: ["addresses", "lineSize", "numLines"],
    explain: ["0 misses and loads block 0; 4 and 8 hit it; 64 is block 4, also line 0, and pushes it out; 0 then misses again: 2 hits, 3 misses.", "An empty trace: nothing happens."],
    tests: [{ args: [[0, 4, 8, 64, 0], 16, 4] }, { args: [[], 16, 4] }, { args: [[0, 1, 2, 3, 4, 5, 6, 7], 4, 2] }, { args: [[0, 32, 0, 32, 0, 32], 16, 2] }, { args: [[0, 32, 0, 32, 0, 32], 16, 4] }, { args: [[100, 100, 100], 1, 1] }, { args: [[7, 15, 23, 31, 7, 15, 23, 31], 8, 4] }, { args: [[36, 100, 36, 101, 37, 1000000], 16, 4] }, { args: [[0, 3, 6, 9, 12], 3, 5] }],
    oracle: (addresses, lineSize, numLines) => {
      let hits = 0;
      const blocks = addresses.map((a) => Math.floor(a / lineSize));
      for (let i = 0; i < blocks.length; i++) {
        let j = i - 1;
        while (j >= 0 && blocks[j] % numLines !== blocks[i] % numLines) j--;
        if (j >= 0 && blocks[j] === blocks[i]) hits++;
      }
      return [hits, addresses.length - hits];
    },
    idea: ["Keep one slot per line holding the block it currently caches (or 'empty'). Each address gives its block and line in O(1); compare, then count a hit, or overwrite the slot and count a miss."],
    time: "O(addresses + numLines)", space: "O(numLines)", walk: [W("For each access, scan back for the last access to the same line", "O(n²)"), W("One slot per line holding its block", "O(n)")],
    teach: T("A direct-mapped cache splits an address into offset, index and tag: the index picks the only line a block may live in, and the stored tag says whether the block there is the one wanted.", "CPU L1 caches, TLBs and branch predictors; explaining why two arrays a power of two apart can thrash each other; tuning loops for locality.", "With line size L and N lines, block = ⌊addr / L⌋, index = block mod N, tag = ⌊block / N⌋; when L and N are powers of two these are bit fields of the address. Misses caused by two blocks sharing one index are conflict misses."),
    js: `function cacheHits(addresses, lineSize, numLines) {
  const lines = new Array(numLines).fill(-1);
  let hits = 0;
  for (const addr of addresses) {
    const block = Math.floor(addr / lineSize), idx = block % numLines;
    if (lines[idx] === block) hits++;
    else lines[idx] = block;
  }
  return [hits, addresses.length - hits];
}`,
    py: `def cache_hits(addresses, line_size, num_lines):
    lines = [-1] * num_lines
    hits = 0
    for addr in addresses:
        block = addr // line_size
        idx = block % num_lines
        if lines[idx] == block:
            hits += 1
        else:
            lines[idx] = block
    return [hits, len(addresses) - hits]` },

  { id: "the-chip-built-from-nand", title: "The chip built from NAND", aka: "Gate netlist evaluation (a relative of Evaluate Boolean Binary Tree)", lc: "evaluate-boolean-binary-tree", diff: "easy",
    pattern: "simulation", concepts: ["simulation", "bit-manipulation"], covers: ["evaluate-boolean-binary-tree", "parsing-a-boolean-expression"],
    scenario: ["In Nand2Tetris every chip starts from NAND: a half adder can be wired as n1 = NAND(a, b), n2 = NAND(a, n1), n3 = NAND(b, n1), sum = NAND(n2, n3), carry = NAND(n1, n1). A hardware simulator reads such a netlist, where each gate's inputs are chip inputs or gates listed above it, and computes the output pins."],
    statement: ["Write `evalNetlist(gates, inputs, outputs)`: `gates` is a list of `[name, op, in1, in2]` (NOT has only `in1`), with op one of AND, OR, XOR, NAND, NOR or NOT; `inputs` maps each chip input name to 0 or 1; `outputs` lists wire names (gate or input names). Return the value (0 or 1) of each output wire, in order."],
    constraints: ["1 ≤ gates.length ≤ 10⁴", "each gate's inputs are chip inputs or gates listed earlier"], fn: "evalNetlist", params: ["gates", "inputs", "outputs"],
    explain: ["The NAND half adder with a = 1, b = 1: sum 0, carry 1.", "A single NOT of 0 gives 1."],
    tests: [
      { args: [[["n1", "NAND", "a", "b"], ["n2", "NAND", "a", "n1"], ["n3", "NAND", "b", "n1"], ["sum", "NAND", "n2", "n3"], ["carry", "NAND", "n1", "n1"]], { a: 1, b: 1 }, ["sum", "carry"]] },
      { args: [[["out", "NOT", "x"]], { x: 0 }, ["out"]] },
      { args: [[["n1", "NAND", "a", "b"], ["n2", "NAND", "a", "n1"], ["n3", "NAND", "b", "n1"], ["sum", "NAND", "n2", "n3"], ["carry", "NAND", "n1", "n1"]], { a: 1, b: 0 }, ["sum", "carry"]] },
      { args: [[["n1", "NAND", "a", "b"], ["n2", "NAND", "a", "n1"], ["n3", "NAND", "b", "n1"], ["sum", "NAND", "n2", "n3"], ["carry", "NAND", "n1", "n1"]], { a: 0, b: 0 }, ["carry", "sum", "n1"]] },
      { args: [[["s", "NOT", "sel"], ["p", "AND", "a", "s"], ["q", "AND", "b", "sel"], ["out", "OR", "p", "q"]], { a: 0, b: 1, sel: 1 }, ["out"]] },
      { args: [[["s", "NOT", "sel"], ["p", "AND", "a", "s"], ["q", "AND", "b", "sel"], ["out", "OR", "p", "q"]], { a: 1, b: 0, sel: 0 }, ["out", "s"]] },
      { args: [[["x1", "XOR", "a", "b"], ["s", "XOR", "x1", "c"], ["g", "AND", "a", "b"], ["h", "AND", "x1", "c"], ["co", "OR", "g", "h"], ["z", "NOR", "s", "co"]], { a: 1, b: 0, c: 1 }, ["s", "co", "z"]] },
      { args: [[["x1", "XOR", "a", "b"], ["s", "XOR", "x1", "c"], ["g", "AND", "a", "b"], ["h", "AND", "x1", "c"], ["co", "OR", "g", "h"], ["z", "NOR", "s", "co"]], { a: 0, b: 0, c: 0 }, ["s", "co", "z"]] },
      { args: [[["g", "AND", "a", "b"]], { a: 1, b: 1 }, ["a", "g"]] },
    ],
    oracle: (gates, inputs, outputs) => {
      const TABLE = { AND: [0, 0, 0, 1], OR: [0, 1, 1, 1], XOR: [0, 1, 1, 0], NAND: [1, 1, 1, 0], NOR: [1, 0, 0, 0] };
      const value = (name) => {
        if (name in inputs) return inputs[name];
        const g = gates.find((x) => x[0] === name);
        if (g[1] === "NOT") return value(g[2]) === 1 ? 0 : 1;
        return TABLE[g[1]][value(g[2]) * 2 + value(g[3])];
      };
      return outputs.map(value);
    },
    idea: ["Because every gate only reads chip inputs or gates listed above it, one pass in list order works: keep a table of wire values seeded with the inputs, compute each gate from values already in it, then read off the outputs."],
    time: "O(gates + outputs)", space: "O(gates + inputs)", walk: [W("Evaluate each wire on demand, re-deriving shared wires every time", "exponential in the worst case"), W("One pass in list order, storing each wire's value", "O(gates)")],
    teach: T("A combinational circuit is a list of gates where each one reads wires already settled; evaluating it in that order is exactly what a gate-level simulator does in one time step.", "HDL simulators (the Nand2Tetris hardware simulator, Verilog and VHDL tools), FPGA synthesis checks, and logic-level testing of chips before fabrication.", "NAND is universal: NOT x = NAND(x, x), AND = NOT of NAND, OR(a, b) = NAND(NOT a, NOT b). A netlist ordered so that every input comes first can be evaluated in one linear pass."),
    js: `function evalNetlist(gates, inputs, outputs) {
  const v = new Map(Object.entries(inputs));
  const op = { AND: (x, y) => x & y, OR: (x, y) => x | y, XOR: (x, y) => x ^ y, NAND: (x, y) => 1 - (x & y), NOR: (x, y) => 1 - (x | y) };
  for (const [name, kind, a, b] of gates) v.set(name, kind === "NOT" ? 1 - v.get(a) : op[kind](v.get(a), v.get(b)));
  return outputs.map((w) => v.get(w));
}`,
    py: `def eval_netlist(gates, inputs, outputs):
    v = dict(inputs)
    ops = {
        "AND": lambda x, y: x & y,
        "OR": lambda x, y: x | y,
        "XOR": lambda x, y: x ^ y,
        "NAND": lambda x, y: 1 - (x & y),
        "NOR": lambda x, y: 1 - (x | y),
    }
    for g in gates:
        kind = g[1]
        v[g[0]] = 1 - v[g[2]] if kind == "NOT" else ops[kind](v[g[2]], v[g[3]])
    return [v[w] for w in outputs]` },
];
