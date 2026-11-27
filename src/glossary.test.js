import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CORE_RULES, EXTENDED_RULES, findGlossaryTerms } from "./index.js";
import { run } from "../cli/zh-tw-check.js";

describe("findGlossaryTerms", () => {
  it("reports every occurrence with 1-based line and column", () => {
    const findings = findGlossaryTerms("第一行\n請先設置，再設置一次");
    expect(findings.map(({ line, column, blocked, suggestion }) => [line, column, blocked, suggestion])).toEqual([
      [2, 3, "設置", "設定"],
      [2, 7, "設置", "設定"],
    ]);
  });

  it("skips lines with the allow comment", () => {
    expect(findGlossaryTerms('key: "資料保存期限", // glossary-allow')).toEqual([]);
  });

  it("uses only core rules unless extended rules are passed", () => {
    expect(findGlossaryTerms("觀看視頻")).toEqual([]);
    expect(findGlossaryTerms("觀看視頻", { rules: EXTENDED_RULES })[0].suggestion).toBe("影片");
  });

  it("has no duplicate or self-replacing rules", () => {
    const all = [...CORE_RULES, ...EXTENDED_RULES];
    expect(new Set(all.map(([term]) => term)).size).toBe(all.length);
    for (const [term, replacement] of all) expect(term).not.toBe(replacement);
  });
});

describe("zh-tw-check command", () => {
  const silent = { log: () => {}, error: () => {} };

  it("exits 1 on findings and 0 when clean", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "zh-tw-check-"));
    fs.writeFileSync(path.join(dir, "clean.md"), "建立帳戶");
    expect(run([dir], silent)).toBe(0);
    fs.writeFileSync(path.join(dir, "dirty.md"), "創建帳戶");
    expect(run([dir], silent)).toBe(1);
    expect(run([], silent)).toBe(2);
  });
});
