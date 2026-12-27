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
5. **Stop** everything it started. The proof stays.

Keep one short note for each main feature: every way a user reaches it (button, shortcut, command), how to drive it,
what proves it, and the traps (slow first load, a pop-up, a needed setting). A proof through one way only is half a
proof. Run the recipe once from the written text alone before you call it finished. Include a way to see it fail:
break something small and check that the recipe notices.

It must be unable to touch live data, send messages or spend money. See what a "dry run" really does before you use it.

## 4. The agent rules file (CLAUDE.md, AGENTS.md)

It loads in every chat, so every line costs something every time.

- Keep what an agent cannot see from the code and would get wrong: commands, limits, settled decisions, what never to
  touch, where things are.
- Leave out what it does anyway ("write clean code") and what the linter enforces.
- Say what to do. Keep "never" for real dangers, with the reason in half a line.
- One fact in one place. Point to longer documents with the condition for opening them: "before a migration, read ...".
- An example of the right thing beats three sentences about it.
- Read it through every month and delete what is no longer true.

**A mistake that keeps coming back** moves up this list until it stops: a line in the rules, a clearer name, a
script, a hook, a failing check. Writing the same rule again in capitals does not help.

**Borrowed skills, plugins, hooks and MCP servers** run with your rights. Read them whole first, pin the version,
and never pipe a script from the internet into a shell. Once a month list what is installed, switch off what nobody
used, and only then delete.

**Writing a skill or a rule for agents:**
- Run the task without it first, five times or more, and read each result yourself. No failure, no skill.
- The description decides whether it is used. It has the words people really type and says when to load it, not the
  steps: an agent may follow that summary and never open the file.
- The wording fits the failure. Skipped under pressure: a firm ban, with the usual excuses answered. Wrong shape:
  describe the right result. Something missing: a slot in a form.
- Each step ends in something one can check: "every changed caller is listed", not "look at the callers".
- Keep the main file short, and name the cases for opening each other file. An agent missed one? Fix those words first.
- Then give a fresh agent the same task, compare, and cut every line that changed nothing.

## 5. Shared words

People and code use two words for one thing, or one word for two? Keep one `GLOSSARY.md`: the word, one or two
sentences on what it is, "Avoid:" with the words not to use. Only words that are special here, and nothing about the
code. The same word goes on the screen and into code, database, tests and tickets.

A word is used in two ways, or against the glossary: stop and ask which is meant. Test its borders with made-up cases
("paid, then refunded: still a customer?"), compare with what the code does, and write it down the moment it is settled.

## 6. Looking back

For "retro", "why did this take so long" and "what should we change so this does not happen again":

1. Read the session and the commits that repaired something. List what cost time: files hard to find, wrong turns,
   missing information, slow commands, rules that helped nobody.
2. Count each: how often, and what the repair cost. Once is a note. Keep an agent's mistakes apart from changed wishes.
3. Propose fixes, worst first, and change nothing before a yes. What a machine can see becomes a check, a test or a
   hook. What needs judgement becomes one line in the rules. A check that runs nowhere gets wired in first.
