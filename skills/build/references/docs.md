# Writing documents

READMEs, guides, decisions, reports, notes, slides, translations.

## Any text

- Begin with what the reader came for: the command, the answer, the number, the picture. Explain after that.
- Write what the code cannot say: why, what was rejected, what was learned the hard way. Test: would someone with no
  memory of this need it in three months?
- One fact lives in one place. Elsewhere, link to it.
- A number that changes gets its date ("as of 2026-03-01") or a link to where the live one is.
- Mark what you know, what you concluded and what is disputed. Unmarked text is read as fact.
- Never invent users, quotes, figures, owners or dates to fill a gap. An open gap is honest and gets filled.
- Search every command, name and path you quote. What you cannot find comes out.
- Cut words, never a condition in a warning, a price, a limit or a contract.
- Leave out: "comprehensive", "seamless", "in today's world", "not just X but Y", three adjectives in a row, a
  summary of what was just said.

## README

In this order, and stop when the reader has enough:

1. What it is and for whom, in one or two sentences
2. A picture or a short example of the result
3. Install and first use, in commands that were run just now from an empty folder
4. The few settings people really change, `.env.example`
5. How to run the tests and how to contribute, if you want that
6. Limits, licence, credits

## A guide or runbook

When to use it, what you need first, numbered steps, what you should see after each one that matters, how to get out
when it fails, who keeps it current and when it was last really tried.

After it was used for real, change only what that use showed. One case is a note, two make a rule. Dead steps move
to "no longer do this" with a date, so that nobody brings them back.

## Decisions

Write one down only when it is hard to reverse, surprising without context, and there was a real alternative. One file
each, `docs/adr/0001-short-name.md` with the next number, or where the project already keeps them:

> **2026-03-01: Sessions in a cookie, not in a token.** Because we need instant sign-out. Rejected: tokens, since
> they stay valid until they run out. Would change if: phone apps need access.

A replaced decision stays, with "replaced by ..." and a date. Keep a short list of things removed on purpose, or the
next agent builds them again.

## Status and reports

- What changed for people, before what was worked on. "Search now finds partial names", not "worked on search".
- "Done" needs a test, a result, a release or the user's word. Otherwise it is under way.
- "7 of 12 checked", not "60%". Blocked and undated items stay in view.
- Every figure can be traced to a source. If two sources disagree, say so and ask.

**A questionnaire for someone else** (a client, an accountant): ask the user only who gets it and what must come back.
The purpose in a sentence, the background they need, the most important question first, one thing per question, and "I
don't know" is a fine answer.

## Research

- Agree on the question, country, time and limits first. Two or three angles, one round to fill gaps, then stop.
- Official documentation, source code and the maker's own pages, fetched today. A maker's claims are claims.
- Three pages that copy one source are one source. One complaint is "one person said".
- For something you measured from a part ("20 of 200 files"), say so.
- "Not found" is a result. A remembered number in its place is not.

## Slides, documents, spreadsheets

- One message per slide, about one slide for each two minutes of talking. A deck to be read alone needs full sentences.
- Turn every page into a picture and look at it before you hand it over: cut text, overlaps, missing letters, empty
  pages. A file that opens can still be broken.
- Search for leftovers: lorem, TODO, XXXX, "insert here", text from the template.
- Charts and tables stay editable, with unit and period in the title. A title states a conclusion only if the content proves it.
- Common fonts, or the layout moves on another computer.
- Spreadsheets are in the `database` skill, `references/pipelines.md`.

## Pictures and video made by AI

- Order of a brief: purpose and subject, layout, what must be exact, setting, light, materials, style, exact words
  in quotes, what to leave out, shape.
- Words and logos in a picture come out wrong. Build those in HTML and take a screenshot.
- Change one thing at a time and check that nothing else moved. Keep one approved picture as the reference for a series.
- Video: script, list of shots, one approved still for each shot, then the clip. Spoken text about 2.5 words per second.
- A picture of a product must match the real product. No invented customers.
- These calls cost money: one request is one attempt. After a timeout look for the running job before you send it again.

## Translations

- See where each text is used before you translate it. One word can be a button or a heading.
- Keep placeholders, plural forms and markup exactly as they are. Change the files with the project's own tool.
- Missing text falls back to the original language, visibly. No made-up wording for law, money or medicine, and a
  native reader for those.
- Look at the longest language on the buttons, and at right-to-left languages on the whole page.
