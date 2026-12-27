# Tools that keep watch

A rule that a machine can check should be checked by a machine. It never forgets and it never argues.

## What to switch on

The project's own choice wins. For a new project:

| Language | Format and lint | Types | Tests | Known holes in packages |
|---|---|---|---|---|
| TypeScript, JavaScript | Biome, or ESLint (type-aware rules) with Prettier | `tsc --noEmit`, or `tsc -b` when `tsconfig.json` only has `references`; `strict` | Vitest, Playwright | `npm audit` |
| Python | Ruff for both | pyright or mypy | pytest | `pip-audit` |
| Go | `gofmt`, `go vet`, golangci-lint | the compiler | `go test -race ./...` | `govulncheck ./...` |
| Rust | `cargo fmt`, `cargo clippy -- -D warnings` | the compiler | `cargo test` | `cargo audit` |
| Java, Kotlin | Checkstyle or Spotless; ktlint, detekt | the compiler | JUnit | the build tool's dependency check |
| C# | `dotnet format`, analyzers as errors | nullable switched on | `dotnet test` | `dotnet list package --vulnerable` |
| PHP | Pint or PHP-CS-Fixer | PHPStan | Pest or PHPUnit | `composer audit` |
| Ruby | RuboCop | optional | RSpec or Minitest | `bundle audit`, `brakeman` |
| Swift | swift-format or SwiftLint | the compiler | Swift Testing | |
| Shell | shfmt, ShellCheck | | | |

- Formatter, linter and type checker run on your own folders only. `.agents` and `.claude` hold installed skills, and
  `ruff format .` rewrites them, code blocks in the texts included.
- One formatter per file type. Two of them undo each other's work.
- Many build tools and runners remove types without checking them (Vite, Bun, esbuild, most test runners). The type check
  needs its own command.
- Put all of it behind one word, such as `check`, and write that word in the README and in the agent rules file.

## Where the checks run

The **same commands** run in every place. If they differ, code passes here and fails there.

| Moment | Run | Why |
|---|---|---|
| Each edit | format, lint and fix the changed file, the watcher | Cheapest moment to fix it. Keep it under a second or two |
| Each commit | format and lint on changed files, types on the whole project, a scan for keys | Slow hooks get skipped, so no long test runs here |
| Each push or pull request (CI) | everything: install from the lock file, format check, lint, types, tests, build, audit | The one that counts |

- Order inside a run: cheapest first, stop at the first failure.
- Every system you say you support runs the checks too: key names, file locks, line endings and text encoding differ.
- A checking step only checks. Use the form that only looks (`prettier --check`, `biome ci`, `ruff format --check`,
  `gofmt -l`), never the one that rewrites files, or CI quietly passes broken formatting.
- An edit hook prints nothing when all is well, and only what is left to do when it is not.
- Merge into the hooks and settings that exist. Never overwrite them. If a command does not exist, leave it out and say so.
- Read a hook before you copy it from anywhere. It runs on your machine by itself, with your rights.

## Prove that a check bites

A check nobody has seen fail may not be connected at all.

1. Run it on clean code: it passes.
2. Plant one fault it should catch: it fails, and names that fault.
3. Take the fault out: it passes again.

Traps that make a failure look green:
- `build | tail` returns the result of `tail`. Put `set -o pipefail` at the top of the script.
- A test run that found **zero** tests. Look at the count, not only the exit code.
- A tool that prints errors and still exits with 0. Make it fail once on purpose to learn which kind you have.
- Old output left behind by a failed build. A failed step removes its output.
- An ignore pattern without a slash in front: `coverage/` also hides `src/coverage/`, and only your machine can build.
  Write `/coverage/` and read `git status --ignored` once.

## Limits that only get stricter

For an old project with thousands of warnings, where fixing everything first will never happen:

1. Measure today's worst case: the most complex function, the count of warnings, the coverage.
2. Set the limit exactly there, as an **error**, in CI. From today it can only stay equal or improve.
3. After each clean-up, lower the limit in its own commit.
4. For new strict rules: switch on everything that already passes, then add one rule per commit together with its fixes. A
   rule that stays off gets its reason written beside it.

Complexity limits are often off by default: ESLint and Oxlint have `complexity`, Ruff has `C901`. When it fires, split
by job. Chopping a function in two only to get under the number makes it worse. The same goes for coverage: a floor that may
not drop is useful, a target invites empty tests.

## Guard the rules themselves

An agent that cannot make the check pass will sometimes change the check.

- Settings files for lint, format, types and tests change only on purpose, in their own commit, with the user's yes.
- At the end of a piece of work, look: `git diff --stat main -- '*eslint*' 'biome.json*' 'tsconfig*' pyproject.toml '.github/'`.
  An edit hook alone can be walked around with a shell command, so this look at the end matters.
- "Fixed the lint errors" with a changed config file is not a fix.

## Hooks in Claude Code

Check the current documentation for names and fields.

- A hook after an edit receives the change as JSON. Printing `additionalContext` gives the agent advice; exit code 2 sends it
  an error. Start with advice only.
- A hook before a command can refuse the dangerous ones: force push, `reset --hard`, `clean -f`, deleting a branch. Good for
  beginners and for unattended work. Try one command it must refuse and one it must let through.
- A hook at the end ("not finished until the checks pass") must let go when `stop_hook_active` is true. Otherwise a fault the
  agent cannot fix traps it in a loop.
- A hook that starts another model costs money on every edit. Begin without.
- Keep patterns narrow (`console\.log\(`, not `log`). A warning that is often wrong gets ignored, and then so do the others.
- A hook that points to a missing file may fail silently. Check once a month that they all still run.

**The watcher in this plugin** gives advice only, uses no network and stays silent on clean code. Set `KVASIR_WATCH=off` to
switch it off. It needs Node; without Node it does nothing.

## Copies and leftovers

A linter looks at one file. These look at the whole project. Run them before a clean-up and at the end of a larger piece.

- **Copies:** `npx jscpd <source folders> --min-tokens 35 --min-lines 4`. Set the limits: with the default ones it found
  nothing in a project where a type and a list of labels each stood in two files. Those short copies are the ones that drift.
- **Leftovers:** `npx knip` for TypeScript, `vulture` for Python: exports, files and packages that nobody uses. A type that is
  exported and never imported often means that someone wrote it out a second time.
- Read each hit. Imports that look alike and test tables are not a problem.

## Structure rules

Boundaries can be checked too: which folder may import which, no import cycles, only the public file of a module used from
outside (dependency-cruiser or ESLint for TypeScript, import-linter for Python, ArchUnit for Java). Add one when the same
boundary has been crossed twice.
