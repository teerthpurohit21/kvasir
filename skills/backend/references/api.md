# API design

The project's existing conventions beat this file. Write the request, response and errors before the code.

## One endpoint, one job

House rule. To change one thing you touch one endpoint, and nothing else can break by it.

- An endpoint changes one thing and takes only what that needs: an id in the path and one or two fields. Settings are
  `PUT /settings/currency` and `PUT /settings/name`, not one `PUT /settings` with everything. There, an old browser tab
  that saves the name also writes back last week's currency.
- An input that switches what it does (`mode`, `type`, a true or false) is two endpoints.
- Each has its own input type, also when two look alike today. A shared one ties them together, and a field added for the
  one appears in the other. Unknown fields are refused.
- It checks the input, calls one function and answers. No endpoint calls another. What two of them need is one function below.
- What must happen together or not at all is one thing: a transfer is one endpoint, not one for each side.
- A screen that saves several things sends several requests and says which of them worked.
- Test for each: it does its thing, and everything else reads the same before and after.
- For what people may regret, every change returns a `change_id`, and one `POST /changes/{id}/undo` takes back any of them.
- An undo looks first whether something it would put back was changed since, and then answers 409 and says what. Otherwise
  it wipes out newer work.
- No endpoint takes away what a person chose through another one. Saving a category does not end a pair they made by hand.
- A list with filters is still one job. Flags that add other data to the answer are not.

## Resources

- Plural nouns, ids in the path: `GET /v1/orders/{id}`. Nest one level at most.
- An action that is not create, read, update or delete gets its own `POST /orders/{id}/cancel`.
- `GET` never changes anything. `PUT` replaces one thing, `PATCH` changes only the fields sent; say what `null` means.
- Return ids as strings, times as ISO 8601 with a zone, money as whole minor units with a currency.
- Return an object, never a bare array, so fields can be added.
- Accept a fixed list of input fields. Never copy the request body into a record.
- Return ids over 9 quadrillion (2^53) as text, or JavaScript changes the last digits without an error.
- Two people can edit one record: send the version you read with the write, and answer 409 when it moved.
- The page's types are generated from the server's schema (OpenAPI), and the project's check fails when they are out of
  date. Two sides built by two people or agents: write and change that contract first.

## Errors

One shape everywhere:

```json
{"error": {"code": "seat_taken", "message": "That seat was just booked.", "request_id": "r_81c",
           "details": [{"field": "seat", "problem": "taken"}]}}
```

- Clients branch on `code`, people read `message`. No stack traces, SQL, internal names or a library's own English ("Input
  should be a valid integer"). Log where it failed, and say it in your words.
- "Nothing was saved" is written only where the code knows it.
- 400 malformed, 422 invalid values, 401 not signed in, 403 not allowed, 404 missing, 409 state conflict,
  429 too many (with `Retry-After`), 500 our bug, 503 try later.
- Never send 200 with an error inside.
- For a record the caller may not know exists, answer 404, not 403.

## Pagination

- Every list is paged from the first version, with a default and a maximum `limit` (50 and 200).
- Use an opaque cursor over a unique order such as `(created_at, id)`. Return `items` and `next_cursor`.
- Offset paging is for small admin tables only: it slows with depth and skips rows when data changes.
- A total count is a separate, optional query. It can cost more than the page.

## Idempotency keys

Needed for any `POST` that creates, charges or sends.

- The client makes one key per intended action and reuses it on every retry.
- Store it with a unique constraint on (caller, key), with a hash of the request and the response.
- Claim the key before doing the work. A repeat returns the stored response; a repeat while the first is
  still running gets 409; a different request under the same key gets 422.
- Keep keys longer than any client will retry, at least 24 hours.

## Versioning

- Add, do not change. New optional fields and new endpoints need no new version.
- Breaking: removing or renaming a field, changing a type or meaning, making input required, tightening
  validation, adding an enum value clients switch on.
- Version in the path (`/v1`). Before removing one, log who still calls it and announce a date.
- Shipping with your own web app is not safe by itself: old tabs call the old shape.

## Which style

| Style | Use when | Costs |
|---|---|---|
| REST with JSON | default: browsers, third parties, caching | several calls for one screen |
| gRPC | service to service, strict contracts, streaming | needs a browser proxy, harder to inspect |
| GraphQL | clients need different shapes of data | cost limits, N+1, field permissions, caching |

## Live updates and slow work

| Way | Use when | Costs |
|---|---|---|
| Polling | updates every few seconds or slower; the default | wasted requests |
| SSE | the server pushes: progress, token streams, feeds | one direction, open connections, proxy buffering |
| WebSocket | both sides send often: chat, shared editing | you handle reconnect, auth and routing |

- Poll for changes (`updated_since` or a version), stop while the tab is hidden, back off when idle.
- With SSE or WebSocket, a reconnect must be able to fetch what it missed.
- Work longer than a few seconds: answer `202` with a job id and a status URL.

## Webhooks

Receiving (secret check and repeats are under "Access, privacy and secrets" in `SKILL.md`):

- Verify the signature over the raw bytes, before parsing, with a constant-time compare.
- Reject old timestamps (over 5 minutes). Save the event, answer 2xx, then process in a job.
- Events arrive twice and out of order. Dedupe on event id; for current state, fetch the record.

Sending:

- Sign timestamp and body with a per-receiver secret. Give every event a stable id.
- Retry with backoff for about a day, then park it and allow a manual resend.
- Treat the receiver's URL as hostile: HTTPS only, block private addresses, no redirects, short timeout.

## Auth at the edge

- Authenticate every route by default; list the public ones on purpose.
- Browsers: session cookie with `HttpOnly`, `Secure`, `SameSite`, plus CSRF protection on writes.
- Machines: API keys, stored hashed, shown once, scoped, with a visible prefix, rotatable without downtime.
- Tokens: check signature, a fixed algorithm, issuer, audience and expiry. Keep them short-lived.
- Check access to the particular record, not only the route.
- Set a body size limit and a rate limit, tighter on login and reset. CORS is not access control.
