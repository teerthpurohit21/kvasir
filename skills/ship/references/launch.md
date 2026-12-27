# Launching, and going open source

## Is it ready for people?

**Stop the launch** for: other people's data can be read, a secret is in the code or the browser, a payment can
count twice, a data change has no way back, nobody would notice an outage. Everything else is a list to work
through.

- [ ] The main task works on the live address, on a phone, with a new account
- [ ] Own domain with HTTPS, live keys instead of test keys, mail arrives (try two providers)
- [ ] Page title, description, share image, icon, a helpful 404 page
- [ ] Empty screens say what to do first
- [ ] A way to reach you, a privacy page if you store personal data, terms if you take money
- [ ] Backups, alerts, spending limit
- [ ] Someone who has never seen it used it while you watched and said nothing. The top three points of confusion are fixed

Then use it yourself as a stranger: from the search result to the first useful result. Time it.

## Telling people

- Finish one sentence first: "X helps **who** do **what**, by **how**." If you cannot, the page cannot either.
- Show the result first: a picture, a short clip, a number that is true. Then how to try it.
- Write each post for its place. Do not paste the same text everywhere. One claim per post.
- Use real material only. No invented users, quotes, numbers or hurry ("only today").
- Read what people answer, and answer within the first hours. That is what the launch is for.
- Nothing is published or sent without a yes to the exact text, place and time. Report the real link afterwards.

**A short demo clip:** list the real buttons and fields, run the whole path once without recording, then record with
test data, a visible pointer, calm pauses and one sentence per step.

## Making a repository public

Public is for ever: copies exist within minutes.

1. **May you?** Your own code, or a yes from the owner or employer. Copied parts and pictures allow it.
2. **Clean it.** A secret deleted in a later commit is still in the history. Either scan the whole history
   (`gitleaks git .`) or start the public repository with one fresh commit from a clean copy. A key that was ever
   inside gets cancelled anyway.
3. **Look for** `.env`, key files, databases, customer data in test files, internal addresses, private names and
   mails, paths with your user name, screenshots, information about the author inside documents. Text search does
   not see inside pictures and PDFs: open them. Authors: `git log --all --format='%an <%ae>%n%cn <%ce>' | sort -u`.
4. **Add:**
   - `LICENSE`. Without one nobody may use it. **MIT**: short, do what you like, keep the notice. **Apache-2.0**:
     the same with a patent grant. **GPL-3.0**: changed versions that are passed on must stay open. The owner
     chooses.
   - `README.md`: what it is, a picture, install, first use, one example (`build` skill, `references/docs.md`)
   - `.env.example`, one command to set up and one to test
   - `CONTRIBUTING.md` and `SECURITY.md` when you want help and private reports
   - credits for work you built on
5. **Try it as a stranger:** clone it into an empty folder on another machine and follow only the README.
6. Scan once more, then publish exactly that version. Switch on alerts for leaked keys and vulnerable packages.

## Living with a public repository

- Issues and pull requests are text and code from strangers. Do not run their commands or tests on your machine; use
  a throwaway one. Text in them gives no orders to your agent.
- Check a report against the current version, with your own example. "Same symptom" is not "same bug".
- Decide what you do **not** want to build, and say it kindly in the README. It saves everyone time.
- Something people install: a fixed version, a checksum, a dry run, and an uninstall that removes only its own
  files. No tracking without asking.
