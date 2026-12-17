// Log secret redactor for make.fun: mask API keys, emails and card numbers,
// least CPU wins. The three patterns run in the brief's exact order, each on
// the text the previous pass produced, so overlaps an earlier replacement
// creates (or destroys) are seen by the later passes exactly as specified:
// a key inside an email is masked first and leaves no email behind, while a
// card glued to an email's last letter becomes a card once "[EMAIL]" puts a
// word boundary before its first digit.
//
// Speed: the input is valid UTF-8 and every character the patterns name is
// ASCII, with non-ASCII never inside a match, so the file is read and
// written as latin1 — one byte per character, byte-for-byte identical
// output, no UTF-8 decode/encode, and the regexes run on a one-byte string.
// A pass is skipped when its marker cannot occur ("sk_"/"pk_"/"mfk_" for
// keys — plain "_" is common in logs and would rarely skip — a digit for
// cards; neither replacement text contains one, so no later pass can gain a
// marker an earlier one lacked).
//
// The email pass is the expensive one as a plain regex: it retries at every
// word character in the log. Every email match holds exactly one "@", its
// local part is a suffix of the [A-Za-z0-9._%+-] run before that "@", and
// its domain is decided inside the [A-Za-z0-9.-] run after it, so the pass
// visits each "@" once instead: expand to those two runs, then take the
// rightmost dot in the domain run that has at least one domain character
// before it and at least two letters after it, ending after those letters —
// exactly where the greedy regex with backtracking ends (a@b.co1 masks
// a@b.co, a@b.com.x@y.org masks a@b.com then .x@y.org). Scanning resumes
// after each match, and a local run never reaches back past the previous
// match, matching the regex's left-to-right non-overlapping search.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir)[0];
let text = readFileSync(inDir + "/" + name, "latin1");

if (text.includes("sk_") || text.includes("pk_") || text.includes("mfk_"))
  text = text.replace(/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, "[KEY]");

const isLocal = new Uint8Array(128);
const isDomain = new Uint8Array(128);
const isLetter = new Uint8Array(128);
for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789._%+-")
  isLocal[c.charCodeAt(0)] = 1;
for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.-")
  isDomain[c.charCodeAt(0)] = 1;
for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz")
  isLetter[c.charCodeAt(0)] = 1;

function maskEmails(str) {
  let at = str.indexOf("@");
  if (at < 0) return str;
  const n = str.length;
  const parts = [];
  let last = 0; // start of the not-yet-copied span
  let cursor = 0; // end of the previous match; search resumes here
  while (at >= 0) {
    let a = at;
    while (a > cursor) {
      const c = str.charCodeAt(a - 1);
      if (c > 127 || !isLocal[c]) break;
      a--;
    }
    let end = -1;
    if (a < at) {
      let b = at + 1;
      while (b < n) {
        const c = str.charCodeAt(b);
        if (c > 127 || !isDomain[c]) break;
        b++;
      }
      for (let d = b - 1; d > at + 1; d--) {
        if (str.charCodeAt(d) !== 46) continue; // "."
        const c1 = d + 1 < b ? str.charCodeAt(d + 1) : 0;
        const c2 = d + 2 < b ? str.charCodeAt(d + 2) : 0;
        if (c1 < 128 && isLetter[c1] && c2 < 128 && isLetter[c2]) {
          end = d + 3;
          while (end < b) {
            const c = str.charCodeAt(end);
            if (c > 127 || !isLetter[c]) break;
            end++;
          }
          break;
        }
      }
    }
    if (end > 0) {
      parts.push(str.slice(last, a), "[EMAIL]");
      last = cursor = end;
      at = str.indexOf("@", cursor);
    } else {
      at = str.indexOf("@", at + 1);
    }
  }
  if (!parts.length) return str;
  parts.push(str.slice(last));
  return parts.join("");
}

text = maskEmails(text);

if (/[0-9]/.test(text))
  text = text.replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, "[CARD]");

writeFileSync(outDir + "/" + name.replace(/\.in$/, ".out"), text, "latin1");
