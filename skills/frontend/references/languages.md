# Languages and scripts

Open this when a page has more than one language, or any script that is not Latin. A script says which letters the typeface
needs. It says nothing about taste.

## Every language

- `lang` and `dir` stand on `<html>`, and a passage in another language has its own `lang`.
- Whole sentences with places for the values, never glued pieces. Plurals through `Intl.PluralRules` or the translation
  library (some languages have six forms), lists of names through `Intl.ListFormat`, numbers, money and dates through `Intl`.
- Keep 30 to 40% spare room and test with the longest language and the shortest.
- The typeface is made for that script and has its digits, currency sign and marks. Check with real words, not with one
  letter.
- Cut and count by visible character (`Intl.Segmenter`), or accents, emoji and joined letters fall apart.
- A word drawn as a picture goes through a text shaper (`uharfbuzz`), never one letter after the other, and has a text label.
- Religious and legal text is copied from a checked source, never written from memory.
- Test the drawn page. The rules in the code can be right and the page wrong.

## Hindi, Marathi and other Indian scripts

- Letter spacing stays 0: the line along the top would break. No italics, and there are no capitals, so weight and size carry
  the order.
- Signs stand above and below the line: line height 1.5 to 1.7 for text and at least 1.3 for headings, and no box that cuts
  them off.
- Numbers are grouped 12,34,567 with `en-IN` or `hi-IN`. Choose one kind of digits for a screen.
- Mixed with English in one line, the two typefaces need the same apparent size.

## Right to left: Arabic, Hebrew, Persian, Urdu

- `dir="rtl"` on the root turns the page; `lang` does not. Use `margin-inline-start`, `text-align: start` and so on. `left:
  50%` with `translateX(-50%)` stays what it is.
- **Mirror** what has a direction: arrows, chevrons, back, send, undo, reply. **Leave** play, clock, tick, search and logos.
  Progress, sliders, steps and stars fill from the right. Never turn a whole box round with `scaleX(-1)`.
- Names and text that people typed go into `<bdi>`. A signed number needs `<bdi dir="ltr">`, or `+12%` is shown as `12%+`.
- Fields for email, address, phone and codes stay `dir="ltr"` with `text-align: end`.

**Arabic, Persian, Urdu:** letter spacing 0, since the letters join. No italics. Text from 15px, line height 1.6 to 1.8,
headings 1.3 to 1.4. Their own punctuation (، ؛ ؟). One kind of digits for a screen, set with `numberingSystem`, and the
calendar of the place. In Persian the invisible U+200C belongs to the spelling: cleaning input must not remove it. A search
treats ی and ي, ک and ك as equal, and stores what was typed.

**Hebrew:** no italics, letter spacing 0, headings about 1.2, text with vowel signs 1.7 to 1.9. On buttons use a form that
addresses nobody as man or woman.

## Chinese, Japanese, Korean

- `lang` is `zh-Hans`, `zh-Hant`, `ja` or `ko`: the same character is drawn differently in each.
- Line height 1.5 to 1.7, letter spacing 0, no italics. Headings at weight 600 to 700; 500 hardly differs from text.
- Korean: `word-break: keep-all` with `overflow-wrap: anywhere`. Chinese and Japanese: `line-break: strict` and their
  full-width punctuation.
- These fonts are large. Load the parts that the page uses (`unicode-range`), or take the font of the system.
- Pressing Enter to finish a word in the input method is not "send": check `event.isComposing`.
