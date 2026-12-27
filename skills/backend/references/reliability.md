# Reliability

Retry, timeout and job rules are in `SKILL.md` ("Retries, timeouts and limits", "Background jobs"). This file adds the
settings and the designs.

## Keeping a web process responsive

A single-process service froze in production. Each cause looked harmless on its own.

1. **Nothing blocking runs on the event loop**: sync HTTP or database clients, file reads, sleeps, CPU work, even log
   writes under a lock. One loop serves every request and the health check, so the proxy marks the whole service down.
2. **A thread does not rescue CPU work in Python.** Encoding megabytes of JSON holds the interpreter lock and the loop
   waits. Build large results in a worker or once in the background, not per request.
3. **Polls ask what changed.** Every open page fetching a whole table filled all request threads. Open tabs keep the old
   code after your fix, so make the old endpoint cheap as well.
4. **A save patches the cached copy; a fixed timer rebuilds it.** Throwing it away on each write meant rebuilding it
   nonstop exactly when people were busiest. A copy must live longer than the timer plus one rebuild.
5. **Fan-out uses one shared pool for the process.** A pool per request, sized by its input, lets two users start
   hundreds of threads.
6. **A full connection pool makes callers wait with a time limit**, and background work has its own pool. A pool that
   raises turns a burst into errors; a shared one lets jobs starve pages.
7. **No lock is held across a network call**: one slow reply stops every caller behind it. Code that holds a lock calls
   nothing that takes it again. Test a shared cache with two callers during its first build.
8. **The health check does nothing slow, and a watchdog logs the loop's stack when it stalls.** Otherwise you see only
   the proxy's errors and guess at the cause.
9. **Memory has a budget:** items in flight x the size of one, plus the caches, each limited in bytes.

## Failing calls

- **Timeout**: set it just above the dependency's p99. Pass one deadline down, so inner calls stop when the outer caller
  has given up.
- **Retry**: at most 3 attempts, delay = random between 0 and min(cap, base x 2^attempt). Retry network errors, 429 and
  502 to 504, not other 4xx. One layer only, and a client library, a proxy and a job runner are layers too: 3 layers of
  3 attempts is 27 calls. Stop retrying while retries are more than a tenth of all calls.
- **Circuit breaker**: after repeated failures (say half of the last 20 calls) fail at once for 30 s, then let one probe
  through. Use it where a dead dependency would tie up threads. Log every state change.
- **Bulkhead**: give each slow dependency its own limit on concurrent calls, so it cannot take them all.
- **Rate limit**: token bucket per caller and per costly action; answer 429 with `Retry-After`. A fixed window lets
  twice the limit through at its border. With several instances the count lives in a shared store, checked and raised in
  one atomic step. Decide what happens when that store is down.
- **Overload**: bound every queue and refuse early when it is full. Work that waited past the caller's timeout is waste.
- **Recovery**: after an outage, everything retries together. Add jitter and ramp up slowly.

## Queues

- Assume at-least-once delivery. The consumer records the message id under a unique constraint in the same transaction
  as its change, so a repeat does nothing.
- "Exactly once" never covers an email or a charge. Use the provider's idempotency key, or check first.
- To save data and publish an event together, write an outbox row in the same transaction and publish from it.
- **Acknowledge after the work is saved.** Celery does it before the task starts unless `acks_late` is set, and a killed
  worker process still counts as done unless `task_reject_on_worker_lost` is set too.
- **The broker hands a job out again when its lease ends** (30 seconds in SQS, 1 hour in Celery on Redis, unless you
  change it). Make the lease longer than the slowest job, or renew it.
- Redis pub-sub drops what nobody hears, and a crash can lose the latest writes: a vital job also has a database row.
- After a few failed attempts a message goes, with its reason, to a dead-letter place that alerts someone and can be
  replayed. An error that no retry can cure, such as invalid input, goes there at once.
- Order holds only per key or partition, and retries break it. Carry a version and ignore older ones. The number of
  partitions caps the readers, and adding some later moves keys, so start with room.
- **One big customer must not hold up the rest:** limit running jobs per customer and take turns.
- Alert on the age of the oldest message, not only the count. Time to catch up = waiting / (done - arriving per second).

## Leases and schedulers

- A lease has an expiry longer than the p99 job time, and a heartbeat at about a third of it. A timer takes back claims
  whose heartbeat went silent; going by age alone kills long, healthy jobs.
- A paused worker can wake without its lease. Give each claim a rising number, and the write refuses an older one.
- Two writers for one subject: the unique constraint picks one, and the other reads that row and goes on.
- Key each scheduled run by (job, scheduled time), unique, so two schedulers cannot both start it.
- What is due next week is a row with a due time, not a waiting message (SQS holds one for 15 minutes at most).
- A job that needs another's result is started by its end, not by a later hour.
- A person's "do it now" is not counted against the batch limit and does not wait behind the batch.
- Decide per job what a missed run does: run once, run each, or skip.
- Spread jobs away from the top of the hour.
- A scheduled job that spends money has a spending limit before it is switched on.
- Alert when the expected **result** is missing. "Started without an error" is not the same.

## Long runs over many items

- Move the marker after a batch is saved, never before. Batches have a fixed size.
- **Count progress, not rounds:** stop after three rounds that finished nothing new, and say so.
- One bad item is skipped, counted and recorded. Past a stated share of them the run has failed.
- A passing problem (limit, network, closed window) leaves the item queued, with an expiry, and uses up none of its
  tries. Tries count faults of the item itself.
- **The first run of an automation only notes where things stand,** or it acts on the whole past.
- A dry run leaves markers, queue and counters as they were, or the real run finds nothing to do.
- After splitting web and worker, search for code that looks at its own threads or memory to see whether a job runs.
- A program you start gets no terminal and its own process group, so that a time limit ends it with its children.

## What a reader may see

Choose per screen or check, not per system.

| Promise | Use for | How |
|---|---|---|
| Latest value | money, stock, uniqueness, permissions | read the primary; constraint or row lock |
| Own writes | "I saved it, where is it?" | primary for that user for a few seconds |
| Eventually | counts, feeds, search, dashboards | replica or cache; show "as of" if it matters |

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

- A request or correlation id carried through calls and jobs. OpenTelemetry passes one on in the `traceparent` header;
  add its traces once a request crosses services or you cannot tell where the time went. Keep a sample, and every error.
- Metrics for each service: request rate, errors, duration (p95, p99, not averages). For each resource: use, saturation
  (queue depth, pool waits) and errors. Never a user id, URL with ids or other unbounded value as a metric label.
- Logs of many machines go through a limited buffer to one store. When it is full, routine lines go first and are
  counted.
- Liveness checks only the process; readiness checks what it needs to serve. A dependency check in liveness restarts
  healthy instances during someone else's outage. A shared database in readiness takes every copy away at once, so leave
  it out when some pages work without it.
- An SLO for the main user actions, for example 99.9% succeed under 500 ms over 30 days. Page when errors use up its
  budget 14.4 times too fast over 1 hour and the last 5 minutes, or 6 times over 6 hours and the last 30 minutes.
- Page on what users feel (errors, latency, work not finishing) and ticket the rest. One cause is one alert, and it
  names the first thing to check.
