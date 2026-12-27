"use strict";
const test = require("node:test");
const assert = require("node:assert");
const { execFileSync } = require("node:child_process");
const path = require("node:path");
const script = path.join(__dirname, "../skills/code-quality/scripts/watch.js");
const { check, fromHook, fromDiff } = require(script);

const added = (file, ...lines) => check({ file, added: lines.map((text, i) => ({ number: i + 1, text })) }).join("\n");
const fake = (...parts) => parts.join(""); // so that no key-shaped text stands in this repository

test("reports each kind of problem", () => {
  const cases = [
    ["a.ts", `const k = "${fake("sk", "-proj-", "a1B2c3D4e5F6g7H8i9J0k1")}"`, /real key/],
    [".env.example", fake("AKIA", "ABCDEFGHIJKLMNOP"), /real key/],
    ["a.py", `url = "${fake("postgres://", "app:hunter2", "@db.example.com/x")}"`, /database address/],
    ["a.ts", "process.env.NEXT_PUBLIC_STRIPE_SECRET", /every visitor/],
    ["a.py", `db.execute(f"select * from t where id = {id}")`, /SQL is built/],
    ["a.js", "db.query(`select * from t where id = ${id}`)", /SQL is built/],
    ["a.js", `db.query("select * from t where id = " + id)`, /SQL is built/],
    ["a.js", "db.exec(`delete from t where id = ${id}`)", /SQL is built/],
    ["a.py", 'cur.execute(f"""', /SQL is built/],
    ["a.ts", "let x: any", /`any`/],
    ["a.ts", "const x: any = 1", /`any`/],
    ["a.test.ts", "fit('x', () => {})", /`\.only`/],
    ["a.py", "requests.get(u, verify=False)", /switched off/],
    ["a.js", "try { x() } catch (e) {}", /thrown away/],
    ["a.js", "} catch {}", /thrown away/],
    ["a.py", "    except:", /bare/],
    ["a.ts", "function f(x: any) {}", /`any`/],
    ["a.ts", "// @ts-ignore", /silenced/],
    ["a.py", "x = f()  # type: ignore", /silenced/],
    ["a.js", "// eslint-disable-next-line no-console", /silenced/],
    ["a.test.ts", "it.only('x', () => {})", /`\.only`/],
    ["tests/test_a.py", "@pytest.mark.skip", /switched off/],
    ["a.js", "debugger;", /debugging stop/],
    ["Card.tsx", "console.log(props)", /debug output/],
    ["a.js", "// ... rest of the code unchanged", /placeholder/],
    ["a.py", "# existing code here", /placeholder/],
  ];
  for (const [file, line, expected] of cases) assert.match(added(file, line), expected, `${file}: ${line}`);
});

test("stays quiet about good code", () => {
  const cases = [
    ["a.ts", "const k = process.env.STRIPE_SECRET_KEY"],
    ["a.py", `url = "postgres://user:password@localhost/dev"`],
    ["a.py", `db.execute("select * from t where id = %s", (id,))`],
    ["a.ts", "await sql`select * from t where id = ${id}`"],
    ["a.js", "db.query('select 1')"],
    ["a.js", "} catch (e) { /* the file may be gone already */ }"],
    ["a.js", "} catch (e) { report(e) }"],
    ["a.py", "    except FileNotFoundError:"],
    ["a.ts", "// any order is fine"],
    ["a.ts", "// Note: any order is fine"],
    ["a.js", "const m = re.exec(`${a} ${b}`)"],
    ["a.js", `child.exec("ls " + dir)`],
    ["tests/test_model.py", "model.fit(X, y)"],
    ["a.ts", "const company: anything = 1"],
    ["a.py", "x = f()  # type: ignore[attr-defined]"],
    ["a.js", "// eslint-disable-next-line no-console -- this is the CLI output"],
    ["cli.js", "console.log(result)"],
    ["a.js", "// keep the existing code path for old clients"],
    ["README.md", "Use `any` and it.only( and debugger;"],
    ["node_modules/x/a.js", "debugger;"],
    ["a.ts", "// task-1234567890-abcdefghijklmnop"],
  ];
  for (const [file, line] of cases) assert.equal(added(file, line), "", `${file}: ${line}`);
});

test("an empty Python handler on two lines", () => {
  assert.match(added("a.py", "    except ValueError:", "        pass"), /line 2: the error is thrown away/);
  assert.equal(added("a.py", "class A:", "    pass"), "");
});

