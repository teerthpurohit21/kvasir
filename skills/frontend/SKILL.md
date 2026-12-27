---
name: frontend
description: Load first, before the first look or edit, for anything people see, such as a screen, page, dashboard, table, form, component, landing page, phone view or app, CSS, Tailwind, React, Vue, Svelte or Angular work, animation, dark mode, accessibility, a page that draws or scrolls slowly, and any complaint that something looks off, empty, cluttered, generic or "vibe coded". Designs, builds, restyles and reviews interfaces so that they are clear, fast and do not look AI-made, also for people without design experience.
---

# Frontend

House rules for interfaces that people work with all day and pages that make people decide. They come from hundreds of real
corrections, so most of them prevent a complaint that somebody has already made.

**Order of authority.** The user's words in this task, then the product that already exists, then section 1 and the table
in section 3, then the checks, then the reference files. A reference the user gives (screenshot, site, video) counts as their
words: match it closely, including layout and colour, but keep what they love in the product they have. Ask which screen that is.
Everything here is a default they can overrule.

**Pick the kind of surface first.** It settles most later arguments.

- **Product screen:** people work in it. Goal: fast, familiar and calm, with a face of its own. The default and the usual case.
- **Marketing page:** a visitor decides something. Goal: one clear offer with its own character.
- **Reading page** (docs, article, help): people read or look something up. Goal: structure, search and a calm column of text.
- A page where outsiders do one task (book, order, sign up) is a product screen with a headline that says what it is for.
- A tool's landing page is marketing. A sign-in, pricing or keys page inside a product follows the product.

**If the user has no design experience,** do not ask them to choose fonts or spacing. Ask who uses it, for what, and for one or
two sites or apps they like. Decide the rest, or show two or three versions that differ in one named thing (layout, density,
mood) with real content, and let them point. Nothing to match? Seven finished looks are ready to be pointed at:
`references/styles.md`. The user calls it dull, or you want your own direction: `references/new-look.md`. Safe greys with one
accent are correct and forgettable.

## 1. House rules

### Look and structure

1. **Make it look like what is already there.** The most common correction of all. Before writing a
   component, open the nearest finished screen in the product (or a sister product) and copy its header,
   row height, chips, side panel, dialog, type sizes and spacing. Reuse its components, do not imitate
   them. People should not notice they moved to another tool. A new look is wrong unless asked for.
2. **Copy the behaviour too, not just the paint.** A new variant needs the same filters, steps and
   saving as the screen in use. A lookalike with missing features gets sent back.
3. **Clean means less on the screen.** The first screen shows what is needed to choose; the rest
   appears on click. Cut repeated facts, helper sentences, counters nobody uses and
   columns that can sit as a second line under the name.
4. **Compact, with one thing that is big.** Small boxes and one-line rows, and per screen one figure or name that answers
   its main question at three to six times the body size. No slogans, and no row of equal big numbers unless they are the parts of
   one drawing or sum.
5. **Use the whole window.** A product screen has no empty canvas on the left and right and no small card floating
   in the middle. A width limit belongs to prose and forms, not to the page. Tables span it, but a name and its
   amount stay close enough to read as one line.
6. **Straight edges, equal boxes, enough gap.** Alignment slips are noticed at once. Boxes of the
   same kind have the same size. Filter bars, headers and rows share one left edge. Expanding a row
   indents the child table, never the parent name.
7. **Text and identifiers left, amounts right.** Money, counts and quantities that people compare down a column are
   right-aligned with tabular figures and the same decimals, heading included. Ids, dates and codes stay left.
8. **One job per page, few tabs.** Do not add a tab for another view of the same data; add a filter.
   Give a truly separate thing its own page, and split a crowded page into steps or pages.
9. **No left sidebar by reflex.** It takes width on every screen. For up to about five places use a home
   screen of cards plus a back button, or a slim top bar. Many places used all day may earn one.

### Colour

10. **Colour must mean something, and there must be some.** All grey looks unfinished, strong colour
    everywhere looks loud. Land in the middle the first time: calm surfaces, status in soft tints on chips, checks and
    rows, and strong colour for the main kinds of data, never shared with buttons and links.
11. **One convention everywhere.** Green is good or done, amber needs a look, red is blocked or
    failed, blue is information, grey is not started. A tag has the same colour on every screen. Ask
    what the colour should be based on if it is not obvious.
