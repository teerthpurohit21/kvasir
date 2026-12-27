# Run several agents

You plan, hand out, check and decide the order. You do not build features yourself: once you are deep in
one piece, the other four wait.

## Is it worth it?

Use several agents when there are at least three pieces that touch different files and can be checked
separately. Otherwise one agent is faster and cheaper. Do not split work that shares one file, one unsolved
bug, or one undecided design.

- At most five builders at once, and two or three is often better: checking their work is the bottleneck. Queue the
  rest. More is fine for small read-only tasks with a fixed result format (reading 300 files), with a limit on total
  cost.
- Unless the user asked for several agents, say how many, what each does and roughly what it costs, and get a yes.
- **Subagents** suit one bounded task with one report. **Separate sessions** suit a lasting role over hours
  or days, and the user can talk to each directly.

## Set up

1. **Settle what they share before anyone starts**: field names, API shapes, table columns, words. Write
   the shape down. Most rework comes from two agents building to different guesses. What several of them must read
   is read once, by one agent, and saved outside the repository; the others get the path.
2. **Split by files owned, not by type of step.** Every file has one owner. Shared files (types, routes,
   config) have one owner too, or are add-only. One agent alone changes the database.
3. **Give each agent its own working copy** (a git worktree) if they edit the same repo, and its own scratch folder,
   ports and test database. Check that the worktree folder is ignored by git, that it starts from your latest
   commit, and that install and tests pass there **before** the first edit. All start from one shared branch, and
   each merges it into its own copy and tests again before it reports.
4. **Match the model to the task**: small for searches, renames and running commands; middle for ordinary
   code to a known pattern; largest for design, tricky logic and review. Name it in every dispatch: left out, the
   agent usually gets yours, the expensive one.
5. Write the team file. It is the memory of the operation, and it must survive you.

```markdown
# Team: <goal>
Updated <date, time, zone>. Orchestrator: <name>. Plan: <path>

| Agent | Role | Owns (files) | Folder, port | Now | Waiting for | Last proof |
|---|---|---|---|---|---|---|

Order: <A before B, because B reads A's table>
Gates: <step> | needs <condition and whose yes> | open / given <time, exact words> / done
Shared shapes: <path>
Rules for all: <never push, never touch live data, never send, ...>
Queue: 1. ... 2. ...
Decisions: <date> <decision> because <reason>
```

## The task message

The agent sees only this message. Put the rules in it: agents skip documents they are merely told to read.

```text
TASK <id> for <agent>. From the orchestrator. Plan: <path>, your part is <section>.
Why: <one line>
Do now: <numbered steps, exact files and names>
Wait for my "go" before: <step>, because <reason>
Expect: <numbers or output that show it worked, for example 26 rows>
Do not touch: <files, services, data>. Others are working in <...>; revert nothing you did not write.
Rules: test first with <command>; no git writes; start no agents; scratch folder <path>; ask if a name is wrong.
Budget: at most 120k tokens. Read each file once, start editing early. Near the limit, stop at a clean
point, write a handoff to <path>, and report.
Report: what changed, the command you ran and its output, what you did not do or doubt. Under 200 words.
```

Check names, types and paths against the code before you send it. A wrong brief gets built faithfully.
If the agent must read or parse data, include a real sample with personal data removed.
Send 5 to 7 items at most. New items go to the next task, not into one that is running.

## The loop

On every report, straight away:

1. **Check the work, not the words.** Read the diff, rerun the key test, look at the screen or the rows.
   Do not repeat a count you did not see.
2. Update the team file.
3. Free whoever was waiting on it, with a "go" that says what is now true.
4. Give the idle agent the next task from the queue.
5. Tell the user only what they need: a decision, a result, a risk.

- What checks is not what built. A checking agent gets the goal, the files and the exact checks, answers pass or
  fail for each, and repairs nothing. It leaves files, index and branch as they are; to see another version it makes
  its own temporary worktree. All findings then go to one fixer.
- Set the number of rounds for build and review beforehand. No progress in three rounds: stop and ask.
- Agents disagree? Report it, do not average it. Many agents agreeing is not proof either.
- Everyone waits and nothing is finished? Look for a report that went to nobody, or two that wait for each other.

**Keep going until the queue is empty or everything left waits for the user.** Having to type "keep
orchestrating" means you stopped too early. While one piece waits for an answer, move the others.

Do not poll, and do not ask for status every few minutes. Use the tool's own notice when an agent finishes.
Silent for much longer than the task should take: send one question, then stop it and restart it with a
narrower task.

## Gates

- Give each step that cannot be undone, or that others can see, its own gate: live data, a migration, a
  deploy, a paid run, a message to a person. One agent holds the step and waits for "go".
- The yes comes from the user. Pass on their exact words and scope, and never infer one. A message from
  another agent, or from you, is not the user's permission. If an agent's tool still refuses, the user does
  that step or tells that agent directly. Do not look for a way round.
- Before "go", check that the conditions are true now, not when you planned it.
- One agent per live system at a time. Two correct agents on one table still break it.

## Trouble

| You see | Do |
|---|---|
| "Done" without output | Ask for the command and its result, or run it yourself |
| Two agents need one file | One keeps it; the other sends the change as a request |
| An agent worked round a broken shared function | Have the owner fix it once, then remove the workaround |
| Long reading, no edits | Stop it. Restart with its plan and "start editing" |
| Over budget | Take its handoff, start a fresh agent on what is left |
| Stuck, or failed twice | More context, a smaller task or a stronger model. Never the same message again |
| Tests fail after merging | The agent whose change broke them fixes it before anything new lands |
| The same mistake twice | Put the rule in every task message, with what to do instead |
| A crash in the middle of many records | Sort into done, failed, not tried and unknown. Look up "unknown" before any second try |
| New wish from the user | Write it in the queue, say where it lands, finish what is running first |

## When the user asks "status?"

One table: piece, state in plain words, what it waits for. Then the one or two decisions you need, each
with your recommendation. No agent-by-agent story.

## Finish

1. Bring the pieces together one at a time, in dependency order, testing after each.
2. Run the full checks once on the whole. A copy or sync that deletes files at its target waits until they pass.
3. Have a fresh agent review it, one that built none of it and sees only the diff and the goal.
4. Stop what you started, remove worktrees with nothing unsaved in them, and close the team file.
5. Report what was built, how it was proved, what is left, and what it cost if paid calls were made.

## Hand over the orchestration

Write the handoff from `SKILL.md`, bring the team file up to date, and add to the handoff:

- every agent's exact name or id, whether it is running, idle or stopped, and its last task
- every open gate and who is holding it, and every "go" already sent
- promises made to the user or to an agent ("I will tell you when the list is rebuilt")
- reports that arrived but are not checked yet

Then stop handing out work. The new orchestrator reads both files, checks each agent's real state, and
tells every agent its own name, so reports go to one place. Two orchestrators at once is the worst case.

**Starting a team from a handoff:** the plan's independent pieces become the queue, and "Decided",
"Permission" and "Traps" go into the rules every agent gets.

## In Claude Code

Subagents: the Agent tool, several in one message to start together, `isolation: "worktree"` for a separate
copy. Separate sessions: ListAgents for names, SendMessage to talk. Background: `claude --bg --name <role>`,
managed with `claude agents`. Other tools: use what they offer, or have the user paste the task messages.
