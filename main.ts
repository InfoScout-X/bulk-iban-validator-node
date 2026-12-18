// Fastest Bulk IBAN Checksum Validator — Node.js 22, stdlib only.
// One pass over the input bytes. Spaces are skipped and lower-case
// letters upper-cased as they come; the rearranged number (first
// four characters moved to the end) is reduced mod 97 in chunks,
// so no BigInt and no per-line string surgery is needed.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

let data;
let outPath = null;
try {
  const name = readdirSync(inDir).find((n) => n.endsWith('.in'));
  if (name) {
    data = readFileSync(join(inDir, name));
    outPath = join(outDir, name.slice(0, -3) + '.out');
  }
} catch { /* no input directory: fall back to stdin */ }
if (!data) data = readFileSync(0);

// Byte tables: kind 0 = other, 1 = digit, 2 = letter.
// value: digit value, or 10..35 for letters (both cases).
const kind = new Int8Array(256);
const value = new Int8Array(256);
for (let c = 48; c <= 57; c++) { kind[c] = 1; value[c] = c - 48; }
for (let c = 0; c < 26; c++) {
  kind[65 + c] = 2; value[65 + c] = 10 + c;
  kind[97 + c] = 2; value[97 + c] = 10 + c;
}
// Prebuilt answer lines, indexed by the two country letters.
const answer = [];
for (let a = 0; a < 26; a++) {
  for (let b = 0; b < 26; b++) {
    const cc = String.fromCharCode(65 + a, 65 + b);
    answer.push(cc + ' INVALID', cc + ' VALID');
  }
}

const out = [];
const n = data.length;
let start = 0;

for (let i = 0; i <= n; i++) {
  if (i < n && data[i] !== 10) continue;
  if (i === n && start === n) break; // trailing newline: no extra line
  // Validate the line data[start..i).
  let pos = 0;       // index among non-space characters
  let cc = -1;       // country-letter index into answer, -1 if none
  let c0 = 0;
  let ok = true;
  let rem = 0;       // running value mod 97 of chars from pos 4 on
  let h0 = 0, h1 = 0, h2 = 0, h3 = 0; // first four values, folded in last
  for (let j = start; j < i; j++) {
    const b = data[j];
    if (b === 32) continue;
    const k = kind[b];
    const v = value[b];
    if (pos === 0) {
      if (k === 2) c0 = v - 10; else ok = false;
      h0 = v;
    } else if (pos === 1) {
      if (k === 2 && c0 >= 0 && ok) cc = (c0 * 26 + v - 10) * 2;
      else if (k !== 2) ok = false;
      h1 = v;
    } else if (pos === 2) {
      if (k !== 1) ok = false;
      h2 = v;
    } else if (pos === 3) {
      if (k !== 1) ok = false;
      h3 = v;
    } else if (k === 0) {
      ok = false;
    } else if (ok) {
      // Letter = two digits (10..35), digit = one.
      rem = k === 2 ? rem * 100 + v : rem * 10 + v;
      if (rem > 10000000) rem %= 97;
    }
    pos++;
  }
  if (cc < 0) {
    out.push('XX INVALID');
  } else if (ok && pos >= 15 && pos <= 34) {
    // Fold the first four characters in at the end, in order:
    // two letters (two digits each), then two check digits.
    rem = rem * 100 + h0;
    if (rem > 10000000) rem %= 97;
    rem = rem * 100 + h1;
    if (rem > 10000000) rem %= 97;
    rem = (rem * 10 + h2) * 10 + h3;
    out.push(answer[cc + (rem % 97 === 1 ? 1 : 0)]);
  } else {
    out.push(answer[cc]);
  }
  start = i + 1;
}

const text = out.length ? out.join('\n') + '\n' : '';
if (outPath) writeFileSync(outPath, text);
else process.stdout.write(text);
