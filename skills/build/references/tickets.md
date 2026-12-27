# Tickets: cutting them, doing one, sorting what comes in

Whatever goes into a tracker is seen by others, so it needs the user's yes. Find out once which tracker the project
uses (GitHub, GitLab, Linear, files in a folder) and note it in the agent rules file.

## From a spec to tickets

1. Do this in the chat where it was talked through: the reasons are there. Else fetch the spec with its comments.
2. Read the code it touches and cut thin slices. Each works end to end and gets a fresh chat of its own. A tidy-up that
   makes the rest easy comes first.
3. **Show the list before you create anything:** number, title (the result), waits for, what works afterwards. Ask
   until you have a yes: is one too big or too small, is every "waits for" real, should some be joined or split?
4. Create first what waits for nothing, so that later ones can point to it. Use the tracker's own links
   (`gh issue create --parent 12 --blocked-by 34`), or else the first line below. The parent stays open and unchanged.

```markdown
Part of #12. Waits for: #34, or nothing.
**Result:** <what someone can do afterwards, from the first click to the stored value>
**Done when:** - [ ] <each one can be tried on its own>
**Where to look:** <area, contract, a similar feature. No paths or line numbers, since it may wait for weeks>
**Not here:** <left out on purpose>
```

A wide mechanical change (a rename across 80 files): add the new next to the old, move callers in batches, remove the
old. If the batches cannot stay green one by one, put them on one shared branch, with a last ticket "join and check".

## "Do ticket 12"

1. Fetch it with its comments and its parent. Say the title back. Something unclear: ask now, not halfway.
2. See that what it waits for is really closed. If it is not, say so and offer one that waits for nothing.
3. Build it test first, through the doors the spec names. Types and the one test file often, the whole set at the end.
4. Go through "Done when" with proof for each box, then compare the diff with the ticket: missing, extra, different.
5. After a yes: commit or pull request with its number, close it the way this tracker does, say which are free now.

## Sorting what comes in

"What needs me?" gets one table, oldest first: new ones, half-sorted ones, and those where the reporter has answered.

| State | It means, and what you leave behind |
|---|---|
| New | Nobody has judged it. Give it one kind (fault or wish) and one of the states below |
| Waits for the reporter | A comment with what is already clear and the exact questions. It says that an AI wrote it |
| Ready for an agent | A brief: today's behaviour, the wanted one with its errors, shapes and contracts, checks, what is out of scope |
| Needs a person | A decision, an account or a judgement only they have. Say which |
| Will not be done | One short file per idea with the lasting reason and the links. "No time now" is a delay, not a no |

- Search the code for what it does, not for their words: it may exist already. Then say where, and close it after a yes.
- A fault: try to see it yourself before you ask the reporter anything.
- A wish: look at the files of rejected ideas first. It comes back? Name the old reason and what has changed since.
