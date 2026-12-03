# Playground review — problems v12 (scenario format)

> coding problems for Volume I lessons that had none — bits, hardware, networks, signals, security, money, media, devices, intelligence (D210 P4). Every JS and Python solution passes every test (`node scripts/playground/checkProblems.mjs`); approved by the agent after the checks — un-approve in content/playground/approvals.json.

## 240. The sensor byte that went negative — easy · bit-manipulation + math-and-geometry

_Covers: convert-a-number-to-hexadecimal, number-complement_

**Scenario.** A temperature sensor sends its reading as one 8-bit two's complement byte over a serial line. The logger received `11111011` and printed 251 °C — the reading was really −5 °C, because the top bit of a signed pattern counts as −128, not +128.

**Task.** Write `signedValue(bits)`: `bits` is a string of 0s and 1s, most significant bit first, of any length n ≥ 1. Return the number it stands for when read as an n-bit two's complement integer.

**Learn.** In two's complement the most significant bit has weight −2ⁿ⁻¹ and every other bit its usual positive weight, so one adder serves signed and unsigned numbers alike.

**Used.** Decoding signed sensor readings, audio samples and network fields; sign-extending a byte into a wider register; spotting 'impossible' huge values in logs.

**Foundations.** An n-bit pattern with unsigned value u means u when u < 2ⁿ⁻¹ and u − 2ⁿ otherwise; the range is −2ⁿ⁻¹ … 2ⁿ⁻¹ − 1, and negating is 'flip every bit, add one'.

Walk: Weigh each bit, the top one negatively (O(n)) → Unsigned value, then subtract 2ⁿ if the top bit is set (O(n)) · 9 tests

## 241. The euro sign on the wire — medium · bit-manipulation + state-machines-and-parsing

_Covers: utf-8-validation, encode-and-decode-strings_

**Scenario.** A web form sends the price "€5" to a server that stores raw bytes. The euro sign is code point U+20AC (8364); UTF-8 sends it as three bytes, 0xE2 0x82 0xAC — a lead byte 1110xxxx that says 'three bytes', then two 10xxxxxx continuation bytes carrying six bits each.

**Task.** Write `utf8Bytes(cp)`: given a Unicode code point `cp` (0 … 0x10FFFF), return the list of its UTF-8 bytes as numbers. 0–0x7F take 1 byte, up to 0x7FF take 2, up to 0xFFFF take 3, and the rest take 4.

**Learn.** UTF-8 packs a code point into 1–4 bytes: a lead byte whose leading 1s count the bytes, then continuation bytes marked 10 that carry six bits each, so ASCII stays one byte.

**Used.** Every web page, JSON file and source file on disk; databases and terminals that mangle accents when they treat UTF-8 bytes as single characters.

**Foundations.** A k-byte sequence carries 7, 11, 16 or 21 payload bits; byte j from the end holds bits 6j … 6j+5, extracted as (cp >> 6j) & 0x3F and tagged with 0x80.

Walk: Write the bits as text and slice them into groups (O(1)) → Shift right by 6·k and mask with 0x3F (O(1)) · 12 tests

## 242. The eight-bit adder on the breadboard — easy · bit-manipulation + simulation

_Covers: add-binary, sum-of-two-integers_

**Scenario.** A student wires eight full adders in a row on a breadboard: each one takes two bits and the carry from its right-hand neighbour, and passes its own carry left. Adding 01111111 + 00000001 leaves the carry-out LED dark but lights the overflow LED — 127 + 1 does not fit in a signed byte.

**Task.** Write `rippleAdd(a, b)`: `a` and `b` are arrays of 0/1 of the same length n, most significant bit first. Using only AND, OR and XOR on single bits, return `[sum, carryOut, overflow]`: `sum` is the n-bit result (most significant first), `carryOut` the carry leaving the top bit, and `overflow` 1 when the carry into the top bit differs from the carry out of it (the signed result is wrong), else 0.

**Learn.** A ripple-carry adder chains full adders: each bit's sum is a XOR b XOR carry, and the carry passes on when at least two of the three inputs are 1. The same circuit adds signed numbers; overflow shows up as the top bit's carry-in and carry-out disagreeing.

**Used.** Every CPU's ALU and its status flags (carry and overflow on x86 and ARM), FPGA arithmetic, and checksums computed in hardware.

**Foundations.** For a full adder, sum = a ⊕ b ⊕ c and carry = ab + c(a ⊕ b); the carry must travel through all n stages, which is why fast CPUs use carry-lookahead instead. Signed overflow = carry-in(top) ⊕ carry-out(top).

Walk: Convert to integers, add, convert back (O(n)) → One full adder per bit, carry rippling left (O(n)) · 8 tests

## 243. The flipped bit in the memory word — medium · bit-manipulation + number-theory

_Covers: hamming-distance, single-number_

**Scenario.** A memory chip stores each 4-bit nibble as a 7-bit Hamming(7,4) codeword: positions 1, 2 and 4 hold parity bits, and positions 3, 5, 6, 7 hold the data. The parity bit at position p makes the count of 1s even across every position whose number has bit p set (position 1 checks 1, 3, 5, 7; position 2 checks 2, 3, 6, 7; position 4 checks 4, 5, 6, 7). A cosmic ray can flip one bit; the controller must find it and hand back the right nibble.

