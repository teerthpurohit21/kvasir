# Motion

How much moves is the setting "Movement" in `DESIGN.md`. *None:* only states change. *A little:* this page. *Lively:* this
page for everything people press, and `animation.md` for the scenes. The project's own durations and curves win, also those
of a library it uses (Sonner, Vaul).

## What they mean

People describe a feeling. Offer the name of the effect that comes closest, and one other.

| They say | Usually means |
|---|---|
| snappy | Shorter, with a strong ease-out: 120 to 180ms |
| smooth | Carries on from where it is when interrupted, nothing jumps, no steps in the size |
| bouncy | Goes a little past the end and back: a spring with bounce 0.2, on rare or dragged things |
| like Apple | Answers when the finger goes down, springs that can be caught in flight and keep their speed, resistance at the edge |
| elegant | Fewer things move, over shorter ways, a little slower, with opacity |
| alive | See "Make it feel alive" below |

Names worth knowing: *stagger* (one after another), *crossfade* (one fades into the other in place), *shared element* (a
small picture travels into the big view), *origin-aware* (a menu grows from its button), *direction-aware* (Next comes from
the right, Back from the left), *pop in* (with a little overshoot), *morph* (one shape turns into another), *number ticker*,
*text morph*, *line drawing*, *marquee*, *parallax*, *rubber band* (resists past the edge), *hold to confirm*, *shake* (a
rejected input), *skeleton* (grey shapes while loading).

## Whether to animate at all

| How often the person does it | Motion |
|---|---|
| Constantly: typing, keyboard shortcuts, command menu, sorting, paging, tab content | None |
| Many times a day: hover, row select, dropdowns they live in | None, or colour or opacity under 120ms |
| Now and then: side panel, dialog, toast, expand | 120 to 200ms |
| Rarely: first run, finishing a long job | May be expressive |

Then name the purpose: feedback, where it came from, what changed, or softening a jump. No purpose, no animation. Removing
one is a valid fix. Motion is never the only signal; a colour, icon or word stays.

## Durations

| Element | Enter | Exit |
|---|---|---|
| Press feedback | 100 to 150ms | same |
| Tooltip, small popover | 120 to 150ms | 100ms |
| Menu, select | 150 to 200ms | 120ms |
| Side panel, dialog, toast (product) | 180 to 200ms | 120 to 150ms |
| A value in place: bar length, rank of a row, position of a marker | 200 to 350ms | |
| Digits that roll to a new figure | 360 to 500ms, only those that changed | |
| Full-screen sheet on a phone | 300 to 500ms | about two thirds |