test("checks taken out of a test, quality rules loosened, a file that got long", () => {
  const less = { file: "a.test.js", added: [{ number: 1, text: "expect(a).toBe(1)" }], removed: ["expect(a).toBe(1)", "expect(b).toBe(2)"] };
  assert.match(check(less).join(), /takes 1 check out/);
  assert.deepEqual(check({ ...less, removed: ["expect(a).toBe(2)"] }), []);
  assert.match(check({ file: "tsconfig.json", added: [] }).join(), /quality rules/);
  assert.deepEqual(check({ file: "tsconfig.json", added: [], isNew: true }), []);
  assert.match(check({ file: "a.js", added: [], before: 990, after: 1001 }).join(), /passed 1000/);
  assert.deepEqual(check({ file: "a.js", added: [], before: 1200, after: 1210 }), []);
});

test("reads real hook data, only the added lines, with the right line numbers", () => {
  const edit = {
    tool_input: { file_path: "/p/a.js" },
    tool_response: { filePath: "/p/a.js", originalFile: "a\ndebugger;\nc\n", structuredPatch: [{ newStart: 1, lines: [" a", " debugger;", "-c", "+d", "+debugger;"] }] },
  };
  const change = fromHook(edit);
  assert.equal(change.after, 4);
  assert.deepEqual(check(change), ["line 4: a debugging stop was left in."]);
  assert.equal(fromHook({ tool_input: { file_path: "n.js", content: "x\ndebugger;\n" }, tool_response: { originalFile: null } }).added[1].number, 2);
  assert.equal(fromHook({ tool_input: {} }), null);
});

test("reads a git diff", () => {
  const diff = "diff --git a/a.js b/a.js\n--- a/a.js\n+++ b/a.js\n@@ -10,2 +10,3 @@\n x\n+debugger;\n y\ndiff --git a/b.js b/b.js\n--- a/b.js\n+++ /dev/null\n@@ -1 +0,0 @@\n-debugger;\n";
  const changes = fromDiff(diff);
  assert.equal(changes.length, 1);
  assert.deepEqual(check(changes[0]), ["line 11: a debugging stop was left in."]);
});

test("as a program: advice as JSON, silence when clean, switched off, or given nonsense", () => {
  const run = (input, env = {}) => execFileSync("node", [script], { input, env: { ...process.env, KVASIR_WATCH: "", ...env } }).toString();
  const bad = JSON.stringify({ tool_input: { file_path: "a.js", content: "debugger;" }, tool_response: {} });
  assert.match(JSON.parse(run(bad)).hookSpecificOutput.additionalContext, /line 1: a debugging stop/);
  assert.equal(run(JSON.stringify({ tool_input: { file_path: "a.js", content: "ok()" }, tool_response: {} })), "");
  assert.equal(run(bad, { KVASIR_WATCH: "off" }), "");
  assert.equal(run("not json"), "");
  assert.ok(!run(JSON.stringify({ tool_input: { file_path: "a.js", content: fake("ghp", "_", "a".repeat(36)) }, tool_response: {} })).includes("aaaa"), "never repeats the key");
});

test("a removed line that starts with '-- ' does not hide what comes after it", () => {
  const diff = ["diff --git a/q.js b/q.js", "--- a/q.js", "+++ b/q.js", "@@ -1,2 +1,3 @@",
    "--- an old note", "+++ counter", "+try { a() } catch (e) {}", " x()", ""].join("\n");
  const [change] = fromDiff(diff);
  assert.equal(change.file, "q.js");
  assert.deepEqual(change.removed, ["-- an old note"]);
  assert.match(check(change).join("\n"), /line 2: the error is thrown away/);
});

test("a very long line cannot hang the watcher", () => {
  const gap = " ".repeat(60000);
  const started = Date.now();
  check({ file: "a.rb", added: [{ number: 1, text: `rescue${gap}x` }, { number: 2, text: `catch${gap}x` }] });
  assert.ok(Date.now() - started < 500);
});

test("a key is fine in .env, wrong in .env.example, and a Google key gets its own advice", () => {
  const key = "sk-" + "a1B2".repeat(8);
  const hints = (file, text) => check({ file, added: [{ number: 1, text }] }).join("\n");
  assert.equal(hints("app/.env.local", `OPENAI_API_KEY=${key}`), "");
  assert.match(hints("app/.env.example", `OPENAI_API_KEY=${key}`), /real key/);
  assert.match(hints("app/a.js", `const k = "${key}"`), /cancel it/);
  assert.match(hints("app/firebase.js", `apiKey: "AIza${"a1B2".repeat(9)}"`), /Firebase/);
});