12. **Light by default for a new product,** unless the example is dark. A dark theme is a second full set
    of colours, on a very dark ground of the product's own hue: `references/new-look.md`, section 5.

### Tables, details and flow

13. **Every list that can grow gets sort, filter, search and paging without being asked.** Sorting is by clicking
    the column heading. Filters are dropdowns, multi-select where it helps, with date presets (today, last 7 days,
    last 30 days). A dropdown with many choices needs typing to search and its own scroll. Default the owner filter
    to the signed-in person, with an "everyone" choice.
14. **If it looks clickable, it is.** Rows, names, counts and tags open something. A count opens the
    list it counted, and a zero without a list is plain text.
15. **Clicking a record opens a side panel** with the full profile in sections, beside the list. If
    the content does not fit well there, use a full page. Use a dialog for a short task, a stepped
    send or approve flow, or the full text of a message. Avoid tall fold-out sections inside rows.
16. **Long text sits in a small scrolling box** showing the first lines, with a button for the full
    view. Never let one long message push the page down.
17. **Back returns to where they were,** with filters, page and scroll kept. Losing them is a bug. Put Back on the
    left and the main action on the right.
18. **Bulk first.** If something can be done to one row it will be done to two hundred. Give tick
    boxes, one action bar and "Save (n)", so that nobody opens each record to repeat an action.
19. **Show before sending.** Anything that leaves the system gets a preview with every field editable
    (to, copy, subject, body with formatting, attachments). For several at once, step through them
    with Next.
20. **Do the work for them.** Fill in what is already known, preselect the likely choice, detect the
    owner from the sign-in, and ask only for what is missing. Everything filled in stays editable.

### Truth and explanation

21. **Every number comes from the real source.** No sample rows left in, no hardcoded figures, no figures computed
    twice in the browser. If data is missing, say so or leave the element out.
22. **Zero and blank must explain themselves,** or everyone asks "why is this empty?". Tell apart: nothing exists,
    filtered out, not loaded yet, failed, not checked. A field that can only ever be zero is removed.
23. **Unknown is not a failure and not a full score.** Show "Not scored" or "Check by hand" in amber,
    never red, never 100.
24. **Say why.** A ranked list shows the rule behind the order. A tag explains itself on hover and on
    keyboard focus. A greyed-out button says what is missing.
25. **Never show the same thing twice.** Two buttons with one label, a repeated name, two "owner"
    fields or the same person in two rows are all bugs.

### Speed

26. **Fast above all.** A tab should open in under a second, right after a deploy
    too. Fetch one page of 15 to 25 rows from the server, never the whole table.
27. **Load once, together.** Do not let half a screen appear and then the other half jump in. Request
    in parallel and reserve the space.
28. **Fetch ahead, politely.** Start loading a heavy record when the pointer settles on its link or
    it gets focus, once, and cache it. Load likely next pages when idle. A click always goes before this.
    Never fetch on every hover or scroll event.
29. **Always show progress.** A loading state on every wait. Long jobs show live
    status, the queue, an estimate and Cancel, survive a closed tab, and cannot be started twice.
30. **The screen updates itself.** After a save the row changes at once and rolls back with a message
    if the save fails. No manual refresh button as a substitute. Whatever can be taken back offers Undo in that message.

### Words

31. **Few, plain words.** A non-technical person reads it once and acts. No
    internal service names, field names, codes or curly-bracket placeholders. Show a country's name,
    not its code.
32. **No em dashes in interface text or generated messages:** readers take them as a sign of machine
    writing. No names or headings in all capitals.
33. **One date format across the product.** Follow the product, else the users' country. If they are
    spread out, write the month as a word (`3 Mar 2026`), because 03/04 means two different days. Name
    the time zone wherever a time matters.

### Working style

34. **Build it, don't discuss it.** State the direction in a few lines and start, unless a plan must be
    approved first or the step cannot be undone. A real screen gets better answers than a question.
35. **Fix the class of problem.** When one screen is corrected, look for the same fault on the other
    screens and fix it in the shared component.
36. **"Remove" and "hide" differ.** Hide means keep the code and take it off the screen. Say which
    one you did.
37. **"Still the same" is the sentence to prevent.** It comes from work that was called done without being
    looked at. Section 6 is not optional.
