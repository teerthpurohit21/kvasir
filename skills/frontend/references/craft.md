# Craft: the detail behind a good screen

`DESIGN.md` and the product's own tokens beat every number here. Use these where there are none.

## Layout and alignment

- Pick two or three vertical lines (page edge, content start, actions end) and put everything on them.
- Group with space first, a background tint second, a line last. Gap between groups is at least twice the gap inside one.
- Reading order: the identifier leads a row, facts follow, actions sit at the end. Keep DOM order equal to visual order (no
  `order` or `row-reverse` to move content).
- Flex and grid children holding long text or a wide table need `min-width: 0`; grid tracks need `minmax(0, 1fr)`. This is
  the usual cause of a page that scrolls sideways.
- Full-height panes use `100dvh`. Full width is `100%`, since `100vw` includes the scrollbar.
- Set `scroll-padding-top` to the sticky header height so focused and linked items are not hidden under it.
- A reusable component adapts to its container (`@container`), a page layout to the viewport. A box with `container-type:
  inline-size` needs a width of its own, or it falls to zero; its query styles the children, never the box.
- Gradients, veils and full-size pseudo-elements get `pointer-events: none`, or a button under them looks alive and does
  nothing.
- Avatars, icons and badges in a flex row need `flex-shrink: 0`, or they squash into ovals.

## Nothing jumps

- Know the final size in advance: image dimensions, a skeleton of the same size, tabular figures, a fallback font tuned with
  `size-adjust`. Do not hide or delay content to cover a jump.
- Look for jumps **after** loading too: an error text that pushes the button away, a late banner, the page moving sideways
  when a dialog opens (`scrollbar-gutter: stable`).
- **One width for every wording:** lay "Save" and "Saving" into the same grid cell and hide one with `visibility`. For a tab
  that turns bold, an invisible bold copy keeps the room.
- **What only the browser knows does not swap after loading:** signed in or not (read the cookie on the server), theme and an
  open side bar (a small script in the head, inside `try`), the width of the screen (CSS, not a script).
- A skeleton has as many rows as a page, each as high as the real row, and shows only the first time. When something is
  loaded again the old content stays.
- Nothing is pushed in above what somebody reads: "3 new messages" waits to be pressed.
- Test with an empty cache on slow 4G at 390 and 1440 wide. A fast computer hides most of it.

## Optical fixes

- A button with an icon takes 2px less padding on the icon side.
- A play triangle shifts about 1px toward its point.
- A label looks too low in its pill: trim the empty space of the line (`text-box: trim-both cap alphabetic`).
- Icon beside multi-line text aligns to the first line, not the middle of the block.
- Check by looking at the screenshot. Equal numbers can still look unequal.

## Spacing scale

4, 8, 12, 16, 24, 32, 48, 64, and 96, 128 and 160 between the sections of an airy page. No values in between.

| Place | Value |
|---|---|
| Icon to its label | 6 to 8 |
| Field label to input | 4 to 6 |
| Field to field | 12 to 16 |
| Section to section in an app | 24 to 32 |
| Bordered or filled controls side by side | 8 to 12 |

## Type

| Role | Screens people work in: size / line height | Pages people visit or read |
|---|---|---|
| Caption, table header | 12 / 1.3 | 13 to 14 / 1.4 |
| Text and data | 13 to 16 / 1.45 | 16 to 19 / 1.5 to 1.65 |
| Section title | 16 to 20 / 1.3 | 24 to 40 / 1.2 |
| Page title | 24 to 32 / 1.2 | `clamp(2rem, 5vw, 4.5rem)` / 1.05 to 1.15 |

- Four to six sizes in all. Whether one word or figure is much larger than the rest follows from what leads the page
  (`DESIGN.md`).
- From 24px up tighten the tracking by 0.01 to 0.02em, never past -0.04em.
- Choose a typeface for its voice and for the characters this product needs: the currency sign, the digits side by side, the
  users' script. One family is enough. Two are clearly different, and each has a job. Install them as packages
  (`@fontsource-variable/...`).
- Load only the weights used; a missing weight gets faked by the browser and looks smeared. A typeface that the CSS names has
  to be loaded somewhere, or everyone sees the fallback. Below 18px no weight under 400.
- Sizes in `rem`, so that the reader's own setting counts. On a phone 16px for text people read or type.
- Line heights are unitless. Anything wrapping to three lines or more gets at least 1.4.
- Prose has 45 to 75 characters a line. `ch` is the width of a zero, wider than most letters, so that is about `45ch` to
  `60ch`: count a real line.
- Light text on dark needs slightly more line height, and check that thin weights still read.

## Wrapping

```css
h1, h2, h3 { text-wrap: balance; }
p { text-wrap: pretty; }
.cell { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }  /* add title or a full view */
.free-text { overflow-wrap: anywhere; }                                    /* IDs, links, pasted text */
.badge { white-space: nowrap; }
.three-lines { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden; }
```

