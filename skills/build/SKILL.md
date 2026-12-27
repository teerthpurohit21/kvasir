---
name: build
description: Load first, before looking at files, when someone wants something made or planned, as in "I have an idea", "make me an app", "where do I start", choosing a stack, starting a project, adding or changing a feature, "build", "implement", "make a plan", "don't code yet", "grill me", a spec, tasks, test first (TDD), a prototype, "what's left", writing a README or other document, or a good prompt. Takes work from a loose idea to finished, proven software, also for someone who has never built anything.
---

# Build

Use this for the way of working. Load the skill for the area you touch as well: `frontend`, `backend`, `database`,
`security`. Use `code-quality` while you write, `debug` when something is broken, `ship` to go live.

**Someone new to building, or an empty folder?** Read `references/first-project.md` now, before you answer or make a
file, also when the wish is small. Choose for them, explain in one plain sentence, and get something they can see on
the screen early.

## The rules that matter most

1. **Understand before you build.** Say back what is wanted, for whom, and what finished looks like. Building the
   wrong thing well is the most expensive mistake.
2. **Look before you ask.** Never ask what the code, the documents or an earlier message already answer.
3. **Do what the message asks for.** "Make a plan, don't code" gets a plan. "Just build it" gets the work, not a
   design round. A question gets an answer, not an edit.
4. **The smallest change that fully solves it.** All of what was asked, nothing that was not.
5. **Test first** wherever a mistake would hurt, and see the test fail before you make it pass.
6. **Done means shown working**, by a command you ran or a screen you looked at, not by reading the code.
7. **One thing at a time, working at every step.** Never have the project broken for longer than one small step.
8. **A yes covers what it named.** Pushing, deploying, migrating, spending money and messaging people each need
   their own, unless the user already gave it.

## How much process

| The work | Do |
|---|---|
| A fix or tweak you can describe in a line | Do it, test it, say what changed |
| Clear feature, a few files | State the plan in a few lines, then build |
| Unclear wish, or several ways to do it | Ask the few questions that matter, give 2 or 3 options and your pick |
| Many files, days, or hard to undo | Written plan, a yes on it, then small steps (`references/planning.md`) |
| "I don't know if this will work or feel right" | A throwaway prototype that answers that one question |

When unsure between two rows, take the lighter one and say so. The user can ask for more. The exception is risk:
sign-in, permissions, payments, stored data, files and public interfaces get a written plan and a look at security,
also when the change is one line.

## 1. Understand

- Read the request twice, then the code it touches, the project's rules, past decisions and lessons.
- Find the nearest existing feature and how it was built. Follow it.
- List every place the change must reach: callers, tests, settings, documents, other screens, other platforms.
- **Questions:** ask only what would change what you build. Number them, give your recommended answer to each, and a
  small everyday example where the choice is abstract, so that "1 yes, 2 b" is a full reply. Everything else: decide,
  and say what you decided.
- If the user is a beginner in this area, explain in simple words what it is and why it matters, then ask.
- Say so early if the idea will not do what they want it for, or a much cheaper way exists.

## 2. Plan

- Use the first of these that works: leave it out; something already in the project; the language or platform; an
  installed library; a few lines; and only then new structure.
- Name the files, the shape of the data, the order, and how each step will be checked.
- Do the riskiest or least known part first. If it fails, you want to know today.
- Cut the work into thin slices that each work end to end (one field from screen to database), not into layers.
- Say what is left out, so that it is a choice and not a surprise.
- Look up the installed version of a library and read the documentation for that version before you write against it.
- Settle names, keys, public shapes and stored data now, because they are hard to change later.

## 3. Build test first

For each piece of behaviour:
1. Write **one** test that says what the user or caller should get. Run it. See it fail because the behaviour is
   missing, not because of a typo.
2. Write the least code that makes it pass. Run it.
3. Tidy while it stays green. Then the next piece.

- Test through the door callers use, and compare with a result you worked out by hand.
- One test, one piece of code, repeat. Ten tests written up front test your guesses.
- For a bug, the test must fail on the old code for the reported reason.
- No tests for trivial code, plain configuration, or a prototype.
- What to test and with what kind of test: `../code-quality/references/testing.md`. How to write the code: the
  `code-quality` skill, and `references/module-design.md` for bigger pieces.

While building:
- **On a long job, open the skill files again** before each new screen or module, before the checks, and always after the chat was
  summarised. Rules read hours ago fade without anyone noticing, and most faults break a rule that was read once.
- Stay inside the task. Note other faults you meet and report them; do not fix them quietly.
- Follow the style of the file you are in: names, errors, comments, headers. The project's rules win over your taste.
- If the plan turns out wrong, stop and say what you learned and what you suggest. Do not bend the code to fit it.
- Other people or agents may be working in the same folder. Leave changes you did not make alone.
- Commit in small working steps if the user asked for commits. That yes covers this task. Never push without being asked.

## 4. Prove it

- Run the new test, then the tests around it, then the full set once before you finish.
- Use the real thing once: open the page and click, call the endpoint, run the command with a real input. Look at the
  result, in the state the user will be in: their role, their data, their window size.
- Try the case that hurts: empty, twice, very long, no network, no rights.
- Read your own diff as a reviewer, and take out what does not need to be there (`code-quality` skill, clean-up).
- **Words you may use only with fresh proof:** done, fixed, works, passes. Otherwise say "written, not run".

**A whole new app, or a change to money, permissions or stored data, gets fresh eyes.** Your own tests share your blind spots.
Give one new agent each question, never all of them to one: are the results right, is it built well, does it look and feel like
what was asked for? Fix, then let **new** ones look at the fixed version, until a round finds nothing that must be fixed. What to
tell them: the `code-review` skill, "A whole new app". No agents available? Do the three rounds yourself, one at a time, with
that section open. A small first app, a page or two for one owner, needs less: one round by `yama`, and one by `shani` when
strangers can reach it.

How to give a project one command that proves the app works: `references/project-setup.md`.

## 5. Finish

Tell the user, in plain words and in this order: what they can do now, how you know it works, what you did not check or
left out, and what needs their decision. A few lines. No list of files unless they ask.

If the project keeps a memory, decision or lessons file, add what the next person needs: the surprise, not the diary.

When asked "what's left?", compare the plan with the code, not with memory, and answer in a table: item, done / partly /
not started, proof, what it waits for.

## When to open what

| You need | Open |
|---|---|
| A beginner's idea, an empty folder, which stack to choose | `references/first-project.md` |
| A real plan, a spec, tickets, or "grill me" | `references/planning.md` |
| To design or repair the structure of a module or codebase | `references/module-design.md` |
| A new project, lint rules, an app check, rules for agents, a glossary | `references/project-setup.md` |
| A README, guide, decision, report, slides or translation | `references/docs.md` |
| A good prompt for the next task, or for another agent | `references/prompts.md` |
| Several agents, or a fresh chat | The `handoff` skill |
