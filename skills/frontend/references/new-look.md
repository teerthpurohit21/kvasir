# A look of its own for a product people work in

For a new product with nothing to match, and for "it looks dull", "make it modern", "make it interactive". The usual safe
recipe (grey ramp, one accent, white cards, 13px text everywhere) is correct and forgettable: four designers who redid
the same finance app separately all had to break it, and all in the ways below. Marketing pages: `marketing.md`.

An existing product that looks right keeps its look. A redesign keeps content, functions and addresses.

## 0. Did they send pictures, a video or a link? Then that is the look

A design with its own clever idea was thrown out because ten reference pictures had been "taken as inspiration only".

1. Open every picture. Read a video as pictures with times (`video` skill). Write what **most of them share**, part by part:
   frame and navigation, ground and cards, figures and type, colours, the kinds of chart, how lists look, light or dark, motion.
2. What most share is the brief: build it closely, layout and colour included. Where they differ, choose one and say why.
   Give every part a real job with the product's own data, and leave out only what has none (a greeting, an upgrade box).
   Brand names, logos and pictures of people are not copied.
3. Build the main screen and the plainest list first, put them **beside the references** in one picture, name the largest
   difference and fix it. Show the user these two before you do the other pages.

Sections 2 to 8 then still hold for the details. Section 1 is for when there is nothing to go by.

## 1. No references: find the direction in the subject

1. Write down the product's own things: its nouns, objects, units, the script and signs its users write, and the one
   relation it is about ("earned, less spent, less invested, is saved").
2. Think of two or three directions, each from a different one of these. Drop any that would fit another product after
   changing the name, and any that is one of the usual replacement looks in `SKILL.md`, section 5.
3. Write the chosen one in five lines: ground, typeface, data colours, control colour, the one large object. Say what it
   does **not** do.
4. The user cannot tell from words. Show two to four directions as running screens with the same content, name your choice
   and the reason, and let them point.

## 2. One large object on the main screen

- Draw the relation or the period the product is about, large, from real data, and stand the key figures **on** it, not in
  cards beside it: a year as twelve columns, a month as one block of days, a sum written as a sum.
- It is clearly larger than anything else. The rest goes into lists without boxes and at most one quiet surface.
- Check: cover the logo. Can a stranger still say what the product is for?

## 3. Colour has two jobs, so split them

- **Data gets the strong colours.** Each main kind has one fixed hue on every screen, in charts, lists and figures, and
  nothing else uses it. Three to five kinds; more than that shares a neutral.
- **Controls get a colour no data uses**, often the ink itself. Otherwise the same orange means "press me" and "money spent".
- **One ground from the subject** in a large fixed place, such as the header that holds the title and the key figure. The
  work stands on a calm surface below. Give the same role tokens other values inside the strong area, so that every
  component works on both.
- Full strength at rest. Dim the other parts only while one part is pointed at. A chart that is always dimmed looks muddy.
- Measure what is really drawn: text 4.5:1, fills 3:1 against the ground they stand on (also a highlighted band). A bright hue
  such as amber may fall short when its name and value stand beside it as text. Put a 2px gap between fills that
  touch. Run the set through a check for colour blindness.

## 4. Size and type

- One figure or name per screen at three to four times the body size (44 to 64px over 15 or 16px). Everything else keeps a
  few small sizes, and tables stay dense. Most dull screens have every text between 12 and 24px.
- One family with a range (width or weight) and good figures is enough. Look at the characters this product needs: the
  currency sign, the digits side by side, the users' script.

## 5. The chart is the control

- Choosing a part of the main chart moves the whole page to it: press, drag or slide, and the arrow keys. All three go
  through the same real links or one slider, so the phone needs no second version.
- Pointing shows the exact values in a row of fixed height, and the same thing beside it everywhere on the page. A
  drawing that moves while it is read is worse than no tooltip.
- Write down the question each interaction answers ("what was different in October?"). No question, no interaction.
- One pull is one step for Back. Up and down still scroll the page (`touch-action: pan-y`). Load the neighbours ahead.
- When the next question is "why this figure?", open a short answer in place under the row and keep it in the address. A
  press on a figure always leads to the records behind it.

## 6. Honest pictures

- "Not final" has one drawing style of its own, hatched or dashed with a full-colour outline, in **every** bar, total,
  legend and badge, and a word beside it ("so far"). Otherwise the unfinished month is the tallest bar and wins.
- An unfinished or half-loaded period is left out of averages, highest and lowest, and is compared with the same number
  of days. Say so next to the figure.
- One control for the period, and it rules everything below it. What it does not rule (today's balance beside a past
  month) says its own date.
- Two totals of the same name that differ say why, or one of them goes.
- Straight lines or steps between monthly values. A smooth curve invents values between them.

## 7. Movement that carries the answer

- Keep the same element and move it from the old value to the new: a bar changes length, a row glides to its new rank,
  only the digits that changed roll (up for more, down for less). 200 to 350ms, digits up to 500.
- It starts from where the thing is now, also when a second change comes during the first.
- Still: the first drawing of a page, typing, the arrow keys, anything under a dragging finger.
- Values, easing and reduced motion are in `motion.md`.

## 8. Lists that people like to read

- A record people know from life (a payment, a message, a booking) may be more than a table line: a tile in the colour of
  its kind, name, one line of detail, figure on the right, grouped under Today, Yesterday or a date. Keep the dense
  table where many rows are compared or changed at once.
- Many days or places at a glance: a calendar or map whose strength is the amount, each cell a link to its records.

## Before you show it

Carry the look through every page, not only the first: the second page of most redesigns is the old one in new colours.
Try no data, one record, very large amounts, a loss, and a phone. Then use "Judge the look" in `SKILL.md`, section 6.