- Decide per field: wrap names and titles, cut secondary text at the end, cut file names in the middle (they differ at the
  end), never cut amounts, dates or anything people compare.
- Tight line height with `overflow: hidden` cuts accents and tall scripts such as Thai.
- Initials and shortened names: split by visible character (`Intl.Segmenter`), or emoji and many names break.

## Numbers and dates

- Format with `Intl`, never by joining strings. One format per kind across the product.
- After `tabular-nums` look at the comma and the point: some fonts widen them too, and the amount falls apart.
- Money keeps its currency and fixed decimals in a column. Large counts in full in tables (12,480), short on cards only
  (12.5k) with the full value on hover and focus.
- One date helper for the whole product, with the zone stated. A month as a word cannot be misread:

```ts
export const formatDate = (d: Date) => new Intl.DateTimeFormat(LOCALE,
  { day: 'numeric', month: 'short', year: 'numeric', timeZone: TEAM_TZ }).format(d)   // 3 Mar 2026
```

- Where a time matters, print the zone name beside it. "3 hours ago" keeps the exact time on hover and focus.
- A missing value is "Not set" or "Not checked", never 0, `-` alone or `N/A` without a reason.

## Colour ramps and tokens

Start from the colours the product has. Build one neutral ramp from the hue of their ground or mark, the colour for what can
be pressed, and only the further colours that have a job. Hold the hue and step lightness in OKLCH; chroma peaks mid-ramp.
Components use role tokens, never raw ramp steps or hex. Pale steps lie about 0.04 apart, middle ones 0.07 to 0.10. The same
step has the same lightness in every hue. What the roles are is fixed below, what they look like is not:

```css
:root {
  --hue: <theirs>;                  --accent: <theirs>;               --on-accent: <measured, 4.5:1>;
  --bg: oklch(0.985 0.004 var(--hue));    --surface: oklch(1 0 0);
  --text: oklch(0.23 0.02 var(--hue));    --text-2: oklch(0.48 0.02 var(--hue));
  --line: oklch(0.91 0.008 var(--hue));   --control-line: oklch(0.63 0.015 var(--hue));
  --good: oklch(0.55 0.13 150);     --warn: oklch(0.62 0.13 75);      --bad: oklch(0.55 0.19 27);
}
.dark {
  --bg: oklch(0.17 0.012 var(--hue));     --surface: oklch(0.21 0.014 var(--hue));
  --text: oklch(0.95 0.005 var(--hue));   --text-2: oklch(0.74 0.015 var(--hue));
  --line: oklch(0.30 0.012 var(--hue));   --control-line: oklch(0.55 0.015 var(--hue));
  --good: oklch(0.76 0.13 150);     --warn: oklch(0.82 0.12 80);      --bad: oklch(0.72 0.15 27);
}
.chip-good {
  background: color-mix(in oklab, var(--good) 10%, var(--surface));
  color: color-mix(in oklab, var(--good) 70%, var(--text));
}
```

- Dark is not the light ramp reversed: raise surfaces by getting lighter, lower accent chroma, recheck pairs.
- Set `color-scheme: light` on `:root` and `color-scheme: dark` on `.dark`, so that native controls and scrollbars follow the
  page and not the system. Use one switching method (class or media query), not both.
- A colour they gave you stays exact. If white text fails on it, buttons take a darker step of it, and you say so. A status
  that lies close to it (a red brand, a red Delete) gets an outline and an icon as well.
- On a coloured ground, secondary text is that hue, not grey. A strongly coloured area gives the same role tokens other
  values, so that every component works on it.

## Contrast

- Text 4.5:1; 24px and up (or 18.66px bold) 3:1; input borders, focus rings, meaningful icons and chart fills 3:1.
- Measure the pair actually rendered, in both themes, including opacity and images behind the text. White on many mid-tone
  brand fills fails.
- Fix a failure by changing lightness. Placeholder and helper text fail most often.
- See it as a colour-blind person does: Chrome's developer tools, Rendering, "Emulate vision deficiencies"
  (`Emulation.setEmulatedVisionDeficiency` in a script), once each for deuteranopia and protanopia.

## Borders, shadows, radii

- One way to hold content together on all pages: space, lines, sheets, boxes or colour fields. A mixture looks unplanned.
- Things that float (menu, popover, dialog, dragged item) have a shadow with an offset and a soft blur. If the look uses
  shadows for resting things too: one light, two or three steps.
- A floating surface keeps `border: 1px solid var(--line)` or a transparent border, so forced-colour mode still draws an
  edge.
- Corners are one family: decide sharp, soft or round once and derive the rest. Nested: inner radius = outer radius minus
  padding. Past 24px of padding the two are independent.

## Icons and images

- One icon set, one stroke as drawn (1.5px beside normal text, 2px beside bold), 16px in dense rows, 20px elsewhere,
  `currentColor`. An icon without a label needs `aria-label` and a tooltip.
