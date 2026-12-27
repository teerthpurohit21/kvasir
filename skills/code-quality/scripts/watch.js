#!/usr/bin/env node
// Looks at the lines an edit just added and reports problems a machine can be sure about.
// It never blocks, never changes a file, uses no network, and prints nothing when all is well.
//
//   As a hook:   receives the edit as JSON on stdin (see hooks/hooks.json).
//   By hand:     git diff main | node watch.js --diff
//   Switch off:  set KVASIR_WATCH=off
"use strict";

const LONG_FILE = 1000;
const CODE = /\.(m?[jt]sx?|cjs|cts|mts|vue|svelte|astro|py|rb|php|go|rs|java|kts?|cs|swift|dart|scala|c|h|cc|cpp|hpp|ex|exs|lua|sh|sql)$/i;
const UI = /\.([jt]sx|vue|svelte|astro)$/i;
const TEST = /(^|\/)(tests?|__tests__|specs?|e2e)\/|[._-](test|spec)\.|(^|\/)test_[^/]+$/i;
const SKIP = /(^|\/)(node_modules|vendor|dist|build|out|target|\.next|coverage|generated|__snapshots__)\/|\.min\.|\.lock$|(package-lock|pnpm-lock)/i;
const ENV_FILE = /(^|\/)\.env(?!.*(example|sample|template))[^/]*$/i; // the right home for a key
const RULES_FILE = /(^|\/)(\.?eslint(rc|\.config)[^/]*|\.?oxlintrc[^/]*|biome\.jsonc?|tsconfig[^/]*\.json|\.?ruff\.toml|mypy\.ini|pyrightconfig\.json|\.pylintrc|\.flake8|\.rubocop\.yml|\.golangci\.ya?ml|clippy\.toml|phpstan\.neon[^/]*)$/i;
const CHECK = /\b(expect|assert\w*|should|refute|require\.\w+)\b\s*[.(!]|^\s*assert\s/;

// [pattern, message, where it applies (optional), exception (optional)]
const LINE_RULES = [
  [/\b(sk-(ant-|proj-|live_)?[A-Za-z0-9_-]{20,}|sk_live_[A-Za-z0-9]{16,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|AKIA[A-Z0-9]{16}|xox[abprs]-[A-Za-z0-9-]{20,}|sb_secret_[A-Za-z0-9_-]{20,})|BEGIN [A-Z ]*PRIVATE KEY/,
    "this looks like a real key. Move it to a variable that only the server reads. If it was ever committed or shared: cancel it, then make a new one.", (f) => !ENV_FILE.test(f)],
  [/\bAIza[A-Za-z0-9_-]{30,}/,
    "a Google key. In a Firebase web config it is public by design. Any other one (Gemini, Maps on a server) belongs in a variable that only the server reads.", (f) => !ENV_FILE.test(f)],
  [/\b(postgres(ql)?|mysql|mongodb(\+srv)?|redis|amqp)s?:\/\/[^\s:@/'"]+:[^\s@'"${}<>]+@(?!localhost|127\.0\.0\.1|db[:/]|postgres[:/]|redis[:/])/i,
    "a database address with its password in the code. Read it from an environment variable.", (f) => !TEST.test(f)],
  [/\b(NEXT_PUBLIC|VITE|REACT_APP|EXPO_PUBLIC|NUXT_PUBLIC)_\w*(SECRET|SERVICE_ROLE|PRIVATE)/,
    "a variable with this prefix is sent to every visitor's browser, so a secret must not use it.", () => true],
  [/\.(execute|query|raw|exec(?=.*\b(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|select|insert|update|delete|create|alter|drop)\b))\(\s*(f["']|`[^`]*\$\{|["'][^"']*["']\s*(\+|%)\s*\w)/,
    "SQL is built by joining strings, which lets a visitor change the query. Pass values as parameters."],
  [/\bverify\s*=\s*False\b|rejectUnauthorized\s*:\s*false|InsecureSkipVerify\s*:\s*true/,
    "the security check on the connection is switched off."],
  [/\bcatch\s*(\([^)]*\))?\s*\{\s*\}|^\s*except\b[^:]*:\s*(pass|\.\.\.)\s*$|\brescue\s*(=>\s*\w+)?\s*;?\s*(nil|end)\s*$/,
    "the error is thrown away. Handle it, pass it on, or write in the code why it is safe to ignore."],
  [/^\s*except\s*:/, "a bare `except:` also catches Ctrl+C and typing mistakes. Name the errors you expect."],
  [/:\s*any\s*(?=[,;)=\[\]|&}>{]|$)|\bas\s+any\b|<any>/, "`any` switches type checking off here. Use the real type, or `unknown` and check it.",
    (f) => /\.[cm]?tsx?$/i.test(f)],
  [/@ts-(ignore|nocheck)\b|#\s*type:\s*ignore\s*$|#\s*noqa\s*$|eslint-disable(?!.*--\s*\S)/,
    "a check is silenced without a reason. Fix the cause, or name the rule and say why."],
  [/\b(describe|it|test|context)\.only\s*\(|(?<!\.)\bf(describe|it)\s*\(/, "`.only` makes every other test silently not run.", (f) => TEST.test(f)],
  [/\b(describe|it|test)\.skip\s*\(|\bx(describe|it)\s*\(|@(pytest\.mark\.skip|unittest\.skip|Disabled|Ignore)\b|^\s*#\[ignore\]/,
    "a test is switched off. Repair it, or tell the user it is off and why.", (f) => TEST.test(f)],
  [/^\s*debugger;?\s*$|\bbreakpoint\(\)|\bpdb\.set_trace\(\)|\bbinding\.pry\b|\bdbg!\(/, "a debugging stop was left in."],
  [/\bconsole\.(log|debug)\(/, "debug output was left in a screen component.", (f) => UI.test(f) && !TEST.test(f)],
  [/(\/\/|#|\/\*|<!--)\s*(\.{3}|…)?\s*(the\s+)?(rest of|remaining|existing|previous|other)\s+(the\s+)?(\w+\s+)?(code|functions?|methods?|logic|implementation|imports)\b.*(\.{3}|…|unchanged|same|here|as before|goes)/i,
    "a placeholder stands where real code should be. Check that no code was lost."],
];

// Short lines with single spaces keep every pattern fast, whatever the edit holds.
const tidy = (text) => text.slice(0, 2000).replace(/\s+/g, " ");

function check(change) {
  const { file, before = 0, after = 0, isNew = false } = change;
  const added = change.added.map((l) => ({ number: l.number, text: tidy(l.text) }));
  const removed = (change.removed ?? []).map(tidy);
  const path = file.replace(/\\/g, "/");
  if (SKIP.test(path)) return [];
  const found = [];
  const isCode = CODE.test(path);
  for (const [pattern, message, where] of LINE_RULES) {
    if (where ? !where(path) : !isCode) continue;
    const hits = added.filter((l) => pattern.test(l.text));
    if (hits.length) found.push(`${place(hits)}: ${message}`);
  }
  // Python writes the empty handler on two lines.
  const python = /\.py$/i.test(path) ? added.filter((l, i) => /^\s*pass\s*$/.test(l.text) && /^\s*except\b[^#]*:\s*$/.test(added[i - 1]?.text ?? "")) : [];
  if (python.length) found.push(`${place(python)}: the error is thrown away. Handle it, pass it on, or write in the code why it is safe to ignore.`);

  if (TEST.test(path) && isCode) {
    const lost = removed.filter((t) => CHECK.test(t)).length - added.filter((l) => CHECK.test(l.text)).length;
    if (lost > 0) found.push(`this edit takes ${lost} check${lost > 1 ? "s" : ""} out of a test. Fine if the wanted behaviour changed. Not fine as a way to make it pass.`);
  }
  if (RULES_FILE.test(path) && !isNew) {
    found.push("this file holds the project's quality rules. Loosen a rule only if the user asked for it, and say so in your answer.");
  }
  if (isCode && !TEST.test(path) && before < LONG_FILE && after >= LONG_FILE) {
    found.push(`the file has just passed ${LONG_FILE} lines. If it holds two separate jobs, split it. If it is one long clear thing, leave it.`);
  }
  return found;
}

function place(lines) {
  const numbers = lines.map((l) => l.number);
  const shown = numbers.slice(0, 3).join(", ") + (numbers.length > 3 ? ` and ${numbers.length - 3} more` : "");
  return `line${numbers.length > 1 ? "s" : ""} ${shown}`;
}

const countLines = (text) => (text ? text.split("\n").length - (text.endsWith("\n") ? 1 : 0) : 0);
const numbered = (text) => text.split("\n").map((t, i) => ({ number: i + 1, text: t }));

// The hook data already holds the exact change, so no file has to be read.
function fromHook(data) {
  const result = data.tool_response ?? {};
  const file = result.filePath ?? data.tool_input?.file_path;
  if (typeof file !== "string") return null;
  const original = result.originalFile ?? "";
  if (!original) return { file, added: numbered(data.tool_input.content ?? ""), after: countLines(data.tool_input.content), isNew: true };
  const added = [];
  const removed = [];
  let grown = 0;
  for (const hunk of result.structuredPatch ?? []) {
    let number = hunk.newStart;
    for (const line of hunk.lines) {
      if (line[0] === "\\") continue;
      if (line[0] === "-") { removed.push(line.slice(1)); grown--; continue; }
      if (line[0] === "+") { added.push({ number, text: line.slice(1) }); grown++; }
      number++;
    }
  }
  const before = countLines(original);
  return { file, added, removed, before, after: before + grown };
}

function fromDiff(text) {
  const changes = [];
  let now = null;
  let number = 0;
  let oldLeft = 0; // lines of this block still to come. Until then "--- x" is content, not a file name.
  let newLeft = 0;
  for (const line of text.split("\n")) {
    if (oldLeft > 0 || newLeft > 0) {
      if (line[0] === "\\") continue;
      if (line[0] === "-") { now?.removed.push(line.slice(1)); oldLeft--; continue; }
      if (line[0] === "+") now?.added.push({ number, text: line.slice(1) });
      else oldLeft--;
      newLeft--;
      number++;
      continue;
    }
    const block = /^@@ -\d+(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/.exec(line);
    if (block) { oldLeft = Number(block[1] ?? 1); number = Number(block[2]); newLeft = Number(block[3] ?? 1); }
    else if (line.startsWith("--- ")) now = { file: "", added: [], removed: [], isNew: line.includes("/dev/null") };
    else if (line.startsWith("+++ ") && now) { now.file = line.slice(4).replace(/^b\//, "").trim(); if (now.file !== "/dev/null") changes.push(now); }
  }
  return changes;
}

const report = (file, found) => `${file}\n${found.map((f) => `  - ${f}`).join("\n")}`;

function main() {
  if (process.env.KVASIR_WATCH === "off") return;
  const input = require("fs").readFileSync(0, "utf8");
  if (process.argv.includes("--diff")) {
    const reports = fromDiff(input).map((c) => [c.file, check(c)]).filter(([, found]) => found.length);
    console.log(reports.length ? reports.map(([f, found]) => report(f, found)).join("\n") : "Nothing found by the watcher.");
    return;
  }
  const change = fromHook(JSON.parse(input));
  const found = change ? check(change) : [];
  if (!found.length) return;
  console.log(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "PostToolUse",
      additionalContext: `Code quality watcher, about the edit you just made. Fix these now, unless one is right as it is:\n${report(change.file, found)}`,
    },
  }));
}

if (require.main === module) {
  // A watcher that breaks must never get in the way of the work.
  try { main(); } catch (error) { if (process.argv.includes("--diff")) throw error; }
}
module.exports = { check, fromHook, fromDiff };
