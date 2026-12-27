# Craft: the detail behind a good screen

The product's own tokens beat every number here. Use these where it has none.

## Layout and alignment

- Pick two or three vertical lines (page edge, content start, actions end) and put everything on them.
- Group with space first, a background tint second, a line last. Gap between groups is at least twice the
  gap inside one.
- Reading order: the identifier leads a row, facts follow, actions sit at the end. Keep DOM order equal to
  visual order (no `order` or `row-reverse` to move content).
- Flex and grid children holding long text or a wide table need `min-width: 0`; grid tracks need
  `minmax(0, 1fr)`. This is the usual cause of a page that scrolls sideways.
- Full-height panes use `100dvh`. Full width is `100%`, since `100vw` includes the scrollbar.
- Set `scroll-padding-top` to the sticky header height so focused and linked items are not hidden under it.
- A reusable component adapts to its container (`@container`), a page layout to the viewport.
- Avatars, icons and badges in a flex row need `flex-shrink: 0`, or they squash into ovals.

## Nothing jumps

- Know the final size in advance: image dimensions, a skeleton of the same size, tabular figures, a fallback font tuned with
  `size-adjust`. Do not hide or delay content to cover a jump.
- Look for jumps **after** loading too: an error text that pushes the button away, "Save" turning into "Saving", 9
  becoming 10, a late banner, bold on hover, the page moving sideways when a dialog opens (`scrollbar-gutter:
  stable`).
- Test with an empty cache on slow 4G at 390 and 1440 wide. A fast computer hides most of it.

## Optical fixes

- A button with an icon takes 2px less padding on the icon side.
- A play triangle shifts about 1px toward its point.
- A label looks too low in its pill: trim the empty space of the line (`text-box: trim-both cap alphabetic`).
- Icon beside multi-line text aligns to the first line, not the middle of the block.
- Check by looking at the screenshot. Equal numbers can still look unequal.

## Spacing scale

4, 8, 12, 16, 24, 32, 48, 64. Marketing sections add 96 and 128. Do not invent in-between values.

| Place | Value |
|---|---|
| Icon to its label | 6 to 8 |
| Field label to input | 4 to 6 |
| Field to field | 12 to 16 |
| Section to section in an app | 24 to 32 |
| Bordered or filled controls side by side | 8 to 12 |

## Type

| Role | App size / line height / weight |
|---|---|
| Caption, table header | 12 / 1.3 / 500 |
| Data and body | 13 to 16 / 1.45 / 400 |
| Section title | 16 / 1.3 / 600 |
| Page title | 24 to 32 / 1.2 / 600 |
| The one key figure or name of a screen | 40 to 64 / 1.05 / 500 or 600 |

- Marketing: body 16 to 18 at 1.5 to 1.65; headline `clamp(2rem, 5vw, 4.5rem)` at 1.05 to 1.15. Tighten
  tracking by 0.01 to 0.02em from 24px up, never past -0.04em.
- Pairing: one family is enough. Two must be clearly different (serif head, sans body) and each needs a job.
  Load only the weights used; a missing weight gets faked by the browser and looks smeared.
- Reading pages: 16 to 18px, and a dense tool 13 to 14px. On a phone 16px for text people read or type.
- Line heights are unitless. Anything wrapping to three lines or more gets at least 1.4.
- Prose width 45 to 75 characters: `max-width: 65ch`.
- Light text on dark needs slightly more line height, and check that thin weights still read.

## Wrapping

```css
h1, h2, h3 { text-wrap: balance; }
p { text-wrap: pretty; }
.cell { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }  /* add title or a full view */
.free-text { overflow-wrap: anywhere; }                                    /* IDs, links, pasted text */
.badge { white-space: nowrap; }
```

- Decide per field: wrap names and titles, cut secondary text at the end, cut file names in the middle (they differ at the end),
  never cut amounts, dates or anything people compare.
- Tight line height with `overflow: hidden` cuts accents and tall scripts such as Thai.
- Initials and shortened names: split by visible character (`Intl.Segmenter`), or emoji and many names break.

## Numbers and dates

- Format with `Intl`, never by joining strings. One format per kind across the product.
- After `tabular-nums` look at the comma and the point: some fonts widen them too, and the amount falls apart.
- Money keeps its currency and fixed decimals in a column. Large counts in full in tables (12,480), short on
  cards only (12.5k) with the full value on hover and focus.
- One date helper for the whole product, with the zone stated. A month as a word cannot be misread:

```ts
export const formatDate = (d: Date) => new Intl.DateTimeFormat(LOCALE,
  { day: 'numeric', month: 'short', year: 'numeric', timeZone: TEAM_TZ }).format(d)   // 3 Mar 2026
```

- Where a time matters, print the zone name beside it. "3 hours ago" keeps the exact time on hover and focus.
- A missing value is "Not set" or "Not checked", never 0, `-` alone or `N/A` without a reason.

## Colour ramps and tokens

Build one neutral ramp, one colour for controls, one fixed hue for each main kind of data (`--spent`, `--saved`), and only the
status hues the product shows. Hold the hue and step
lightness in OKLCH; chroma peaks mid-ramp. Components use role tokens, never raw ramp steps or hex.

