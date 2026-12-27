---
name: backend
description: Load first, before looking at files, for any server-side work, such as an API or endpoint, webhook, payment, background job, cron or scheduled task, data sync, third-party integration, sending email or messages, a chatbot, AI feature, agent or LLM call, answers from documents, browser automation, logging. Also to design a system, choose an architecture, estimate load, plan for scale, or pick a cache, queue or service split. Plans, builds and checks work that survives real use.
---

# Backend work

## The rules that matter most

1. **Plan before the first edit.** One line for a one-line fix, a written checklist for anything larger.
2. **Ask before anything hard to undo or visible to others.** One yes covers one step.
3. **Evidence before "done".** Read back what you wrote; confirm what you deployed; say what you did not check.
4. **"Could not check" is not "none".** Empty, not asked, skipped and failed are four answers: return, store, log and
   show them apart. If every item failed, the whole run failed, with the reason.
5. **A timeout does not prove that it failed.** The other side may have done the work. Check before repeating.
6. **Save what you paid for or fetched before asking for more.**
7. **Always test the second run**: the same job again, after a crash, and after the source changed.
8. **Find the root cause.** Name the function and the reason before changing anything.
9. **Log every outcome, never personal data or secrets.**
10. **Reuse what exists.** Copied rules drift and miss later fixes.
11. **One endpoint, one job, few inputs.** Changing it must not be able to damage another. How: `api.md`.

## When to open what

| File in `references/` | Open it when |
|---|---|
| `system-design.md` | designing something new, sizing it, choosing a cache or queue, scaling |
| `api.md` | adding or changing an endpoint, API contract or webhook |
| `reliability.md` | retries, limits, queues, schedulers, consistency, stalls or observability |
| `integrations.md` | reading from or writing to another service, paid calls, payments, sending messages, syncs, browser logins |
| `ai-features.md` | chat, search over documents, extraction, agents with tools, MCP servers, testing AI answers |

Other skills: writing good code and tests is `code-quality`, login and permissions `security`, every table, query, index and
migration `database`, going live `ship`.

**New to servers?** A server is a program that waits for requests and answers them. A *job* is work it does later,
on its own. An *endpoint* is one address it answers at. Say these in passing when you talk to a beginner, and build
the smallest version first: one program, one database, no queue, until something needs more.

## How to run the work

**Plan**
- Investigate read-only first: logs, live rows, real definitions. Rank the likely causes and test them.
- Write the goal, evidence, files to touch, what you will **not** touch, risks, how to undo, then small steps
  as unticked boxes. Quote the request, and say how you read anything unclear.
- Ask one short question when a request can be read two ways. A question says what the thing is, the problem,
  the options and your recommendation.
- Check past decisions before asking or building. Do not reopen a settled one.
- When the plan changes, update it first, with the reason. Do not rewrite its history.

**Get a separate yes for each of these**
- commit, push or merge (unless the project has standing permission), and any deploy
- applying a migration, or any live data write, delete or backfill
- changing production settings, credentials or permissions
- a paid run: give the number of calls, cost and time first; the approved limit is the limit spent
- any real message, form submission or write to an outside system
- a new dependency, a large refactor, or a change outside the request

"Written, not applied" is a normal finished state. If a permission check refuses, hand the step over; do not
look for another way round.

**Build**
- Make the smallest complete change. List unrelated problems separately; do not fix them silently.
- For bugs and rules, write the test first, see it fail for the right reason, then fix. An import error is not
  a real failing test: add a stub so the assertion fails.
- Use a branch or worktree of your own. Stage files by name. Never discard, overwrite or commit someone else's
  uncommitted work; restoring a file from version control also wipes theirs.
- Put values the business may change (limits, wording, word lists, prompts, model names, thresholds) in settings or data files
  that record who changed them and when, and check them at start. Keep secrets, URLs and switches in the environment.
- Never invent a business value, field name or price. Read it from the source or ask.

**Using other agents:** few, with separate files, and rerun their tests yourself. See the `handoff` skill.

**Tick and report**
- Tick a box only when it is finished and checked. Code that was never run stays unticked.
- Report in short, plain English: what changed, how it was checked, what failed, was skipped or not done, and
  what is needed next. Give passed, failed **and skipped** counts.