**Task.** Write `fixCodeword(word)`: `word` is an array of 7 bits, `word[0]` being position 1. At most one bit is wrong. Return `[position, data]`: the position (1–7) of the flipped bit, or 0 if none, and the corrected data bits `[d3, d5, d6, d7]` (positions 3, 5, 6, 7).

**Learn.** Hamming codes place parity bits at the powers of two so that the failing checks, read as a binary number, name the position of a single flipped bit — the code can both detect and fix it.

**Used.** ECC memory in servers, flash and SSD controllers, and spacecraft telemetry links; the same parity-check idea underlies stronger codes used in storage and QR codes.

**Foundations.** With checks at 1, 2, 4, the syndrome is the XOR of the positions of all 1 bits; it is 0 for a codeword and equals i after bit i flips. Codewords differ in at least 3 positions, so one error is always correctable.

Walk: Try flipping each of the 7 positions and re-check parity (O(7²)) → Recompute the three checks; their failures spell the position (O(7)) → XOR of the positions holding a 1 (O(7)) · 9 tests

## 244. The cache that forgets by address — medium · simulation + bit-manipulation

_Covers: design-hashmap_

**Scenario.** A small CPU has a direct-mapped data cache of 4 lines, 16 bytes each. Byte address 0x24 (36) lives in memory block 36 / 16 = 2, and block 2 can sit only in line 2 mod 4 = 2; when block 6 arrives it lands in the same line and pushes block 2 out. Engineers replay a program's address trace to count how often the cache answers.

**Task.** Write `cacheHits(addresses, lineSize, numLines)`: the cache starts empty. For each byte address in order, its block is floor(address / lineSize) and its line is block mod numLines. If that line holds that block it is a hit; otherwise it is a miss and the line now holds that block. Return `[hits, misses]`.

**Learn.** A direct-mapped cache splits an address into offset, index and tag: the index picks the only line a block may live in, and the stored tag says whether the block there is the one wanted.

**Used.** CPU L1 caches, TLBs and branch predictors; explaining why two arrays a power of two apart can thrash each other; tuning loops for locality.

**Foundations.** With line size L and N lines, block = ⌊addr / L⌋, index = block mod N, tag = ⌊block / N⌋; when L and N are powers of two these are bit fields of the address. Misses caused by two blocks sharing one index are conflict misses.

Walk: For each access, scan back for the last access to the same line (O(n²)) → One slot per line holding its block (O(n)) · 9 tests

## 245. The chip built from NAND — easy · simulation + bit-manipulation

_Covers: evaluate-boolean-binary-tree, parsing-a-boolean-expression_

**Scenario.** In Nand2Tetris every chip starts from NAND: a half adder can be wired as n1 = NAND(a, b), n2 = NAND(a, n1), n3 = NAND(b, n1), sum = NAND(n2, n3), carry = NAND(n1, n1). A hardware simulator reads such a netlist, where each gate's inputs are chip inputs or gates listed above it, and computes the output pins.

**Task.** Write `evalNetlist(gates, inputs, outputs)`: `gates` is a list of `[name, op, in1, in2]` (NOT has only `in1`), with op one of AND, OR, XOR, NAND, NOR or NOT; `inputs` maps each chip input name to 0 or 1; `outputs` lists wire names (gate or input names). Return the value (0 or 1) of each output wire, in order.

**Learn.** A combinational circuit is a list of gates where each one reads wires already settled; evaluating it in that order is exactly what a gate-level simulator does in one time step.

**Used.** HDL simulators (the Nand2Tetris hardware simulator, Verilog and VHDL tools), FPGA synthesis checks, and logic-level testing of chips before fabrication.

**Foundations.** NAND is universal: NOT x = NAND(x, x), AND = NOT of NAND, OR(a, b) = NAND(NOT a, NOT b). A netlist ordered so that every input comes first can be evaluated in one linear pass.

Walk: Evaluate each wire on demand, re-deriving shared wires every time (exponential in the worst case) → One pass in list order, storing each wire's value (O(gates)) · 9 tests

## 246. The router picks the longest prefix — medium · bit-manipulation + state-machines-and-parsing

_Covers: ip-to-cidr, validate-ip-address_

**Scenario.** A home router's table holds `10.0.0.0/8 → vpn`, `10.1.0.0/16 → office` and `0.0.0.0/0 → isp`. A packet for 10.1.4.20 matches all three, and IP forwarding always takes the most specific one: the office link.

**Task.** Write `bestRoute(table, addr)`: `table` is a list of `[prefix, nextHop]` where `prefix` is `"a.b.c.d/len"` (0 ≤ len ≤ 32), and `addr` is a dotted IPv4 address. Return the `nextHop` of the matching prefix with the largest `len`, or `null` if no prefix matches. No two entries share the same length and network.

**Learn.** Longest-prefix match is how every IP router chooses a link: the more bits a route pins down, the more specific it is, and the default route /0 matches everything.

**Used.** Router and host forwarding tables, VPN split tunnelling, and cloud route tables all resolve overlapping routes this way.