```css
:root {
  --bg: oklch(0.985 0.003 250);     --surface: oklch(1 0 0);
  --text: oklch(0.23 0.02 250);     --text-2: oklch(0.48 0.02 250);
  --line: oklch(0.91 0.006 250);    --control-line: oklch(0.63 0.015 250);
  --accent: oklch(0.52 0.17 255);   --on-accent: oklch(1 0 0);
  --good: oklch(0.55 0.13 150);     --warn: oklch(0.62 0.13 75);
  --bad: oklch(0.55 0.19 27);       --info: var(--accent);
}
.dark {
  --bg: oklch(0.17 0.01 250);       --surface: oklch(0.21 0.012 250);
  --text: oklch(0.95 0.005 250);    --text-2: oklch(0.74 0.015 250);
  --line: oklch(0.30 0.012 250);    --control-line: oklch(0.55 0.015 250);
  --accent: oklch(0.72 0.13 255);   --on-accent: oklch(0.17 0.01 250);
  --good: oklch(0.76 0.13 150);     --warn: oklch(0.82 0.12 80);
  --bad: oklch(0.72 0.15 27);
}
.chip-good {
  background: color-mix(in oklab, var(--good) 10%, var(--surface));
  color: color-mix(in oklab, var(--good) 70%, var(--text));
}
```

- Dark is not the light ramp reversed: raise surfaces by getting lighter, lower accent chroma, recheck pairs.
- Set `color-scheme: light` on `:root` and `color-scheme: dark` on `.dark`, so that native controls and scrollbars follow the page
  and not the system. Use one switching method (class or media query), not both.
- Tint neutrals slightly toward the brand hue. On a coloured ground, secondary text is that hue, not grey.

## Contrast

- Text 4.5:1; 24px and up (or 19px bold) 3:1; input borders, focus rings, meaningful icons and chart fills 3:1.
- Measure the pair actually rendered, in both themes, including opacity and images behind the text.
  White on many mid-tone brand fills fails.
- Fix a failure by changing lightness. Placeholder and helper text fail most often.

## Borders, shadows, radii

- Borders for structure (tables, dividers, inputs, selected item). Shadows only for things that float (menu,
  popover, dialog, dragged item), with an offset and soft blur.
- A floating surface keeps `border: 1px solid var(--line)` or a transparent border, so forced-colour mode
  still draws an edge.
- Nested corners: inner radius = outer radius minus padding. Product radii stay small (4 to 8 controls,
  8 to 12 panels). Past 24px of padding the two radii are independent.

## Icons and images

- One icon set, one stroke (1.5 to 2px to match the text weight), 16px in dense rows, 20px elsewhere,
  `currentColor`. An icon without a label needs `aria-label` and a tooltip.
- Give images `width` and `height` or `aspect-ratio`, `object-fit: cover`, and `loading="lazy"` below the
  first screen. A photo on a similar ground gets `outline: 1px solid rgb(0 0 0 / .1); outline-offset: -1px`.
- No photo of a person: initials on a neutral tint.

## Forms

- Label above the field, always visible. Placeholder shows an example of the format, not the label.
- One column. Field width hints at content (postcode short, address long).
- Set `type`, `inputmode`, `autocomplete`, `name`. Never block paste.
- Mark optional fields, not every required one. State format rules before typing.
- Validate on submit, then live once a field has an error. Put the message under the field, set
  `aria-invalid` and `aria-describedby`, and focus the first bad field.
- While saving, disable the submit button and show progress in it, keeping its width.
- Unsaved changes warn before leaving. Enter submits; in a textarea Ctrl or Cmd+Enter does.

## Tables

- Header: short names, sticky, the whole heading sorts, `aria-sort` set, arrow on the sorted column only.
- Text, ids and dates left, amounts right with the same decimals, tabular figures. One line per cell; a second
  muted line replaces an extra column. Raw codes from another system belong in the detail view, not in the row.
- Row hover is a surface step. The row opens the record through a real link or button in the name cell, so
  keyboard and new-tab work.
- Show "1 to 25 of 3,120" and keep sort, filters and page in the URL.
- Selection: header box selects the page, then offers "Select all 3,120".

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
- Confirm dialog title names action and object ("Delete 12 contacts?"), body says what is lost, buttons are
  "Delete contacts" and "Cancel". Where an action is reversible and frequent, act and offer Undo instead.
- Link text makes sense alone ("Read the billing guide"), not "Click here".
- Toggle labels describe the on state. Write whole sentences with real plurals, not glued fragments.
- An empty search box finds nothing or says "all". It never matches everything by accident.

## Charts

- A line for change over time, bars to compare, one stacked bar or a ranked list for shares. No pie with more than three parts.
- One series: one colour, the chosen part strong. Several kinds: each keeps its hue on every screen. Labels on the lines beat a
  legend. Colour is never the only difference; leave a 2px gap between fills that touch.
- Axes start at zero for bars. Name the unit and the period. Show missing days as missing, not as zero.
- A period that is still running is hatched or dashed with "so far" beside it. It is not the highest, not the lowest and not
  in the average, and is compared with the same number of days.
- Pointing, touch and arrow keys all give the exact value, in a row that keeps its height. Pressing a part opens what is in it.
- A number card is a label, a figure and what it is compared with. No decoration that looks like data.
- The chart does not redraw from zero each time it loads.

## Other languages

- Set `lang` and `dir`. Use logical properties (`margin-inline-start`, `text-align: start`), and mirror arrows but
  not logos or numbers.
- Leave 30 to 40% spare room for longer words. Load a font made for the script. No letter spacing on Arabic, no
  italics for Chinese.

## Accessibility checks

- Tab through the whole flow: visible ring at every stop (`:focus-visible`, 2px, 3:1), logical order, no trap.
- Dialog: `showModal()` or a library equivalent; focus moves in and returns to the trigger.
- On client route change update the title and move focus to the main heading.
- One `main`, headings in order, a skip link where navigation precedes content.
- Status regions exist before their text changes (`role="status"`; `role="alert"` for urgent errors only).
- Toasts holding an action or an error stay until dismissed. Drag actions have a button alternative.
- 200% zoom and 320px width reflow without sideways scroll. Never `user-scalable=no`.
- Meaningful images have alt text saying what they show; decorative ones `alt=""`.