38. **Remember a correction as a rule.** Write it with its reason where the next session reads it (for
    example `DESIGN.md`). If a machine can check it, make it a lint rule.

## 2. Workflow

1. **Look first.** Open the running screen, the nearest finished screen, the shared components and the design
   tokens. Read `PRODUCT.md` or `DESIGN.md` if present. Note the stack and keep it. For an empty project the default
   is React, TypeScript, Vite, Tailwind and shadcn/ui in front of a Python API (`build` skill), all well documented. A small page for
   one person needs only one HTML file.
2. **Write five lines and carry on:** who uses it and for what; the one main action; the screen being
   matched; what is on the first screen and what is behind a click; which states exist.
   Marketing pages add: the offer in one plain sentence, a palette and typefaces that fit the subject
   and why, and the one memorable thing.
3. **Check the data.** List each figure and field and the endpoint it comes from. If one has no source, build the
   source or leave the field out. The browser calls the backend API, or a database whose row rules are on and tested
   (`database` skill), and holds no secret key. No data yet, as in a new project? Use a small seed of believable
   records behind the same interface the real data will use, label it as sample data on the screen, and list it as
   open.
4. **Build in this order:** structure and data, spacing and alignment, type, colour, states, words,
   interaction, motion. Spacing before colour, because colour hides bad layout. A new look is decided before step 1.
   In a first project this whole list comes after one path works (`build` skill).
5. **Run the checks in section 4** across the whole change, not one corner.
6. **Look at it in a browser** (section 6). Collect every fault, fix them together, look again. Three
   rounds is normally enough.
7. **Remove leftovers:** debug output, unused styles, dead experiments, values that have a token.

Refining keeps the current look, text and behaviour. Redesigning keeps the content and functions and
replaces the look. Do not mix the two, and never redesign by surprise. Asked to improve a good screen?
Fix the few faults, or say there are none.

## 3. Product screen or marketing page (for numbers, use section 4)

| Question | Product screen | Marketing page |
|---|---|---|
| Who decides the look? | The existing product. With none, or when a redesign is asked for: `references/new-look.md`. | The brief or reference, then a direction drawn from the subject. |
| Boldness | One large object made from the product's own data on the main screen. Precision everywhere else. | One bold idea, everything else quiet. |
| Colour | Calm surfaces, one fixed strong hue per main kind of data, another colour for controls, soft status tints. | A committed palette is welcome if the subject supports it. |
| Type | One sans family, few fixed sizes, one of them really large. | One or two families, real contrast in size. |
| Card sizes | Same kind, same size. Only a home screen of links may mix sizes by importance. | Vary them so it does not read as a template. |
| Number alignment | Amounts right, identifiers left (rule 7). | As the design needs. |
| Dialogs | Allowed for the cases in rule 15. | Avoid. |
| Hover | Colour or surface step. On a chart: the exact values, and the matching parts elsewhere. | A small lift or image zoom is fine. |
| Page-load motion | None. | One short entrance and at most one or two set pieces. |
| Height | As long as the data needs, paged. | Compose the first screen whole; a small offer can be a single screen with no scroll. |
| Stop for approval of a direction? | No. For a new look show running versions and carry on with your choice. | Only when replacing an existing brand. |

## 4. Checks

**Layout and spacing**
- Work on a 4px grid for gaps, padding and set heights. Inside a group is tighter than between
  groups. A heading sits closer to its own content than to what comes before it.
- Rows 32 to 40px, one line each. Panels pad 16, cards 16 to 20, page edges 24 to 32.
- One card level. No card inside a card. Inner radius is the outer radius minus the padding.
- Nothing cut off: check the last column, the last tab and open menus. Menus escape containers that
  scroll or clip. Tall dropdowns stop at about 320px and scroll.
- Sticky bars and pinned panels never cover content or trap scrolling.

**Type**
- App sizes: 13 to 16 for data and text, 12 for captions, 16 to 20 for section titles, 24 or more for the page title,
  40 to 100 for the one key figure, which may also be lighter or bolder. Weights 400, 500 and 600. Prose lines
  stay under 75 characters.
- Sentence case. `font-variant-numeric: tabular-nums` on figures. One number format per screen.
- Never below 12px on desktop. Inputs are at least 16px on phones, or iOS zooms the page.

