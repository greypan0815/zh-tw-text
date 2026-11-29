#!/usr/bin/env node
/**
 * zh-tw-check [--extended] [--ext .js,.json,.md] <file or directory>...
 * Prints file:line:column for every term that has a zh-TW replacement; exits 1 if any.
 * Exits 2 on usage errors: no path, a missing path, a bad --ext, or no files matched.
 */
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { CORE_RULES, EXTENDED_RULES, findGlossaryTerms } from "../src/glossary.js";

const DEFAULT_EXTENSIONS = [".js", ".mjs", ".cjs", ".jsx", ".ts", ".tsx", ".json", ".md", ".txt", ".yml", ".yaml"];

export function collectFiles(target, extensions, files = []) {
  const stat = fs.statSync(target);
  if (stat.isFile()) {
    files.push(target);
    return files;
  }
  for (const entry of fs.readdirSync(target).sort()) {
    if (entry === "node_modules" || entry.startsWith(".")) continue;
    const full = path.join(target, entry);
    if (fs.statSync(full).isDirectory()) collectFiles(full, extensions, files);
    else if (extensions.includes(path.extname(entry))) files.push(full);
  }
  return files;
}

const USAGE = "usage: zh-tw-check [--extended] [--ext .js,.md] <file or directory>...";

export function run(argv, { log = console.log, error = console.error } = {}) {
  const targets = [];
  let rules = CORE_RULES;
  let extensions = DEFAULT_EXTENSIONS;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--extended") rules = [...CORE_RULES, ...EXTENDED_RULES];
    else if (arg === "--ext") {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith("--")) {
        error("zh-tw-check: --ext needs a value such as .js,.md");
        error(USAGE);
        return 2;
      }
      i += 1;
      extensions = value.split(",").filter(Boolean);
      if (extensions.length === 0) {
        error("zh-tw-check: --ext resolved to an empty list of extensions");
        error(USAGE);
        return 2;
      }
    } else targets.push(arg);
  }
  if (targets.length === 0) {
    error(USAGE);
    return 2;
  }
  for (const target of targets) {
    if (!fs.existsSync(target)) {
      error(`zh-tw-check: path not found: ${target}`);
      error(USAGE);
      return 2;
    }
  }
  let files;
  try {
    files = targets.flatMap((target) => collectFiles(target, extensions));
  } catch (err) {
    error(`zh-tw-check: cannot read ${err.path ?? "input"}: ${err.code ?? err.message}`);
    return 2;
  }
  if (files.length === 0) {
    error(`zh-tw-check: no files matched the extensions ${extensions.join(",")} in the given paths; nothing was checked`);
    return 2;
  }
  let count = 0;
  for (const file of files) {
    for (const f of findGlossaryTerms(fs.readFileSync(file, "utf8"), { rules })) {
      count += 1;
      error(`${file}:${f.line}:${f.column} 「${f.blocked}」→「${f.suggestion}」`);
    }
  }
  if (count === 0) {
    log(`zh-tw-check: ${files.length} files, no findings`);
    return 0;
  }
  error(`zh-tw-check: ${count} findings in ${files.length} files`);
  return 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  process.exitCode = run(process.argv.slice(2));
}