## Easing

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);      /* enter, exit, most things */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);  /* something already on screen moving across it */
--ease-sheet: cubic-bezier(0.32, 0.72, 0, 1);    /* drawers and sheets */
```

`linear` for spinners, progress and marquees. `ease` for colour hovers. `ease-in` makes an interface feel late, so do not use
it. The built-in `ease-out` is weak; use the curve above.

## Enter, exit, origin

- Enter from `opacity: 0` plus `scale(0.96)` (small) or `scale(0.98)` (dialog, panel), or `translateY(4px to 8px)`. Never
  from `scale(0)`.
- Exit is shorter and smaller than the entrance and goes back toward where it came from.
- A popover, menu or tooltip grows from its trigger: set `transform-origin` to the library's variable (Radix
  `--radix-popover-content-transform-origin`, Base UI `--transform-origin`). A dialog keeps `center`.
- A side panel slides from `translateX(100%)` to `0`, which follows its own width.
- A tooltip waits about 600ms after the pointer arrives. It comes at once on keyboard focus, and when another one is open or
  closed less than 300ms ago.
- Hover appears at once and leaves over 100ms. It changes the colour or something inside the element, never the place or the
  size of the element itself: a pointer at the edge would make it flicker.
- A menu used all day opens at once and only fades when it closes.

```css
.pop {
  transition: opacity 150ms var(--ease-out), transform 150ms var(--ease-out),
    display 150ms allow-discrete, overlay 150ms allow-discrete;
}
.pop:not(:popover-open) { opacity: 0; transform: scale(0.96); }        /* leaving; Firefox closes it at once */
@starting-style { .pop:popover-open { opacity: 0; transform: scale(0.96); } }
button:not(:disabled):active { transform: scale(0.97); }
```

An icon that changes (copy, copied): both in one grid cell, the old one fades and shrinks to 0.8, the new one grows, 200ms.
Not on the first drawing.

## Interruption

- Anything a person can reverse or retrigger (toasts, toggles, panels) uses transitions or springs, which carry on from the
  current position. Keyframes restart from zero; keep them for one-off sequences.
- Accept input during an animation; a click never waits for motion to end.
- Caught in flight: stop it, read where it is on the screen now, and keep the distance between finger and corner. Never start
  from the target or from zero.

## Springs and gestures

- Springs are for dragging, sheets and things with weight. Start without overshoot, settling in 0.3 to 0.4s: `{ type:
  'spring', duration: 0.35, bounce: 0 }`. Bounce up to 0.2 only after a real flick or drag. No springs on colour or opacity.
- While dragging, the element follows the pointer 1:1 with no transition. It starts after about 10px, and the direction is
  fixed then. Capture the pointer (`setPointerCapture`) and ignore extra fingers.
- **Let go:** work out where it would roll to, `position + speed / 1000 * d / (1 - d)` with the speed in px per second and
  `d` 0.998, take the resting place nearest to that, and give the spring the speed of the finger. Without this a flick feels
  ignored.
- A small thing goes away on a flick over 0.11 px per ms, or past half its size.
- Past a boundary it follows less and less: `shown = over * size * 0.55 / (size + 0.55 * over)`. No hard stop.
- **It ends cleanly everywhere:** on `pointercancel`, `lostpointercapture`, letting go outside, and when the window loses
  focus. Test the next drag, a swipe across it (the page scrolls), and a second finger.
- Every drag also has a button way to do the same thing. Buttons that a drag uncovers are `inert` while they are hidden.
- `touch-action: pan-y` on a sideways carousel, `pan-x` on a sheet's handle. Native `scroll-snap` beats a carousel made by
  hand.
- Do not build a bottom sheet yourself. Use a drawer component: focus, Escape, momentum and scrolling inside are weeks of
  work.
- Destructive hold-to-confirm: fill slowly and `linear` while held (about 1.5 to 2s), snap back in 200ms. Give keyboard users
  an ordinary confirm.

## Moving together

- Give each thing a part: one *leads* (first, and furthest), others *support* (less), decoration only fades, the rest stands
  still. Most of the work is taking parts out.
- What belongs to one component runs on one clock: a box and the content that changes inside it share duration and curve. The
  further the size changes the longer, between 150 and 270ms.
- What goes, goes together, without steps.

## Staggering

Only for a rare entrance: 40 to 60ms between items, at most about 6 items, whole thing under 500ms, up to 120ms between the
lines of a first screen seen once. Never on table rows, lists people reload, or anything they wait to click.

## Layout changes

- Do not animate width, height, top or left: use `transform` (a bar grows with `scaleX` from its base). In product screens
  let expanding rows snap open and fade the new content in. A small pill behind a tab, out of the flow and empty, may change
  its width.
- Where continuity matters (a reordered card, a tab indicator), measure before and after and animate the difference with
  `transform` (FLIP, the View Transitions API, or the installed library's `layout` prop).
- A shared element id is unique per item, or unrelated rows fly into each other.
- A removed item leaves the layout at once (`popLayout` in Motion), so that the others close the gap while it fades.
- One entrance per container: if a panel slides in, what is in it is already there.
- Next comes in from the right, Back from the left. Old and new overlap while they change places.
- Exits in React with Motion need all three: `AnimatePresence` outside the condition, a stable `key`, an `exit` value. When
  the direction matters, `custom` goes to `AnimatePresence` **and** to the child. `popLayout` needs a positioned parent. A
  `layoutId` element gets no `initial` or `exit`.
- Switching theme: turn transitions off for that frame.

## Make it feel alive

1. Look for presses without an answer, content that jumps to another place, panels that come from nowhere, drags without
   weight, and rare moments that pass flat (first use, success, empty).
2. Sort out by how often it happens and by purpose (the table above). At most seven remain.
3. Show them as a list with exact values, and what you left out and why. Then build.

## Reduced motion

Keep opacity and colour, remove travel, zoom, parallax and autoplay. What shows that something is loading keeps turning,
slowly.
```css
@media (prefers-reduced-motion: reduce) {
  *:not([role=progressbar], [aria-busy=true] *), *::before, *::after {
    animation-duration: 1ms !important; animation-iteration-count: 1 !important;
    transition-property: opacity, color, background-color, border-color !important; }
}
```

JavaScript animation ignores that rule: use `<MotionConfig reducedMotion="user">` (it leaves `filter` moving) or check
`matchMedia`. So does an animation that follows the scroll, which has no duration to shorten: wrap it as above.

## Performance

- Animate `transform` and `opacity`. `filter` and `clip-path` are fine when small; keep blur under 8px.
- Do not drive a drag through a CSS variable on a parent; set `transform` on the element itself.
- Prefer CSS or the Web Animations API when the page is busy loading; script-driven frames drop. In Motion `layout`,
  `layoutId` and drag always run by script. `LazyMotion` with `domAnimation` has no drag and no layout, those need `domMax`.
- No state is set on every frame of a pointer, a scroll or a loop: write to the element's style or to a motion value.
- Add `will-change` only after seeing a stutter; it also makes `position: fixed` children sit inside that element. Drive
  scroll effects with `IntersectionObserver` or CSS scroll timelines, not a `scroll` listener.
- An animated `box-shadow` repaints every frame: fade in a ready-drawn shadow layer instead.
- Find the cause of a stutter in this order: a layout property, a busy page, state set on every frame, a large blur. A
  mid-range phone shows more than a throttled computer. Endless animations stop when the tab is hidden.
- Hover movement sits inside `@media (hover: hover) and (pointer: fine)`.

## Taking motion out

"Feels slow" often means too much motion.

1. **Less before none:** a lift on hover becomes a colour, a slide becomes a fade, an endless pulse runs once, figures move
   only when their value changes.
2. None at all: keyboard and constant actions, scroll reveals, loading signs that flash for under 300ms.
3. **Before you delete it, find what waits for it:** `animationend`, `transitionend`, `onExitComplete`, timers, a focus that
   moves, tests. And the hidden start (`opacity: 0`), or content stays invisible.

## Review checklist

1. Could this be removed? Is it on a keyboard or constant action?
2. Under the duration for its size, with an ease-out curve?
3. Grows from the right place, leaves faster than it arrived?
4. Reverse it halfway: does it turn back smoothly?
5. Reduced motion checked by turning it on?
6. Played at a tenth speed: any double image, a jump of 2px or more between two frames, something clearly visible that
   vanishes at once, content that was already there and enters again, or movement after the end? DevTools (Animations) slows
   CSS; for a library multiply its durations.
7. Smooth with the CPU throttled and on touch?

Asked for a review: a table with place, now, better, why, and a verdict at the end. These alone are enough for "not yet":
movement on a keyboard or constant action, `scale(0)`, `ease-in`, a layout property where `transform` would do, no version
for reduced motion.

## Common faults

| Seen | Fix |
|---|---|
| `transition: all` | List the properties |
| Menu pops from its own middle | Set the transform origin to the trigger |
| Dialog feels sluggish | Shorter duration, ease-out curve, smaller scale change |
| Content flashes in, then animates | Hidden start state in `@starting-style` or keyframe with `fill-mode: both` |
| Everything fades up on scroll or on each load | Delete it, or give each part a movement that tells something |
| Toasts jump when a new one arrives | Transitions in place of keyframes |
| 1px shift at the start or end | `will-change: transform` on that element |
| Crossfade shows two objects | Fade the old one out faster, or add 2px blur during the swap |
| Hover stuck after a tap | Gate hover by the media query above |
