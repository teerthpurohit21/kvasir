---
name: ship
description: Load first, before looking at files, to get something online or keep it there, so deploy, host, publish, "put it online", "works locally but not online", a domain or DNS, environment variables, Docker, CI/CD, GitHub Actions, git branches and releases, Vercel, Netlify, Render, Railway, Fly, Cloudflare, a VPS, uptime and alerts, rollback, hosting costs, launching a product, or making a repository open source. Goes step by step, also for someone who has never done it.
---

# Ship

Going live is a series of small steps. Do them in order, one new thing at a time, and look at the real result after each.

## The rules that matter most

1. **Nothing goes public, costs money or replaces something live without the user's yes.** Say what will happen,
   what it costs and how to undo it.
2. **Know the way back before you go forward**, and have tried it once.
3. **Pushed is not live.** See that the deployment serves your commit, then find your change at the real address.
4. **Settings and secrets live at the host**, not in the code. Every place has its own.
5. **The server forgets.** Files written to its disk and things kept in memory disappear. Data goes in a database,
   files in storage.
6. **Going back restores the code, not the data.** Changed tables, sent mails and charges stay.
7. **Somebody must notice when it breaks**, before a user writes to you.
8. **Start with the simplest hosting that fits.** You can move later. Clusters and home-made servers are for
   problems you have, not for problems you might get.

## From your computer to a live site

For a first time, go through this with the user step by step. Say in one sentence what each step is for.

1. **It builds cleanly.** On your own machine, run the exact build and start commands that the host will run. The
   development mode hides errors.
2. **It starts from nothing.** Clone it into a new folder, follow the README. What was never committed is missing here.
3. **Settings are outside the code.** `.env.example` lists every name. The app stops at start with a clear message
   when one is missing.
4. **The code is on GitHub** (or similar), without `.env`, keys or databases. Check that before the first push.
5. **Choose the host** (table below). Read its free limits and its price, tell the user what will cost money, and
   set a spending limit or alert **now**.
6. **Create the live database,** if there is one, run the migrations there, and see whether it has backups.
7. **Connect the repository, enter the settings, deploy.** Test on the free address the host gives you. Wait for the
   final state and read the build log; "queued" and "building" are not done.
8. **Walk the main path on the live address**, on a phone too: sign up, do the one main task, sign out, reload a deep page.
9. **Go through the ten checks** in the `security` skill, `references/checklist.md`.
10. **Then the domain** and HTTPS (`references/domains-and-config.md`). Change the address in the app's settings,
    the sign-in service and webhooks as well, deploy again, and test sign-in again.
11. **Then the watch:** an outside check and error reports (`references/monitoring.md`). Break
    something on purpose once and see the alert arrive.
12. **Try the way back once**, while nobody depends on it.

## Where to host what

Choose by what the code **does**, not by its language.

| It | Put it on | Watch out for |
|---|---|---|
| Is only HTML, CSS and JavaScript after the build | Static hosting: Cloudflare Pages, Netlify, Vercel, GitHub Pages | An app with routes in the browser needs a rewrite to `/index.html`. GitHub Pages has none: copy it to `404.html` |
| Is a web framework with pages and API routes | Vercel, Netlify, Cloudflare, or a web service | Time limit per request, nothing stays in memory |
| Must keep running: a server with open connections, a bot, a worker | Render, Railway, Fly.io | A free plan may put it to sleep, and workers often cost money. On Fly.io look at the auto-stop setting |
| Runs on a schedule and ends | The host's cron job | UTC times, limits on the free plan |
| Is PHP or WordPress | Managed PHP or WordPress hosting | Updates of plugins |
| Stores records | A managed database (Supabase, Neon, the host's own) | Same region as the app |
| Stores files from people | Object storage (S3, R2, Supabase Storage) | Private by default |
| Needs a system program or an unusual language | A host that takes a Docker image | You maintain the image |

A rented server (VPS) looks cheapest, but its updates, firewall, restarts and backups are then your job. Details,
limits and costs: `references/hosting.md`.

## Every release after that

**Before**
- Checks are green on exactly this version. Nothing unrelated is in it.
- Data changes run first, in a form the old code can live with (`database` skill). Old code, new code and open
  browser tabs overlap.
- A route changes or goes: find who calls it, in every repository and in the request log, and move them first.
- Risky or unfinished parts sit behind a switch that is off, with a safe value in the code for when the switch cannot be read.
- No important job is running that a restart would cut.
- Write the way back in one line: the button or command, and what it does not undo.

**During**
- First on a preview or test address, then live. Release the build you tested, not a new one.
- Check the account, team and project your tool points at. A wrong link replaces someone else's site.
- Wait for the host's final word. An accepted command is not a finished deploy.

**After**
- Look for the change itself: `curl -s https://<address> | grep "<new text>"`. A 200 can be an old copy or a parking
  page. If the page is drawn in the browser, the text is not in that answer: look in a browser.
- Do one real task. Read errors and response times for the next hour and compare with before.
- Worse than before? Go back first, then look for the cause.
- Later: remove the switch and the old path.

If a purchase or a new resource ran into a timeout, look whether it exists before you try again, or you pay twice.

## It works here but not there

Find the stage first: build, start, health check, or running. Read **that** log. The usual causes, most frequent first:

1. A setting is missing online, or was added after the last build. Settings that end up in the browser need a new build.
2. The app listens on `localhost`. It must listen on `0.0.0.0` and on the port in `PORT`.
3. A package is listed for development only, the lock file is missing or old, or two requirements files disagree.
4. Another language version than yours. Pin it.
5. `Button.tsx` and `button.tsx` are the same file on your machine and two different ones on Linux.
6. The wrong folder or build command in a repository with several projects.
7. The database refuses: wrong address, no pooling, not allowed from there, migrations not run.
8. Out of memory (exit code 137) or over the time limit (504). Too large a body gives 413.

If the same kind of error comes back, check all of that kind at once instead of one per deploy.

## When to open what

| You need | Open |
|---|---|
| Limits, costs, databases, cron, queues, caching, moving hosts, your own or a home server | `references/hosting.md` |
| Docker, Compose, or the question whether you need Kubernetes | `references/containers.md` |
| Git habits, pull request checks, automatic deploys, versions | `references/ci-cd.md` |
| A domain, DNS, HTTPS, mail records, environment variables | `references/domains-and-config.md` |
| To notice trouble, logs, alerts, speed, the first hour of an outage | `references/monitoring.md` |
| To launch, or to make a repository open source | `references/launch.md` |
| To be sure it is safe | the `security` skill |
| To know why something is broken | the `debug` skill |