**Colour**
- Every colour is a token. Text contrast 4.5:1, large text and control edges 3:1, in each theme used.
- Status is never colour alone; add a word or an icon.
- Good starting tint: `color-mix(in oklab, var(--good) 10%, var(--surface))` with darker text of the
  same hue. If asked for more colour go to 16%, for less go to 6%, rather than adding hues.
- One colour for the main action, the selection and focus, and no data uses it. A chart of one thing has one colour. The
  main kinds of data keep their own hue on every screen. Fills are 3:1 against the ground they stand on.

**States: build all of them**
- *Loading:* a skeleton in the shape of the content, no jump when it lands.
- *Empty:* what belongs here, why it is empty, and the button that fills it. "No matches" is a
  different message, with Clear filters.
- *Error:* what failed, whether anything was saved (only if you know it), and Try again. Keep what the user typed. A task of
  several steps goes on at the one that failed.
- *Partial:* one failed section does not blank the page. A period that is still running or lacks data looks unfinished in
  every bar and total, and never wins a ranking or enters an average.
- *Long and odd text:* a 60-letter name, one unbroken string, no photo, 0, 1 and 10,000 items.
  Clip with an ellipsis and offer the full text.
- *Controls:* default, hover, focus, pressed, disabled with a reason, busy.
- *People:* hide what a role cannot use; an expired sign-in returns to the same page; when two act at
  once the second is told, and nothing happens twice.

**Motion**
- 120 to 200ms, ease-out, to show what changed; up to 350ms when a value itself moves to its new place. Animate `transform`
  and `opacity`; name the properties, never `transition: all`.
- A main chart answers when it is touched: pointing, sliding and arrow keys choose a part, and the page follows.
- Nothing loops unless it reports live work. Honour `prefers-reduced-motion`.

**Accessibility**
- Real `button`, `a`, `label`, `table`, `dialog`. Every control has a name; icon buttons need one.
- All of it works by keyboard, in reading order, with a visible focus ring. A dialog or panel takes
  focus, closes on Escape and gives focus back.
- **An action can take its own row away** (sorted, deleted, filtered out). The focus then falls to the top of the page. Put it
  on the row that moved up, else on the page's heading. A menu gives the focus back itself, a moment later: let it go first.
- What pointing shows, focus shows too, also on a chart.
- Saved, failed and loading messages reach screen readers through a live region.
- Targets are 24px or more on desktop and 44px on touch.

**Responsive**
- Test 1440, 1024, 768 and 390 wide, and 200% zoom. No sideways page scroll; a wide table scrolls
  inside its own box with the name column pinned.
- On a phone, panels become full screens, filters fold into one button, and the brand name stays on
  one line. Marketing pages always need this view.

**Performance**
- No request chains: start independent requests together, on the server where possible.
- Page, sort and filter on the server. Return only the fields shown. Debounce search by about 250ms
  and drop stale answers.
- Split heavy parts (editors, charts, file viewers) and load them on use.
- Size images, reserve their space, load only the font weights used.
- Aim for main content under 2.5s, response to input under 200ms and layout shift under 0.1.
- Told it is slow? Measure, and name the slow request or render, before changing code.

**Words**
- Buttons say the action and the object: "Send email", "Reject 12". The success message uses the same
  verb. Labels have no full stop.
- An error says what happened and what to do next. No blame, no "Oops".
- A change says what it is compared with: "3 fewer than last week".
- Text that will be translated: whole sentences with placeholders and real plurals, never glued pieces.
- Never invent customers, quotes, ratings or figures. On marketing pages the headline names what is
  sold and for whom, so that it could not sit on another company's site.

## 5. Signs of AI-made UI: remove on sight

- Near black with an indigo or violet accent, purple to blue gradients, gradient text, coloured glows, blurred blobs,
  decorative glass.
- A small label or pill above every heading, tracked capitals, 01 / 02 / 03 on things that are not
  steps, one word of a headline in italics or another colour, facts strung together with middle dots.
- Emoji or sparkles as icons, icons from mixed sets, an arrow after every link.
- Identical cards of icon, title and vague line. A row of big numbers with tiny labels.
- Rounded boxes with a coloured stripe on one edge, one soft shadow under everything, pills everywhere.
- Everything centred and stacked in a narrow column.
- Small sparklines, rings or progress bars that carry no information.
- Fade and slide-up on each section, pulsing dots on things that are not live, cards that grow on
  hover, parallax.
