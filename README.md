# Kvasir

Eleven skills that help an AI coding agent build software you can rely on, from the first idea to a live and watched
product. Made for [Claude Code](https://code.claude.com/docs), and readable by any agent that supports `SKILL.md`
files, such as Codex.

You do not need to know how to code. Say what you want in normal words. The agent picks the right skill, asks the few questions
that matter, and works by rules that experienced people learned the hard way.

In Norse myth, Kvasir was made from a mix of all the gods and was the wisest being alive. This project is mixed the
same way: books, hundreds of public skills, and lessons from real projects, boiled down to one small set that does
not contradict itself.

## Start here if you have never built anything

1. Install [Claude Code](https://code.claude.com/docs). That page also says which account you need and what it costs.
2. Install Kvasir: follow [Install](#install) below, then come back here.
3. Make an empty folder for your project. Open a terminal (on a Mac: Terminal, on Windows: PowerShell), type `cd`
   and a space, drag the folder into the window and press Enter. Type `claude` and press Enter. Now you can talk to
   it. Say:

   > I want to build a booking page for my sister's salon. I have never built software. Ask me one simple question
   > at a time, then start, and show me something I can click as early as possible.

4. Answer in your own words. "You decide" is always a good answer.
5. Ask "how do I open it?", look at it in your browser, and say what is wrong: "the button is hard to see", "it lost
   my text".
6. When it works on your computer, type: **"Is it safe to put online?"** and then **"Put it online."** It tells you
   what it costs and which steps only you can do.

Never type passwords or keys into the chat. The agent will tell you where they belong.

## The skills

| Skill | What it does for you | Say something like |
|---|---|---|
| **build** | From an idea to proven software: questions, choosing the tools, a plan, small steps, proof | "I have an idea", "make a plan, don't code yet" |
| **frontend** | Screens and pages that are clear, fast and do not look AI-made. Web and phone | "make this page look better", "the table is messy" |
| **backend** | Servers, jobs, payments, messages, AI features, system design | "add an API", "send a reminder every morning" |
| **database** | Tables, safe changes to live data, slow queries, imports, spreadsheets | "where do I store this", "this query is slow" |
| **security** | Login, permissions, secrets, uploads, and a check before going live | "is this safe", "I leaked a key" |
| **code-quality** | Good code in 15 or more languages, tests, checks that run by themselves, and a watcher | "clean this up", "what should I test" |
| **code-review** | Judges a change and explains it in plain words. Writes the pull request | "review my last commit" |
| **debug** | Finds the real cause of anything broken, flaky or slow | "it still doesn't work" |
| **ship** | Hosting, domains, automatic checks, alerts, the way back, launching, open source | "put it online" |
| **video** | Reads a video for you: what moves and when, where a recording goes wrong, what was said. On your own computer | "watch this", "copy this animation", "make notes of this talk" |
| **handoff** | Moves work to a fresh chat, and runs several agents at once | "write a handoff", "split this between 4 agents" |

A skill loads by itself when your words fit. To call one yourself in Claude Code, type its name: `/kvasir:build`.

**video** needs [ffmpeg](https://ffmpeg.org) and Python 3. Without them the agent tells you how to install them.

## Install

You need [Git](https://git-scm.com) once. In a terminal, not inside Claude Code, and in a folder that is **not**
your project, type these lines one at a time:

```bash
git clone https://github.com/teerthpurohit21/kvasir
claude plugin marketplace add ./kvasir
claude plugin install kvasir@kvasir
```

To try it for one session without installing: `claude --plugin-dir ./kvasir`.

**Other agents:** copy or link the folders inside `skills/` into your agent's skills folder. The skills call each
other by name, so keep them together. The watcher runs by itself only in Claude Code.

**Remove it:** `claude plugin uninstall kvasir@kvasir`.

## The watcher

In Claude Code, a small script looks at each edit the agent makes and gives it a hint when a machine can be sure
that something is wrong: an error that is swallowed, a key in the code, SQL glued together from text, a test that is
switched off, a check that is silenced, code replaced by "rest of the code here".

- It only gives hints. It never blocks or changes anything, and says nothing when the code is fine.
- It sends nothing anywhere. It is one file you can read: `skills/code-quality/scripts/watch.js`.
- It needs [Node.js](https://nodejs.org). Without Node it does nothing.
- Switch it off by setting `KVASIR_WATCH=off`.
- By hand, from inside any project: `git diff main | node <path to kvasir>/skills/code-quality/scripts/watch.js --diff`

## What to know before you trust it

- Skills are advice to an AI model. They make good work more likely and do not guarantee it. For money, health or
  other people's data, let a person who knows the field look at it.
- What you say and your project's own rules always win over a skill.
- The agent asks before it publishes, spends money or deletes. Read what it asks.
- Prices, limits and version details change. The skills tell the agent to check the current documentation, and so should you.

## How it is built

Each `SKILL.md` is short and holds what every task needs. Details are in `references/` and are opened only when
needed. The reasons and writing rules are in [`docs/design.md`](docs/design.md), the sources in
[`THIRD_PARTY.md`](THIRD_PARTY.md).

## Contributing

1. Bring one lesson, with the case that taught it. "Always write clean code" is not a lesson. "A changed-since query
   does not report deleted rows" is.
2. Put it in the one place where it belongs. Search first; it may be there already.
3. No names of companies, clients or people, no internal links, no keys, and no sentences copied from a book or another skill.
4. Take something out if a main file gets too long.
5. Run `./check.sh`, then try the skill on a real task and say what changed.

## Licence

[MIT](LICENSE). Use it, change it, share it, and keep the notice.
