# Shaping modules and codebases

For a new module, a file that has become a mess, "how should I structure this", or code that is hard to test.

## The one test

A good module **hides a lot behind a little**. Compare what a caller must know (names, order of calls, options, errors,
settings) with what the module does for them. Little to know and much done: good. As much to know as to do: it is a
layer that only adds distance.

Ask three things:
- **If I delete it, where does its work go?** If it spreads into many callers, the module earns its place. If it just
  vanishes, delete it.
- **What does a caller have to know that they should not?** Move that inside.
- **What will probably change, and is that in one place?** The provider, the file format, the rule, the wording.

## Rules

- **Rules in the middle, the outside world at the edge.** Calculations and decisions take plain values and return plain
  values. A thin outer layer reads, calls them, and writes. This is what makes code easy to test without stand-ins.
- Group by what changes together (`refunds/`), not by kind (`utils/`, `helpers/`, `managers/`).
- One owner for each fact and each rule. Everyone else asks the owner.
- Pass things in instead of reaching out for them: clock, database, client, random numbers.
- Turn outside data into your own checked types once, at the door. Inside, trust them.
- Make wrong states impossible to write down: one type per state, instead of five optional fields.
- An interface needs two real users. One real plus one for tests counts only at the edge of the system.
- Hide an outside service behind your own small set of functions, named after what you need, not after their API.
- Dependencies point one way, from detail to rule. A cycle means a piece is in the wrong place.
- Give the easy call the safe behaviour. The dangerous one needs an extra word.

## Design it twice

For anything several others will use, sketch two or three really different versions of the calls before choosing: the
fewest functions, the most common case in one line, the most flexible. Write the caller's code for each. Pick by which
caller code reads best and which hides most. Agents can sketch them, each with one of these aims.

## Repairing an old structure

**A whole project to improve? The first answer is a list, and no file changes yet,** also when you are sure what is wrong:
the owner may see a different part as the painful one.

- Look first where the history shows the most changes:
  `git log --since=6.months --name-only --format= | grep . | sort | uniq -c | sort -rn | head -20`.
- Show up to five candidates, worst first: files, what hurts today with one real example, the change, a sketch of before and
  after, and how sure you are (strong, worth a look, a guess). A bug you met on the way is a candidate of its own.
- End by asking which one. Then settle its open decisions as in "Grill me" (`planning.md`) and build only that one:

1. Say what hurts, with an example: "adding a status means editing nine files".
2. Pin today's behaviour with a few tests at the outer edge.
3. Move in small steps that each keep the tests green. Never mix moving with changing behaviour.
4. For a big replacement: put the new one beside the old behind the same calls, move callers a few at a time, compare
   results, then delete the old. Finish the deletion, or you now own two. Where small pieces went behind one door,
   test at that door and delete the tests of the pieces.
5. Stop when the pain in point 1 is gone.
