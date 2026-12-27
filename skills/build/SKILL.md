---
name: build
description: Load first, before looking at files, when someone wants something made or planned, as in "I have an idea", "where do I start", "build", "implement", "do ticket 12", "brainstorm", "grill me", "make a plan", "don't code yet", a stack, a new project, a feature to add or change, a spec, tickets, a glossary, decisions, test first (TDD), a prototype, "what's left", "teach me", a README or document, a prompt, a skill or rules for agents, a retro, "what should we change so this does not happen again". Takes work from a loose idea to proven software, also for someone who has never built anything.
---

# Build

Use this for the way of working. Load the skill for the area you touch as well: `frontend`, `backend`, `database`,
`security`. Use `code-quality` while you write, `debug` when something is broken, `ship` to go live.

**Someone new to building, or an empty folder?** Read `references/first-project.md` before you answer or make a file,
also when the wish is small. Choose for them, explain in one plain sentence, and show something on the screen early.

## The whole way

| Step | Where | When |
|---|---|---|
| 1. Understand the wish, and let it be challenged | `references/planning.md` | Always. For a small fix, one line |
| 2. Look at the structure | `references/module-design.md` | A project that has grown, before a larger feature |
| 3. Rules that a machine enforces | `references/project-setup.md` | Once per project |
| 4. One command that proves the app works | `references/project-setup.md` | Once per project, then before every "done" |
| 5. Thin slices, test first | Section 3 | Always |
| 6. Screens: design, then refine, then animate | `frontend` | New or changed screens, in this order |
| 7. Clean up, then a strict review, in a NEW chat | `code-quality`, `code-review` | After each task of more than a few files |
| 8. Two checkers who did not build it | `yama`, `shani` | A new app, money, permissions, stored data |
| 9. Go live, and see it there | `ship` | When it should be online |

Small work is steps 1 and 5 and the proof in section 4. For step 7, give the user the line to paste
(`references/prompts.md`, "Clean-up round"), or let a fresh agent do it.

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

- Read the request twice, then the code it touches, the project's rules, its glossary, past decisions and lessons.
  Say so when the wish goes against one of them.
- **Sources disagree?** The newest words of the owner win, then the original document, then the code, and last old
  plans and the notes of agents.
- Find the nearest existing feature and how it was built. Follow it.
- **List every place that makes, stores or uses what you change:** callers, other screens, bulk actions, retries,
  templates, prompts, saved drafts, sends, tests, settings, documents. Put a changed rule into one function that all
  of them call, and delete the old helper. One forgotten place keeps the old rule.
- **A business word** such as "active client" stands for a field, a filter or a person. Find which one before you
  build a figure or a filter, show two real rows, get a yes, and write it in the glossary.
- **Count before you choose a way,** on the rows that will really be processed and for each source: how many, how
  often filled, how long. The first hundred rows and old notes mislead.
- **Questions:** ask only what would change what you build. Number them, in simple words, each with your recommended
  answer and an everyday example where the choice is abstract, so that "1 yes, 2 b" is a full reply. Everything else:
  decide, and say what you decided.
- Say so early if the idea will not do what they want it for, or a much cheaper way exists. Name a risk in their own
  things once, then do what they chose. Write down what they declined and why, and do not offer it again.

## 2. Plan

- Use the first of these that works: leave it out; something already in the project; the language or platform; an
  installed library; a few lines; and only then new structure.
- Name the files, the shape of the data, the order, and how each step will be checked.
- Do the riskiest or least known part first. If it fails, you want to know today.
- Cut the work into thin slices that each work end to end (one field from screen to database), not into layers.
- Look up the installed version of a library and read the documentation for that version before you write against it.
- Settle names, keys, public shapes and stored data now, because they are hard to change later.
- **A check that will block something:** first count how many live items it would stop. Make it a warning a person can
  overrule. Block hard only for law, safety and sending twice, and say who clears it and how. A guess is a note next
  to the item and never holds it back.
- **Before you remove** a file, a test, a route or whatever fills a field: list what reads it and what else it does,
  and move what is still needed.

## 3. Build test first

Look at the branch before the first edit: "build it" is no yes to commits on `main`. Then, for each piece of behaviour:

1. Write **one** test that says what the user or caller should get. Run it. See it fail because the behaviour is
   missing, not because of a typo. If they asked for test first, keep that line for your report.
2. Write the least code that makes it pass. Run it.
3. Tidy while it stays green. Then the next piece.

