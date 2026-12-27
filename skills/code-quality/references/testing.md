# Testing

New to this? A test is a small program that uses your code and complains when the answer is wrong. It lets you change things
without fear.

The loop (one failing test, least code, tidy) is in the `build` skill. This file is about **what** to test and **how** to
keep tests worth having.

## What a good test does

It scores on four things. A zero on any one makes it worthless:
1. **Catches real breakage.** It runs code where a mistake would hurt.
2. **Stays quiet when nothing broke.** Changing the inside without changing the result must not fail it. This one is not
   negotiable: a suite that cries wolf gets ignored.
3. **Is fast** enough to run on every change.
4. **Is easy to read and run.** Someone new understands it, and it needs little set-up.

The way to get the second: check **what comes out**, as a caller or user sees it, never the steps taken inside.

## What to test

| The code | Test it with |
|---|---|
| Rules, calculations, parsing, state changes (much thinking, few helpers) | Many small unit tests. Best value of all |
| Glue: handlers, jobs, services that call others (little thinking, many helpers) | A few integration tests with the real database |
| Trivial: getters, plain mapping, configuration | Nothing |
| Both at once: rules tangled with database and network calls | Split first: pull the rules out into plain functions |

- Unit tests cover the edge cases. Integration tests cover the longest normal path, plus the cases a unit test cannot reach.
- **How you start depends on the job.** A bug: a new test that fails for the reported reason. A changed wish: change the old
  test to the new rule and see it fail. A tidy-up: tests green before the first edit, and no new behaviour.
- Before you write a test, name the change in the code that would make it fail. If you cannot, do not write it.
- **Wrote the fix first? Run the new tests on the old code** (a second copy of the folder). Each has to fail there.
  Check what a row holds, not only that it is there: ids can be given out again.
- Always test: money, permissions, data changes, anything that sends or deletes, the second run, and every bug you fix.
- **Go in by the door the user takes.** A helper that sets the account, the role or the match itself jumps over the code
  that chooses it, and stays green while every total doubles for a real person.
- **Each answer the program offers is an input too.** For every choice on a "what is this?" screen: pick it, compare the totals
  with ones worked out by hand, undo. Do it for money in and for money out.
- Coverage shows what nobody runs. It does not show that anything is checked. Never aim for a number. If the project already
  has a floor, respect it.
- In a safety or money check, a missing input means blocked, not allowed. Test that case, and test a two-sided rule both ways.

## Agree on the doors first

A door is a place where a test calls the code: a public function, an endpoint, a screen. The plan lists them, one line
each, with what a test there catches and what it misses, so that the yes for the plan covers them. Prefer doors that
exist, as far out as possible; one is ideal. Test there and nowhere else. A new door is a new line to agree on.

## When the user asks for TDD

"TDD", "test-first", "red, green, refactor": every behaviour starts with a test you have seen fail, one at a time, never
all tests first. Code written before its test is taken out and built again from the test, not kept as a reference. You
have slipped when a test passes at once, when you cannot say why it failed, or when you think "I tried it by hand" or
"tests later". Report the failing line before and the passing count after.

## How to write one

- Three parts: set up, **one** action, check. Two actions are two tests. No `if` or loops in a test.
- The name is a sentence about behaviour: `refund_above_order_total_is_refused`. Not `test_refund_2`.
- Work out the expected value by hand and write it down. Repeating the code's own formula proves nothing.
- Prefer in this order: check the **returned value**, then the **state afterwards**, and only then **which calls were made**.
- Test private code through the public door. If that is too hard, a piece inside wants to be its own unit.
- Do not add a method or flag to the real code only for a test.
- Same behaviour, many inputs: one table-driven test.
- Build data with small helper functions that take only what matters to this test. No large shared set-up.
- Control the clock, random numbers and ids by passing them in.
- Wait for a condition with a limit, never for a fixed time.
- Each test makes every row it needs, writes only to a temporary folder and passes in any order.

## Real, fake or mocked

| Dependency | In tests |
|---|---|
| Your own code | Real |
| Your own database, which nobody else reads | **Real**, same engine and version as production. Not SQLite for Postgres |
| Something others see: email, payment, message queue, another team's API | Replace it at the outermost edge, and check what would be sent |
| Clock, random numbers | Pass in a fixed one |

- Checking that a mock was called is right only for that third row, and there only for calls that send or change
  something. Anywhere else it ties the test to the inside.
