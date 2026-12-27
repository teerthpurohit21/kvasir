# Integrations: reading, writing, paying, sending, browsers

The must-not-miss lines are in `SKILL.md`. These are the rest; apply both.

## Reading from an outside service

- **Names come from real replies.** Save a few dozen raw ones, an empty and a "not found" among them, and count which
  keys they hold before you write the parser. Documentation and memory offer names the service does not send.
- **N came in and none was kept: that is an error.** So is a field that is null on every item. Neither is "no results".
- **Ask something whose answer you know.** Read an account or record with known contents and compare counts. A wrong
  account id, an unknown filter or a new version answers with nothing, nulls or everything, without an error.
- Filter the answer again in your own code. Many services ignore filters and parameters they do not know.
- **Every list has a cap, also an unwritten one.** Read until there is no next page, up to a maximum, and stop when the
  cursor does not move. An empty page short of the reported total is tried again; still short, the run has failed. Log
  every cap you reach, and split a search that goes over it.
- **One function unwraps the answer** and raises on a wrapper it does not know. An empty object as a fallback turns a
  renamed key into "no data". It also converts or refuses odd values: a key can be there and hold null, an object where
  text belongs, or a number as text, and a default for missing keys does not catch a null.
- A field means what its records prove. Look at rows on both sides of a flag before you build on its name.
- **Watch how full each field is,** per source, on new rows. One that stops arriving changes no row count.
- Outside ids can change when an item is edited, posted again or its account reconnected. Keep a key of your own, with
  the outside ids as its history. "Deleted" can mean merged: follow the pointer or look the record up again.

## Writing to an outside service

- **Mirror the target's rules in one file** for form and server: required fields, allowed values, lengths, characters.
- Leave a field out when you have nothing to say. Sent empty, it often deletes what was there.
- Unknown fields are often accepted and dropped. After the first write read the record back and tick off every value.
- Read the counts in the answer and look at one result as its receiver sees it. Success can hide a closed target.
- **A create that failed may have left half of it.** Look for it by a marker of your own before you try again. To
  replace something, confirm the new one first, then close the old one.
- An idempotency key names one attempt. A new wish on the same day needs a new key, or you get the old, closed answer.

## Limits and client libraries

- **Write down for each limit what it counts (calls, rows, tokens), for whom (key, account, address, whole company) and
  over which time.** Multiply by rows per call and runs per day before you set a schedule, and stop in your own code
  before the service does.
- Before you wait, retry or switch, find out who refused (service, gateway, your own proxy). Go by code, not by wording.
- 401 or 402 can also mean "out of credits". Read the body: no credits pauses that supplier, a bad key stops the run.
- Look at what is left before **every** paid call, also before the second one in a chain.
- **A client library brings its own retries and time limits,** some without end and without a log line. Look up its
  defaults, set both, give the whole call one time budget and log each retry.
- Pin its exact version, and test an update under real load: it can change how threads share connections.

## Accounts, keys and signed-in sessions

- **Several accounts or keys: one function picks.** It also notices a dead one, leaves it out until it proves itself,
  and gives its work to the next. "Most budget left" is often the dead one: it never spends.
- **One signed-in session lives in one process on one machine,** held by a lease shared across servers. A laptop with
  the same login, copied cookies, or the old and new server side by side during a deploy get it signed out.
- "Signed in" is not "working": test with a request whose answer you know. Do it from the machine that will run the job,
  before you build around a site or login: what lets your laptop in may refuse a server.

## Paid calls

Designing chat, search, extraction or agents: `ai-features.md`.

- A paid call that timed out may still be running and billing. Look for it by its id before you send it again.
- A job id is not a result. Ask until it says finished or failed, with a time limit, and go on from the stored id after a crash.
- Look at which key is in use before a paid run. A key in the environment often beats the saved sign-in and bills
  another account.
- Do not start a paid call because someone opened a page. Use separate keys for production and batch work, so
  one cannot use up the other's limit.

## Payments

Rules on hosted pages, prices and webhooks are in the `security` skill. Also:
- The provider's events are the truth, and they arrive twice, late and out of order. Fetch the current state before
  you act on one.
- Handle the whole life: trial, failed payment, retry, cancel at the end of the period, refund, dispute.
- Never sell a limit ("5 users") that no code counts.
- Use the provider's page for invoices, cards and cancelling before you build your own.
- Reports keep attempts, money received, refunds and disputes apart, and say how fresh the data is.

## Syncs and backfills

- A backfill never moves the live cursor, and widening a sync does not bring in history: plan the back-read.
- After a missed run, the next one must cover the gap.
- Say what a new rule does to items already stored, listed or exported, not just to the next build.
- Dry-run a ranking or cleanup rule on live data and look at counts per group before storing it.

## Sending messages

- **Before any bulk action write "N messages to M recipients from K senders" and wait for the yes.** Neither a vague yes
  nor a tool's default number covers it.
- Test with one real message: whom the receiver sees as sender, where the copy is kept, who is recorded as its owner.
  Look at the exact text the provider receives; double escaping shows up only there.
- Mark it sent when the provider confirms, not when it is queued.
- Store the mode (test or live) and test address with the item when it is approved, so switching to live
  cannot release queued tests to real people.
- Refuse when an attachment is missing, a placeholder is unfilled or the send mode is unknown.
- What a person approved is stored on the server, text and receiver. Exactly that goes out; an edit needs a new yes.
- **Internal notes never reach outgoing text.** Names, remarks and free fields of a customer record are written for
  colleagues. One function builds outgoing text from an allow list of fields, tested on the worst real values.
- **An automatic reply or a bounce is not a reply.** Take them out, by the provider's flag and checked on real samples,
  before you count, stop a follow-up or read an intention. A real reply can also arrive in a new thread.
- Drop a malformed address or number. A repaired one can belong to a stranger.
- Keep wording short, true for that reader, and not obviously machine-written.
- A bot looks whether it has already answered before it answers.

## Browser automation

- Prefer an official API. Use a browser when there is none and access is allowed.
- Opening a form may create a record. While exploring, stop before any step that saves.
- Match the exact visible element, and refuse when the count is not what you expected.
- **A wait names every way it can end** (result, sign-in page, error) and returns on the first. When time runs out, save
  what the page showed.
