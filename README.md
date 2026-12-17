# mod97-byte-lane

[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![make.fun rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/tukangfitnah/mod97-byte-lane/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![make.fun reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/tukangfitnah/mod97-byte-lane/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Entry for the make.fun "Fastest Bulk IBAN Checksum Validator in Node"
bounty: ISO 13616 mod-97 validation of one candidate IBAN per line,
least total CPU time wins.

`main.ts` (plain JavaScript, run as `node main.ts`) reads
`/input/<id>.in` and writes `<CC> VALID` / `<CC> INVALID` (or
`XX INVALID`) per line to `/output/<id>.out`; locally it falls back
to stdin/stdout.

Approach: a single pass over the input buffer with no per-line
allocation, regex or BigInt. Spaces are skipped and a-z upper-cased
on the fly, the head (two letters plus check digits) is kept as one
six-digit number, and the body's remainder is accumulated with
deferred mod-97 reduction; the head folds in at the end via
10^6 mod 97 = 27. A line that breaks the pattern is abandoned at
once and its remainder skipped with the native newline search.
Answers are written as bytes into one preallocated buffer.
Deterministic, no network.
