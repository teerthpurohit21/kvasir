# Animated pages

Open this when they ask for it: "animated", "scenes", "like Apple's product pages", "something people remember", or
*Movement: lively* in `DESIGN.md`. What people press or use every day stays with `motion.md`, on such a page too.

**First build the page so that it is complete without movement,** with the best moment of each scene as its picture. Then put
the movement on top. That still page is also what people get with reduced motion, an old browser or a script that failed.

## 1. A storyboard before the code

One row for each section:

| Section | It says | What moves, and what that shows | Started by | Needs | On a phone | Still picture |
|---|---|---|---|---|---|---|

- **One big moment on a short page, two from about eight sections.** Never next to each other, and calm before the last
  button. The other sections answer the pointer or stand still. More only when they say so ("scenes everywhere").
- **The movement comes from what the section says.** Take it away in your head: is something harder to understand, or gone
  from memory? If not, leave it out. The same fade on every section says nothing.
- **No material, no scene.** It needs their own photos, screens, parts, map or words. Ask for what is missing, or take
  another idea.
- **The thing itself leads.** An effect is the ground behind the product or the way it arrives. It never stands in its place.
- Somebody is there? Build the strongest scene first and show it running. The others follow after their yes.

## 2. What a scene can be made from

Look up what the section says, not the effect you know best.

| The section says | A scene can | Needs |
|---|---|---|
| How it is made or put together | Parts travel to their places, or come apart and close again | The parts as separate pictures or drawings |
| What happens, step by step | One picture stays, two to four steps pass beside it and change it | A picture for each step |
| Before and after | A line the reader drags, or a photo that gets its colour once | Two pictures from the same spot |
| From here to there, a day, a season | A line draws itself along the real way while the page scrolls | The route, the plan, the order of things |
| Several places or chapters | Wide photos, each uncovering the one before | Three to five large photos |
| One sentence that matters | Its words darken one after another, or its lines rise from behind an edge | That sentence |
| Many things | A heap puts itself in order, a wall sorts itself before their eyes | Their real items |
| It lives inside the product | The view moves out from one button to the whole screen, or the screen builds itself | The real interface as HTML |
| How parts work together | Light runs along the lines of a plan, one after another | At most about 12 points with short names |
| One figure | It counts up once, about a second | A real figure that earns it, never a year, a price or a phone number |
| A new chapter | The next ground opens from a point or behind a rising edge | Two grounds of the page |
| Try it yourself | Turn, throw, sort, dip, paint, open | A drawing or model that answers every touch |

## 3. The smallest tool that does it

One library for a page, and only one tool moves a given element. Use what is installed. Sizes are minified and gzipped,
measured in December 2026; look versions and support up again.

| Tool | Good for | Size |
|---|---|---|
| CSS: transitions, keyframes, `position: sticky`, `animation-timeline`, `@view-transition` | Entrances, sticky scenes, movement tied to the scroll, page changes | 0 |
| `element.animate()` | One movement started by code | 0 |
| **anime.js 5** (MIT) | Timelines, text by lines or letters, drawing lines, scroll, lists that rearrange, dragging, springs. Any framework | 14 kB for `animate`, about 27 with timeline, scroll, text and scope, 5 for `waapi` alone |
| **Motion 15** (MIT) | React: parts that enter, leave and change place, dragging | 59 kB, or 40 with `LazyMotion` and `domAnimation` |
| **GSAP 3** (free, also for paid work, not for a no-code animation builder) | Long timelines, many scenes, shapes that turn into each other | 28 kB, 45 with ScrollTrigger, 57 with SplitText and Flip too |
| OGL (free), three.js (MIT) | One shader or picture effect; real 3D | 13 kB; 135 kB |
| Lottie, Rive | A file that a designer made in those programs | The player alone is about 0.5 and 1 MB |

- `animation-timeline` works from Chrome and Edge 115, Safari 26 and Firefox 159; page changes with `@view-transition` from
  Chrome 126, Safari 18.2 and Firefox 162. Older browsers show the finished picture, or simply change the page.
- Give the thing that travels between two pages or states the same `view-transition-name`; within one page use
  `document.startViewTransition`.

```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .scene { animation: open linear both; animation-timeline: view(); animation-range: entry 20% cover 50%; }
  }   /* the timeline comes after the shorthand, which resets it */
}
```

## 4. anime.js 5, a whole page

Tested with 5.1.0 in Chrome: normal, narrow, reduced motion, slow, failed and missing script. The entrance waits behind a
class that a tiny script in the head sets and a timer takes away, so no headline depends on a file that comes late.

```html
<style>.wait h1, .wait .lead { opacity: 0 }</style>
<script>
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const c = document.documentElement.classList
    c.add('wait'); setTimeout(() => c.remove('wait'), 800)
  }
</script>
```

