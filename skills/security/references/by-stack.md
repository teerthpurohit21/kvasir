# By framework and platform

Names and defaults change. Check the documentation of the installed version before you rely on a setting.

## Next.js

- Every Server Action and route handler is a public address. Check session, permission and input **inside** each one.
- The request file is `proxy.ts` from version 16 (`middleware.ts` before). Use it for redirects, never as the only lock.
- Pass client components only the fields they show. The whole record travels to the browser, also what you do not draw.
- Put `import "server-only"` in files with secrets or database code. `NEXT_PUBLIC_` is public for ever once it is built.
- Never cache a page that belongs to one person in a shared cache.
- Preview addresses are often open to everyone. Protect them, and do not connect them to the live database.

## React, Vue, Svelte and other browser apps

- No secret in the bundle, also not "only for now". Call your own server, which holds the key.
- `dangerouslySetInnerHTML`, `v-html`, `{@html}`: only sanitized text (DOMPurify). Check links for `javascript:`.
- In Vite, everything starting with `VITE_` is public. `loadEnv` with an empty prefix loads the secret ones too.

## Express, Fastify, Hono and other Node servers

- A schema for every body, query and parameter. A limit on body size. `helmet` or the same headers by hand.
- `trust proxy` is the real number of proxies, not `true`. Limits count in a shared store.
- Send your own error text, never `err.stack`.
- CORS: a list of your own addresses. Do not reflect whatever comes in.
- Do not merge outside JSON into your objects (`__proto__`).

## Django

- `DEBUG = False`, real `ALLOWED_HOSTS`, `SECURE_SSL_REDIRECT`, `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE`. Then
  `manage.py check --deploy`.
- Behind a host's proxy, `SECURE_SSL_REDIRECT` redirects for ever until `SECURE_PROXY_SSL_HEADER` is set. Set that
  one only if the proxy always writes the header itself.
- `csrf_exempt` only for webhooks that check a signature.
- REST framework: default permission `IsAuthenticated`. Object permissions do **not** filter lists: filter the
  queryset by owner.
- Change the address of the admin page, and protect it with a second factor.

## Flask and FastAPI

- Flask: never `debug=True` online, because the debugger runs code. Forms with cookies need CSRF protection. A
  strong `SECRET_KEY`.
- FastAPI: put the sign-in check on the router, so that no function is forgotten, with login on an open router of
  its own. Whether the record is theirs is still checked in each function. Separate models for input and output, so
  that extra fields cannot be set or leak out. For a private API set `openapi_url=None`, which closes `/docs` as
  well.
- **One owner and no other accounts,** as in a first small app: one long password in `.env`, compared with
  `hmac.compare_digest`; after it a random token (`secrets.token_urlsafe(32)`) in an `HttpOnly`, `Secure`, `SameSite=Lax`
  cookie, only its hash in the database, with an end date; a limit on tries. The app refuses to start without the password. From
  the second person on, use a service or a framework with login.

## Rails

- `force_ssl`, `config.hosts`, `filter_parameters`. `authenticate_by` for sign-in, `reset_session` after it.
- `params.expect` or `permit` with a named list, never `permit!`. Load records through the user: `current_user.orders.find(id)`.
- `order`, `pluck` and `where` with a joined string take raw SQL. `html_safe` and `raw` print raw HTML.
- `brakeman` and `bundle-audit` in CI. The master key is not committed.

## Laravel

- `APP_DEBUG=false`, `APP_KEY` set, the web server points at `public/` only.
- Policies for each record, `$request->validated()`, a named `$fillable`, `{{ }}` instead of `{!! !!}`, `@csrf`,
  `throttle` on sign-in.
- Private files on a private disk with links that expire.

## Spring

- `@EnableMethodSecurity`, and `@PreAuthorize` rules that include ownership. `@Valid` on bodies. Named parameters in queries.
- BCrypt or Argon2 for passwords. No secrets in `application.yml`. Actuator addresses are not public.
- Switch CSRF off only when the browser never sends the login by itself (a token in the `Authorization` header).

## Supabase

- **Row-level security on every table** in an exposed schema. Without it, everyone with the public key can read it.
- A policy names the person: `(select auth.uid()) = user_id`. `to authenticated` alone lets every signed-in user see everything.
- Updates need a select policy as well (without one they change 0 rows, with no error). Policies guard rows, not
  columns: a person could still set `is_admin` or `balance` on their own row. So `revoke insert, update` on the
  table first, then grant them on named columns. A column grant does nothing while the grant on the whole table
  exists.
- Never decide by `user_metadata`: people can change it. Use `app_metadata`, or a table that people cannot write to.
- A view skips the row rules of its tables. Create it `with (security_invoker = true)`. A materialized view can have
  none: revoke `select` on it from `public`, `anon` and `authenticated`.
- A `security definer` function in `public` is an open address. Move it to a private schema, set `search_path`, check the user
  inside.
- The service or secret key skips all rules: server only.
- Storage has its own policies. Replacing a file needs insert, select and update.
- On the server, check the user with a call that verifies the token. The stored session alone can be faked.
- A signed-out or removed user may keep a valid token until it expires. Keep the lifetime short where that matters.
- Run the built-in security advisor after every change to tables, views or functions.

## Firebase

- The config in the app is public by design. **Security Rules are the lock**, for the database and for storage.
- Never leave test mode on: `if true`, or `if request.time < ...`, which is open to all until that date and then
  refuses everyone. Write rules per collection and owner, and check the shape of what is written. Test them in the
  emulator. Add App Check. Set a budget alert.

## Phone apps

- Anyone can unpack the app. No secrets in it; paid services are called through your server.
- Tokens go in the Keychain or Keystore (`expo-secure-store`, `flutter_secure_storage`), not in AsyncStorage or preferences.
- Links that open the app are input from strangers. Check them before acting.
- Sign-in through the system browser with PKCE, not in an embedded web view.
- The server checks every permission. A changed app can send anything.

## GitHub Actions and other CI

- `permissions: contents: read` by default, more only for the job that needs it.
- Pin actions of others to a full commit hash.
- No secrets for code from forks. Be very careful with `pull_request_target`: it runs with your secrets.
- Do not put a title, branch name or comment straight into a `run:` line. Pass it as an environment variable.
- Short-lived sign-in (OIDC) to the cloud instead of stored keys. A person's yes before production.

## A program on your own computer with a page

- "Only on localhost" is not a lock. Every website open in the same browser can send requests to it. Answer only when `Host` is one
  of your own names, and refuse a change whose `Origin` is another page. Listen on `127.0.0.1`, not on `0.0.0.0`.
- Reachable from other devices? Then it needs a password, also at home.

## MCP servers and agent tools

- Pin the version (`package@1.2.3`), never `latest`. `npx -y name` runs whatever has that name today.
- Local tools listen on `127.0.0.1` only. Check which program answers on that port.
- Describe the limits of each tool, check them in code, and return no secrets: the model reads everything a tool returns.
- Test it: feed the agent a page that tells it to read a secret. It must refuse and report it.
