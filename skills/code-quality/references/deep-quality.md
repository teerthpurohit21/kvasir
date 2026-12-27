# Deep quality review

For "be strict", "thermo-nuclear", "is this well designed", "is this over-engineered", or an audit. For a pull request do
the normal review first (`code-review` skill). This one asks a harder question: **is this the shape the code should have?**
"Improve the architecture", before you build on: `build` skill, `references/module-design.md`, "Repairing an old structure".

**Scope:** what this branch changed against main, read together with the code around it. A whole module or repository
only when it was named. Run it in a fresh chat or a fresh agent that did not write the code: the writer defends the
shape they chose.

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
| A new `if` or other logic for one feature inside shared code | Move it to where the feature lives, or model it as data. Shared code knows no feature by name |
| Logic in a layer that does not own it: a price rule in a screen, SQL in a handler | Move it to the layer that does |
| The same `if` or `switch` in several places | One table or one type that carries the difference |
| A boolean parameter that changes what a function does | Two functions, or a named option type |
| Optional fields where only some combinations are legal | One type per legal state |
| `any`, casts, "just in case" defaults | Decide what the value is at the edge, then trust it inside |
| Clever general handling that hides a simple shape | Write the shape down as a type and handle it plainly |
| A wrapper that only passes calls on | Call the real thing |
| An interface, factory or config with one user | Inline it until a second user exists |
| A second helper for something the project already does | Use the first one, and name its path |
| The same two or three values passed around together | One small type |
| A method that works mostly with another object's data | Move it to that object |
| One change that touches many files a little | Put what changes together in one place |
| One file edited for unrelated reasons | Split by reason to change |
| Several writes that can stop half way | One transaction, or a state that can be resumed |
| Independent slow steps run one after another | Run them together, if that does not complicate the code |
| A copied block with small edits | Share it if both must change together. Leave it if they only look alike |

**File size:** a change that pushes a file past about 1,000 lines needs a reason or a split. Ask "what are the two
things in here?" Two things: split. One long, clear thing: that is the reason, leave it. A function is split by job,
never to reach a number.

**Would it be missed?** Imagine a module deleted. If its work would spread over many callers, it earns its place. If the work
would simply vanish or fit in one line, remove it. And watch for small functions pulled out only to be tested, while the real
faults sit in how they are called.

## The verdict

For a change the first line is **blocked** or **not blocked**. "It works" is not enough for a pass: ask of each larger
change whether the design is better or worse than before. In a normal review the points below are judgements, and block
only when the code gets clearly harder to work in. In the strict review each one blocks until the author gives a good
reason:
- a clearly simpler shape was there and was passed over
- a file was pushed past 1,000 lines
- a special case was tangled into a shared path
- a wrapper, a cast or an optional field hides what a value really is
- the project already has this helper, or another layer owns this logic

Report every blocker, then at most five more points, in this order: structure that got worse, a large simplification
missed, tangled branches, unclear types and borders, file size, the rest. Names wait until the structure is right.

- Each point has the cost in plain words (what will be hard, or go wrong, at the next change), the better shape, and its
  price in work and risk.
- Say it straight, without "maybe consider". Be hard on the code and never on the person.
- Settled decisions of the project win. If one causes the trouble, say so once and leave it to the owner.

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
2. Rank the files by size times how often they change (the command is in `module-design.md`); faults in code nobody touches
   can wait. Then look for whole things to delete: dead features, unused dependencies, old paths kept beside new ones.
3. Report the ten worst places, each with place, cost, fix and size of the work, in the order you would do them. End
   with what could go (about so many lines and packages) and how many smaller findings you left out.