- The usual replacement looks: cream page with a serif and a clay accent, black page with a neon
  accent, newspaper hairlines, monospace labels to look technical. Fine if the brief asks for them.
- "Welcome back" with a wave, exclamation marks, "Search anything...", and words such as seamless,
  unlock, supercharge, elevate, powerful, effortless.
- "Not just X, it's Y", pairs of two-word sentences as headings, stock names, unsourced praise.
- Browser defaults left in a styled page: selection colour, focus ring, date input, scrollbars.

Taking these out is half the job. If the page could then belong to any product, use this product's
own nouns, data and pictures.

## 6. Prove it in a real browser

Types, lint and unit tests do not show that a screen works. Do this yourself with Playwright or the
browser tool available; do not ask the user to look for you.

1. Start backend and frontend on free ports and confirm they run the current code; an old server is
   a common cause of "still the same". Stop only servers you started.
2. Sign in the normal way and use real data at a realistic volume. Test writes must not reach real
   people or live systems; use a dry run and say so.
3. Open the exact screen the user complained about, at their window size, and compare it with their
   screenshot and with the screen it should match, side by side.
4. Do the whole task by mouse, then by keyboard: sort, filter, open, edit, save, go back, reload.
   Check that the saved value survives a reload. Then work through three rows of a list without touching the mouse.
5. Force the states by intercepting requests: slow, empty, failed. Then one believable worst record: a long
   hyphenated name, an unbroken email, emoji, another script, no photo, a count of exactly 1 and of 10,000.
6. Take screenshots at the four widths and look at each one, also at full size: a long page made small hides small text.
   Read the console and network panels: no errors, no repeated or chained requests. Time the first load and a second one.
7. Wait until nothing moves (`document.getAnimations()`), then run `scripts/check-page.js` in each screen at desktop and phone
   width (`page.evaluate` with the file's text, or paste it into the console). Fix or explain every line: sideways scroll,
   cut text, missing names, small targets, ragged amounts, a button in the colour of the data. It does not see words
   that touch, spill out of their box or are broken in the middle: look for those in the pictures, also at 768 and 1024.
   Contrast it does not measure; do that apart. No findings on a page that did not load is not a pass.
8. If it is deployed, check the deployed page too. Pushed is not the same as live.
9. **Leave it running and give the exact link,** with two or three things to click and what they
   should see. Do it unprompted.

**Judge the look.** The checks above can all pass on a dull or wrong screen. Look at the screenshots with the user's own words
beside them ("modern", "clean", "like this one") and answer in one honest sentence each:
- Where does the eye land first, and is that the answer to the screen's main question?
- With the logo covered, could this belong to another product? Then it has no face yet.
- Is any picture lying: an unfinished month as the winner, two totals that disagree, a past month beside today's balance?
- What can a person do here besides read, and which question does that answer?
- Put it beside the user's references in one picture (or the best known product of this kind). What is the largest difference?
  Fix that one and look again. "I took only the idea" is a reason they send it back.
- Do the second and third page hold the level of the first?

Report what you saw, and name any state, width or browser you did not check. If you could not open a
browser, say the screen is unverified; do not call it done.

## 7. When to open what

Paths are relative to this folder. Open only what the task needs.

| Open | When |
|---|---|
| `references/new-look.md` | A new product with nothing to match, a redesign, or "dull", "flat", "make it modern", "make it interactive". |
| `references/styles.md` | A new product without references, "what could it look like?", "show me some styles", or one of the looks by name: Line, Stage, Sum, Night, Tray, Till, Poster. |
| `references/craft.md` | Laying out or polishing a screen: type, spacing, colour, tokens, forms, tables, states, words, accessibility. |
| `references/motion.md` | Adding, fixing or reviewing anything that moves, including drag. |
| `references/marketing.md` | A landing, company, product or shop page, or matching a reference site or video. |
| `references/react.md` | React or Next.js data loading, caching, filters, long lists, re-renders, bundle size or a slow page. |
| `references/frameworks.md` | Vue, Nuxt, Svelte, Angular, Astro, Vite, plain HTML, or pages from Django, Rails or Laravel. |
| `references/mobile.md` | A page that must feel right on a phone, or an app with Expo, Flutter, SwiftUI or Compose. |
| `references/components.md` | Making or changing a shared component, variants, tokens, folders or visual tests. |
