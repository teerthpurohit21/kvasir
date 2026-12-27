# Questions, specs, plans and tickets

## Grill me

For "grill me", "challenge this", or a plan with holes in it. The aim is a shared picture, not a long list.

1. Read the plan and the code first. Answer from there whatever can be answered from there.
2. List the open decisions as a tree: which ones decide the others? Start at the root.
3. Ask one at a time, or a small numbered batch if they do not depend on each other. Each question has:
   - what is being decided, in plain words, with an everyday example if it is technical
   - your recommended answer and the reason, so that "yes" is enough
   - what changes if they choose otherwise
4. Use made-up cases to find the holes: "Two people press it at the same moment. What should the second one see?"
5. When their words clash with the code or with each other, say so and ask which is right.
6. Stop when the remaining questions would not change what is built. Then write down what was decided and what was
   rejected, and get a yes on that.

"You decide" is an answer. Take your recommendation, write it down as yours, and go on.

## The spec

One page if possible. It says what and why, and leaves the how to the plan.

```markdown
# <Name>
**Problem:** <what hurts today, for whom, in their words>
**Result:** <what they can do when this is finished>
**Must:** 1. <behaviour someone could check> 2. ...
**Must not:** <what would make it a failure even if it works>
**Not now:** <left out on purpose>
**Decided:** <choice>, because <reason>. Rejected: <option>, because <reason>.
**Edge cases:** <empty, twice, no rights, slow, wrong input> -> <what should happen>
**Open:** <question, who answers it>
```

Every "must" is something you can try and see. "Fast" becomes "the list shows within one second with 10,000 rows".

- The code shows what happens today, not what the business wants. Prices, limits, legal duties and who it is for
  come from a person.
- If a "must" turns out to be impossible, never drop it quietly. Mark it changed, with the reason.

**What to build first?** Score each wish 1 to 5: how much it helps, how sure you are, how much work. Take help times
sureness divided by work. Then look at what waits for what.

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
- Put gates in the plan: which steps need a person's yes, such as migration, deploy, paid run or sending.

**Before a change to data, sign-in, a public interface or a release**, list: who calls it, what is stored or cached,
which tests and documents speak of it, the order of release, the way back, and what cannot be undone. Mark what you
could not confirm. Afterwards compare the real diff with the list.

Ask for a yes on the plan once. After that, build without asking at every step. Stop only at a gate, or when the plan
is wrong.

## Tickets

- One ticket is one thin slice that works end to end and fits one fresh chat.
- Title says the result. Body: why, what must be true at the end, where to look, what is out of scope, what it waits for.
- Draw which ticket blocks which. Whatever nothing blocks can be done in parallel.
- A wide mechanical change (a rename across 80 files): add the new next to the old, move callers in batches, remove the old.
- Show the list before creating it in a tracker, since others will see it.

## Prototype

- Write the question at the top: "does this flow feel right with 200 rows?"
- Logic question: one small page or script with buttons and the full state printed after each step.
- Look question: three clearly different versions on one page with a switch.
- No tests, no real data, no polish. Mark it as throwaway and keep it out of the main branch.
- Write down the answer. Then build the real thing properly; do not grow the prototype.