- Learn what the real thing does besides answering before you replace it, or the fake hides what the test depends on.
- A fake follows the real signature (`autospec=True`, a typed fake) and never makes up a name that the real thing lacks:
  no `create=True`, no `raising=False`. Then a renamed or missing function fails the test.
- Shape a fake from a **real recorded answer**, types included, personal data removed. A made-up one tests your guess.
- Keep one small test against the real service, run by hand or at night, to notice when it changes.
- **The plain test command is safe for anyone to run.** It blocks the network, real keys and the developer's `.env`, so
  that a new outside call fails loudly. What costs money or touches a live system is marked and off by default.

## Database tests

- Build the schema with the real migrations, on an empty database.
- Clean up **before** each test, not after: a crashed test leaves its mess. Tests that run at the same time each get
  a database or schema of their own.
- Use one connection or transaction for set-up, another for the action and a third for checking, as real life does.
- Test the constraint, the unique rule and the permission with rows that must be refused.
- Run as the application's own login, so that missing rights show up.

## Screens and whole flows

- Few of these, for the paths that must never break: sign up, sign in, pay, the one main task. They are slow and catch what
  nothing else does.
- Find things as a person does: by role, then label, then text. A test id is the last choice.
- Wait for something visible, never for a time and never for "network idle". Keep a trace and a screenshot of a failure.
- A pretend browser (jsdom) has no layout and no real CSS. Contrast, dragging, scrolling and size need a real one.
- Replace the network at the edge, not your own hooks, and let any request you did not expect fail the test.
- A screenshot test without an approved earlier picture proves nothing. Compare at phone, tablet and desktop width.
- An automatic accessibility scan finds a part of the problems. Do the flow once with the keyboard as well.
- Only test accounts, never the live site for anything that pays, sends or deletes. Traces can hold passwords: mask them.

## Two sides of one contract

App and server, or two services, can each be green and still not fit. Test both against one written contract
(OpenAPI, a schema) with **real serialised answers**: names, types, empty values, enums, dates, large ids. Large ids
lose digits as JavaScript numbers, so send them as strings. Who is signed in, headers and all else that hangs on the
request is tested through the real server: a direct call skips the middleware and the thread it really runs in.

## Jobs and events

- Run a job for real at least once. A test mode that runs it inline skips serialising, routing, retries and a second delivery.
- Some test tools roll back instead of committing, so work that should start "after commit" never runs. Check how yours does it.

## Beyond examples

- Parsers, round trips, dates and calculations: let a tool make up inputs (Hypothesis, fast-check, proptest, `go
  test -fuzz=FuzzName -fuzztime=30s`).
- Concurrency and memory: race and memory checkers in CI (`go test -race`, sanitizers for C and C++).
- Prove that work runs side by side with a barrier that lets nobody through until all have arrived. Call a shared cache
  twice during its first fill.
- A new test runs 10 to 20 times before you trust it: `npx playwright test <file> --repeat-each=10`, `go test -count=10`.

## Suspicious tests

- It passes when you delete the line it is about. Try this on every important test.
- It fails when you rename something private.
- It has more mocks than checks.
- It reads source text, checks a constant or the wording of a message, or tests the framework.
- It goes through "all routes" or "all files" and never says how many it found. With none found it passes too.
- It is skipped, or retried until it passes. Repair it today or delete it. Skipped for now needs an issue number beside it.
- It passed the first time you ran it, before the code existed.
- Its expected values were pasted from the output without anyone checking them.

Delete such a test, or rewrite it against the outcome. Do not loosen a test to make it pass: first find out whether the
test or the code is right.

## Reading the result

- **Red counts** only if the test really ran and failed for the missing behaviour, not for a typo, a missing package or broken
  set-up.
- **Green counts** only for the code it ran on, with no quiet skips. Fewer tests than last time means something was
  lost.
- Find the project's real test command first. `bun test` and `bun run test` are two different things.
- A test that failed before you came: say so. Do not blame it on your change, and do not hide it.
- Tests pass, but is it live? Report "checked here" and "checked on the real thing" separately. A feature built on a
  model or an outside service is unproven until you have read one live answer from start to end.

## Code without tests

1. Find the outermost place where you can see input and output.
2. Record what it does today, odd things included, with real inputs. These tests describe; they do not judge.
3. Change it in small steps under that cover. Pull rules out into plain functions, and give those proper tests.
4. Ask the owner before "fixing" an odd result. Someone may depend on it.
