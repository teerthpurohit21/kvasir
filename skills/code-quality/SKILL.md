---
name: code-quality
description: Load first, before writing or changing code in any language, and for "clean code", "is this good code", "refactor", "simplify", "too complex", "add tests", "tdd", "what should I test", "set up linting, formatting, types, hooks or CI checks", "deslop", "clean this up", "strict quality check", "thermo-nuclear", "improve the architecture". Keeps code easy to read, safe to change and free of slop, and watches it while it is written. To judge someone's change or pull request use code-review.
---

# Code quality

Good code is code the next person can understand and change without fear. The next person may be a beginner, another
agent, or you in three months. Everything here serves that.

## The rules that matter most

1. **The shortest code that fully does the job and reads at a glance.** Look first for something that already does it: in
   this project, the language, an installed library.
2. **Look like the code around you.** Names, errors, layout and tests follow the project, not your taste.
3. **One job per piece, named after that job.** If you cannot find an honest name, it does two things.
4. **No hidden failures.** An error is handled, passed on, or explained. It is never swallowed or turned into a normal value.
5. **Check outside data once, at the door.** Inside, trust your own types.
6. **Machine checks run after each step**, not once at the end: format, lint, types, the nearest test.
7. **Never win by moving the goalposts.** Do not loosen a rule, a type or a test to get a pass.
8. **Leave a place a little cleaner than you found it**, inside the task. Bigger faults are reported, not quietly rebuilt.
9. **Match the effort to the stakes.** A one-off script and a payment system do not need the same care.

## Before you write

- Read one finished, similar piece of this project: file order, names, where helpers live, how errors are handled. That
  file is your model. Copy its structure, not its bugs.
- Search for the helper before writing it, under the words of the business as well as the technical ones.
- Two styles in one project: follow the one most files use. If it is near half and half, ask which one is wanted.
- Say what "finished" will be checked with: which test, which command, which screen.

## While you write: the watch

After **each** edit that leaves the code in a working state, run the quick checks and read what they say before the next
step. When something breaks you then know which step did it.

1. **Format**, then **lint**, then **types**, on the changed files. Use the project's own commands.
2. **The nearest test.** Compare the result with what you expected, not only with "green".
3. **The watcher.** With this plugin installed in Claude Code it reads every edit and speaks up only about things a
   machine can be sure of: a swallowed error, a key in the code, SQL built from strings, a silenced check, a test
   switched off or weakened, leftover debugging, a placeholder where code was, a file passing 1,000 lines. Anywhere
   else, run it by hand from inside the project: `git diff main | node <folder of this skill>/scripts/watch.js
   --diff`. Run `git add -N .` first, or new files are left out. With no commits yet, put the empty tree in place of
   `main`: `4b825dc642cb6eb9a060e54bf8d69288fbee4904`. It never blocks. Fix what it names, or write in the code why that
   line is right.

Then step back for a moment. These signs mean stop and reshape, now, while it is cheap:

| You notice | Do |
|---|---|
| The third `if` for a special case in one function | Look for the data shape or rule that makes the cases ordinary |
| You copied a block and changed two words | One function, if both must always change together. Otherwise leave two |
| You need to scroll to follow one function | Split where a part has its own name |
| A name with "and", "data", "helper", "manager", "utils" | Name what it really does, or split it |
| Four or more arguments, or a `true` in a call | Named options, or two functions |
| A comment that explains what the next line does | A better name, then delete the comment |
| You are about to write `any`, an ignore or an empty catch | Find out what the value or the error really is |
| A test needs a page of set-up | The code is tangled. Pull the rule out into a plain function |
| One small wish touches many files | The knowledge is spread out. Give it one home |
| You are adding an option "for later" | Leave it out |

## Before you say it is done

1. Run the **whole** test command, not one file, then the linter and the type checker. A result only counts for the code it
   ran on: run again after the last edit and after a merge.
2. Read your own diff from top to bottom. Every line needs a reason you can name.
3. Do the clean-up pass on your own change (`references/cleanup.md`). Open the file again, also if you read it earlier today.
4. Say what you saw: passed, failed **and skipped** counts, warnings that are new, and what was failing before you came.
   A check whose tool is missing is "skipped", never "passed".
5. A shortcut you took on purpose is marked in the code with its limit and its end: `shortcut: one server only, move to
   Redis when there are two`. A shortcut with no end is the one that rots.

## Do not cheat the checks

Under pressure to get to green, these feel like fixes and are not. If you did one, undo it or say so openly:

- deleting, skipping or loosening a test, or pasting the new output in as the expected value
- adding an ignore comment, a cast or `any` where the type was right to complain
- switching off a lint rule, widening its limit, or excluding the file
- catching the error so that the test no longer sees it
- faking the very thing the test was there to prove

Changing a rule or a test is fine when the **wish** changed. Then it is its own step, with the reason, and the user knows.

## How much is enough

| The code | Enough |
|---|---|
| One-off script, throwaway prototype | It works, no secrets in it, a line on how to run it |
| Personal project or first app | Formatter, linter, strict types, tests for what would hurt, errors shown to the user |
| Something other people use | All of that in CI on every change, plus error reporting and a review by someone else |
| Money, health, permissions, other people's data | All of that, test first, and a second pair of eyes on each change |

New project? Do the setup in `references/tooling.md` on the first day. It takes minutes then and weeks later.

## If the user does not read code

- Report quality as what it means for them: "adding a new status now means one change instead of nine".
- Offer a clean-up when it starts to slow the work down, with its size and what they get for it. Do not stop them for style.
- Never hide a quality problem because it is technical. Say it in one plain sentence, with what could go wrong.

## When to open what

| You need | Open |
|---|---|
| Rules and traps for one language: Python, TypeScript, Go, Java, Kotlin, C#, Swift, PHP, Ruby, Rust, C and C++, others | `references/languages.md` |
| To decide what to test and how, to work by "TDD", or to judge a test | `references/testing.md` |
| Formatter, linter, type checker, hooks, CI gates, limits that only get stricter | `references/tooling.md` |
| "Deslop", "clean this up", "what did we put off", the last pass over your own change | `references/cleanup.md` |
| "Be strict", "thermo-nuclear", an audit, a codebase you inherited | `references/deep-quality.md` |
| "Improve the architecture", to shape a new module or repair a structure | the `build` skill, `references/module-design.md` |
| To review a change someone made | the `code-review` skill |
