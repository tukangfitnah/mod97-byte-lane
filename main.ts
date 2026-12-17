// Bulk IBAN checksum validator: one pass over the input buffer.
// Spaces are skipped and a-z is upper-cased on the fly; the mod-97
// remainder of the body (everything after the first four characters)
// is accumulated with deferred reduction, then the head's six digits
// (two letters as 10-35, then the two check digits) are folded in at
// the end: 10^6 mod 97 = 27, so the total is (body * 27 + head) % 97.
// A line that breaks the pattern is abandoned immediately and the
// rest of it is skipped with the native newline search.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

let buf;
let outPath = null;
try {
  const names = readdirSync('/input');
  let name = names[0];
  for (let k = 1; k < names.length; k++) {
    if (names[k].endsWith('.in')) { name = names[k]; break; }
  }
  buf = readFileSync('/input/' + name);
  outPath = '/output/' + name.slice(0, -3) + '.out';
} catch {
  buf = readFileSync(0);
}

const b = buf;
const n = b.length;
let out = Buffer.allocUnsafe(n + 65536);
let o = 0;
let i = 0;

while (i < n) {
  if (o + 11 > out.length) {
    const grown = Buffer.allocUnsafe(out.length * 2);
    grown.set(out);
    out = grown;
  }

  // First stripped character: must be an ASCII letter.
  let c = b[i++];
  while (c === 32 && i < n) c = b[i++];
  if (c === 10 || c === 32) {
    // Empty line, or spaces up to the newline / end of input.
    out[o++] = 88; out[o++] = 88; out[o++] = 32;
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
    continue;
  }
  let c0 = c;
  if (c >= 97 && c <= 122) c0 = c - 32;
  if (c0 < 65 || c0 > 90) {
    const j = b.indexOf(10, i);
    i = j < 0 ? n : j + 1;
    out[o++] = 88; out[o++] = 88; out[o++] = 32;
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
    continue;
  }

  // Second stripped character: also an ASCII letter, else XX.
  if (i >= n) {
    out[o++] = 88; out[o++] = 88; out[o++] = 32;
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
    break;
  }
  c = b[i++];
  while (c === 32 && i < n) c = b[i++];
  let c1 = c;
  if (c >= 97 && c <= 122) c1 = c - 32;
  if (c === 10 || c === 32 || c1 < 65 || c1 > 90) {
    if (c !== 10 && c !== 32) {
      const j = b.indexOf(10, i);
      i = j < 0 ? n : j + 1;
    }
    out[o++] = 88; out[o++] = 88; out[o++] = 32;
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
    continue;
  }

  // Head value: the two letters and the two check digits as one
  // six-digit number, folded in after the body.
  let head = (c0 - 55) * 100 + (c1 - 55);
  let bad = 0;
  for (let k = 0; k < 2; k++) {
    if (i >= n) { bad = 1; break; }
    c = b[i++];
    while (c === 32 && i < n) c = b[i++];
    if (c < 48 || c > 57) {
      bad = 1;
      if (c !== 10 && c !== 32) {
        const j = b.indexOf(10, i);
        i = j < 0 ? n : j + 1;
      }
      break;
    }
    head = head * 10 + (c - 48);
  }
  if (bad) {
    out[o++] = c0; out[o++] = c1; out[o++] = 32;
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
    continue;
  }

  // Body: 11..30 alphanumeric characters (total length 15..34).
  let rem = 0;
  let body = 0;
  while (i < n) {
    c = b[i++];
    if (c >= 48 && c <= 57) {
      rem = rem * 10 + (c - 48);
    } else if (c >= 65 && c <= 90) {
      rem = rem * 100 + (c - 55);
    } else if (c === 32) {
      continue;
    } else if (c >= 97 && c <= 122) {
      rem = rem * 100 + (c - 87);
    } else if (c === 10) {
      break;
    } else {
      bad = 1;
      const j = b.indexOf(10, i);
      i = j < 0 ? n : j + 1;
      break;
    }
    if (rem > 10000000) rem %= 97;
    if (++body > 30) {
      bad = 1;
      const j = b.indexOf(10, i);
      i = j < 0 ? n : j + 1;
      break;
    }
  }

  if (!bad && body >= 11 && ((rem % 97) * 27 + head) % 97 === 1) {
    out[o++] = c0; out[o++] = c1; out[o++] = 32;
    out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73;
    out[o++] = 68; out[o++] = 10;
  } else {
    out[o++] = c0; out[o++] = c1; out[o++] = 32;
    out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
    out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
  }
}

const result = out.subarray(0, o);
if (outPath === null) {
  writeFileSync(1, result);
} else {
  writeFileSync(outPath, result);
}