```js
import { createScope, createTimeline, animate, onScroll, splitText, stagger, spring,
  createDrawable, createLayout, createDraggable } from 'animejs'

const root = document.documentElement
const page = createScope({
  root: 'main',
  mediaQueries: { still: '(prefers-reduced-motion: reduce)', wide: '(min-width: 800px)' },
}).add((self) => {                                   // runs again when one of the two queries changes
  const { still, wide } = self.matches

  // A list that rearranges: change the page inside update(), the rows travel to their new places.
  const list = document.querySelector('.items')
  const layout = createLayout(list, { duration: still ? 0 : 450, ease: 'out(3)' })
  self.add('turnRound', () => layout.update(() => list.append(...[...list.children].reverse())))
  if (still) return

  // The headline rises line by line, once.
  document.fonts.ready.then(() => self.execute(() => {
    if (!root.classList.contains('wait')) return     // already shown by the timer, or played before
    const title = splitText('h1', { lines: { wrap: 'clip' } })
    title.addEffect(({ lines }) => createTimeline({
      defaults: { ease: 'out(4)', duration: 700 },
      onBegin: () => root.classList.remove('wait'),
      onComplete: () => title.revert(),              // plain text again: it wraps and selects as before
    }).add(lines, { y: ['100%', '0%'], delay: stagger(90) })
      .add('.lead', { opacity: [0, 1], y: [12, 0] }, '-=450'))
  }))

  // A line that follows the scroll in both directions.
  animate(createDrawable('.way path'), { draw: ['0 0', '0 1'], ease: 'linear',
    autoplay: onScroll({ target: '.way', enter: 'bottom top', leave: 'center center', sync: 0.6 }) })

  // Dragged with a mouse, it settles like a thing with weight.
  if (wide) createDraggable('.piece', { container: '.stage', releaseEase: spring({ bounce: 0.4, duration: 500 }) })
})
document.querySelector('#turn').addEventListener('click', () => page.methods.turnRound())
```

`page.revert()` takes everything back; call it when a view closes (in React the cleanup of the effect). Examples for version
4 mostly run, with differences: read the notes of the installed release before you copy one.

## 5. The first screen

- About a second in all, once per visit: lines rise from behind an edge (700ms, 80 to 120ms apart), then lead and button come
  up 12px. The picture is there from the start and at most settles from 1.05 to 1. No preloader.
- The button can be pressed from the first moment.

## 6. Scenes tied to the scroll

- Scrolling keeps its normal speed and direction. A library that smooths it only when they ask for that, and off with reduced
  motion.
- The scene follows the scroll **both ways**, shows something finished at both ends, and is over before the next heading
  arrives. One to two screens tall, three to four for chapters.
- Hold it with `position: sticky` inside a tall wrapper. Links into the page, Back and the End key then still work.
- Words stand still while they are read, on a quiet ground, with the movement beside or behind them.
- On a phone it is shorter and measured in `svh`, or it jumps when the address bar moves.

## 7. What runs or answers by itself

- **One loop on a page,** and never two moving things in one view. It starts on its finished picture, never goes empty, takes
  2.5 to 4 seconds a round and rests at the end. Longer than five seconds in all: a pause button. Nothing flashes more than
  three times a second.
- A product that demonstrates itself: typing at 12 to 20 letters a second, one tick a second, a pointer that glides before it
  presses.
- A band of moving words may run. Logos, reviews and offers are read, so they stand still, and nothing changes on a timer.
- **One thing answers the pointer:** a light, an object that turns, a ripple. A finger gets its own version, or a still
  picture.
- Loops stop out of view and in a hidden tab. They run from a clock, so that they come back in the right place.

## 8. Canvas, shaders and 3D

- For a thing that is 3D or has thousands of parts. Everything else is CSS or SVG.
- **A picture lies under every canvas** and stays when WebGL is missing, the shader fails or nothing was drawn. For WebGPU
  ask `await navigator.gpu?.requestAdapter()`: it can be empty although the interface exists.
- One heavy effect on a page, never behind running text, and four live contexts at most: browsers drop the oldest ones. What
  does not move is drawn once, saved as an image, and its context released.
- A shader across the screen: about 1.5 million pixels, a pixel ratio of 1.5 at most. A small object: 2. Noise and particles
  at half the size and 30 frames a second. In GLSL `flat`, `smooth`, `sample`, `filter`, `input` and `output` are taken as
  names.
- Colours come from the CSS variables and are read again when the theme changes.
- It loads when it comes near and frees its memory when it leaves.
- A product in 3D only when they ask for it, or when it exists only as a model: real measurements, another view in each
  section (whole, a detail, opened, in use), pictures made beforehand where nobody turns it. A model file stays near 2 MB.

## 9. Film

Muted, inline, with a poster, 6 to 12 seconds, a pause button and a smaller file for phones. Not delivered yet? The poster in
its final shape, no play button, and a line in the report.

## 10. Before you show it

- **Like a visitor:** slowly, fast, backwards, with the End key, from a link into the middle, Back, a window made narrow.
  Nothing is stuck halfway, no text is invisible, nothing plays twice.
- **With the scripts blocked and with reduced motion:** everything is there after a second.
- Pictures of each scene at its start, middle and end, at 1440 and 390, and once with reduced motion.
  `document.getAnimations()` does not see canvas or script loops: let the page set a mark
  (`document.documentElement.dataset.ready`) and wait for it.
- At a tenth of the speed: DevTools for CSS, `engine.speed = 0.1` in anime.js, `gsap.globalTimeline.timeScale(0.1)` in GSAP.
- Under 1.5 MB for the whole page, pictures included.
- How smooth it runs cannot be measured in a browser without a screen, which draws on the processor. Watch it on a real
  computer and a middling phone, or say that it was not measured.
