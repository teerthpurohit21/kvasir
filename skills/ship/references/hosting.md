# Hosting: limits, costs and moving

Limits and prices change often. The numbers here show the kind of limit to look for. Check the host's current page
before you rely on one.

## What disappears

- **Disk.** On most app hosts and on all serverless functions the files are gone after a deploy or a restart. A
  SQLite file or an `uploads/` folder will be lost. An attached disk solves it and brings limits: often one copy of
  the app only, a short outage at each deploy, and no access during the build.
- **Memory.** Sessions, counters, caches, rooms and timers differ between copies and vanish with them. Keep them in
  a database or Redis.
- **Work after the answer.** Serverless may stop the moment the response is sent. Use the platform's hook
  (`waitUntil`, `after`) or a queue.

## Serverless functions

- Time: often 10 to 300 seconds. Vercel: 300 seconds by default, which is also the most on the free plan.
- Size of request and answer: around 4.5 MB on Vercel. Send files straight from the browser to storage with a signed link.
- Open connections to a database run out quickly. Use the **pooled** address for the app and the direct one for migrations.
- Long silence gets cut on the way. Stream progress, or answer with a job id and let the page ask.
- WebSockets end at the time limit. Reconnect with growing waits, and fetch what was missed.

## Which tool for which work

| The work | Use |
|---|---|
| Fits in the time limit | Do it in the request |
| Slower, or "send and forget" | A queue with a worker |
| Many steps, waits, approvals, must survive a deploy | A workflow tool, or a job table |
| Pulls work for ever | An always-on worker |
| At a certain time | Cron |

Do not let functions call each other in a chain, and do not use `setInterval` for schedules.

**Cron:** times are usually UTC. Runs can overlap, repeat or be skipped, and a failed run is often not tried again.
Free plans may allow only one run a day. An address that cron calls checks a secret, and refuses when the secret is
not set. When you move a schedule, remove the old one in the same step, or the job runs twice. A schedule runs the code
where it is kept (GitHub Actions: only the default branch), so merge or redeploy there too, and not during a run.

**Queues:** messages expire after hours or days. A queue in Redis needs `noeviction`; with a cache setting it drops
jobs silently. Alert on the age of the oldest message.

## Databases online

- Same region as the app, and the private address between them. Region, name and main version often cannot be changed later.
- Look whether backups exist: free plans often have none, and then you export on a schedule. Try one restore into a
  spare database. Backups may be deleted together with the database: export first.
- Free databases may sleep or be deleted after a while without use.
- Previews get their own database or fake data, never the live one.

## Caching

| What | Header |
|---|---|
| Files with a hash in the name | `public, max-age=31536000, immutable` |
| Pages for everyone | `public, max-age=0, s-maxage=60, stale-while-revalidate=600, stale-if-error=86400` |
| Anything personal | `private, no-store` |

- `stale-if-error` keeps the old page up while your server fails, on hosts that know it (Vercel, Cloudflare).
- The edge stores one copy for each key. Let only the query values into it that change the answer, in a fixed order, and
  never `Vary` on `User-Agent` or `Cookie`. Purge by address or tag, in steps, or everyone hits your server at once.
- Keep old script files for a while after a deploy, since open tabs still ask for them. One fails to load? Show a bar
  ("New version, reload") and leave the reload to the person, who may be typing. Vite reports it as
  `vite:preloadError`. See once that your handler is really called.
- See what happens: `curl -sI <address>` shows `cache-control`, `age` and the host's cache header. A `set-cookie` usually stops
  shared caching.

## Costs that surprise people

Images and video traffic, image resizing, always-on workers, open connections, logs and metrics per request,
forgotten previews and test databases, AI calls without a limit, a domain's price in the second year.

- On the first day: a spending alert, and a hard limit if there is one, at the host and at every paid API. Know what
  happens at the limit: usually the site pauses.
- Free plans: some forbid commercial use, sleep when idle (first visit slow), or allow one cron run a day.
- For each scheduled job that costs money, log what it cost and what it produced. No product, no job.

## Settings as code

One app can be clicked together: write down what was clicked. With several services or environments use the host's
file, Terraform or OpenTofu.

- Look at the plan first, and read every "destroy" and "replace". Apply exactly that plan, after a yes. An agent
  never applies alone.
- The state file holds passwords in plain text: keep it remote, encrypted and locked, never in git.
- Renaming or emptying an entry can delete the real thing. Protect databases against deletion.

## Moving to another host

1. Build the new one beside the old one. Copy setting **names**, fill in values fresh, leave out host-specific ones.
2. Move a copy of the data and test everything on the new address.
3. Lower the DNS time (TTL) a day before. Stop writes or sync the last changes. Switch the DNS.
4. Move cron jobs, webhooks and mail records too. Watch both for a few days, then switch the old one off.

## Your own server

- Sign in with a key, not a password. Firewall: only 22, 80 and 443 open. Automatic security updates. Not everything as root.
- A reverse proxy that handles HTTPS by itself (Caddy, or nginx with certbot). The app restarts by itself (systemd,
  or Compose with `restart: unless-stopped`).
- Backups go to another place. Alert before the disk is full, and limit log size.
- A daily job on a computer that sleeps: a systemd timer with `Persistent=true` catches up, plain cron does not.
  Cron does not know your shell settings, so use full paths and the right user.

## A server at home

- Router, storage box, database, SSH and admin pages never face the internet. Come in through a VPN (WireGuard, Tailscale).
- Some providers share one address between customers (CGNAT). Then port forwarding cannot work; use Tailscale or a tunnel.
- Give the server a fixed address through a DHCP reservation. Names under `home.arpa`, not `.local`.
- Before you touch DNS, DHCP or the firewall: write down the current settings, keep a second way in, try one device
  first, and know the way back.
