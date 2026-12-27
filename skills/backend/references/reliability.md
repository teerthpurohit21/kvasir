# Reliability

Retry, timeout and job rules are in `SKILL.md` ("Retries, timeouts and limits", "Background jobs"). This file
adds the settings and the designs.

## Keeping a web process responsive

A single-process service froze in production. Each cause looked harmless on its own.

1. **Nothing blocking runs on the event loop**: sync HTTP or database clients, file reads, sleeps, CPU work,
   even log writes under a lock. One loop serves every request and the health check, so the proxy marks the
   whole service down.
2. **A thread does not rescue CPU work in Python.** Encoding megabytes of JSON holds the interpreter lock and
   the loop waits. Build large results in a worker or once in the background, not per request.
3. **Polls ask what changed.** Every open page fetching a whole table filled all request threads.
4. **A save patches the cached copy; a fixed timer rebuilds it.** Throwing it away on each write meant
   rebuilding it nonstop exactly when people were busiest.
5. **Fan-out uses one shared pool for the process.** A pool per request, sized by its input, lets two users
   start hundreds of threads.
6. **A full connection pool makes callers wait with a time limit**, and background work has its own pool.
   A pool that raises turns a burst into errors; a shared one lets jobs starve pages.
7. **No lock is held across a network call.** One slow reply then stops every caller behind it.
8. **The health check does nothing slow, and a watchdog logs the loop's stack when it stalls.** Otherwise you
   see only the proxy's errors and guess at the cause.

## Failing calls

- **Timeout**: set it just above the dependency's p99. Pass one deadline down, so inner calls stop when the
  outer caller has given up.
- **Retry**: at most 3 attempts, delay = random between 0 and min(cap, base x 2^attempt). Retry in one layer
  only: 3 layers of 3 attempts is 27 calls. Retry network errors, 429 and 502 to 504, not other 4xx.
- **Circuit breaker**: after repeated failures (say half of the last 20 calls) fail at once for 30 s, then
  let one probe through. Use it where a dead dependency would tie up threads. Log every state change.
- **Bulkhead**: give each slow dependency its own limit on concurrent calls, so it cannot take them all.
- **Rate limit**: token bucket per caller and per costly action; answer 429 with `Retry-After`. With several
  instances the count lives in a shared store. Decide what happens when that store is down.
- **Overload**: bound every queue and reject early. Work that waited past the caller's timeout is waste.
- **Recovery**: after an outage, everything retries together. Add jitter and ramp up slowly.

## Queues

- Assume at-least-once delivery. The consumer records the message id under a unique constraint in the same
  transaction as its change, so a repeat does nothing.
- "Exactly once" never covers an outside effect such as an email or a charge. Use the provider's
  idempotency key, or check first.
- To save data and publish an event together, write an outbox row in the same transaction and publish from
  it. Two separate writes lose one or the other.
- Acknowledge after the work is saved. After a few failed attempts move the message to a dead-letter place
  that alerts someone and can be replayed.
- Order holds only per key or partition, and retries break it. Carry a version and ignore older ones.
- Alert on the age of the oldest waiting message, not only the count.

- Producers slow down or refuse when the queue is full, rather than letting it grow without end.

## Leases and schedulers

- A lease has an expiry longer than the p99 job time, and a heartbeat at about a third of it.
- A paused worker can wake after losing its lease. Give each claim a rising number and make the write refuse
  an older one.
- Key each scheduled run by (job, scheduled time), unique, so two schedulers cannot both start it.
- Decide per job what a missed run does: run once, run each, or skip.
- Spread jobs away from the top of the hour.
- A scheduled job that spends money has a spending limit before it is switched on.
- Alert when the expected **result** is missing. "Started without an error" is not the same.

## What a reader may see

Choose per screen or check, not per system.

| Promise | Use for | How |
|---|---|---|
| Latest value | money, stock, uniqueness, permissions | read the primary; constraint or row lock |
| Own writes | "I saved it, where is it?" | primary for that user for a few seconds |
| Eventually | counts, feeds, search, dashboards | replica or cache; show "as of" if it matters |

- Two people editing one record: send a version with the update and answer 409 when it moved.

## Sagas

For a change spanning services or an outside system, where no transaction reaches.

- Write down the steps, and for each its undo and whether repeating it is safe.
- Store the saga's state in a table and let a job drive it, so a crash resumes.
- Put steps that cannot be undone (send, charge) last.
- Undo is a new action (refund, cancel), can also fail, and needs retry plus a "needs a person" state.
- If the change can live in one database, use a transaction instead.

## Degrading

- Decide per dependency before it fails: cached value, partial page, queue for later, or a clear error.
- Optional parts must not fail the whole request. Access, money and sends fail closed.
- Say on screen when data is old or missing. An empty list reads as "none".

## What to observe

Logging rules are in `SKILL.md` ("Logging"). Add:

- A request or correlation id carried through calls and jobs.
- Metrics for each service: request rate, errors, duration (p95, p99, not averages). For each resource:
  use, saturation (queue depth, pool waits) and errors.
- Never a user id, URL with ids or other unbounded value as a metric label.
- Traces once a request crosses more than one service or you cannot tell where the time went.
- Liveness checks only the process; readiness checks what it needs to serve. A dependency check in liveness
  restarts healthy instances during someone else's outage.
- An SLO for the main user actions, for example 99.9% succeed under 500 ms over 30 days.
- Page on what users feel (errors, latency, work not finishing) and ticket the rest. Alert when a job that
  should have run did not. Every alert names the first thing to check.
