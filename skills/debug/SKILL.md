---
name: debug
description: Load first, before looking at files or proposing a fix, for anything broken, failing, flaky or slow, such as an error, crash, stack trace, failing test or build, wrong numbers, a blank screen, a job that did not run, a slow page, "not working", "still the same", "diagnose this", "why is this happening". Finds the real cause, fixes it once and proves it.
---

# Debugging

## The rules that matter most

1. **No fix before the cause.** Finish this sentence first: "It fails because X, in this place, and I know
   because Y." Without Y it is a guess, and a guess that seems to work comes back.
2. **First get a check that fails because of this bug.** Everything after it is easy; everything before it
   is opinion.
3. **Believe the user's screen.** If they say it is broken and your check says it is fine, your check is
   looking at something else.
4. **One change at a time.** Undo it if it did nothing.
5. **After two failed fixes, stop patching** and trace one full run, or change the method. After three, question the design and
   talk to the user before a fourth.
6. **Fix where the bad value is made**, not where it crashes, once, in the shared code.
7. **Looking is free, changing is not.** Read-only checks on live systems are fine. A restart, a data fix or
   a setting change needs a yes.

## 1. Look

- Read the whole error, including the first one: later errors are often its echo. Note file, line and code.
- **Clean it before you show it:** keys, tokens, cookies and personal data in a command, log or request become
  `<REDACTED>`. Of a secret say only "set" or "missing", and let the command read it from the environment.
- Restate the fault: what should happen, what happens, since when, for whom, how often.
- **Is it running the code you are reading?** The most common reason for "still the same" is an old
  process, an old build, a cached bundle, another branch, another port or a deploy that failed. Prove the
  version before anything else: change a visible string or log line, or compare the commit hash.
- What changed last? Commits, deploys, settings, data volume. Not the code? Then an upgraded package, a model or
  interface version that was withdrawn, or the host.
- For a live fault, start with the logs, the error list and the real rows, not with a local guess.
- Check the project's lessons and past decisions. The fault may be known, or the behaviour intended.

## 2. Make it fail on demand

Use the cheapest check that reaches the bug: a failing test, one request with curl, a command with a saved input, a
browser script, a replayed real payload, a small script around one function, or a thousand made-up inputs when you do
not know which one breaks it.

It is good enough when it is **one command**, you have **run it and seen it fail**, it checks the **user's exact
symptom** ("the total is 12 too high") and not a nearby one, and it gives the same answer each time in about two
seconds: clock and random seed fixed, network off, set-up cut short. A fault that comes and goes gets a rate instead ("7
of 100 runs") that the fix has to beat. One that only a person can trigger gets a numbered script, one action a step,
that asks what they saw and keeps the answers.

Then shrink it: remove inputs, steps and settings one at a time, until removing any more makes it pass.

If you cannot make it fail, say so. List what you tried, and ask for the one thing that would settle it: a
log, an example record, access, or permission to add a log line where it happens. Do not offer a fix.

## 3. Find where it goes wrong

- **Compare with what works**: an older commit (`git bisect start <bad> <good>`, then `git bisect run <check>` finds it
  alone), the same input through the old and the new version, another record, user, browser or machine, a similar
  feature. List every difference, including the ones that "cannot matter".
- **Cut the path in half.** For page, API, job, database, outside service: look at what goes into and out of
  the middle one. If it is still right there, the fault comes after it. If it is already wrong, before it. Repeat.
- **"Almost works":** walk the joints from screen to request, handler, data and answer, and stop at the first broken
  one. Typical: a missing `await`, a setting that exists only on your machine, an answer in another shape than the
  page expects.
- **Follow the bad value backwards**, caller by caller, to the place that first made it. Then ask why
  nothing stopped it on the way.
- Write down **three possible causes**, most likely first, each with a prediction: "if it is the cache, a new key
  fixes it". Several can act together. Test the one that is quickest to rule out. Show the user the list if they
  know the system; they can often cross one off at once.
- One debugger stop beats ten log lines. Mark those you do add with one odd tag (`DBG7`), so one search finds them all.
- **A cause is confirmed when the user's own symptom goes away without it and comes back with it**, while your measuring
  tool reads right in that very state. Take out what you changed for causes that turned out wrong.

Open `references/techniques.md` for faults that are flaky, slow, only in production, in a job or sync, in a
web page, after a deploy, in C or Rust, or in the machine itself.

## 4. Fix and prove

1. Turn the shrunken case into a test, and see it fail for the right reason. If no test can reach the bug,
   say so: that is a finding about the design.
2. Make the smallest change that removes the cause. No tidying in the same change.
   If the answer to "why" is "someone forgot", ask why the system let them, and add a check, a limit or a default. After
   an accident (wrong folder, wrong database) also guard the dangerous act itself.
3. See the test pass. Run the original failing case, the way the user hit it, then the tests around it.
4. **Look for the same mistake elsewhere** and fix it in the shared code, or list the places.
5. Ask what the bug left behind: wrong rows, items stuck as "running", messages not sent. Count them, and
   propose the repair separately, because it changes data.
6. Remove every temporary log line and script. Put the cause in the commit message.

A sleep, a retry, a longer timeout, a wider catch or a forced refresh usually hides the cause. Use one only when the
cause is outside your control: say so in the code, with what you ruled out, and leave a log line for the next time.

## 5. Tell the user

Plain words, short, in this order:

> **Cause:** the list was built once a day, so people added after 9:00 were missing.
> **Fix:** it now rebuilds when someone is added (`lists/build.py`).
> **Proof:** a new test fails on the old code. I added a person at 14:10 and they showed up.
> **Not checked:** the export page uses its own copy of this list.

If the user is new to this, say what the error message means in one everyday sentence before you explain the cause.

"Is it 100% fixed?" gets an honest answer: what you proved, what you did not, and what would show it is back.

If they say "still the same", do not explain why it should work. Go back to step 1 and prove the version,
then look at their exact screen, account and record.

## You have slipped into guessing if

- you are about to say "should", "probably" or "try this now"
- you are changing a second thing before you know what the first one did
- each fix moves the fault somewhere else
- you have read code for a long time and still have no failing check
- it feels too urgent or too simple to look first, or the user says "stop guessing" or "did you check?"
- the explanation covers the error message but not the timing, or not why it worked yesterday
