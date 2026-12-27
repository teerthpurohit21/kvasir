# Screens people work in

Apps, dashboards, admin pages, lists and forms that somebody uses every day. These defaults come from many real corrections,
so each one prevents a complaint that was already made. They settle how a screen **works**. How it looks comes from
`DESIGN.md` and the product, and their words overrule everything here.

## Before you build

- **Write five lines:** who uses it and for what, the one main action, the screen it has to match, what is in view at first
  and what is behind a click, which states exist.
- **Check the data.** List each figure and field and the endpoint it comes from. No source? Build the source or leave the
  field out. The browser calls the backend, or a database whose row rules are on and tested (`database` skill).
- No data yet, as in a new project? A small seed of believable records behind the same interface the real data will use,
  labelled as sample data on the screen and listed as open. Never as the starting value or the fallback of a live screen:
  there it says loading, empty or "cannot reach the server".

## What is on the screen

1. **The answer to the screen's main question comes first.** Today's work, a list, a figure, a map or a chart: what people
   came for decides what leads, and one thing leads.
2. **Less on the screen.** What is needed to choose is in view, the rest appears on click. Cut repeated facts, helper
   sentences, counters nobody uses, and columns that can sit as a second line under the name.
3. **Use the window.** Tables and boards take the width there is. A width limit belongs to prose and forms. A name and its
   amount stay close enough to read as one line.
4. **One job per page, few tabs.** Another view of the same data is a filter, not a tab. A truly separate thing gets its own
   page.
5. **Navigation costs room on every screen.** Up to about five places fit in a slim bar or a home screen of links with Back.
   Many places used all day may earn a side bar (240 to 280px, header 56 to 64px). Controls look and work the way people know
   them, also in a look with a strong idea.
6. Rows of 32 to 40px with one line each when it is dense, 48 to 64px when it is airy or used by finger. One level of boxes.
   Controls in one row have one height. After adding a column or a control look at 1280px with the longest real values: every
   column still shows its content.

## Lists and records

7. **Every list that can grow gets sort, filter, search and paging without being asked.** Sorting by clicking the heading.
   Filters as dropdowns, several choices where it helps, dates with presets (today, last 7 days, last 30 days). A long
   dropdown can be searched by typing. An owner filter starts with the signed-in person and has an "everyone" choice.
8. **Text, names, ids and dates left. Amounts that people compare right,** with digits of equal width and the same decimals.
9. **Names, counts and tags open something.** A count opens the list it counted. A zero without a list is plain text.
10. **A record opens beside its list,** in a side panel with the full profile in sections. Too much for a panel gets a full
    page. A dialog is for a short task, a stepped send or approve flow, or the full text of a message. No tall fold-outs
    inside rows.
11. **Long text sits in a small scrolling box** with its first lines and a button for the full view.
12. **Back returns to where they were,** with filters, page and scroll kept. Losing them is a bug.
13. A record people know from daily life (a payment, a message, a booking) may be more than a table line: a tile with name,
    one line of detail and the figure on the right, grouped under Today, Yesterday or a date. Many rows to compare or change
    stay a table.
14. A ranked list shows the rule behind its order. A tag explains itself on hover and on focus. A list with a limit says "200
    of 1,340 shown". "New" means that this person has not seen it.

## Doing things

15. **Bulk first.** What can be done to one row will be done to two hundred: tick boxes, one action bar, "Save (n)".
16. **Show before sending.** What leaves the system gets a preview with every field editable. Several at once: step through
    with Next.
17. **Do the work for them.** Fill in what is known, preselect the likely choice, ask only for what is missing. All of it
    stays editable.
18. **What a person typed is theirs.** It is saved on a pause and on closing. No reload, no late answer and no AI result
    writes over it, and several saves of one record run one after another. Two fields that belong together change together.
19. **One function decides whether an action is possible,** and gives the reason. The button and the message both come from
    it.
20. Back sits on the left, the main action on the right, in the same place on every page.
21. What a role cannot use is hidden. An expired sign-in returns to the same page. When two people act at once, the second is
    told. "Cannot reach the server" is never shown as "wrong password". A panel cannot be closed in the middle of something
    that cannot be undone.

## Speed

22. A screen opens in under a second, right after a release too. One page of 15 to 25 rows comes from the server, never the
    whole table. Search waits about 250ms after typing and drops stale answers.
23. Load once and together, so that half a screen does not jump in later.
24. Fetch ahead politely: a heavy record starts loading when the pointer settles on its link or it gets focus, once, then
    from the cache. A click always goes first.
25. Long jobs show live status, the queue, an estimate and Cancel. They survive a closed tab and cannot be started twice.
26. After a release an open page says so in a bar with a button. It never reloads by itself.

## One view at a time

- Rows, filters, drafts and marks belong to the record, the tab and the person they were made for: `key` them by it. Under a
  new heading never stand the rows of the last one, not even for a moment. An answer that comes late is checked against what
  is open now.
- After saving, the row changes or leaves the list at once. Loading again keeps the selection, the open row and the place.
- Signing in and out empties every store. In the browser stays only what the server cannot give back.
- A setting that points to a screen or a choice which no longer exists falls back to one that does.

## Colour with a job

- Status has one language: good or done, needs a look, blocked or failed, information, not started. A tag has the same colour
  on every screen. Ask what a colour should be based on if it is not obvious.
- A good starting tint is `color-mix(in oklab, var(--good) 10%, var(--surface))` with darker text of the same hue.
- **Several kinds of data** (income, costs, savings): each keeps one hue on every screen, and what can be pressed gets a
  colour none of them uses. Otherwise the same orange means "press me" and "money spent".

## Charts and figures

`charts.md` has the forms, the colours, the honest drawing and the pointing. A figure without its period, its unit and what
it is compared with is not finished.

## When a value changes

Keep the element and move it from the old value to the new one: a bar changes length, a row glides to its new rank. It starts
from where it is now, also when a second change comes during the first. Still are: the first drawing of a page, typing, the
arrow keys, and anything under a dragging finger. Durations are in `motion.md`.
