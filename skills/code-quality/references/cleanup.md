# Clean-up pass

For "deslop", "clean this up", "remove the AI slop", and as the last pass over your own change before it is shown.
This pass edits code. Behaviour stays the same.

While building, do not worry about every item here. Build it, then make this pass with the list in hand.

**Scope:** only lines this branch added or changed: `git diff $(git merge-base HEAD main)`, plus uncommitted work and
new files. Old code stays as it is, unless the user names it. **No commits yet?** That command fails, and every file is in
scope: `git ls-files -co --exclude-standard`.

## Before you edit

- Tests pass now. If the code has no test and the clean-up is more than comments, write one that pins today's behaviour.
- Read one or two older files next to it. Their style is the target, not yours.

## Remove

- Comments that repeat the code, describe the edit ("now uses the new helper") or speak to the reviewer.
- Checks for states the types or the caller already rule out; try/catch around code that cannot fail; a catch that
  hides the error or returns a harmless-looking default.
- Casts, `any`, ignores and disabled lint rules that only silence a complaint. Fix the type.
- Variables used once whose name adds nothing, wrappers that pass through, options nobody sets, exports nobody imports.
- Old code kept "for compatibility" that nothing calls. Search for the name as a string too before deleting.
- Debug output, leftover scripts, commented-out code, documents nobody asked for.
- Log lines and messages in a different voice from the rest of the project.

## Reshape

- Deep nesting: return early.
- A new helper that doubles an old one: use the old one.
- Two new near-copies that must change together: one function.
- **The second copy in another file.** Reading file by file never shows it. For each type, list of choices, set of labels, rule
  and sum in the change, search for its **values**, since the copy has another name. Two screens had the same list with two
  different labels for one choice. Then run the copy and leftover detectors in `tooling.md`.
- A variant (bulk form, second template) calls the original's rules. A test fails when it holds a limit of its own.
- A rule moved into one function: delete the old helper, not only the calls to it, or the next person uses it again.
- A name that needs its comment: a better name, no comment.

## Keep

- Input checks at a trust boundary, handling that prevents data loss, security, accessibility.
- Comments that say **why**: a limit, an outside quirk, a decision.
- **Comments and headers the project requires.** Some projects want a summary at the top of every file, or a comment
  on every function. Their rule wins over "fewer comments".
- Anything you do not understand. Ask, or look at its history first.

## A large or scripted clean-up

- The working tree is clean first, and you note the commit. If it is not clean, stop and ask. Never stash or discard someone's
  work to get there.
- Sort files into your own code, copied-in libraries and build output. Only the first kind is cleaned.
- Two steps: a dry run that lists every change, then the change itself after a yes. Skip strings and code blocks that only
  look like a match.
- After a rename, search for the old name. What is left should be there on purpose.
- "Nothing uses this" holds only after searching tests, settings, scripts and names built from strings, and after checking
  that the search was not cut off by a limit.
- Checker output is fixed in the code. Do not delete the entry, move the line or edit the report until the warning stops.

## What was put off

Asked "what did we put off?", list every mark: `git grep -nE '(#|//|/\*|--|<!--) ?shortcut:'`. Show the place, what was
kept simple, its limit, and what has to happen before it must go. A mark without an end is the one to settle now.

## Finish

Run the same tests again, plus the linter and type checker. Then reread the diff once: every remaining line should have
a reason you can name. Report in one to three sentences: what went, how many lines, and anything you left on purpose.
A bug found on the way is reported, not quietly fixed inside a clean-up.
