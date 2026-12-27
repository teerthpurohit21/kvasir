# Domains, mail and settings

## Three separate things

- The **registrar**: where you rent the name.
- **DNS**: the records that say where the name leads.
- The **host**: what answers there.

They can be three companies. Connecting a domain to a host needs no transfer.

## Connect a domain

1. Test the site on the host's free address first.
2. Add the domain **at the host**. It shows you the exact records. Do not use an address from a tutorial.
3. Enter them at your DNS provider. `www` and other subdomains usually get a `CNAME`. The bare name cannot have one:
   use the `A` record, or `ALIAS`/`ANAME` if offered.
4. Choose `www` or the bare name, and redirect the other.
5. Wait and look: `dig +short example.com` and `dig +short www.example.com`. Minutes, sometimes hours.
6. HTTPS comes by itself after that. If it does not: an old `AAAA` record that leads elsewhere, a `CAA` record that
   does not name the certificate company, or a proxy at the DNS provider.

**Before you change anything that exists,** save all current records. Keep `MX` and `TXT`, or mail stops. Changing
the *nameservers* moves everything, so copy every record first. For a planned move, lower the TTL to 60 seconds a
day before, and raise it afterwards. As a way out of an outage DNS takes minutes: for seconds, keep one fixed address
in front (a proxy, a load balancer) and switch behind it.

Switch on automatic renewal and a second factor at the registrar. Whoever has the domain has everything.

## Mail from your app

- Do not send from your own server. Use a mail service.
- Set **SPF, DKIM and DMARC** as the service tells you. Without them the mail lands in spam or nowhere.
- One SPF record per name. A second service is added to the existing one.
- Send newsletters from another subdomain than password mails.
- Everywhere but production, mail goes to a catch-all test inbox, never to real people.

## Settings and secrets

- `.env.example` in git with every name, a comment and no value. The real values: a file outside git for your
  machine, the host's settings for the rest, a password manager as the original. Hosts may never show a secret
  again.
- Check them at start, all at once, and name what is missing; no guessed host, account or id as a fallback. Turn text
  into numbers and booleans on purpose: `"false"` counts as true.
- **When is it read?** At build time (all public `NEXT_PUBLIC_`, `VITE_` names, and often more) or at run time. A
  change at build time needs a new build; any change needs a restart or a new deploy.
- Separate values for your machine, previews and production. A preview must be unable to change live data, send mail or charge.
- Some tools **replace** the whole set instead of changing one, and a deploy file in the repository (`render.yaml`) can
  overwrite at the next push what was changed in the dashboard. Find out before you use one.
- Compare by name, never print values. `KEY=` with nothing behind it is worse than no line: it hides what is missing.
- Enter a secret at a prompt or from a file, not as part of a command: the shell remembers. Make random ones with
  `openssl rand -base64 32`.
- Never copy a live key into your local file. Make a second one with fewer rights.

## Addresses inside the app

- Call your own API by a relative path (`/api/...`), since preview addresses change.
- Links in mails and return addresses for sign-in come from a setting such as `APP_URL`.
- An app with routes in the browser: send unknown paths to `/index.html`, with the more exact rules before that one.
- A proxy usually keeps the front part of the path: the server sees `/api/users`, not `/users`.

## Steps only a person can do

Dashboards, sign-ups, two-factor codes, payments. Write them as a short numbered list with the exact page and what
they should see after it. Do not invent menu names; look them up or describe what to look for. Let them type secrets
into the host's form or their own terminal, not into the chat. Many such steps become one script: it opens each page,
takes secrets without showing them, writes `.env` or the CI secrets, and asks before anything that cannot be undone.