**Foundations.** An IPv4 address is a 32-bit number; a /len mask is the top len bits set, so membership is a single AND and compare. Real routers keep the table in a bit-indexed tree to make the lookup O(32).

Walk: Compare the addresses as bit strings (O(32 · table)) → Mask the 32-bit numbers and compare once (O(table)) · 7 tests

## 247. The IP header checksum — easy · bit-manipulation + number-theory

_Covers: add-binary, sum-of-two-integers, number-complement_

**Scenario.** Every IPv4 header carries a 16-bit checksum (RFC 1071): add the header's 16-bit words with any carry out of the top bit wrapped back into the bottom, then flip every bit. The header `4500 0073 0000 4000 4011 0000 c0a8 0001 c0a8 00c7` (checksum field zeroed) gets checksum `b861`.

**Task.** Write `internetChecksum(words)`: `words` is a list of integers 0…65535. Add them in ones'-complement arithmetic (whenever the sum passes 16 bits, add the overflow back into the low 16 bits), then return the bitwise complement of the result as an integer 0…65535.

**Learn.** Ones'-complement addition wraps the carry around instead of dropping it, which makes the checksum independent of byte order and lets a receiver verify by summing everything to all ones.

**Used.** IPv4 headers, TCP and UDP segments, and ICMP messages all carry this same 16-bit checksum.

**Foundations.** Ones'-complement addition is addition modulo 2¹⁶ − 1, so the words can be summed in any order and folded once at the end; complementing makes a correct packet sum to 0xffff (negative zero).

Walk: Bit-by-bit binary addition with a wrapped carry (O(16 · n)) → Integer add and fold the carry (O(n)) · 7 tests

## 248. The firewall reads its rules in order — medium · simulation + bit-manipulation + state-machines-and-parsing

_Covers: validate-ip-address, ip-to-cidr_

**Scenario.** A small office firewall has three rules: deny 10.0.5.0/24 on any port, allow 10.0.0.0/8 on port 22, allow anyone on port 443. Rules are read top to bottom, the first that matches decides, and a packet nothing matches is dropped.

**Task.** Write `filterPackets(rules, packets)`: each rule is `{ action, src, port }` with `action` `"allow"` or `"deny"`, `src` a CIDR prefix `"a.b.c.d/len"`, and `port` a number or `null` (any port). Each packet is `{ src, port }` with a dotted IPv4 source. Return the list of decisions, `"allow"` or `"deny"`, one per packet in order; a packet no rule matches is `"deny"`.

**Learn.** A firewall's rule list is order-sensitive: the first match wins, so a broad allow above a narrow deny silently overrides it, and the final default decides everything else.

**Used.** iptables chains, cloud security groups and network ACLs, and router access lists all evaluate rules in this first-match way with a default policy.

**Foundations.** Each rule is a predicate (source in prefix AND port equal or any); the filter is the first true predicate in a list, which is why rule order is part of the policy.

Walk: Re-parse every rule for every packet (O(packets · rules · parse)) → Parse the rules once, mask and compare (O(rules + packets · rules)) · 6 tests

## 249. The tone that folds back — easy · math-and-geometry + number-theory

_Covers: angle-between-hands-of-a-clock_

**Scenario.** A sound card samples at 48 000 Hz, so it can only represent tones up to 24 000 Hz. A 30 000 Hz tone that slips past the input filter doesn't vanish — in the samples it is indistinguishable from an 18 000 Hz tone.

**Task.** Write `apparentFrequency(f, fs)`: a real sine tone of `f` Hz is sampled `fs` times a second (both integers). Return the frequency, between 0 and fs/2 inclusive, that the samples look like: the distance from `f` to the nearest whole multiple of `fs`.

**Learn.** Sampled at fs, frequencies repeat every fs and mirror around fs/2 (the Nyquist frequency), so any tone above fs/2 shows up folded into 0…fs/2.

**Used.** Anti-aliasing filters before every ADC, wagon wheels spinning backwards on film, and undersampling radios that deliberately alias a high band down.

**Foundations.** cos(2π f n / fs) is unchanged by f → f + k·fs (n is an integer) and by f → −f, so the visible frequency is |f − fs · round(f / fs)|.

Walk: Try every multiple of fs up to f (O(f / fs)) → Remainder, then fold at fs/2 (O(1)) · 8 tests

## 250. Smoothing the sensor readings — easy · prefix-sums + queues-and-ring-buffers + arrays-and-hashing

_Covers: moving-average-from-data-stream, k-radius-subarray-averages_

**Scenario.** A microcontroller reads a noisy temperature sensor ten times a second and shows the mean of the last 4 readings, so one spiky sample of 90 among readings of 20 moves the display only to 38 instead of 90.

**Task.** Write `movingAverage(samples, k)`: for every position i from k − 1 onward, output the mean of `samples[i−k+1 … i]` rounded to the nearest integer, with an exact half rounded up (toward +∞; −2.5 → −2). Return the list (empty if there are fewer than k samples).

**Learn.** A moving average is the simplest low-pass filter: it smooths noise by averaging the last k samples, and a running sum makes it cost the same per sample for any k.

**Used.** Sensor smoothing in firmware, stock-chart moving averages, network round-trip estimates and audio box filters.

