---
name: frontend
description: Load first, before the first look or edit, for anything people see, such as a screen, page, site, dashboard, chart, table, form, component, phone view or app, its words, CSS, Tailwind, React, Vue, Svelte or Angular work, animation, scroll scenes, 3D, dark mode, accessibility, a slow page, wishes such as bolder, calmer, polish, redesign or critique, and any complaint that it looks dull, off, cluttered or AI-made. Designs, builds, refines, animates and reviews interfaces so that each keeps a character of its own and is clear, fast and easy to use.
---

# Frontend

A way of working and a floor of quality. **There is no house look in here.** How a page looks comes from the person and their
product, so the same request from two people ends in two different sites.

## 1. Every visible choice has a source

Strongest first:

1. **What they say and send:** their words, a picture, a site, a video.
2. **`DESIGN.md` in the project:** what was decided before (section 5).
3. **The product as it is:** its idea, colours, shapes, words and pictures.
4. **Its subject:** the things, places, materials and words of that trade.

Arrangement, colours, typeface, shapes, pictures, movement: for each you can name the source in a few words ("the green of
their logo", "they asked for calm"). An idea without a source is the one every other site gets too, so go back to 3 or 4.
Numbers in this skill are starting points. The project's own values win.

## 2. How far, and what kind of page

| Level | They say | What happens |
|---|---|---|
| **Keep** | "fix", "add", "move", "a page for ..." | Only what was asked, matched so well that nobody sees a new hand |
| **One part** | "bolder", "quieter", "simpler", "show me versions", about a part | That part, with the means the page has: `references/requests.md` |
| **Refresh** | "better", "modern", "dull", "clean it up", about something that exists | Its idea, content and functions stay and come out stronger, on every page. How they are carried out may change |
| **New** | "a new design", "start over", or nothing exists yet | Another look. Content, functions and addresses stay |

What exists is refreshed, not replaced, until they ask for new. Never go up a level by surprise. "What do you think of it?"
changes nothing: `references/review.md`.

**Keep, in practice:** open the nearest finished screen and use its header, rows, chips, panel, dialog, sizes and gaps,
through its own components. Take the behaviour too: the same filters, steps and saving. A fault corrected on one screen is
looked for on the others and fixed in the shared part. "Hide" keeps the code and "remove" does not; say which one you did.
Asked to improve a good screen? Fix the few faults, or say there are none.

The kind of page settles how it works, not how it looks:

- **People work in it** (app, dashboard, admin, list, form): read `references/product-screens.md` before you build.
- **A visitor decides something** (home, product, price, shop, event): read `references/marketing.md` before you build.
- **People read or look something up:** structure, search and a comfortable column of text.
- **An outsider does one task** (book, order, sign up): works like the first kind, with a headline that says what it is for.

## 3. The way through a refresh or a new look

Read `references/direction.md` first. It has the form for `DESIGN.md` and helps to find each choice.

1. **Look at all of it.** Open every page in a browser, wide and at phone width, and keep the pictures as "before". Write a
   list: each section of each page, what people do there, what works, what is weak. Add the values in use (type sizes,
   colours, gaps, corners, kinds of button) and the **idea**, the one thing people would miss. Done when every section has
   its line.
2. **Ask** (section 4), and wait for the answer.
3. **Write `DESIGN.md`** (section 5) before the first edit.
4. **New only: two or three directions** as running pages with their own content. They point, and the others are deleted.
5. **The base first:** type, colour, gaps and corners as tokens, then the parts that pages share (button, link, field,
   heading, row, picture), then header and footer.
6. **Down the list, section by section, page by page.** What people do there decides the form: read, compare, tick off,
   choose, look at, fill in. A section may change its form, move, join another or go. Each line of the list ends with what
   got better, or with the reason why it stays as it was.
7. **Once more, only to take away:** a fact said twice, a box in a box, a sentence that would fit any company, a colour that
   means nothing, movement nobody started.
8. **Refine,** when everything stands: the passes of `references/review.md`, each over the whole screen.
9. **Animate last,** as much as they want: `references/motion.md`, and for a page with scenes `references/animation.md`.
10. **Prove it** (section 7), before and after side by side.

Inside a section: structure and content first, then spacing, type, colour, states, words, movement. Colour hides bad spacing.
A large product: the base reaches every screen, the list covers the screens used most, and you name the ones you did not
reach.

Keep the stack that is there. For an empty project: React, TypeScript, Vite, Tailwind and shadcn/ui in front of a Python API
(`build` skill). A public site of several pages: Next.js or Astro, so that each page arrives finished. One small page: one
HTML file.

## 4. Ask before you change a look

How their own site should feel is theirs to say. **Before the first edit of a refresh or a new look, one of these is true:**

- `DESIGN.md` has lines under "Decided by the owner".
- Their message says how far, what stays and how it should feel, or brings a picture or a site to follow.
- They said "you decide" or "just do it", or the instructions of this run say that nobody will answer.

**None of them? Then this turn ends with your questions, and no file has been changed.** Looking at every page comes first,
since the questions are made from what you saw.

| The thought | The truth |
|---|---|
| "Better and modern" is clear enough | It is the question. Two people mean two different sites by it |
| The site itself shows me the direction | It shows what could stay. Whether it does is theirs to say |
| I build it, they can correct me | A wrong site costs a whole round, a question costs a minute |
| I write my guesses into the report | Guesses are for "you decide" |
| Nobody seems to be here | Whoever wrote the message reads your answer |

At most four questions, together, in everyday words, through the question tool if there is one. Each has two to four answers
made from what you saw on their pages, with your own pick marked. "You choose" is always possible.

- **How far?** The same look with its weak spots fixed, the same idea clearly better on every page, or something new.
- **What must stay?** Name what you found: this drawing, that blue, the short sentences.
- **How should it feel?** Answers that lead to really different pages: calm with a lot of room, warm and colourful, lively
  with movement, everything in view at once.
- **Which site, app or picture do you like?** It says more than any word.

Hand a vague word back as a choice: "Modern can mean more room and less text, bolder colours and bigger pictures, or more
movement. Which comes closest?" Typefaces, sizes and gaps are your work, unless they bring them up. After "you decide" choose
from sources 3 and 4, write it into `DESIGN.md` as assumed, and start the report with the two largest assumptions.

## 5. `DESIGN.md` holds their settings

One short file in the project's root: how airy, how colourful, how much movement, what must stay, what never, the idea, each
choice with its source, and two separate lists: decided by the owner, assumed by you.

- Read it before every visible change. It beats everything in this skill.
- They can change any line by hand, and the next change follows it. Tell them so.
- A correction becomes a line with its reason. If a machine can check it, make it a lint rule.
- The project has such a file in another form? Keep the form and add what is missing.
- Taste that holds for all their projects goes into their own user file (`~/.claude/CLAUDE.md` in Claude Code) once they ask
  for that. The project's file wins.

## 6. The floor: it holds for every look

**True.** Every number, name, quote and logo is real, or it is not there. No sample rows, not even for the first moment. Zero
and blank explain themselves: nothing exists, filtered out, not loaded, failed, not checked. Unknown is neither a failure nor
a full score. A sentence about a mode, a schedule or a delivery is read from the real setting. The same fact or button
appears once in a view.

**Clear**
- The first screen shows what is needed to choose or act. The rest is one click away.
- Edges line up, equal things have equal sizes, and inside a group is tighter than between groups. A heading sits closer to
  its own content than to what comes before it.
- A colour means the same everywhere: good, needs a look, failed, information. A word or an icon goes with it.
- What looks clickable is. A form's button stays pressable and says on pressing what is missing; an action that is really not
  possible has the reason beside it.
- Nothing is cut off, covered or broken inside a word: the last column, open menus, sticky bars, a 60-letter name. Where more
  is hidden, something shows it: the next card peeks in, or "Show 12 more".

**Plain words**
- A newcomer understands it at first reading. No internal names, codes or placeholders. Sentence case.
- Buttons say action and object ("Send email"), and the message afterwards uses the same verb. An error says what happened
  and what to do next, without blame.
- No em dashes in interface text: readers take them for machine writing. One date format, and the time zone where a time
  matters.

**Every state**
- *Loading* has the shape of the content and lands without a jump. *Empty* says what belongs here and has the button that
  fills it; "no matches" is another message, with Clear filters. *Error* says what failed and whether anything was saved,
  keeps what they typed and offers Try again. One failed section does not blank the page.
- *Saving* shows at once and rolls back with a message if it fails. What can be taken back offers Undo. Nothing happens
  twice.
- *Controls:* default, hover, focus, pressed, disabled, busy.

**For everyone**
- Text contrast 4.5:1, large text and control edges 3:1, measured on the pair really drawn, in every theme.
- Real `button`, `a`, `label`, `table`, `dialog`. Every control has a name. All of it works by keyboard, in reading order,
  with a visible focus ring. What pointing shows, focus shows too.
- A dialog or panel takes the focus, closes on Escape and gives it back. When an action removes its own row, the focus goes
  to the row that moved up, else to the page's heading.
- Saved, failed and loading messages reach screen readers through a live region.
- Targets are 24px or more on desktop and 44px on touch. `prefers-reduced-motion` is honoured.

**Every width.** 1440, 1024, 768, 390, a phone on its side, 200% zoom. The page never scrolls sideways; a wide table scrolls
in its own box. On a phone panels become full screens, fields have text of at least 16px, or iOS zooms in, and the brand name
stays on one line.

**Fast.** Main content under 2.5s, an answer to a press under 200ms, layout shift under 0.1. Independent requests start
together, only the fields shown are sent, long lists are paged on the server, images have a size and a modern format, heavy
parts load on use. The browser holds no secret key. Told it is slow? Measure, and name the slow request or render, before you
change code.

## 7. Prove it in a real browser

Types, lint and unit tests do not show that a screen works. Do this yourself with Playwright or the browser tool available;
do not ask the user to look for you.

1. Start it on a free port and confirm it runs the current code; an old server is a common cause of "still the same". Stop
   only servers you started. Test writes must not reach real people or live systems.
2. Open the exact screen they talked about, at their window size, beside their screenshot or reference.
3. Do the whole task by mouse, then by keyboard: sort, filter, open, edit, save, go back, reload. The saved value is still
   there. Press Save ten times quickly.
4. Force the states by intercepting requests: slow, empty, failed, no permission, signed out (keep what they typed), offline.
   Then the worst believable record: a long hyphenated name, one letter, a missing field, an unbroken email, emoji, `<b>` as
   text, a picture that does not load, zero, a negative, a count of exactly 1 and of 10,000, a time that is tomorrow in their
   zone.
5. Take screenshots at the four widths and look at each one, also at full size: a long page made small hides small text. Read
   the console and the network panel: no errors, no repeated or chained requests.
6. When nothing moves any more (`document.getAnimations()`), run `scripts/check-page.js` in each screen at desktop and phone
   width and in each theme (`page.evaluate` with the file's text, or paste it into the console). Fix or explain every line.
   It does not see words that touch, or a bad order: look for those in the pictures, also at 768 and 1024.
7. Deployed? Check the deployed page too. Pushed is not the same as live.
8. **Leave it running and give the exact link,** with two or three things to click and what they should see.

**Judge the look.** All checks can pass on a dull or wrong page. Put before and after side by side, with their own words next
to them, and answer each in one honest sentence:
- Cover the first screen of both. Is what remains clearly better too, and on the other pages? A new header is not a refresh.
- Would people who know the old one recognise it at once? (Not asked for a new look.)
- Where in the picture do you see each setting and each wish? Point at the spot.
- With another name on it, could it be another business, or the last thing you built? Go back to sources 3 and 4.
- Is any picture lying: an unfinished month as the winner, two totals that disagree?
- Beside their reference: what is the largest difference? Fix that one and look again.

For a new look let somebody judge who did not build it, with the pictures, the request and `DESIGN.md`
(`references/review.md`).

Report what changed on each page, what you assumed, and any state, width or browser you did not check. If you could not open
a browser, say the screen is unverified; do not call it done.

## 8. Habits that need a source

These make AI-made pages look alike. Each is fine when it comes from their site, their reference or their words. One without
a source is replaced by something of this product's own: its nouns, its pictures, its data.

- *Arrangement:* a coloured band on top with one giant figure or sentence and ordinary cards below, everything centred in a
  narrow column, three equal cards of icon, title and vague line, a row of big numbers.
- *Colour:* near black with indigo or violet, purple to blue gradients, glows, glass, cream with a serif and a clay accent,
  black with one neon colour.
- *Decoration:* a small label or pill above every heading, tracked capitals, 01 02 03 on things that are not steps, one word
  of a headline in italics or another colour, a stripe on one edge of a rounded box, an arrow behind every link, small data
  in typewriter letters, one radius and one soft shadow on everything, emoji as icons, tiny charts that say nothing.
- *Movement:* every section fading up, pulsing dots on things that are not live, cards that grow on hover.
- *Words:* seamless, unlock, elevate, effortless, "not just X, it's Y", "Welcome back" with a wave. More in
  `references/copy.md`.
- *Leftovers:* browser defaults in a styled page, such as the selection colour, the date field and the scrollbars.

## 9. When to open what

| Open | When |
|---|---|
| `references/direction.md` | Every refresh and every new look, `DESIGN.md`, a dark theme, a word that can mean many things |
| `references/requests.md` | A short wish: bolder, quieter, simpler, more colour, more fun, "wow", versions to choose from, a first use, only a picture and no code, "how did they build this", "learn what I like" |
| `references/product-screens.md` | A screen people work in: lists, tables, filters, panels, dashboards |
| `references/charts.md` | A chart, a figure on a tile, colours for series of data |
| `references/marketing.md` | A page where a visitor decides something, pictures, or matching a reference site or video |
| `references/copy.md` | The words of such a page, or text that sounds like a machine |
| `references/craft.md` | Laying out or polishing: type, spacing, tokens, forms, tables, wording, accessibility, email and print |
| `references/review.md` | The refining passes after a build, polish, critique, audit |
| `references/motion.md` | Anything that moves in daily use: presses, menus, panels, drag, springs, names of effects |
| `references/animation.md` | A richly animated page: scenes, text effects, scroll, anime.js, GSAP, Motion, canvas, 3D, film |
| `references/languages.md` | More than one language, right to left, or a script that is not Latin |
| `references/components.md` | Making or changing a shared component, variants, tokens, folders or visual tests |
| `references/react.md` | React or Next.js data loading, caching, filters, long lists, re-renders, bundle size or a slow page |
| `references/frameworks.md` | Vue, Nuxt, Svelte, Angular, Astro, Vite, plain HTML, or pages from Django, Rails or Laravel |
| `references/mobile.md` | A page that must feel right on a phone, or an app with Expo, Flutter, SwiftUI or Compose |
