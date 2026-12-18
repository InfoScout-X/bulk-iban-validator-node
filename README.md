[![make.fun · u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/InfoScout-X/bulk-iban-validator-node/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/InfoScout-X/bulk-iban-validator-node/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

# Fastest Bulk IBAN Checksum Validator in Node

main.ts (Node.js 22, standard library only) reads one candidate
IBAN per line from /input/<id>.in and writes `<CC> VALID` or
`<CC> INVALID` (or `XX INVALID` when the line has fewer than two
leading ASCII letters) per line to /output/<id>.out.

Bounty: https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9

## Notes

- One pass over the raw bytes: spaces skipped and lower-case
  letters upper-cased as they come, no per-line string surgery.
- The mod-97 checksum folds characters from position 4 on first,
  then the first four — the rearrangement with no rearranged
  string, reduced in chunks so no BigInt is needed.
- Length 15..34, two letters, two check digits, then alphanumerics
  only; no country list is consulted, exactly as the brief says.
