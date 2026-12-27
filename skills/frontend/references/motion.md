# Motion

Movement on a product screen shows what changed, and nothing else. The project's durations and curves win.

## Whether to animate at all

| How often the person does it | Motion |
|---|---|
| Constantly: typing, keyboard shortcuts, command menu, sorting, paging, tab content | None |
| Many times a day: hover, row select, dropdowns they live in | None, or colour or opacity under 120ms |
| Now and then: side panel, dialog, toast, expand | 120 to 200ms |
| Rarely: first run, finishing a long job, marketing set piece | May be expressive |

Then name the purpose: feedback, where it came from, what changed, or softening a jump. No purpose, no
animation. Removing one is a valid fix. Motion is never the only signal; a colour, icon or word stays.

## Durations

| Element | Enter | Exit |
|---|---|---|
| Press feedback | 100 to 150ms | same |
| Tooltip, small popover | 120 to 150ms | 100ms |
| Menu, select | 150 to 200ms | 120ms |
| Side panel, dialog, toast (product) | 180 to 200ms | 120 to 150ms |
| A value in place: bar length, rank of a row, position of a marker | 200 to 350ms | |
| Digits that roll to a new figure | 360 to 500ms, only those that changed | |
| Full-screen sheet on a phone, marketing set piece | 300 to 500ms | about two thirds |

## Easing

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);      /* enter, exit, most things */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);  /* something already on screen moving across it */
--ease-sheet: cubic-bezier(0.32, 0.72, 0, 1);    /* drawers and sheets */
```

`linear` for spinners, progress and marquees. `ease` for colour hovers. `ease-in` makes an interface feel
late, so do not use it. The built-in `ease-out` is weak; use the curve above.

## Enter, exit, origin

- Enter from `opacity: 0` plus `scale(0.96)` (small) or `scale(0.98)` (dialog, panel), or `translateY(4px to
  8px)`. Never from `scale(0)`.
- Exit is shorter and smaller than the entrance and goes back toward where it came from.
- A popover, menu or tooltip grows from its trigger: set `transform-origin` to the library's variable
  (Radix `--radix-popover-content-transform-origin`, Base UI `--transform-origin`). A dialog keeps `center`.
- A side panel slides from `translateX(100%)` to `0`, which follows its own width.
- A tooltip waits about 600ms after the pointer arrives. It comes at once on keyboard focus, and when another one is open or
  closed less than 300ms ago.
- Hover appears at once and leaves over 100ms.

```css
.pop { transition: opacity 150ms var(--ease-out), transform 150ms var(--ease-out); }
@starting-style { .pop { opacity: 0; transform: scale(0.96); } }
button:not(:disabled):active { transform: scale(0.97); }
```

## Interruption

- Anything a person can reverse or retrigger (toasts, toggles, panels) uses transitions or springs, which
  carry on from the current position. Keyframes restart from zero; keep them for one-off sequences.
- Accept input during an animation; a click never waits for motion to end.

## Springs and gestures

- Springs are for dragging, sheets and things with weight: `{ type: 'spring', duration: 0.3, bounce: 0 }`.
  Bounce up to 0.2 only on a drag release in a playful or marketing context. No springs on colour or opacity.
- While dragging, the element follows the pointer 1:1 with no transition. Capture the pointer
  (`setPointerCapture`) and ignore extra fingers.
- Dismiss on distance (about half the size) or a flick (over 0.11 px per ms).
- Past a boundary, move less the further they pull; no hard stop. On release, go to the nearest snap point.
- Every drag also has a button way to do the same thing.
- `touch-action: pan-y` on a sideways carousel, `pan-x` on a sheet's handle. Native `scroll-snap` beats a carousel made by hand.
- Do not build a bottom sheet yourself. Use a drawer component: focus, Escape, momentum and scrolling inside are weeks of work.
- Destructive hold-to-confirm: fill slowly and `linear` while held (about 1.5 to 2s), snap back in 200ms.
  Give keyboard users an ordinary confirm.

## Staggering

Only for a rare entrance on a marketing page or first run: 40 to 60ms between items, at most about 6 items,
whole thing under 500ms. Never on table rows, lists people reload, or anything they wait to click.

## Layout changes

- Do not animate width, height, top or left: use `transform` (a bar grows with `scaleX` from its base). In product screens let
  expanding rows snap open and fade the new content in.
- Where continuity matters (a reordered card, a tab indicator), measure before and after and animate the
  difference with `transform` (FLIP, the View Transitions API, or the installed library's `layout` prop).
- A shared element id is unique per item, or unrelated rows fly into each other.
- A removed item leaves the layout at once (`popLayout` in Motion), so that the others close the gap while it fades.
- One entrance per container: if a panel slides in, what is in it is already there.
- Next comes in from the right, Back from the left. Old and new overlap while they change places.
- Exits in React with Motion need all three: `AnimatePresence` outside the condition, a stable `key`, an `exit` value.
- Switching theme: turn transitions off for that frame.

## Reduced motion

Keep opacity and colour, remove travel, zoom, parallax and autoplay.
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 1ms !important; animation-iteration-count: 1 !important;
    transition-property: opacity, color, background-color, border-color !important; }
}
```