**Foundations.** The window sum S_i = S_{i−1} + x_i − x_{i−k}; averaging k samples cuts uncorrelated noise's spread by √k but also blurs fast changes.

Walk: Re-add the whole window each time (O(n · k)) → Running sum: add the new, drop the oldest (O(n)) · 7 tests

## 251. The CRC on the bus — medium · bit-manipulation + number-theory

_Covers: binary-prefix-divisible-by-5, reverse-bits_

**Scenario.** On an SMBus link, a device can append a Packet Error Code: a CRC-8 with polynomial x⁸ + x² + x + 1 (0x07), starting from 0. The receiver recomputes it, and one flipped bit anywhere in the message changes the code.

**Task.** Write `crc8(bytes)`: `bytes` is a list of integers 0…255. Feed them most-significant bit first through a CRC-8 with polynomial 0x07, initial value 0, no reflection and no final XOR. Return the 8-bit result as an integer.

**Learn.** A CRC is the remainder of the message, read as a polynomial over bits, divided by a fixed polynomial; a shift register computes it as the bits stream past.

**Used.** SMBus and PMBus packet error checks, 1-Wire device ids, Ethernet's CRC-32, and storage formats all guard their bytes this way.

**Foundations.** Over GF(2) addition is XOR, so dividing is shift-and-XOR; appending the CRC makes the whole message divisible, which is why the receiver's remainder over message + CRC is 0.

Walk: Long division on the whole bit string (O(8 · n) time, O(8 · n) memory) → An 8-bit register, shift and XOR (O(8 · n) time, O(1) memory) → A 256-entry table, one lookup per byte (O(n)) · 8 tests

## 252. The toy RSA round trip — medium · number-theory + bit-manipulation

_Covers: super-pow, count-good-numbers_

**Scenario.** A classroom RSA key uses p = 61 and q = 53, so n = 3233, the public exponent is e = 17 and the private one is d = 2753. Encrypting the message 65 gives 65¹⁷ mod 3233 = 2790, and 2790²⁷⁵³ mod 3233 brings back 65 — but nobody multiplies 2753 times.

**Task.** Write `rsaRoundTrip(n, e, d, m)`: return `[c, back]` where `c = m^e mod n` and `back = c^d mod n`. Exponents can be in the tens of millions, so it must take about log₂(exponent) steps. Keep every value below n before multiplying: n < 2²⁶, so a product of two such values stays below 2⁵² and is exact in a JavaScript number (no BigInt needed).

**Learn.** Modular exponentiation by squaring turns a huge power into a few dozen multiplications by following the exponent's binary digits, reducing mod n at every step.

**Used.** RSA and Diffie–Hellman in TLS, signature checks, and primality tests all spend their time in exactly this loop (with 2048-bit numbers instead of toy ones).

**Foundations.** b^e = Π b^(2^i) over the 1-bits of e, and (x · y) mod n = ((x mod n) · (y mod n)) mod n, so every intermediate stays below n² .

Walk: Multiply e times (O(e + d)) → Square and multiply on the exponent's bits (O(log e + log d)) · 8 tests

## 253. The repeating-key XOR leak — medium · bit-manipulation + string-matching-and-rolling-hashes

_Covers: decode-xored-array, repeated-substring-pattern_

**Scenario.** A home-made 'cipher' XORs each byte of a message with a short key repeated end to end. An attacker who knows one plaintext and its ciphertext XORs them together, gets the repeated key stream back, and reads off the key — the whole scheme falls to one known message.

**Task.** Write `recoverKey(plain, cipher)`: both are arrays of bytes (0–255) of the same length ≥ 1, and `cipher[i] = plain[i] XOR key[i mod k]` for some key. Return the shortest key (an array of bytes) that reproduces `cipher` from `plain` this way.

**Learn.** A repeating key leaks through XOR: one known plaintext hands back the key stream, and the stream's shortest period is the key.

**Used.** Why one-time pads must never repeat, the WEP and 'two-time pad' breaks, and why real ciphers (AES-GCM, ChaCha20) use a fresh keystream per message.

**Foundations.** a XOR k XOR k = a, so plain XOR cipher = key stream; a sequence of length n has period p exactly when it has a border of length n − p.

Walk: Try every key length and compare (O(n²)) → XOR, then the prefix-function's longest border (O(n)) · 7 tests

## 254. The card number's last digit — easy · math-and-geometry + arrays-and-hashing

_Covers: alternating-digit-sum, add-digits_

**Scenario.** The last digit of a payment card number is a check digit (the Luhn formula), so a checkout form can catch a mistyped digit before anything is sent to the card network. The test Visa number 4111 1111 1111 1111 ends in the check digit 1 for its first fifteen digits.

**Task.** Write `luhnCheckDigit(payload)`: `payload` is a string of digits (the number without its check digit). Starting from the payload's rightmost digit and moving left, double every other digit (the rightmost, the third from the right, …); a doubled value above 9 has 9 taken off. Add up all the digits that result, and return the digit 0–9 that, added to that sum, makes it a multiple of 10.

**Learn.** The Luhn formula weights alternate digits by 2 (folding a two-digit result back to one), so every single-digit typo and most swaps of neighbours change the sum mod 10.

