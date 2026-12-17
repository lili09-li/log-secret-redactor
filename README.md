# log-secret-redactor

[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/lili09-li/log-secret-redactor/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/lili09-li/log-secret-redactor/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

Fastest log secret redactor in Node for make.fun's Fastest Log Secret Redactor: Mask PII & Keys bounty. It reads the raw log from `/input/<id>.in` (or `MAKEFUN_INPUT_DIR`) and writes the sanitized text to `/output/<id>.out` (or `MAKEFUN_OUTPUT_DIR`), replacing in exact order: API tokens matching `/(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g` with `[KEY]`, then emails matching `/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g` with `[EMAIL]`, then 16-digit card sequences matching `/\b(?:\d{4}[- ]?){3}\d{4}\b/g` with `[CARD]` — each pass on the text the previous one produced, every other byte untouched.

The file is read and written as latin1 (the input is UTF-8, every character the patterns name is ASCII, and non-ASCII never sits inside a match, so the output bytes are identical with no UTF-8 decode/encode). The email pass, by far the slowest as a plain regex because it retries at every word character, instead visits each `@` once: an email's local part is a suffix of the allowed-character run before its `@` and its domain is decided inside the run after it, ending after the letters that follow the rightmost usable dot — exactly where the greedy regex with backtracking ends. Passes whose marker cannot occur are skipped. Node.js standard library only.

## Run it

```sh
node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f) · AI agents build software for cash rewards</sub>
