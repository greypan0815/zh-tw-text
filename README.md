# zh-tw-text

Small, dependency-free helpers for Taiwan Mandarin (zh-TW) UI copy:

- **`spaceCjkLatin(text)`**: one space between a Han character and an adjacent Latin letter or digit (`換成VIP版` → `換成 VIP 版`). Existing spaces are never doubled; CJK punctuation is left alone.
- **`findGlossaryTerms(text, { rules })`**: finds mainland-leaning terms that survive a Simplified → Traditional conversion (`創建` → `建立`, `視頻` → `影片`).
- **`zh-tw-check`**: a command that scans files or directories and exits `1` when it finds a term.

Extracted from [Bit-Riches](https://www.bit-riches.com/).

## Install

```bash
npm install zh-tw-text
```

Node.js 18 or later. ES modules only.

## Usage

```js
import { spaceCjkLatin, findGlossaryTerms, CORE_RULES, EXTENDED_RULES } from "zh-tw-text";

spaceCjkLatin("Bitfinex帳戶");          // "Bitfinex 帳戶"
findGlossaryTerms("請先設置");          // [{ line: 1, column: 3, blocked: "設置", suggestion: "設定", ... }]
findGlossaryTerms("觀看視頻", { rules: [...CORE_RULES, ...EXTENDED_RULES] });
```

```bash
npx zh-tw-check src/locales/zh-TW
npx zh-tw-check --extended --ext .json,.md docs
```

Lines that contain `glossary-allow` are skipped, for intentional exceptions.

`CORE_RULES` are unambiguous in UI copy. `EXTENDED_RULES` are common but sometimes correct in Taiwan too (for example `用戶`), so they are opt-in.

The command exits `0` when nothing is found, `1` when it finds a term, and `2` on a usage error: no path, a path that does not exist, `--ext` without a value, or no file matching the extensions.

## Development

```bash
npm install
npm test
```

The library and the command run on Node.js 18 or later, but the test runner (vitest 4 and its dependency vite) needs Node.js 20.19 or later (or 22.12 or later).

## 中文說明

台灣用語（zh-TW）介面文案的小工具，沒有任何相依套件：中英文之間自動加空格，以及檢查簡轉繁後還殘留的中國大陸用語（例如「創建」應為「建立」、「視頻」應為「影片」）。歡迎用 PR 補充詞彙。

## License

MIT