**Used.** Card numbers, IMEI numbers on phones, and Canadian social insurance numbers all end in a Luhn digit; checkout forms check it before calling the payment network.

**Foundations.** A check digit chooses the last value so a weighted digit sum is 0 mod 10; doubling d maps 0–9 to a permutation of 0–9 (0,2,4,6,8,1,3,5,7,9), which is why a single wrong digit is always caught.

Walk: Try all ten check digits and validate each full number (O(10 · n)) → One pass from the right, then (10 − sum mod 10) mod 10 (O(n)) · 8 tests

## 255. The journal that must balance — easy · arrays-and-hashing + simulation

_Covers: richest-customer-wealth, optimal-account-balancing_

**Scenario.** In double-entry bookkeeping every journal entry moves money between accounts, and its lines must add up to zero: paying a $12.50 invoice from cash is `["cash", -1250]` and `["payables", 1250]`. A ledger refuses any entry that doesn't balance, or that names an account not on its chart, so the books as a whole can never drift.

**Task.** Write `postJournal(accounts, entries)`: `accounts` is a list of `[name, openingCents]`; each entry is a list of lines `[name, cents]` (whole cents, positive or negative). Post an entry — add each line's cents to its account — only if its lines sum to exactly 0 and every name is on the chart; otherwise skip the whole entry. Return `{ balances, rejected }`: the `[name, cents]` balances in the chart's order, and the indices of the skipped entries in order.

**Learn.** Double entry makes every movement of money a set of lines that sums to zero, so the total of all balances never changes and a missing or one-sided posting is caught at once.

**Used.** Every bank core, payment processor and accounting system posts this way; ledgers at card networks and fintechs reject unbalanced journal entries outright.

**Foundations.** If every posted entry sums to 0, Σ balances after = Σ balances before (the books balance); checking all rules before applying any line makes the entry atomic.

Walk: Scan the chart for every line (O(accounts · lines)) → Index the chart, validate, then apply (O(accounts + lines)) · 5 tests

## 256. The first broken block — medium · string-matching-and-rolling-hashes + simulation

_Covers: find-substring-with-given-hash-value_

**Scenario.** A toy blockchain stores, in each block, the fingerprint of the block before it, so editing an old block breaks the very next link. Here a block is `{ prev, data }`, and its fingerprint is the polynomial hash of the text `prev + "|" + data` (prev written in decimal): start at h = 0 and for each character set h = (h · 31 + its character code) mod 2³².