- State decisions you made without asking, so they can be overruled. Mark guesses as guesses.
- Report what a paid run cost against the results saved, including waste.
- Update the changelog and docs in the same task. Take times from the clock, not from memory.
- After a mistake, record the root cause and the habit that prevents it. Check that list at the start of the next task.
- Keep checks proportionate: one full test run after your last edit, and no extra reviews or exports nobody asked for.
- Clean up afterwards: test data, temporary services, diagnostic files, local servers.

## Designing something new

1. Restate the request in one sentence. List what it must do and what is out of scope.
2. Get numbers: users, peak requests per second, data size, allowed delay, cost of loss. State guesses.
3. Start from one server and one database (SQLite for one person or a few, else Postgres), in Python with FastAPI when nothing
   else is given (a house preference: its owner can read it and set it up). Add a part only when a number says so.
4. Each choice gets three notes: the problem it removes, the price of it, and the sign that it is time for another.
5. Say what breaks first and agree the design before building: `references/system-design.md`.

## Writes to outside systems

- Put each write path behind its own switch, default off. Off means a logged dry run, not silence.
- For large writes: a dry run with counts, approval, a small pilot, read it back, then the rest, and read all of it back.
- Export the old values first and write the undo before the change. Keep a list of failed rows and resend only those.
- Local copies are stale. Read the live record just before writing, compare, and refuse if it moved.
- Read back the exact thing you needed. A success code can hide a skipped item. Allow for a short delay before
  calling it missing.
- Fill blanks only. Never overwrite a value a person entered, and never change an existing record as a side
  effect of creating another.
- Read the live schema and allowed values. Saved descriptions go stale.
- Look for automations that fire on save before a bulk update; they can multiply load or loop.
- Match records by id. A name, email or phone number can belong to two people; if several match, ask.
- Treat documented response shapes as unproven until one small read-only live call confirms them.
- Never fall back to a shared login for an action done in a person's name. Handle a dead token at the moment
  of the call with "reconnect your account".
- Never write into another project's tables.

## Sending, paid calls and browsers

The rest is in `references/integrations.md`.

- Claim each item under a database lock before sending. After a crash mid-send, mark it "unknown, check first"
  and never resend it automatically.
- Sent, but the record of it failed: answer success plus "record failed", repair the record, and block the item from
  going out again.
- Check duplicates, opt-outs, limits, permissions and attachments again at send time, on every send path, with
  one shared function. Things change between approval and sending.
- If an opt-out, identity or duplicate check cannot be read, do not send.
- Paid run order: free count, one small wave, check rows and cost, then the rest under a hard cap. Save each
  wave before the next and stop if a save fails. Check the balance before and after.
- Never pay twice: reuse saved answers, remember "not found" for a set time, share one request for the same
  key. After a timeout, check whether you were charged.
- Check output against the facts and rules in code before saving. A rule in the prompt gets broken.
- Never let a model answer a consent question or write a personal declaration for someone.
- Log model, tokens, cost, time and outcome per call. Never the prompt or the document.
- Submit a web form once, after checking for an earlier submission. Only the site's own confirmation counts as
  success; "clicked, no error" is unknown.
- Never submit with a missing file or a guessed answer. Ask the person for only what is missing, early.
- Hand captchas and bot checks to a person. Stop for the day rather than risk the account.

## Retries, timeouts and limits

- Never retry a refused login automatically: it locks accounts. Remember it, alert once, stop the queue that
  depends on it.
- A write that timed out is **unknown**. Look at the state on the other side before you send it again.
- Retry only what is safe to repeat. For anything else use an idempotency key, or check first. The same key
  with different content is an error, not a replay.
- Give every outside call a timeout, limited concurrency and one reused client per service. Threads share that client
  only if its documentation says it is safe. Long jobs must survive one dropped connection.
- Respect the wait the server asks for. On a daily quota, stop: short retries burn what is left.
- Separate refusals: "already done" closes the item, "missing input" returns it for fixing, "could not reach" retries.
- Stop a batch after several failures in a row. Give every batch a stop flag that is read before each item and
  survives a restart.

## Background jobs

- Claim work with a row in the database, a heartbeat and a stale-claim rule. A host that dies leaves "running"
  behind and blocks the next run.
- Allow one active run, enforced by a unique index or lock, not a check in the app. A second click returns the
  running job.
- Mark the job failed on any exception after claiming. Catch and log errors per loop pass, or one bad item
  silently ends the scheduler.
- Re-queue a crashed job only if it provably stopped before the irreversible step.
- Start a job after the database commit, not before: otherwise it runs before the row exists, or after a rollback.
  Give it ids, not objects.
