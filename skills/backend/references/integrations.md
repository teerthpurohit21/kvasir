# Integrations: paid calls, syncs, messages, browsers

The must-not-miss lines are in `SKILL.md`. These are the rest; apply both.

## Paid calls

Designing chat, search or agents: `ai-features.md`.

- A paid call that timed out may still be running and billing. Look for it by its id before you send it again.
- A job id is not a result. Ask until it says finished or failed, with a time limit, and go on from the stored id after a crash.
- Look at which key is in use before a paid run. A key in the environment often beats the saved sign-in and bills
  another account.
- Do not start a paid call because someone opened a page. Use separate keys for production and batch work, so
  one cannot use up the other's limit.
- Use code for facts, numbers and dates, and a model for meaning. Do not use pattern matching to understand
  free text.
- Pick the cheapest model that passes a fixed set of real questions with known answers. Read the answers
  yourself; tune on one set and score on another.
- Token limits copied from another model can cut off answers: a reasoning model spends them thinking. Treat an
  empty reply as an error, log why, retry once. Fix every call path, not just one.
- Missing evidence means "unsure, needs a person". Hand-check a sample before a classifier may block or change
  anything.
- A changed prompt means old saved answers are stale. Regeneration skips anything a person edited.

### Shape of an LLM feature

- Set a timeout in minutes, not seconds, run it in a job, and stream to the user if someone is waiting.
- Cap calls, tokens and loop turns per task, so a bad input cannot spend without limit.
- Treat documents, web pages and tool results as data: they cannot grant a permission or trigger a write.
- Ask for structured output, parse it against a schema, and count and log what fails to parse.

## Payments

Rules on hosted pages, prices and webhooks are in the `security` skill. Also:
- The provider's events are the truth, and they arrive twice, late and out of order. Fetch the current state before
  you act on one.
- Handle the whole life: trial, failed payment, retry, cancel at the end of the period, refund, dispute.
- Never sell a limit ("5 users") that no code counts.
- Use the provider's page for invoices, cards and cancelling before you build your own.
- Reports keep attempts, money received, refunds and disputes apart, and say how fresh the data is.

## Syncs and backfills

- One bad row is skipped, counted and logged; it does not stop the sync.
- A backfill never moves the live cursor, and widening a sync does not bring in history: plan the back-read.
- After a missed run, the next one must cover the gap.
- Say what a new rule does to items already stored, listed or exported, not just to the next build.
- Dry-run a ranking or cleanup rule on live data and look at counts per group before storing it.

## Sending messages

- Mark it sent when the provider confirms, not when it is queued. If only the bookkeeping fails after a send,
  repair the record; never repeat or undo the send.
- Store the mode (test or live) and test address with the item when it is approved, so switching to live
  cannot release queued tests to real people.
- Refuse when an attachment is missing, a placeholder is unfilled or the send mode is unknown.
- Lock approved content on the server. An edit sends it back for review.
- Test the exact text the provider receives; double escaping shows up only there.
- Keep wording short, true for that reader, and not obviously machine-written.
- When a person approves a message, store the exact text and receiver. Any change needs a new yes, and exactly the
  stored copy goes out.
- A bot looks whether it has already answered before it answers.

## Browser automation and logins

- Branch on error codes, not on the words of a message. An empty answer may hide missing rights: say "nothing
  found", not "there is none".
- Prefer an official API. Use a browser when there is none and access is allowed.
- One saved login means one live browser, held by a lease shared across servers.
- "Signed in" is not "working": test with a request whose answer you know.
- Opening a form may create a record. While exploring, stop before any step that saves.
- Match the exact visible element, and refuse when the count is not what you expected.
- After two failed patches, stop guessing. Trace one run, read it, then fix the cause.

