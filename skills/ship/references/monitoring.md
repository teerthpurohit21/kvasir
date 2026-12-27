# Noticing trouble

## The first day

1. **An outside check** every few minutes that looks for a word on the page, not only for an answer. A 200 can be a
   broken page. For a page drawn in the browser, check an API address too.
2. **Error reports** from server and browser with the version in them (Sentry or similar), without personal data.
3. **An alert that reaches a person** by phone or mail. Set it off once on purpose.
4. **A spending alert** at the host and every paid API.
5. **Backups**, with one restore tried.

That is enough for a small product. Add more when a question comes up that you cannot answer.

## Know your logs

| Question | Look in |
|---|---|
| Why did the deploy fail? | Build log |
| Why does it answer with 500? | Runtime log: usually a missing setting or package, or a crash at start |
| Why is it slow or refused? | Request log: status, time, size. 504 time limit, 413 too large, 429 too many |
| Why did the job not run? | The job's own log, and the schedule |

Each line: time, level, what, which id, how long, result. No passwords, tokens or message contents.

## A health address

Fast, public, no secrets: `200` when it can serve, with the version or commit, so that you can see what is running.
A detailed report about database and services goes to a protected address.

## What to measure

- Requests, errors and time: the middle (p50) and the slow end (p95). Averages hide the bad ones.
- The things that matter to the business: sign-ups, payments, sent messages, finished jobs. A flat line at zero is
  an alarm that no technical number shows.
- For jobs: did it run at all, how long, how many items, what it cost. Alert when it did **not** run.
- Few labels, and no ids, addresses or links among them: each new value costs money.

Starting points for alerts, to be tuned: errors over 1%, p95 over 2 seconds, memory over 90%, disk over 80%, oldest
waiting job over 10 minutes. Wake someone only for "users cannot use it". Everything else goes into a daily list. An
alert says what to look at first; one that nobody acts on gets removed.

A dashboard answers four questions: is it healthy, where is it tight, what changed, what do I do? Every chart has a
unit and a line for "too much".

## Speed as people feel it

Main content within 2.5 seconds, reaction to a tap within 200 ms, almost no jumping (layout shift under 0.1), first
byte within 800 ms. Measure the **live** site on a phone-like connection, before and after a change. The causes are
in the `frontend` and `database` skills.

**Comparing two versions:** same input, same machine, several runs, one change at a time. First check that the
faster one gives the same result. A gain smaller than the difference between two equal runs is no gain.

## The first hour after a release

Compare with the hour before: errors, times, failed file loads in the browser, one real task done by hand. Look
again after a day.

## When it is down

1. **Is it you or them?** Look at the host's and the provider's status page.
2. **What changed last?** Deploy, setting, data, traffic, certificate, an unpaid bill.
3. **Go back** to the last good version if the time fits. Find the cause later. Remember that data changes stay.
4. If that does not help: which stage fails? Address, HTTPS, app starts, database answers, outside service.
5. Tell the users early and briefly: what does not work, that you are on it, when you will write again.
6. Write down times and what you did while it happens.
7. Afterwards: what happened, why, why nobody noticed earlier, and **one** change that prevents it or shows it
   sooner. "Be more careful" is not a change. Ask why the system let it happen.

"Set up" is not "works". For each alert, backup, job and integration, note when it was last **seen** to work.