**Task.** Write `firstBrokenLink(blocks)`: block 0's `prev` must be 0, and every later block's `prev` must equal the fingerprint of the block just before it (computed from that block's stored `prev` and `data`). Return the index of the first block whose `prev` is wrong, or -1 if every link holds. `data` is plain ASCII text.

**Learn.** A chain of fingerprints makes history tamper-evident: changing a block changes its fingerprint, which no longer matches the copy stored in the next block.

**Used.** Bitcoin and other blockchains link blocks this way (with SHA-256, which unlike this toy hash is built so no one can forge a match); git commits and certificate-transparency logs use the same idea.

**Foundations.** h(s) = Σ s_j · 31^(L−1−j) mod 2³², computed by Horner's rule h ← 31h + c; with h < 2³², 31h + c < 2³⁷ stays exact in a double.

Walk: Expand the polynomial term by term (O(L²) per block) → Horner's rule, reduced every step (O(L) per block) · 8 tests

## 257. The retry that must not charge twice — easy · arrays-and-hashing + designing-data-structures

_Covers: logger-rate-limiter, design-hashmap_

**Scenario.** A phone app sends `charge 500 cents` with an idempotency key, the network drops the reply, and the app retries with the same key. The payment API must answer the retry with the first answer and never move the money twice — even if the retry carries a different amount, and even if the first answer was a decline.

**Task.** Write `processPayments(balance, requests)`: `balance` is the wallet's starting cents; each request is `[key, cents]`. For a key not seen before: if `cents ≤ balance`, take it off and answer `"charged <cents>"`, otherwise answer `"declined"`. For a key seen before, answer exactly what that key was first answered and change nothing. Return `{ results, balance }`: the answer to every request in order, and the final balance.

**Learn.** An idempotency key turns 'at least once' delivery into 'exactly once' effects: the server remembers the first outcome per key and replays it for every retry.

**Used.** Stripe, Adyen and most payment APIs take an Idempotency-Key header for exactly this; the same idea guards order creation, bank transfers and message consumers.

**Foundations.** An operation is idempotent when doing it twice equals doing it once, f(f(x)) = f(x); storing key → result makes any request idempotent, provided the check and the store happen as one step.

Walk: Search all earlier requests for the key (O(requests²)) → One lookup per request (O(requests)) · 6 tests

## 258. Runs of pixels in a scanline — easy · two-pointers + arrays-and-hashing

_Covers: string-compression, decompress-run-length-encoded-list_

**Scenario.** A fax or an old bitmap format stores each scanline as runs: `[count, value]` pairs, where the count fits in one byte. A row of 300 white pixels (255) therefore needs two pairs, `[255, 255]` and `[45, 255]`, because no single count may exceed 255.

**Task.** Write `encodeRow(pixels)`: return the run-length encoding of the row as a list of `[count, value]` pairs, left to right, merging equal neighbours into one run but splitting any run longer than 255 into pieces of at most 255 (full pieces first).

**Learn.** Run-length encoding replaces repeats with a (count, value) pair; a fixed-width count field forces long runs to be split.

**Used.** Fax machines (CCITT), BMP and TGA RLE modes, PackBits in TIFF, and the first stage of many image and video codecs.

**Foundations.** RLE helps only when runs are long: a row with no repeats doubles in size, which is why real formats add a 'literal' mode for noisy stretches.

Walk: Count each run, then split by 255 (O(n)) · 7 tests

## 259. Bits for the best prefix code — medium · greedy-algorithms + heaps-and-priority-queues + sorting

_Covers: minimum-cost-to-connect-sticks, last-stone-weight_

**Scenario.** A compressor counted the symbols in a file: 45 a's, 13 b's, 12 c's, 16 d's, 9 e's and 5 f's. It will give every symbol a binary codeword so that no codeword is the start of another (a prefix code), and it wants the shortest possible output.

**Task.** Write `huffmanBits(counts)`: `counts[i]` is how often symbol i occurs. Return the smallest total number of bits any prefix code can spend on the whole file (the sum over symbols of count × codeword length). With only one symbol, its codeword is 1 bit long.

**Learn.** Huffman's construction: joining the two least frequent items is always safe, and the total cost equals the sum of all joined weights.

**Used.** DEFLATE (zip, gzip, PNG), JPEG's entropy stage and MP3 all use Huffman codes built from symbol counts.

**Foundations.** Kraft's inequality says lengths l₁…lₙ admit a prefix code exactly when Σ 2^(−lᵢ) ≤ 1; Huffman finds the cheapest such lengths, within 1 bit per symbol of the entropy.

Walk: Try every length assignment (exponential) → Re-sort after every join (O(n² log n)) → Sort once, two ordered lists (O(n log n)) · 7 tests

## 260. Bytes into email-safe text — easy · bit-manipulation + state-machines-and-parsing

_Covers: utf-8-validation, encode-and-decode-strings_

**Scenario.** An email or a `data:` URL can only carry plain text, so an attached image's bytes are sent as Base64: every 3 bytes (24 bits) become 4 characters of 6 bits each. The bytes `[77, 97, 110]` ("Man") become `"TWFu"`.

**Task.** Write `base64Encode(bytes)`: return the standard Base64 text for the byte list, using the alphabet `A–Z a–z 0–9 + /`. If the last group has only 1 or 2 bytes, fill its missing bits with zeros and end the text with `==` or `=` so its length is a multiple of 4.

**Learn.** Base64 regroups 8-bit bytes into 6-bit symbols: three bytes always make four characters, and '=' marks the bytes a short last group lacked.

**Used.** Email attachments (MIME), data: URLs for inline images, HTTP Basic auth headers, JSON Web Tokens (in the URL-safe variant) and PEM certificates.

**Foundations.** lcm(8, 6) = 24, so 3 bytes map exactly onto 4 symbols; the output is 4·⌈n/3⌉ characters, about 33 % larger than the input.

Walk: Build a string of bits, cut it into sixes (O(n), 8× the memory) → Shift and mask 24 bits at a time (O(n)) · 8 tests

## 261. The thermostat that learns its error — easy · simulation + prefix-sums

_Covers: moving-average-from-data-stream, running-sum-of-1d-array_

**Scenario.** A heater's controller reads the room temperature once a second and wants it at the setpoint. Each tick it computes a PID output: proportional to the error now, plus the error built up over time, plus how fast the error is changing.

**Task.** Write `pidOutputs(measured, setpoint, kp, ki, kd)`: the time step is 1 second. For each reading, error = setpoint − reading; integral = the sum of every error so far, this one included; derivative = error − previous error, except on the first reading where it is 0. Return the list of outputs kp × error + ki × integral + kd × derivative. Every input is a whole number, so every output is too.

**Learn.** A discrete PID controller is a running sum (the I term), a one-step difference (the D term) and the error itself (the P term), each scaled by its gain.

**Used.** Thermostats, drone attitude loops, cruise control, 3D-printer hot ends and motor speed controllers all run a loop like this many times a second.

**Foundations.** With a time step dt, integration becomes a running sum of error × dt and differentiation a backward difference divided by dt (here dt = 1); setting D to 0 on the first sample avoids a spike from a made-up previous error.

Walk: Re-sum every past error each tick (O(n²)) → Carry the running integral and last error (O(n)) · 8 tests

## 262. How far the cutter travels — easy · math-and-geometry + state-machines-and-parsing

_Covers: minimum-time-visiting-all-points, walking-robot-simulation_

**Scenario.** A CNC router reads G-code in absolute mode, starting at X0 Y0. `G0` is a rapid move with the cutter lifted; `G1` cuts in a straight line. A word left off a line keeps its last value, so `G1 Y5` after `G1 X10 Y0` cuts from (10, 0) to (10, 5).

**Task.** Write `cutLength(lines)`: each line is a command `G0`/`G1` (also written `G00`/`G01`) followed by optional words like `X12.5`, `Y-3`, `F1200`, and possibly a `; comment`. Blank or comment-only lines do nothing; ignore any other words (F is feed rate). Return the total straight-line distance of the G1 moves, rounded to 3 decimals.

**Learn.** G-code is a tiny modal language: each line updates a machine state (position, mode), and words left off keep their previous values.

**Used.** CNC mills and routers, laser cutters and 3D printers; slicers and CAM tools estimate job time and material from exactly this sum.

**Foundations.** A straight move from (x₁, y₁) to (x₂, y₂) covers √((x₂−x₁)² + (y₂−y₁)²); summing segment lengths gives the length of the path.

Walk: Record every point, then sum the cut segments (O(n) memory) → One pass with the current position (O(1) memory) · 7 tests

## 263. Who wins the CAN bus — medium · simulation + bit-manipulation + heaps-and-priority-queues

_Covers: merge-k-sorted-lists, number-of-1-bits_

**Scenario.** On a car's CAN bus, every ECU with a frame waiting starts sending its 11-bit ID at the same moment, most significant bit first. A 0 bit is dominant: if anyone sends 0 the wire reads 0, and a node that sent 1 but reads 0 stops and waits for the next round. The engine ECU's 0x0C0 beats the dashboard's 0x3E8.

**Task.** Write `busOrder(queues)`: `queues[i]` lists node i's frame IDs (0–2047) in the order that node must send them; all IDs are different. Each round every node with frames left offers its next one, the arbitration picks one winner, and that frame is sent. Return the IDs in the order they go out on the bus.

**Learn.** Wired-AND arbitration where 0 dominates is a hardware 'minimum': the frame with the lowest ID wins without losing any time, so lower IDs mean higher priority.

**Used.** Car and truck networks (CAN, J1939), industrial machines (CANopen) and robots; designers give brake and engine messages the lowest IDs.

**Foundations.** Comparing two numbers MSB first, the first differing bit decides which is smaller — exactly what the bus does. Repeatedly taking the least head of k sequences is the k-way merge step.

Walk: Simulate all 11 bits per round (O(11 · F · k)) → Scan the heads for the minimum (O(F · k)) → Heads in a binary min-ordered tree (O(F log k)) · 7 tests

## 264. Shear, then rotate, the sprite — easy · math-and-geometry + matrix-and-grids

_Covers: sparse-matrix-multiplication, rotate-image, transpose-matrix_

**Scenario.** A 2-D game engine moves a sprite's corner points through a list of 2×2 integer transforms — a shear `[[1, 1], [0, 1]]`, a quarter turn `[[0, -1], [1, 0]]`, a mirror `[[-1, 0], [0, 1]]` — applying the first transform first. A matrix `[[a, b], [c, d]]` sends the point (x, y) to (a·x + b·y, c·x + d·y).

**Task.** Write `applyTransforms(points, mats)`: `points` is a list of `[x, y]`, `mats` a list of 2×2 matrices `[[a, b], [c, d]]`. Return every point after all the transforms, in the same order (no transforms: the points unchanged).

**Learn.** A 2×2 matrix is a rule for moving the plane: its columns say where (1, 0) and (0, 1) land, and doing one transform after another is multiplying their matrices, newest on the left.

**Used.** Game engines and graphics pipelines compose rotate / scale / shear into one matrix per object; GPUs then apply it to millions of vertices.

**Foundations.** Matrix multiplication is associative, so (M₂·M₁)·v = M₂·(M₁·v); it is not commutative, so the order of transforms matters (shear-then-rotate ≠ rotate-then-shear).

Walk: Apply every matrix to every point (O(points · mats)) → Compose the matrices once, apply one (O(mats + points)) · 6 tests

## 265. The learning-rate walk — easy · math-and-geometry + simulation

_Covers: sqrtx_

**Scenario.** Before training a real model, a course demo fits one number: the loss is f(x) = a·(x − b)², its slope is f′(x) = 2a·(x − b), and every step moves x to x − lr·f′(x). With a = 1, b = 3, lr = 0.1 and x starting at 0, the first step lands on 0.6.

**Task.** Write `descend(a, b, x0, lr, n)`: start at `x0`, take `n` gradient steps x ← x − lr·2a·(x − b), and return the final x rounded half up to 4 decimals (`Math.round(x · 10⁴) / 10⁴`).

**Learn.** Gradient descent steps against the slope; on a quadratic every step scales the error by the same factor (1 − 2a·lr), which is why too large a learning rate makes it oscillate or diverge.

**Used.** Every neural network is trained by this update (with millions of numbers in place of one); choosing the learning rate is the first knob anyone tunes.

**Foundations.** For f(x) = a(x − b)², x − b evolves as a geometric sequence with ratio 1 − 2a·lr; it converges exactly when 0 < lr < 1/a.

Walk: Run the update n times (O(n)) → The closed form b + (x0 − b)·(1 − 2a·lr)ⁿ (O(log n)) · 8 tests

## 266. Label by the nearest neighbours — medium · sorting + math-and-geometry + arrays-and-hashing

_Covers: find-k-closest-elements, k-closest-points-to-origin, majority-element_

**Scenario.** A fruit sorter has measured training fruit as `[weight, width, label]` (label 0 = apple, 1 = pear …). Each new fruit gets the label most common among the k training fruit closest to it — the simplest classifier there is, with no training step at all.

**Task.** Write `knnClassify(train, queries, k)`: `train` is a list of `[x, y, label]`, `queries` a list of `[x, y]`. For each query take the `k` training points with the smallest squared distance (x − x′)² + (y − y′)² — on equal distance, the earlier training point first — and return the label that appears most often among them (a tie goes to the smaller label). Return one label per query.

**Learn.** k-nearest neighbours 'trains' by remembering the data: a new point takes the majority label of its k closest examples, so the work is all at query time.

**Used.** Recommendations, anomaly checks and the retrieval step of modern search all start from 'find the nearest stored examples'.

**Foundations.** Squared distance is monotone in distance, so ranking by it gives the same neighbours without square roots; a fixed tie rule makes the answer deterministic.

Walk: Pick the nearest unused point k times (O(q · n · k)) → Sort by (distance, index) and take k (O(q · n log n)) · 7 tests

## 267. One row of attention — medium · math-and-geometry + arrays-and-hashing

_Covers: random-pick-with-weight_

**Scenario.** In a transformer, one token's query vector q is compared with every token's key kᵢ: score sᵢ = (q · kᵢ) / √d, where d is the length of q. Softmax turns the scores into weights wᵢ = e^(sᵢ) / Σ e^(sⱼ) that add to 1, and the token's output is Σ wᵢ · vᵢ over the value vectors.

**Task.** Write `attendRow(q, keys, values)`: return `{ weights, out }` — the softmax weights (one per key) and the weighted sum of the value vectors — every number rounded half up to 4 decimals (`Math.round(x · 10⁴) / 10⁴`) after computing with full precision. Scores can be large (hundreds or thousands), so e^(score) itself may not fit in a float.

**Learn.** Attention is a soft lookup: dot products say how well each key matches the query, softmax turns that into weights that add to 1, and the output is the weighted average of the values.

**Used.** Every transformer layer (the core of modern language and vision models) computes this row for every token in parallel.

**Foundations.** Softmax is unchanged by adding a constant to every score, so subtracting the max keeps every exponent ≤ 0 — the standard trick that makes it numerically safe; the √d scale keeps scores from growing with the vector length.

Walk: Exponentiate the raw scores (overflows to Infinity / NaN on big scores) → Subtract the max first (O(n · d), always finite) · 6 tests

## 268. The closest passages — easy · sorting + math-and-geometry

_Covers: top-k-frequent-elements, k-closest-points-to-origin_

**Scenario.** A retrieval step for a question-answering tool has turned every stored passage, and the question, into an embedding vector. It hands the k passages whose vectors point most nearly the same way as the question's to the next step: cosine similarity cos = (q · d) / (|q| · |d|), so a passage's length doesn't matter, only its direction.

**Task.** Write `topKSimilar(query, docs, k)`: `docs` is a list of vectors the same length as `query` (none of them all zeros). Return the indices of the `k` docs with the highest cosine similarity to the query, highest first; equal similarity → the lower index first.

**Learn.** Retrieval ranks stored vectors by the angle to the query: cosine similarity ignores length, so a long and a short passage about the same thing score alike.

**Used.** Search engines, recommendation and retrieval-augmented generation all start with this ranking, run over millions of vectors by approximate indexes.

**Foundations.** cos θ = (q · d) / (|q||d|) is the dot product of the two unit vectors; it is 1 for the same direction, 0 at right angles and −1 for opposite directions.

Walk: Pick the best remaining doc k times (O(n · d + n · k)) → Score once, sort, take k (O(n · d + n log n)) · 6 tests

## 269. Values along the corridor — medium · dynamic-programming + simulation

_Covers: number-of-ways-to-stay-in-the-same-place-after-some-steps, knight-probability-in-chessboard_

**Scenario.** A robot lives in a corridor of cells 0 … n−1. Cells 0 and n−1 are exits: stepping into cell 0 pays `leftReward`, stepping into cell n−1 pays `rightReward`, and the episode ends there. From any other cell the robot moves one cell left or right, every other step pays 0, and future reward is discounted by γ per step.

**Task.** Write `lineWorldValues(n, leftReward, rightReward, gamma, sweeps)`: start with every value V(s) = 0, then do `sweeps` sweeps where every inner cell s takes, all at once from the previous values, V(s) = max(reward for entering s−1 + γ·V(s−1), reward for entering s+1 + γ·V(s+1)). The exits keep value 0. Return all n values, each rounded half up to 4 decimals (`Math.round(x · 10⁴) / 10⁴`).

**Learn.** Value iteration repeats one backup — a state's value is the best of reward-now plus discounted value-next — until the values settle; after k sweeps each state knows the best it can do in k steps.

**Used.** The same backup sits under game-playing agents, robot path planning and the Q-learning used in reinforcement learning.

**Foundations.** With discount γ < 1 the backup is a contraction, so the values converge to the unique fixed point V*(s) = max_a [r(s, a) + γ·V*(s′)] whatever they start from.

Walk: Update one array in place (mixes this sweep with the last — not what is asked) → Two arrays, one sweep at a time (O(n · sweeps)) · 7 tests
