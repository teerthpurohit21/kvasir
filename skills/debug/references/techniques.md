# Techniques by kind of fault

Find the row, read that section only.

| It is | Section |
|---|---|
| "Still the same" after a fix | Wrong version |
| Sometimes right, sometimes wrong | Flaky |
| Right, but slow | Slow |
| Fine here, broken there | Only in production |
| A job, sync or schedule | Jobs that did not do it |
| Wrong or missing numbers | Wrong data |
| A page or a click | Web pages |
| A call to another service that fails or answers nothing | Calls to another service |
| A crash or odd memory in C, C++ or Rust | Low level |
| A huge log or bundle, "why did that session cost so much" | A large file, bundle or log |
| It does not build or install | The build or the installed packages |
| The computer, a driver, a desktop app | The machine |

## Wrong version

Check in this order, and stop at the first surprise:
1. Is the file saved, on this branch, in this folder? With worktrees it is easy to edit one copy and run another.
2. Which process answers on that port, started when? `ss -ltnp | grep <port>`, then `ps -o lstart,cmd -p <pid>`.
   After stopping a server, wait until the port is free before testing: the old one may answer.
3. Did the build finish and does the page load the new bundle? Look at the file name in the network panel.
4. Did the deploy succeed, on the service people really use, with the commit you expect? A push is not a deploy.
5. Is a cache answering: browser, service worker, CDN, server cache, a stored result row?
6. Is the new path switched on: flag, setting, role, environment variable read only at start?

## Flaky

- Raise the failure rate first: run it 100 times, in parallel, on a busy machine, in random order. Working on a
  fault that shows once in a hundred runs is guessing.
- Usual causes: a fixed wait (wait for the condition instead, with a limit and a clear error), state left by another
  test, order taken from a set or an unsorted query, the clock or time zone, a shared port or file, two workers taking
  the same item.
- Passes alone and fails in the suite: another test leaves something behind. Run halves of the suite before it to find which.
- Check then act ("if not exists, insert") is a race. Move the rule into the database or behind a lock.

## Slow

- Measure before reading code. Time each step of one real request, then work on the biggest number only.
- Browser: network panel first. Requests that wait for each other? One large answer? Then the profiler for renders.
- Server: a query per row, reads one after another, a missing index, a full pool, work that belongs in a job.
- Database: `EXPLAIN (ANALYZE, BUFFERS)` with the real parameters. See the `database` skill.
- Idle CPU and slow answers mean waiting: a lock, a pool, a network call, a rate limit.
- Busy CPU: profile (`py-spy`, `perf`, the Node or browser profiler). Trust it over your eye.
- Was it ever fast? Bisect on time, or compare data size then and now.
- Compare before and after with the same input, several runs, warm and cold. Report both numbers.

## Only in production

- List the differences: version, settings, login rights, data size, region, time zone, number of processes, memory.
- Run the check with the **same rights** production has. An admin login sees rows the app's login cannot.
- Look for a setting present on one service and missing on its twin or on the background worker.
- Several processes: anything held in memory (cache, lock, counter, session) differs between them.
- Cannot reproduce it: add one log line per boundary with ids and counts, agree to release it, wait for the next
  case. Log no personal data.

## Jobs that did not do it

Ask in this order. Each has a different fix.
1. Did it start? Schedule, time zone, host asleep, role or switch off, a "running" row left by a dead run.
2. Did it see the item? The filter, the date window, a page or row limit that cut the list without an error.
3. Did it skip the item on purpose? Look for a silent `continue` or a caught error.
4. Did it fail half way? What was already saved or sent? Check before running it again.
5. Did it succeed and something undid it? A later sync, a second environment, a person.

## Wrong data

- Take **one** wrong record and follow it from the source to the screen. One full trace beats a hundred counts.
- At each step compare: the raw source, the stored row, the query result, the API answer, what is drawn.
- Usual causes: a join that repeats or drops rows, null treated as zero, a day cut in the wrong time zone, two
  places computing the same figure, an old copy, a match by name instead of id.
- Then count how many records share the cause, before and after the fix.

## Web pages

- Console and network panel first. A blank screen is usually one thrown error or one failed request.
- Nothing happens on click: is the handler attached, is something invisible on top, is the button disabled, did the
  request go out, did an error get swallowed?
- Every function works alone and the button still does nothing: list what each step sets and resets. A later step
  often undoes an earlier one, or two answers arrive in the other order.
- For canvas, 3D and maps, print positions, sizes and flags first. A picture hides the state.
- From a screen recording: a few frames over the whole clip, then many around the moment it breaks.
- Shows old data: a cache key without the thing that changed, or a list that is not refreshed after a save.
- The browser says CORS: read the server's log first. A crash with a 500 often goes out without those headers, and the
  browser then names the wrong fault.
- Layout: inspect the element and switch rules off until it moves. Look at the parent before the element. A style that
  does nothing: read the computed value, then the classes of the base component, which may win.
- Login loops: cookie domain, SameSite, secure flag, clock, redirect address. Try a clean browser profile.
- Repeat it at the user's window size, with their role and their record.

## Calls to another service

- When a call fails, log the status, the start of the answer, the type of the error and the **names** of the fields you
  sent, never their values. An empty error text is often a timeout.
- Everything is suddenly "not found" or zero: send one input that you know exists and follow it through. Missing as
  well? Then the question is broken, not the data.
- A wait that always runs out: list every way it can end (done, refused, signed out, an empty page), return on the first
  one, and save what the page showed.

## Low level (C, C++, Rust)

- Build with checks on: `-g -O1 -Wall -Wextra -fsanitize=address,undefined`, and `thread` in a separate build.
  In Rust: `RUST_BACKTRACE=1`, clippy, and Miri for unsafe code.
- Crash far from the cause: suspect a write past the end, use after free or an uninitialised value. The sanitizer
  names the first bad access; a debugger only shows where it finally fell over.
- `gdb`: `bt full` for the stack, `watch` on the address that changes when it should not.
- Works in debug, fails in release: undefined behaviour or a data race, not "a compiler bug".
- Wrong numbers: integer overflow, signed against unsigned, narrowing, float equality, byte order.
- Hangs: get every thread's stack. Two threads waiting for each other's lock means the lock order differs.
- Slow loops: walk memory in the order it is laid out, and move allocation out of the loop, before anything clever.
- Does not link or load: `nm`, `ldd`, `readelf -d`. A missing or duplicate symbol, or the wrong library version.

## A large file, bundle or log

Count the lines first and never open it whole. Search for the words, and print a short window around each hit:
`rg -o '.{0,150}WORD.{0,150}' file | head`. Work on a copy. Mark what you saw, what you concluded and what is unknown.

"Why did that session take so long or cost so much?" is the same job on its transcript (Claude Code keeps them in
`~/.claude/projects/`, one JSON object per line): the longest outputs, files read twice, loops without progress, each
with its line. Add up `usage` once per message id, because one message fills several lines with the same numbers.

## The build or the installed packages

- Fix the **first** error alone and build again.
- Delete build output and caches once, then install from the lock file. Same error? Then it is real.
- Compare versions of language, package manager and system with the place where it works.
- "Module not found": spelling and capital letters, then whether it is installed for this part of the project.

## The machine

- See whether the layer below works before touching the app: device seen by the kernel, driver loaded, service
  running, right output chosen. `journalctl -b -p err`, `systemctl --user --failed`, `dmesg`.
- What was updated just before it broke? Look at the package log, and test with the older version.
- Try a new user or a clean profile. If it works there, the cause is in the settings.
- Change one setting, write down the old value, and say how to undo it.
- Never stop programs you did not start, even to free memory. Ask.
