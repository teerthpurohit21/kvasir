# Setting up a project so that agents do good work

Do these once per project, in this order. Each one removes a class of mistakes for good, which beats reminding.

## 1. One command each

`run`, `test`, `check` (format, lint, types), written in the README and in the agent rules file. A new agent should
have the app running within a few minutes from the README alone. Try it from a clean copy.

## 2. Rules a machine can enforce

The tools, hooks and CI steps are in the `code-quality` skill, `references/tooling.md`.

- Turn on the strict type settings and a linter from the first day. In an old project, start with rules that already
  pass, then add one at a time with its clean-up.
- **A rule that can be a check should be a check**, not a sentence in a document. For example: no `any`, no unused code, no
  import across a boundary, no colours outside the tokens, no floating promises.
- When the same review remark comes up twice, make it a lint rule or a test.
- Change the linter in its own commit, never mixed with a feature.

## 3. A check that proves the app works

Tests can pass while the app is broken. Give the project a short recipe or script that an agent can follow alone:

1. **Start** it from nothing, on a free port, with test data and fake outside services. Wait until it answers.
2. **Log in** as a test user of each role. Never as a real person.
3. **Walk the few paths that matter**, as a user would: create, edit, find, delete. Check what is on the screen or in the
   answer, not only that nothing crashed.
4. **Collect proof**: screenshots, console errors, failed requests, the log.
5. **Stop** everything it started.

Write down the traps found on the way (slow first load, a pop-up, a needed setting), because the next agent will meet
them too. Run the recipe once from the written text alone before you call it finished. Include a way to see it fail: break
something small and check that the recipe notices.

It must be unable to touch live data, send messages or spend money.

## 4. The agent rules file (CLAUDE.md, AGENTS.md)

It loads in every chat, so every line costs something every time.

- Keep what an agent cannot see from the code and would get wrong: commands, limits, settled decisions, what never to
  touch, where things are.
- Leave out what it does anyway ("write clean code") and what the linter enforces.
- Say what to do. Keep "never" for real dangers, with the reason in half a line.
- One fact in one place. Point to longer documents with the condition for opening them: "before a migration, read ...".
- An example of the right thing beats three sentences about it.
- After a mistake, ask what would have prevented it: a check, a clearer name, or a line here. In that order.
- Read it through every month and delete what is no longer true.

**A mistake that keeps coming back** moves up this list until it stops: a line in the rules, a clearer name, a
script, a hook, a failing check. Writing the same rule again in capitals does not help.

**Borrowed skills, plugins, hooks and MCP servers** run with your rights. Read them whole first, pin the version,
and never pipe a script from the internet into a shell. Once a month list what is installed, switch off what nobody
used, and only then delete.

**Writing a skill:** try the task without it first. If the agent already does it right, do not write one. The
description decides whether it is ever used, so put in the words people really type. Keep the main file short, with
detail in files that say when to open them. Describe the right result; a list of "don't" gets argued with. Then try
it with a fresh agent on a real task, and cut every line that changed nothing.

## 5. Shared words

If people and code use two words for one thing, or one word for two, keep a short glossary: the word, one sentence, words
not to use. Use the same word on the screen, in the code and in the database. Update it when a word is settled.

## 6. Order of work for a new app

Questions and spec, then the structure and data, then steps 1 to 4 above, then features in thin slices. A strict review
and a clean-up pass come after each larger piece, in a fresh chat. For screens: first make it work and fit the content,
then the overall look, then small details, then motion. Polishing before the structure is right is lost work.