JavaScript animation ignores that rule: use `<MotionConfig reducedMotion="user">` or check `matchMedia`.

## Performance

- Animate `transform` and `opacity`. `filter` and `clip-path` are fine when small; keep blur under 8px.
- Do not drive a drag through a CSS variable on a parent; set `transform` on the element itself.
- Prefer CSS or the Web Animations API when the page is busy loading; script-driven frames drop.
- Add `will-change` only after seeing a stutter. Drive scroll effects with `IntersectionObserver` or CSS
  scroll timelines, not a `scroll` listener.
- An animated `box-shadow` repaints every frame: fade in a ready-drawn shadow layer instead.
- Find the cause of a stutter in this order: a layout property, a busy page, state set on every frame, a large blur.
  A mid-range phone shows more than a throttled computer. Endless animations stop when the tab is hidden.
- Hover movement sits inside `@media (hover: hover) and (pointer: fine)`.

## Taking motion out

"Feels slow" often means too much motion. Remove it from keyboard and constant actions, scroll reveals, counters
that count up, and loading signs that flash for under 300ms. Take the hidden start state (`opacity: 0`) and the
end-of-animation code out with it, or content stays invisible.

## Words for effects

If the user cannot name it, offer the word: *stagger* (one after another), *crossfade* (one fades into the other in
place), *shared element* (a thumbnail travels into the big view), *rubber band* (resists past the edge), *skeleton*
(grey shapes while loading).

## Review checklist

1. Could this be removed? Is it on a keyboard or constant action?
2. Under the duration for its size, with an ease-out curve?
3. Grows from the right place, leaves faster than it arrived?
4. Reverse it halfway: does it turn back smoothly?
5. Reduced motion checked by turning it on?
6. Played at a tenth speed (DevTools Animations): any double image, a jump of 2px or more between two frames, something
   clearly visible that vanishes at once, or movement after the end?
7. Smooth with the CPU throttled and on touch?

## Common faults

| Seen | Fix |
|---|---|
| `transition: all` | List the properties |
| Menu pops from its own middle | Set the transform origin to the trigger |
| Dialog feels sluggish | Shorter duration, ease-out curve, smaller scale change |
| Content flashes in, then animates | Hidden start state in `@starting-style` or keyframe with `fill-mode: both` |
| Everything fades up on scroll or on each load | Delete it; animate one thing once |
| Toasts jump when a new one arrives | Transitions in place of keyframes |
| 1px shift at the start or end | `will-change: transform` on that element |
| Crossfade shows two objects | Fade the old one out faster, or add 2px blur during the swap |
| Hover stuck after a tap | Gate hover by the media query above |
