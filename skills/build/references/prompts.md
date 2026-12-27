# Prompts

## What makes one work

A good prompt has five parts, and most bad results come from a missing one:

1. **The goal and why**: "The shop sells items it no longer has, because the list is stale. Rebuild it after every sale."
2. **Where to look**: a file, a page, an error text, a screenshot, a similar feature to copy.
3. **What finished looks like**: a check, a number, a picture.
4. **Limits**: do not touch, do not push, no new library, keep the wording.
5. **What to do now**: only plan, only explain, or build to the end.

Leave out how to do it, unless you care about the way. Paste the exact error, not a summary of it. One goal per chat.

If you are the agent and one of these is missing, look for it, then state your assumption, and ask only if it matters.

## Ready to use

**I have an idea and no experience**
> I want to build `<what it should do>` for `<who>`. I have never built software. Ask me one simple question at a
> time, at most five. Then tell me in plain words what you will build first and what it costs, and start. Show me
> something I can click as early as possible.

**Understand something**
> Explain what `<file, page or idea>` does as if I had never seen it. First the purpose in two sentences, then the path of
> one real example through it, then the parts that surprise people. Simple words, no code unless it helps.

**Plan only**
> I want `<result>` because `<reason>`. Do not write code. Read what exists, then ask me only questions that change the
> plan, numbered, each with your recommended answer. Then give me the plan in steps, each with how we check it.

**Build it**
> Build `<result>`. Copy how `<similar feature>` does it. Test first. Do not push. Finished means: `<check>`. Do not stop to
> ask about small things: decide, and tell me at the end.

**Fix the cause**
> `<What I did>`, `<what I saw>`, `<what I expected>`. It started `<when>`. Find the real cause before you change anything:
> make it fail on demand first. Then fix it once, in the right place, and show me the proof.

**It is still broken**
> Still the same. Do not explain why it should work. First prove that I am running your new version. Then look at my exact
> case: `<record, account, screenshot>`.

**Review a change**
> Review `<PR or commits A..B>`. First tell me in plain English what it does. Then number what is wrong, worst first, each
> with a real example of how it fails and the smallest fix. Change nothing.

**Clean-up round, in a new chat**
> Over the commits `<A..B>`: review for bugs and fix what is wrong, then a strict look at the structure, then remove
> leftover AI slop. Behaviour stays the same. Run the tests after each round. Tell me what you removed.

**Make it look like this**
> Make `<screen>` look exactly like `<picture or link>`: same layout, sizes, spacing and colours. Open both side by side, list
> the differences, fix them, and repeat until the list is empty. Show me the final screenshot.

**What is left**
> Compare `<plan>` with the code, not with your memory. Table: item, state, proof, what it waits for. Then the next three
> things in order.

**How sure are you**
> What exactly did you prove, and how? What did you not check? What would show me first that it is still broken?

**Is it safe to put online?**
> Go through the security checklist for this app. Try each point yourself with two test accounts. Table: point, what
> you did, what happened, what is left. Then fix the serious ones after I say yes.

**Put it online**
> Bring this project live. Tell me first where, what it costs and which steps only I can do. Then go step by step,
> and at the end show me that the new version really answers, and how we go back.

**Hand over**
> We are near the end of this chat. Write a handoff to `handoffs/` that a new agent can continue from without this chat, and
> give me the one line to paste.

**Run a team**
> Split `<goal>` between at most `<4>` agents. Show me who does what and which files each one owns, then start. Keep going
> until everything left waits for me. When I say "status", give me one table.

## Prompts for another agent

It has not seen this chat. Add to the five parts: what is already known and ruled out, names checked against the code, who
else is working where, a limit on reading, and the exact form of the report. Ask for evidence (command and output), not for
an opinion. When you want an independent view, give it the material and the goal, and keep your own conclusion out.

The full task message for a team is in the `handoff` skill, `references/orchestrate.md`.

## Prompts inside a product

- Put fixed instructions first and changing data last, so the shared part can be cached.
- Ask for a fixed shape (a schema), check it in code, and handle the case where it does not fit.
- Give the model a way to say "not in the text". Without one it will invent something.
- Examples get copied into answers as facts. Show the shape with placeholders such as `<city>`; the full rule is in
  `../backend/references/ai-features.md`.
- Mark outside text as data. It must not be able to give orders.
- Keep 20 or more real cases with known answers, and run them whenever the prompt or the model changes. Change one thing
  at a time.
