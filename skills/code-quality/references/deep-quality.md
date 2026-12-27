# Deep quality review

For "be strict", "thermo-nuclear", "is this well designed", "is this over-engineered", or an audit of a whole
module. For a pull request do the normal review first (`code-review` skill). This one asks a harder question: **is
this the shape the code should have?**

Run it in a fresh chat or a fresh agent that did not write the code. The writer defends the shape they chose.

## Look for the change that deletes the problem

Before listing faults, spend real effort on one question: could the same behaviour come out of a simpler idea?
- Which rule or data shape would make these branches disappear, rather than move?
- Does something in this codebase already own this concept, so that the feature becomes a small addition to it?
- If you wrote it again knowing the end result, what would you leave out?

Say the simpler shape in three sentences or a short sketch, and count what it removes: branches, files, flags,
concepts. If it only moves things around, it is not simpler. Drop it.

## What to look for

| Sign | Ask for |
|---|---|
| A new `if` for one feature inside a shared path | Move the case to where the feature lives, or model it as data |
| The same `if` or `switch` in several places | One table or one type that carries the difference |
| A boolean parameter that changes what a function does | Two functions, or a named option type |
| Optional fields where only some combinations are legal | One type per legal state |
| `any`, casts, "just in case" defaults | Decide what the value is at the edge, then trust it inside |
| A wrapper that only passes calls on | Call the real thing |
| An interface, factory or config with one user | Inline it until a second user exists |
| A second helper for something the project already does | Use the first one, and name its path |
| The same two or three values passed around together | One small type |
| One change that touches many files a little | Put what changes together in one place |
| One file edited for unrelated reasons | Split by reason to change |
| Several writes that can stop half way | One transaction, or a state that can be resumed |
| Independent slow steps run one after another | Run them together, if that does not complicate the code |
| A copied block with small edits | Share it if both must change together. Leave it if they only look alike |

**File size:** a file that grows past about 1,000 lines in one change deserves the question "what are the two things
in here?" If there are two, ask for the split. If it is one long, clear thing, leave it. Length alone is not a finding,
and a function is split by job, never to reach a number.

**Would it be missed?** Imagine a module deleted. If its work would spread over many callers, it earns its place. If the work
would simply vanish or fit in one line, remove it. And watch for small functions pulled out only to be tested, while the real
faults sit in how they are called.

**Say the load you assume** (one person's script, or a thousand people at once) before you judge anything about scale.

## Weigh it

- Report at most five structural points, worst first. A small naming remark beside a structural fault hides it.
- Each needs the cost in plain words: what will be hard, or go wrong, the next time someone changes this.
- Each needs the better shape, not only the complaint, and its price in work and risk.
- Settled decisions of the project win. If one causes the trouble, say so once and leave it to the owner.
- These are judgements. Block the change only when it leaves the codebase clearly harder to work in.

## A codebase you inherited

Learn it before you judge it:
1. What does it do, for whom, and does it run? Get it running and its tests passing, or write down why they do not.
2. Which files are the project's own, which are copied-in libraries, which are build output? Old copied libraries are a
   security risk: list them.
3. Which habits does it have? Name one or two files worth copying and a short list of patterns not to repeat.
4. What was decided but never written down? What was never built at all: input checks, logging, limits, a way back, tests?
5. Give each part one word: keep, merge, rebuild or delete.

Audit one slice at a time (about 15 files), change nothing while you audit, and give every finding a place, a cost and a size.
Fix in the order of risk. Code that nobody touches can stay ugly.

## Audit of a whole codebase

1. Read the README, the decisions, the entry points and the folder tree. Draw the real flow in ten lines.
2. Rank files by size times how often they change (`git log --format= --name-only | sort | uniq -c | sort -rn`).
   Faults in code nobody touches can wait.
3. Look for whole things to delete first: dead features, unused dependencies, old paths kept beside new ones.
4. Report the ten worst places, each with place, cost, fix and size of the work, in the order you would do them.