- A job that notes its error and then returns normally counts as a success. Note it, then raise it again. A run that
  fetched 500 items and wrote none has failed too.
- Save each unit as it finishes, so a deploy resumes instead of restarting. Keep nothing in process memory
  that must outlive a deploy.
- Run schedulers and senders only where a role is set explicitly. A laptop on shared data will otherwise take
  production's work.
- Shut down in order: stop claiming, finish running work with its heartbeat, then stop logging. Make the
  host's grace period longer than that.
- A scheduled job has its own environment. Trigger one real run there before trusting it.
- Schedule in the business's time zone and test daylight-saving changes.
- Return at once from requests that start long work; show progress and stop double clicks.

## Syncs and backfills

More in `references/integrations.md`.

- Decide what a second run does to a row that is now changed, blocked or gone. Loads that only add and update
  leave it active for ever.
- An empty, failed or partial read of a source never empties your copy.

## Database and migrations

- State the order. Usually the migration goes first; otherwise the code must work without it, because old
  code, new code and open browser tabs run at once for a while.
- Put "only one of these" in a unique constraint, not in a check in the app.
- Show the SQL and the undo, and get a yes before applying.

## Speed

- Measure each step first. The usual causes are reads run one after another, a query per row, and a missing index.
- Batch reads and writes, and skip unchanged rows. Hold no transaction open during slow work.
- Watch the connection pool: parallel reads times users can empty it while the server is idle. Bound the wait,
  reuse connections, and check for session locks or settings before changing the pooling mode.
- Give every cache a size and age limit and a key with everything that changes the answer. Serve the old copy
  while refreshing. Never cache failures as answers, and never decide a send from a cache.
- Store computed results; a page never waits on a model or a slow upstream.
- Prove a faster version returns the same results on live data.

## Access, privacy and secrets

- Enforce every permission on the server. Hiding a button protects nothing, and old tabs still have it.
- Keep each rule in one function used by the API, workers and pages. Lists and actions use the same eligibility check.
- Fail closed for access, identity and sends. An empty allowlist means nobody. A fail-open choice is stated,
  agreed and logged.
- A development login is off by default and refuses to start anywhere but locally.
- Take the acting user from the session, never from the request body. Look the target up again.
- Webhooks: verify the secret, answer with an error when you could not save so the sender retries, and ignore repeats.
- Keep personal data and keys out of URLs, logs, error text, fixtures and commits. HTTP libraries log full
  URLs. Scan staged changes for real names and secrets.
- Block formulas in exported spreadsheets without breaking real values such as "+" phone numbers.

## Logging

- Log start, each meaningful step and the end result of every job, retry, sync and outside call, success
  included. Someone must be able to answer "which ones, how many, why" from the logs alone.
- One searchable line per event: ids, counts, seconds, stage and a reason code. Log every refusal, skip and
  swallowed error, with the provider's error code.
- Log whether the irreversible step happened.
- A failure gets its row too, in a table that exists before the work starts. An error column on rows that only success
  creates stays empty for ever.
- Store results people need later in a table. Logs and memory do not last.
- Logging code must never be able to break the work.
- Tell the user why nothing happened, in plain words, where they are looking.

## Tests

What to test and how is in the `code-quality` skill, `references/testing.md`. For server work the ones people forget:
- Fakes are built from real redacted payloads, including empty and repeated values. Never call the real service from a test.
- A skipped database test is not a pass, and a fake does not prove SQL. Run new queries once against a real database
  before release.
- Test limits "per group" with one group that fills them, page sizes at the boundary, and time with a clock you control.
- Prove a guard works by planting the fault it should catch.

## Deploying

The steps and hosts are in the `ship` skill. For a service that runs already:
- A push is not a deploy. Check the deployed version, health, a log line from the new path, and the error
  list. Check the service real users reach, not its twin.
- Check that no important job is running first; a deploy cuts it off.
- Release writes and risky features behind a switch, off by default, and turn on one at a time.
- Change settings one key at a time, on every service that needs them. Read back names, never values, and
  confirm the running process picked them up.
- When you move a service, move its scheduled jobs, settings and permissions too.
- The release note says what could break, the order of steps and how to undo them.
- "Built" is not "running": check that the code is called, the switch is on, and temporary test limits are
  back to normal.
- When an outside system is down, offer another route, tell the user, and let them choose.
