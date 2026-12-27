---
name: handoff
description: Load first when the context is filling up, before /compact or /clear, for "handoff", "new chat", "new session", "continue from here", "save where we are", "give this to another agent", when given a handoff file to start from, before leaving an agent to work alone overnight, and for "split this work between agents", "use subagents", "orchestrate" or "supervise". Passes work on without losing anything, and runs several agents at once.
---

# Handoff

| Situation | Do this |
|---|---|
| Context is filling up, or the user wants a fresh chat | Write a handoff for one agent (below) |
| You were given a handoff file | Go to "Pick up a handoff" |
| Several agents should work at once | Open `references/orchestrate.md`, then write its team file |
| An agent should work alone for hours | "Work without a person" below |
| You are the orchestrator and your own context is filling up | Write a handoff, plus "Hand over the orchestration" in `references/orchestrate.md` |

A chat has a limited memory (its *context*). When it fills up, early details fade or get summarised away. A handoff
moves what matters into a file before that happens.

The next agent knows nothing you do not write down. It cannot see this chat, and it will believe the file.

## When

- Write it with room to spare: at about 70% of the context, or at once when the user asks. Near the
  limit there is no room left to check facts.
- Stop at a clean point. Finish or undo the edit you are in the middle of, and know whether tests pass.
- **Compact or handoff?** Compacting suits the same goal in the same chat. Choose a handoff when the goal
  changes, when a reviewer must not see how the code was made, when two attempts at the same problem have
  failed, or when someone else takes over.
- Compact between phases (after research, after the plan is in a file, after a bug is fixed), never in the middle of
  a change, and say what to keep: `/compact keep the plan path and the open questions`.
- Before a `/compact` in long work, save the file anyway. A compact drops details without saying which.

## Collect facts first

Write from what the tools say now, not from memory. Run and copy from:

```bash
date '+%Y-%m-%d %H:%M %Z'; pwd; git branch --show-current; git log --oneline -5
git status --short; git stash list; git worktree list
```

Also: the last test command and its real result, processes you started with their ports, jobs still
running elsewhere, and the open items on the task list.

Then reread the user's own messages. The things most often lost are a "no", a "not now", a limit, and the
exact wording of a yes.

## The file

```markdown
# Handoff: <goal in a few words>
Status: in progress | blocked on <what> | done. Written <date, time, zone>.

## Next
<One action the reader can do at once: exact command or file, and what they should see.>
Then, in order: 1. ... 2. ... (each with how to check it)

## Goal
<What the user wants and why, quoting their words. What counts as finished.>

## State
| Piece | State | Proof |
|---|---|---|
| ... | done / written, not run / half done / not started | test, commit, screen, or "not checked" |

Repo <absolute path>, branch <name>, last commit <hash>. Uncommitted: <files, and whose they are>.
Running: <process, port, how to stop it>. Deployed: <version, or "nothing">.

## Decided, do not reopen
- <decision> because <reason>. Rejected: <option>, because <reason>.

## Permission
- Given: "<exact words>" for <scope>. Used up: yes / no.
- Still needs a yes: <push, deploy, migration, paid run, message to a person ...>
- The user said no to: <...>

## Traps
- <What was tried and failed, and why. What looks wrong but is right.>

## Read first
- <path>: <why>. Skills to load: <names>.

## Questions for the user
- <question, your recommended answer, what waits for it>
```

Leave out a section that has nothing in it, except Permission: write "none given".

- **Next comes first**, because it is what the reader needs and what gets skipped when the end is cut off.
- **Say how you know.** "Tests pass" needs the command and the count. Mark a guess as a guess.
- **A yes does not stretch.** It covers the action it named, once. The next agent asks again for the rest.
- **Record dead ends.** One line each saves the next agent from repeating them.
- **Point, do not copy.** Plans, specs, tickets and commits get a path or a link.
- Absolute paths and real dates: "yesterday" and "the other folder" mean nothing tomorrow.
- Names of environment variables, never values. No personal data.
- One to two pages. Longer means some of it belongs in the project's own documents.

**Where:** `handoffs/<date>-<topic>.md` in the project, or wherever earlier handoffs are. Not a temporary
folder, because a restart empties it. Do not commit it unless the project already commits them. For work
that already has a handoff, update that file: two versions mislead.

## Test it cold

Read the file as if it were all you had, and answer: What is the goal? What is done, and what proves it?
What do I run first, and what should I see? What must I not touch? What needs the user's yes?

Fix every answer that needed this chat. For risky or week-long work, give only the file to a fresh
read-only agent, ask it these five questions, and fix what it gets wrong.

## Give it to the user

End with the path and one line they can paste into a new chat:

> Read `/full/path/handoffs/2026-01-31-refunds.md`. Check it against the repo, tell me in three lines
> where things stand, then do "Next".

Start the new agent yourself only if asked. In Claude Code:
`claude --bg --name "refunds" "Read /full/path/... and continue from Next"`.

## Pick up a handoff

1. Read the whole file, then only what "Read first" names.
2. **Check it against reality**: branch, last commit, uncommitted files, running processes, the test
   command. Someone may have worked since. Where they differ, the code is right and the file is old.
3. Tell the user in three lines: the goal, where it stands, what you do first. Add any difference you found.
4. Keep settled decisions settled. If one now looks wrong, say so once, with the reason, and ask.
5. Take permission only from the words quoted there. If the scope is unclear, ask.
6. Do "Next". When the work ends, set the status to done, so nobody starts from it again.

## Work without a person

Before they leave:
1. Settle every open question now. At night the agent does not ask, it runs its wrong guess to the end.
2. Use each tool once while they are there (server, tests, browser, each service). Whatever waits for a click will
   stand still for hours.
3. Agree on the end, the limits (time, money, number of tries) and what is off limits. No push, deploy, migration or
   message unless they said so.

While it runs: an own branch, one change per commit, a notes file updated after each step (done, next, traps). After
two failed tries at one thing, write it down and take the next. At the end, review your own work as if you wanted to
reject it, then write the handoff.