- Test through the doors callers use (a call, a page, a command). Name them in the plan, each with what it would miss,
  so that the yes covers them. Compare with a result you worked out by hand.
- One test, one piece of code, repeat. Ten tests written up front test your guesses.
- For a bug, the test must fail on the old code for the reported reason.
- No tests for trivial code, plain configuration, or a prototype. The rest: `../code-quality/references/testing.md`.

While building:
- **On a long job, open the skill files again** before each new screen or module, before the checks, and always after
  the chat was summarised. Rules read hours ago fade, and most faults break a rule that was read once.
- **Work for more than one sitting keeps a progress file:** step, commit, test command, result. After a summary or a
  break the file wins over your memory.
- Stay inside the task. Note other faults you meet and report them; do not fix them quietly.
- Follow the style of the file you are in: names, errors, comments, headers. The project's rules win over your taste.
- **Something does not fit the plan?** Decide small things yourself and log "decided, why, cost if wrong" for the
  report. Stop only for what cannot be undone, for security, for effects others see, or when the rest is guessing.
- Others may work in the same folder: leave changes you did not make alone. In a second working copy, start from the
  newest base, and see at the end that your diff removes no line of theirs.
- After an edit by script, see that every replacement matched, and read the diff before you describe it.
- Commit in small working steps if the user asked for commits. That yes covers this task. Never push without being
  asked. Add files by name, with the ones they import, and check that author email and account fit this project.

## 4. Prove it

- Run the new test, then the tests around it, then the full set once before you finish.
- Use the real thing once: open the page and click, call the endpoint, run the command with a real input. Look at the
  result, in the state the user will be in: their role, their data, their window size.
- **Code that nothing calls is not built yet.** Search for the callers of every new function and route, then push one
  new record from the click to the stored value and back to the screen.
- Try the case that hurts: empty, twice, very long, no network, no rights.
- Read your own diff as a reviewer and take out what does not need to be there (`code-quality` skill, clean-up). Then
  go through `../code-review/references/common-mistakes.md` with it.
- Read the request again and tick each point against something you saw. Green tests do not show that all of it is there.
- **The proof fits the claim:** a clean lint is not a build, a build is not behaviour, an agent's "done" is not a diff.
  Take it after your last edit, with exit code and counts. New warnings are faults: fix them or name them.
- **Words you may use only with fresh proof:** done, fixed, works, passes. Otherwise say "written, not run".

**A whole new app, or a change to money, permissions or stored data, gets fresh eyes,** because your own tests share
your blind spots. One new agent for each question: are the results right, is it built well, does it look and feel like
what was asked for? Fix, then send **new** ones, until a round finds nothing that must be fixed. What to tell them: the
`code-review` skill, "A whole new app". No agents? Do the three rounds yourself with that section open. A first app of
a page or two needs one round by `yama`, and one by `shani` when strangers can reach it.

## 5. Finish

Tell the user, in plain words and in this order: what they can do now, how you know it works, what you did not check or
left out, what you decided alone, and what needs their decision. A few lines, with times in their time zone. No list of
files unless they ask.

- **They did not follow?** Give the background that was missing, in shorter and plainer sentences and in their words.
  The same text again does not help.
- **A finished branch:** offer to merge it here, open a pull request, leave it, or throw it away (only on their word).
  After a merge, run the tests on the merged result before the branch or its copy goes.
- **Clean up what is yours:** stop what you started, remove what you made. Never close or restart a program you did
  not start: say what that would interrupt, and ask. Show the full list before you remove or upgrade anything, and
  read an install script before it runs.
- If the project keeps a memory, decision or lessons file, add what the next person needs: the surprise, not the diary.
- "What's left?": compare the plan with the code, not with memory, and answer in a table: item, done / partly / not
  started, proof, what it waits for.

## When to open what

| You need | Open |
|---|---|
| A beginner's idea, an empty folder, which stack to choose, to teach someone | `references/first-project.md` |
| To brainstorm, "grill me", a spec, a real plan, a prototype | `references/planning.md` |
| Tickets: to cut them, do one, or sort the backlog | `references/tickets.md` |
| To design or repair the structure of a module or codebase | `references/module-design.md` |
| A new project, lint rules, an app check, a skill or rules for agents, a glossary, a look back | `references/project-setup.md` |
| A README, guide, decision, report, questionnaire, slides or translation | `references/docs.md` |
| A good prompt for the next task, or for another agent | `references/prompts.md` |
| Several agents, or a fresh chat | The `handoff` skill |
