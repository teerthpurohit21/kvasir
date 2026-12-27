# Charts and figures

A picture earns its place when it answers a question faster than the number. The order is always the same: question, form,
colour, marks, pointing, then draw it with the real data and look.

## 1. Is it a chart at all?

| The question | Form |
|---|---|
| How much, now? | The number, large, with what it is compared to |
| How much of a limit? | A bar that fills, with both numbers |
| Which is more? | Bars, sorted, from zero |
| How did it develop? | A line; bars when each period stands for itself |
| What share? | One divided bar, up to about six parts; close values as sorted bars; a pie has three at most |
| Two moments for each thing | Two dots on a line |
| When in the week, which with which? | A grid of tinted cells |
| Many values that all matter | A table |

**A figure on a tile:** its name, a short value (12.9K, in full on hover and focus), the change with its sign and against
what ("+4% on last May"), coloured by whether that is good, since rising costs are not. A tiny line only where its shape
changes a decision.

## 2. Honest

- **A period that still runs is drawn differently** (hatched, dashed) in every bar, total and legend, with a word beside it
  ("so far"). It is not the highest, not the lowest, not in the average, and it is compared with the same number of days.
- Never two scales on one drawing: the crossing means nothing. Two drawings, or both set to 100 at the start.
- Straight lines or steps between measured values. A smooth curve invents some.
- Missing is a gap and says so. One value is a number or a dot, not a line. Not loaded is never a flat line at zero.
- One control for the period rules everything below it; what it does not rule names its own date. Two totals with the same
  name that differ say why.
- One place in the code decides the sign, the size and the rounding of a figure. A figure is named after exactly what it
  counts.

## 3. Colour

- **A colour belongs to a thing, not to its place in the list.** Sorting and filtering do not repaint the rest. Store it with
  the id.
- One line is the story? Colour that one, the others are grey.
- *Names* get different hues. *Amounts and steps* one hue from light to dark. *Above and below something* two hues with a
  grey middle. Bars of one kind all have one colour.
- After about seven, the rest becomes "Other", or each gets its own small drawing. Never a hue twice.
- The colours for good, warning and failed are never "series 4".
- A name is written in the text colour, with a dot or a short line of its colour beside it.
- The dark theme has its own steps. A canvas library has to be told when the theme changes.
- Check them by machine, on the ground they stand on: `node scripts/check-colors.js "#ffffff" "#0a7d5c" "#c2410c" "#4456c7"`.
  It names pairs that look alike, also to people who are colour-blind, and marks that are too pale.

## 4. Marks and words

- Axes say unit and period. Round steps. Bars start at zero. Grid lines thin and solid; a target or an average is dashed and
  carries its name and value.
- Label some, not all: the last point, the peak, the one in question. A label that does not fit goes outside or into the
  tooltip.
- Several lines need a legend, or a name at each end when the ends lie well apart.
- 2px between areas that touch. The height of the box includes the labels below.
- Names come from data: write them with `textContent`, never as HTML in a tooltip.

## 5. Pointing, touch and keyboard

- The nearest point answers, within at least 24px. In a line chart a thin upright line stands at that date and one box lists
  all values, value before name.
- **A tooltip adds, it never hides something.** Focus shows the same as pointing, and "Show as table" has every value.
- **If people steer the page with it,** pointing, sliding and the arrow keys choose a part, and the page follows, through the
  same links or one slider. The exact values stand in a row of fixed height. One pull is one step for Back, and up and down
  still scroll the page (`touch-action: pan-y`).
- Pressing a figure leads to the records behind it. A gesture that answers no question is left out.
- When a filter changes, the old drawing stays, dimmed, until the new one is there. Values move from old to new; the first
  drawing stands still (`motion.md`).

## 6. Look at it

With the real numbers, at 390 and 1440, in both themes: names that collide, an outlier that flattens the rest, all values
equal, only zeros, negative ones, one record, two hundred.
