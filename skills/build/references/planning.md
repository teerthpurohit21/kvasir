# From a wish to a plan

Cutting a plan into tickets, doing a ticket and sorting issues: `tickets.md`.

## Brainstorm

For "let's think this through", also outside software (a talk, a shop, a move). The idea stays theirs and gets clearer.

1. Read what exists. Say back in their words what they want, for whom and why, add what you found that matters for it,
   and ask the one question that changes most.
2. **Until you know why they want it, ask open questions without example answers:** Why now? What have they tried?
   What have they seen elsewhere and liked, or hated? An example given too early becomes their answer.
3. The why is clear: offer two or three ways, each with what it gives and costs, and your pick. Leave out any that
   works against the why.
4. Several projects in one wish: say so, put them in order, go on with the first.
5. Looks, layouts and flows: show first (a text sketch of a few lines, or two to four small pictures), then ask.
   Scope and technique: ask in words.
6. Play each settled part back in 300 words or less and ask what is wrong with it. Mark what they said and what you
   filled in. "Sounds good" to an idea is not a yes to a plan.
7. Write it down as the spec below. Give only that text to a fresh agent: "What would you have to guess?" Settle the
   small gaps yourself and bring the user the rest in one message.

Code, set-up and installs wait for a yes to the design. They did not ask to think it through? End your question with
the design you would build, so that one "yes" is enough. "Skip the questions": name your main choice and build.

## Grill me

For "grill me", "challenge this", "stress-test this", or a plan with holes. The aim is a shared picture.

1. Read the plan and the code first. Answer from there whatever can be answered from there.
2. List the open decisions as a tree: which ones decide the others? Start at the root.
3. **Ask in rounds:** every question whose earlier answers are settled, numbered, in one message. The ones that hang on
   an open answer wait for the next round. A beginner gets one at a time. Each question says in plain words what is
   decided, your recommended answer and why, so that "yes" is enough, and what changes if they choose otherwise.
4. Look facts up yourself while they answer. A decision is theirs: do not fill one in for them.
5. Use made-up cases to find the holes: "Two people press it at the same moment. What should the second one see?"
6. When their words clash with the code or with each other, say so and ask which is right.
7. Stop when the remaining questions would not change what is built. Walk every branch if they said "relentless" or if
   it cannot be undone. Then write down what was decided and what was rejected, and get a yes on that.

"You decide" is an answer. Take your recommendation, write it down as yours, and go on.

## The spec

"Write the spec" after a talk means: put together what was said, without a new interview. Read the code, the glossary
and old decisions first. Ask only what is still open, and which doors (public calls) the tests go through. One page if
possible; longer when several people or agents build from it, and then with every user action. It says what and why,
and leaves the how to the plan.

```markdown
# <Name>
**Problem:** <what hurts today, for whom, in their words>
**Result:** <what they can do when this is finished>
**Must:** 1. As <who> I can <action>, so that <result>. 2. ...
**Must not:** <what would make it a failure even if it works>
**Not now:** <left out on purpose>
**Contracts:** <calls, stored data and messages that change, in words>
**Tests:** through <the doors, as few and as far out as possible>, written like <an existing test>
**Decided:** <choice>, because <reason>. Rejected: <option>, because <reason>. Left to the builder: <...>
**Edge cases:** <empty, twice, no rights, slow, wrong input> -> <what should happen>
**Open:** <question, who answers it>
```

- Every "must" is something you can try and see. "Fast" becomes "the list shows within one second with 10,000 rows".
- No file paths and no code, because they go stale. A shape from a prototype may stay if it says more than words.
- The code shows what happens today, not what the business wants. Prices, limits, legal duties and who it is for
  come from a person.
- If a "must" turns out to be impossible, never drop it quietly. Mark it changed, with the reason.

## The plan

Before you plan in an existing project, look in the history and the decisions for the same idea tried before. "This
was dropped in March because of X. What is different now?"

Written for someone good who has never seen this code. It holds the decisions they could not make alone:

```markdown
# Plan: <name>        Spec: <path>
**Approach:** <two or three sentences>. Considered: <other way>, not chosen because <reason>.
**Rules for every step:** <versions, exact wording, limits, what never to touch>

### Step 1: <a result, such as "a refund can be stored">
Files: create `...`, change `...`, test `...`
Uses: <function or shape from an earlier step>. Gives: `create_refund(order_id: int, cents: int) -> Refund`
Test first: `test_refund_cannot_exceed_order` asserts <exact result>
Check: `pytest tests/test_refunds.py` -> 3 passed
```

- A step ends in something that works and could be reviewed alone. Fold set-up into the step that needs it.
- Give signatures, names, exact values and the check. Leave out function bodies: a plan longer than its code has
  written the code twice.
- "Handle edge cases" and "add validation" decide nothing. Name the case and the result.
- Look up every existing name and path you mention. Then read the spec again: does each "must" have a step?
- List the five most likely ways it will hurt a user that no test covers yet, and give each a step.

**A change to data, sign-in, a public interface or a release** also has in its plan: the order of release, the way back,
what cannot be undone, and what you could not confirm. Afterwards compare the real diff with it.

Mark the gates: a migration, a deploy, a paid run or sending needs its own yes. Ask for a yes on the plan once, then
build without asking at every step. Stop only at a gate, or for the reasons in `SKILL.md`, section 3.

## When even the way is unclear

Too big for one chat, and nobody can name the steps yet: keep a map, as a file or an issue, with the goal, what is
decided (one line and a link each), the next sharp questions, what is still fog, and what is out of scope. One chat
settles one question and updates the map. Building starts when the way is clear, with the spec.

## Prototype

- Write the question at the top: "does this flow feel right with 200 rows?"
- **Logic question:** one page that opens with a double click. The rules apart from the page, buttons in the words of
  the business, the full state after each press, and ready-made cases: the normal way, an edge, something forbidden.
- **Look question:** three versions, at most five, inside the real page with real data, switched by `?variant=b`. They
  differ in arrangement and in what leads, not only in colour. Nothing is saved, and the switch is off in production.
- No tests, no polish. Mark it as throwaway and keep it on a branch of its own.
- Write down the answer. Then build the real thing properly; do not grow the prototype.
