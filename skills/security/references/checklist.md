# Before it goes live

Try each line and write down what you saw. "Looks fine" is not a result. Mark what does not apply, and why.

## The ten that matter most

1. **No secrets** in the code, the git history or what the browser downloads.
   `gitleaks git .` for the history; search the built files for the first letters of your keys.
2. **Two accounts:** A cannot read, change or delete anything of B, on every kind of record, and cannot make itself
   admin or change a price.
3. **Signed out:** every private page and route refuses. Test the routes, not only the pages.
4. **Database rules:** every table, view and function that the browser can reach has access rules, tried as each kind of
   user, also after a migration rebuilt it.
5. **Debug is off and HTTPS is on.** An error shows no code, no path and no SQL. `http://` redirects, and cookies are `Secure`.
6. **Text from people stays text.** It never becomes SQL, a command or HTML. Put `<b>x</b>` and `O'Brien` in every
   field: both come back exactly as typed.
7. **Limits** on sign-in, sign-up, reset, forms, uploads, and everything that costs you money.
8. **Uploads** are private, limited in size and type, and cannot run.
9. **Webhooks** refuse a wrong signature and ignore a repeat.
10. **Up to date, with a way back:** the framework and packages have their latest security fixes, backups run, one
    was restored, and somebody gets an alert when it breaks.

## From the outside, on your own site

- Ask for `/.env`, `/.git/config`, `/.git/HEAD`, `/.npmrc`, and the `.map` files of your scripts. Each must be
  missing. If you get 200, look at the content: it may only be your normal page.
- Send a request with `Origin: https://not-mine.invalid`. If the answer repeats that address together with
  `Access-Control-Allow-Credentials: true`, any site can act as your visitors. Name the allowed addresses instead.
- `curl -sI https://<your site>` and look for:
  - `Strict-Transport-Security: max-age=31536000` (a year. Start with `3600`, one hour: browsers remember it and you
    cannot take it back. Add `includeSubDomains` only when every subdomain has HTTPS)
  - `X-Content-Type-Options: nosniff`
  - `Content-Security-Policy` with at least `frame-ancestors 'none'` or your own address
- **Content-Security-Policy** limits which scripts may run. Begin with `Content-Security-Policy-Report-Only` and
  `default-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`, repair what it reports, then
  switch it on. Avoid `unsafe-inline` for scripts. Random one-time codes (nonces) can switch off page caching in some
  frameworks. A new outside address that the browser calls goes in with the same change, and is tried with the live
  headers.
- Scripts of others (chat, analytics, ads) can read everything on a page. Keep them off sign-in and payment pages.

## Limits

- A counter in memory counts each copy of your app separately. With several copies or serverless functions it
  belongs in a shared store or at the edge.
- Count per account when signed in, per address otherwise. For sign-in, resets and codes count both per address and per
  account that is being tried: many addresses can attack one account. A new code brings no new tries, and using them up
  does not end the wait. `X-Forwarded-For` can be faked: trust it only from your own proxy.
- A bot check (Turnstile, reCAPTCHA and similar) helps on sign-up, sign-in and paid actions. It adds to limits and does not
  replace them.
- New blocking rule: only log for a day, read what it would have hit, then block.

## Smaller doors

- Links in mails use your configured address, not the `Host` header of the request.
- Sign-in through others (OAuth): exact return addresses, PKCE, `state`. Check signature, issuer, audience and
  expiry of the token.
- Tokens you hand out: a random value, shown once, stored hashed, with an end date and a way to cancel.
- Temporary files with private content: a random name, readable only by the owner, deleted afterwards.
- A pattern such as `(a+)+` on text from outside can hang the server. Limit the length first.
- Spreadsheet exports: a cell starting with `=`, `+`, `-` or `@` can run as a formula. Make it text.
- Archives from outside: limit the unpacked size and refuse paths and links that leave the folder.
- Old accounts, test users, unused keys and forgotten previews: remove them.

## Your own machine and agents

- No keys in agent rules, MCP settings or shell history. No "allow every command" rule.
- Look at an unknown repository's agent settings (hooks, MCP servers) as text before you open it with an agent. They may run
  things.
- A hook that puts a file name into a shell line can be tricked by a strange file name.
- A rule in a prompt or a skill blocks nothing. Permissions, hooks, sandboxes and database grants do.

## Afterwards

- Switch on alerts for vulnerable packages and for leaked keys at your code host. Patch the framework soon after a security
  release.
- A `SECURITY.md` or `/.well-known/security.txt` says how to report a hole privately.
- Repeat the ten when you add a door: a new form, role, upload, integration or agent.
