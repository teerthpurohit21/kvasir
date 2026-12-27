# Kvasir - design

One small set of skills instead of a pile of overlapping ones. In Norse myth, Kvasir was made from a mix of all the
gods and was the wisest being alive.

**For whom:** anyone who builds with an AI coding agent. Two readers matter most: a person who has never built
software and must still get something safe and decent, and an experienced person who wants the agent to stop making
the same mistakes.

## The thirteen skills

| Skill | Job | Main sources |
|---|---|---|
| `build` | From an idea to proven software: questions, stack, plan, test first, proof, prompts, documents | superpowers, Matt Pocock's skills, create-verification-skill, ECC, own prompts |
| `frontend` | Any screen, page or component, web and phone | corrections from real projects, impeccable, taste, unslop, frontend-design, the better-* and Emil Kowalski's skills, React rules, UI UX Pro Max, flawless-ui-ux, rune, *Frontend Architecture for Design Systems* |
| `backend` | Services, jobs, integrations, AI features, system design | lessons from real projects, system-design-skills, Vercel, ECC, *Computer Systems* |
| `database` | Modelling, migrations, speed, scaling, other stores, pipelines | lessons from real projects, system-design-skills, Supabase, dbt, PostgreSQL documentation |
| `security` | Login, permissions, secrets, input, agents, a check before going live | ECC, Vercel, Supabase, NIST password guidance |
| `code-quality` | Good code in many languages, tests, tools, clean-up, strict review, the watcher | ponytail, deslop, thermo-nuclear review, ECC, *Clean Code*, *Unit Testing*, *Effective Rust* |
| `code-review` | Judge a change, write the pull request | Alibaba open-code-review, ponytail, Matt Pocock's skills, superpowers |
| `yama` | An independent tester: runs it, proves it, repairs nothing | Varuna |
| `shani` | An independent security checker: borders, proof, what was not looked at | Varuna |
| `debug` | The real cause of anything broken, flaky or slow | superpowers, Matt Pocock's diagnosing-bugs, own prompts |
| `ship` | Hosting, containers, CI, domains, monitoring, launch | Vercel, Render, Hostinger, ECC |
| `video` | Read a video through its words and through pictures with their times | video-to-markdown, measurements on real clips |
| `handoff` | Pass work to a new agent, or run several | real handoffs and team runs, Matt Pocock's handoff, superpowers |

The main file (`SKILL.md`) of about 750 skills was read, each with a written verdict: used, already covered, or left
out with the reason. Left out were mostly skills that drive one product (a slide tool, a trading service, a single
company's interface) and contain no general lesson.

## Approaches considered

1. **Blend and rewrite (chosen).** Few skills, one voice, conflicts settled once. Costs the most to write.
2. Bundle the originals unchanged. Quick, but keeps the overlaps and contradictions, and several have no licence
   that allows copying.
3. One router skill that loads the originals. Still needs every plugin installed.

## Rules for writing these skills

1. **When sources disagree:** lessons from real projects win, then books, then other skills. In use, the user's
   words in the current task and the project's own rules beat all of them.
2. **A beginner can follow it, an expert is not slowed down.** Explain a technical word the first time it matters,
   in one line. Choose for people who cannot choose. Never talk down.
3. **Short main file, detail on demand.** `SKILL.md` holds what every run needs, at most 250 lines (`frontend` 345).
   A case that only some runs meet goes in `references/`, with one line saying when to open it.
4. **Every line must change behaviour.** Cut what a good model already does unasked. Prefer a number, a check or an
   example to an adjective. State what to do; use "never" only for real guardrails.
5. **A house preference says that it is one,** gives its reason, and can be overruled.
6. **Facts that change** (limits, prices, versions, option names) are marked, and the agent is told to look them up.
7. **Own words.** No sentence copied from a book or skill. Credit goes in `THIRD_PARTY.md`.
8. **Plain English**, short sentences, no em dashes, about 120 characters a line at most.
9. **Nothing private.** No company, client, candidate, staff or internal product names, no internal links, no keys.
   A work lesson becomes a general rule with its reason. "A migration locked a large live table for 9 minutes" is
   fine.
10. **Tool-neutral** where possible, so the files also work in other agents.
11. The description says what the skill is for, in words a person would really type, in under 600 characters.

## The two checkers

Yama and Shani come from [Varuna](https://github.com/teerthpurohit21/varuna-harness). They hold no knowledge of their own: the
lists stay in `code-quality` and `security`. What they add is a role.

- **They did not build it.** The chat that wrote the code defends it. In Claude Code `context: fork` starts them in an agent of
  their own that has not seen the chat. Other agents ignore that line, so the text asks for a fresh agent as well.
- **They change nothing and approve nothing.** Who repairs their own finding stops looking for the next one.
- **"Could not find out" is an answer** and never counts as a pass.
- Two and not one: that it works does not show that it is safe, and the other way round.

## The watcher

`hooks/hooks.json` runs `skills/code-quality/scripts/watch.js` after each edit in Claude Code.

- **Advice, never a block.** A wrong hint costs a moment. A wrong block costs trust, and the hook gets switched off.
- **Only what a machine can be sure of,** and only in lines that were just added. Taste belongs in the skill.
- **Silent when all is well,** no network, no packages, never repeats the value of a key it found.
- Tests are in `tests/`. A new rule needs a case that fires and one that must stay silent.

## The looks

`skills/frontend/styles/` has seven finished example screens and a page to choose from, because a person without design
experience cannot answer "which typeface?" but can point. They are examples to learn from and not a component library.

- Each comes from work that was tried and judged. A new one needs one idea that can be said in a sentence, differs from the others
  in what leads the screen, and not only in colour, and says at the top what to keep and what to change.
- One file each, no build, no network, light and dark (Night is dark only, Poster has one ground), usable by keyboard and on a
  phone, text contrast measured.
- The subjects are invented and all different, so that nobody takes the subject for the look.

## Conflicts settled

| Question | Choice |
|---|---|
| Coverage target | None. An existing floor may not drop |
| Long checks before each commit | No. Fast checks there, everything in CI |
| Session or token for a browser app | Session cookie, `SameSite=Lax` |
| Password rules | Length and a check for leaked ones, no required symbols, no forced change |
| How many agents at once | Up to five builders. More for small read-only tasks with a fixed result format and a cost limit |
| Numbers in tables | Left by default, right where people compare columns of amounts |
| Language of the backend | Python, a house preference: the owner can read it and set it up. The page is TypeScript with Vite |
| Size of an endpoint | One job and few inputs, rather than one address with many fields |
| What free text means | Decided by a model whose prompt is kept as data, not by word lists or regular expressions in code |
| References against the product's own look | Content and density from the references, identity from what the owner loves today |
| Containers | Compose on one server is fine for a small product. Kubernetes only with many services and someone to run it |

## Not included

Plugins that **do** a job rather than teach one stay separate: hosting tools, note apps, office files, image
generation, browser control. `skills/frontend/scripts/check-page.js` finds only what can be measured on a page. Whether it
looks right is for eyes.
