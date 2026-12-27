# Seven looks to start from

Finished example screens in `styles/`, one HTML file each, that run without a build or a network. Six are product screens and one
is a page for visitors. For a new product with no reference to follow, or for a person who cannot say what they want but knows it
when they see it. **A picture, video or product of the user's own always wins** (`new-look.md`, sections 0 and 1).

They come from real work: one finance app was redesigned by several AI designers side by side, then by its owner's own pictures.
Each look kept what held up there. Their subjects here are invented.

## Use one

1. **Let them point.** Open `styles/index.html` for them, or show pictures of the two or three that fit, and say which one you
   would take and why. Words do not work for this. Nobody there to ask: choose from the table and say so.
2. **Read that one file whole.** The note at the top says what to keep and what to change. The rest are its colours, sizes and
   parts in plain CSS.
3. **Write its one idea in a sentence about this product,** before any code. "The weeks of the course hang from the line, and
   the open one shows who has paid." Do it for two or three looks and take the one whose sentence needs this product's own thing.
   The table below is only a hint. No such sentence means that it is the wrong look.
4. **Make it theirs. All five change:** the ground, the typeface, the mark or sign, what the large object shows, and the kinds
   of data with their colours. A salon that looks like the example theatre with other words is a copy, and the next salon gets
   the same one. Only the hues of the data may stay near the example's when ground, form and names are new.
5. Build the main screen and the plainest list in the project's own stack, then carry the idea through every page. Move the
   values into its tokens. Do not ship the example's text, names or figures. A first version needs one theme, not two.
6. Measure again. The contrast of the examples was measured, and it is gone as soon as a colour changes.

| They say, or it is | Look | One idea |
|---|---|---|
| Bold, colourful, proud of where it is from; money, stock, a whole split into parts | **Line** | Everything hangs from one heavy line, as letters hang from the headline in Hindi |
| Rich, evening, an event; bookings, energy, projects over time | **Stage** | A deep band from edge to edge, with the figures standing on the picture |
| Trustworthy, a proper account; jobs, invoices, prices, "A less B is C" | **Sum** | The answer written as a sum, on the cloth of an account book |
| Watched for hours, at night; control rooms, machines, support | **Night** | A dark ground with a colour one can name, and only the data is coloured |
| Friendly, soft, "like my phone"; habits, health, private use every day | **Tray** | White cards lie in grey trays, with one huge figure and one strong mark |
| Exact, plain, a bit nerdy; shops, logs, stock, people who love detail | **Till** | One typeface of equal widths, thin lines for boxes, bars that come apart |
| Loud, one evening, one offer; events, launches, a small place with character | **Poster** | The real programme is the picture. For visitors: `marketing.md` holds too |

None fits? Section 2 of `new-look.md` finds a direction in the subject. Mixing two looks gives neither.

## What they share

These hold for a look of your own as well.

- **One large object from real data** on the main screen, and it is the control: each column is a radio button under its label.
  Pointer, finger and arrow keys then work without extra code, and a screen reader hears a choice of days.
- **Two sets of colours that never meet:** kinds of data, and things to press. Controls are the ink or a colour no data has.
- **Settled is solid, open is not.** Hatching, engraved lines or a dashed edge mean the same on every part of the page, and a
  word says it too.
- One figure at three to six times the text size. All other text has two or three sizes.
- One way to hold content together: sheets, hairlines or trays, never all three.
- The dark set keeps the hue of the ground and gives the data less strength. Night has only a dark one.
- Moved by a pointer, the open part travels to its new place in 260 ms. By arrow keys it is simply there.
- On a phone the open part goes below the whole drawing, and no column disappears. When the drawing only leads to the action, as
  on a booking page, it is about 200px high there, so that the action stays on the first screen.

## Where each goes wrong

- **Line:** a line on top of every small thing. It belongs to the window, the drawing and the sheets. The mark hangs from it
  exactly: the same thickness, the same colour, no gap. Leave 16 to 30px of ground above the line: on the very edge of the
  window the sign looks cut off.
- **Stage:** too much on the dark part. It holds the period and the key figures. Lists, filters and forms go on the paper.
- **Sum:** a sum that does not add up, because one part is rounded or missing. Name the rest as a line of its own.
- **Night:** black with one bright accent and a glow. That is the picture every AI makes. Put it beside plain grey and name its
  colour. If you cannot, it needs more of it.
- **Tray:** five small cards with a tiny chart each, a greeting, an upgrade box. Fewer trays, one big. Pale bars keep an edge
  in the full colour, or they are too weak to see.
- **Till:** long texts, which are slow to read in equal widths, and small capitals to look technical.
- **Poster:** praise in place of the programme. Price, date, place and the form are on the first screen. Large names
  between lines: put the capitals in the middle, or they stick to the line above.

## Typefaces

The examples load their fonts from `styles/fonts/` (open licence, see `OFL.txt` there). In a project install them as packages
(`@fontsource-variable/<name>`) or use what it has.

- Choose by the characters this product needs: its currency sign, the digits side by side, the users' script.
- **Switch table figures on, then look at the comma and the point.** Some families widen them too, and €1,190 falls apart
  (Schibsted Grotesk does). Others keep unequal digits in spite of the setting. Take another family, or use table figures only
  in columns.
- A family with a width axis gives a second voice for headings and sums without a second font.
- A word as a sign in a script the font lacks: draw it once from an open font as an SVG outline, with a text label. Many scripts
  join and reorder their letters, so let a shaper do it (`uharfbuzz` with `fontTools`), never one letter after the other. A
  vowel sign above the line needs about 60px of room over it.