- Give images `width` and `height` or `aspect-ratio`, `object-fit: cover`, and `loading="lazy"` below the first screen. A
  photo on a similar ground gets `outline: 1px solid rgb(0 0 0 / .1); outline-offset: -1px`.
- No photo of a person: initials on a quiet tint.

## Forms

- Label above the field, always visible. Placeholder shows an example of the format, not the label.
- One column. Field width hints at content (postcode short, address long).
- Set `type`, `inputmode`, `autocomplete`, `name`, so that phones and password managers can help: `new-password` when signing
  up, `current-password` when signing in, `one-time-code`; codes and card numbers as text with `inputmode="numeric"`, money
  `decimal`; `spellcheck="false"` on emails and codes. Never block paste or single characters while somebody types. Trim
  before you check.
- Mark optional fields, not every required one. State format rules before typing.
- Own messages need `novalidate` on the form, or the browser stops it before your check runs. Check on submit, then live once
  a field has an error. The message stands under the field, with `aria-invalid` and `aria-describedby`, and the first bad
  field gets the focus.
- **The button stays enabled** and says on pressing what is missing. While it saves: `aria-disabled="true"`, further presses
  ignored, the same label and width with a sign of progress. A real `disabled` throws the focus back to the start of the
  page.
- Unsaved changes warn before leaving. Enter submits; in a textarea Ctrl or Cmd+Enter does.

## Tables

- Header: short names, sticky, the whole heading sorts, `aria-sort` set, arrow on the sorted column only.
- Text, ids and dates left, amounts right with the same decimals, tabular figures. One line per cell; a second muted line
  replaces an extra column. Raw codes from another system belong in the detail view, not in the row.
- Row hover is a surface step. The row opens the record through a real link or button in the name cell, so keyboard and
  new-tab work.
- Show "1 to 25 of 3,120" and keep sort, filters and page in the URL.
- Selection: header box selects the page, then offers "Select all 3,120".
- On a phone, rows that are read one by one become blocks. Figures that are compared down a column stay a table that scrolls
  in its box, with the first column fixed.

## Empty and error states

| State | Says | Offers |
|---|---|---|
| Nothing yet | What will appear here | The button that creates or imports it |
| Filtered out | No matches, naming the filters | Clear filters |
| Failed to load | What failed, in plain words | Try again |
| Save failed | Nothing was saved (or what was) | Try again, input kept |
| No permission | Who can do this | How to ask |

## Wording

- One noun per thing and one verb per action, everywhere. Search the existing strings before adding one.
- Confirm dialog title names action and object ("Delete 12 contacts?"), body says what is lost, buttons are "Delete contacts"
  and "Cancel". Where an action is reversible and frequent, act and offer Undo instead.
- Link text makes sense alone ("Read the billing guide"), not "Click here".
- Deleting an account, a workspace or everything in it: they type its name, and the text says who loses what. Partly done
  gives both numbers and tries the rest again: "9 of 12 sent. Try the other 3".
- "Saving changes" ends as "Changes saved": the same words, without "successfully", "please" or "oops".
- Toggle labels describe the on state. Write whole sentences with real plurals, not glued fragments.
- An empty search box finds nothing or says "all". It never matches everything by accident.

## Accessibility checks

- Tab through the whole flow: visible ring at every stop (`:focus-visible`, 2px, 3:1), logical order, no trap.
- Dialog: `showModal()` or a library equivalent; focus moves in and returns to the trigger. In a question before deleting it
  starts on the safe button. An overlay made by hand: `inert` on the rest of the page, the dialog outside of it,
  `role="dialog"`, `aria-modal`, a name.
- **A hand-made tab list, menu, radio group or tool bar is one stop for Tab,** with arrows inside (`tabindex="0"` on the
  active item, `-1` on the others). A search with suggestions keeps the focus in the field (`aria-activedescendant`). A
  `role` promises these keys.
- The visible words are part of the name: a "Send" button is not `aria-label="Submit message"`. An `aria-label` on a plain
  `div` does nothing. `aria-hidden` never contains anything that can take the focus.
- On client route change update the title and move focus to the main heading.
- One `main`, one `h1`, headings in order, a skip link where navigation precedes content.
- Status regions exist before their text changes (`role="status"`; `role="alert"` for urgent errors only).
- Toasts holding an action or an error stay until dismissed. Drag, swipe and pinch have a button alternative.
- 200% zoom and 320px width reflow without sideways scroll. Never `user-scalable=no`.
- Meaningful images have alt text saying what they show; decorative ones `alt=""`. Film has captions, sound has a text, and
  nothing starts with sound.

## Email and print

- **Email:** at most 600px wide, one column, tables and inline styles, links that look like large buttons, a text version, no
  script, no hover. Pictures are often blocked: it works without them. Look at it in a dark mail program too.
- **Print:** `@media print` hides navigation and controls, opens what was folded, writes out the addresses of links, repeats
  table headings and breaks before a section, not in the middle of a row (`break-inside: avoid`).
