# Refine and review

**Refine** ("polish", "tidy it up", "something is off", or the second round after a build) changes things. **Review** ("what
do you think", "critique", "audit") changes nothing: it ends with a list and a question.

## Refine: one pass after the other, each over the whole screen

A fault at the bottom hides under polish on top, so keep the order. Do the whole way through a task evenly, not one corner.

1. **It works.** Blocked tasks, lost input, a false state, then the missing states: loading, empty, failed, one, many, no
   permission.
2. **Everyone can use it.** Names, keyboard, focus, contrast, 200% zoom.
3. **Arrangement.** Order, groups, edges, widths. Then the foot of the first screen: a card or picture ends whole or is
   clearly cut by about 100px, never by a sliver.
4. **Words.** `copy.md` for pages that sell, "Wording" in `craft.md` for screens.
5. **Type, then colour.** Sizes and weights in use against the list in `DESIGN.md`, and every colour with a job.
6. **Detail.** Corners, icons, optical centring, lines, shadows, equal heights in one row.
7. **Movement.** `motion.md`, and taking out before adding.

Then draw the page again and look at it from the start. For each fault take the first of these that works: **delete it, use
the browser's own element, use the project's own part or token, correct the value, and only then add something.** A
difference in taste without a fault anyone can see is not a finding.

## Review: what the report holds

1. **Look first, measure second.** Judge the pictures by eye, then run `scripts/check-page.js`; its list pulls the eye along.
   For a new look or a whole site let a fresh agent judge: it gets the pictures, the request and `DESIGN.md`, not your
   opinion. Did the builder judge alone? Say so.
2. **The verdict in a sentence:** made for this product, or could it be anyone's? Then two or three things that are good and
   must stay.
3. **One table, worst first, at most 15 rows:** how bad, where, what is there now, what to do, why it matters to the person
   using it. One cause is one row that names all its places. What blocks is never cut to keep the list short.
4. **What was looked at,** pass by pass, with "not checked" where that is so.
5. **Ask which of these to fix.** Then stop.

**How bad**

| | Means |
|---|---|
| Blocks | A task cannot be finished, or somebody is shut out |
| Serious | People would write to support about it, or it fails WCAG AA |
| Annoying | There is a way round it |
| Polish | Only a trained eye sees it. Name few of these |

**These always block:** a control without a name, no visible focus, something only a mouse can do, content lost at 320px or
200% zoom, failing contrast, a meaning carried by colour or movement alone, deleting without a question or Undo, a value
nobody can read in full, hidden content without a hint that there is more, an error without a way out.

## Ways to look at a screen

- **Squint, or blur the picture.** What is first, what second, what belongs together? It has to be the order the task needs.
- **Count.** One thing leads. Groups of about four. One decision at a time, with few choices. Nothing to remember from the
  screen before. Four misses of these mean "too much at once".
- **Walk the main task as three people** who fit the product: one in a hurry who knows it, one who sees it for the first
  time, one with a keyboard or a screen reader, on a phone with one hand, or trying to break it. Note where each of them got
  stuck.
- **Ten questions, 0 to 4 points each,** when they want a score to compare later: does it show what is going on, speak their
  language, let them undo and leave, stay consistent, prevent mistakes, show instead of asking to remember, offer shortcuts,
  leave out the unnecessary, help out of errors, explain itself? Real screens often reach 20 to 32 of 40. Keep the score in a
  file, so that the next one shows the change.
- **Find what jumps:** a `PerformanceObserver` for `layout-shift` on a slow network without cache, also after pressing
  things. It names what was moved; the cause grew above or beside it.

## Pictures that count

Before you judge a picture make sure that it is the right page, that the movement is over, and that no part is blank because
it waits for the scroll. A hidden part that gets "repaired" becomes a real fault. A picture proves an arrangement, never a
gesture, and Chrome does not prove Safari.

## Rounds

Look, fix everything in one go, look again: two rounds, three at most. Each finding ends as solved, partly solved or open.
Stop when a round changed nothing. A finding you think is wrong gets a reason. Nobody hides an element, empties a text or
detects the test browser to get a clean list.
