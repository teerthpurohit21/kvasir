# Phones: web pages on a phone, and phone apps

## A web page that feels right on a phone

- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`. Without `viewport-fit=cover`
  the safe-area values are 0. Pad headers, bottom bars and sheets with `env(safe-area-inset-*)`.
- Height: `dvh` for app frames and bars at the bottom, `svh` for a first screen, since `dvh` moves while scrolling.
- Touch has no hover, and a faked hover stays stuck. Hover styles go inside `@media (hover: hover) and (pointer: fine)`, and
  every control gets a pressed state.
- `touch-action: manipulation` on controls. `overscroll-behavior: contain` on inner scrollers. `user-select: none` only on
  controls, because people copy addresses and error messages.
- Fields: right `type`, `inputmode`, `enterkeyhint`, `autocomplete`; `autocapitalize="none"` for codes and user names; text
  of at least 16px, or iOS zooms in.
- The keyboard covers half the screen: the field and its button must stay visible. `interactive-widget=resizes-content` in
  the viewport tag shrinks the page with it (Android browsers, Safari from 27.3).
- For a page that behaves like an app: `-webkit-tap-highlight-color: transparent` once every control has its own pressed
  state, `overscroll-behavior: none` on the root, a `theme-color` for each colour scheme. On every page
  `-webkit-text-size-adjust: 100%`.
- **Try it on a real phone** over the local network (server on `0.0.0.0`). Such an address has no https, so
  `crypto.randomUUID()`, camera, location and the clipboard are missing there and work on `localhost`. A desktop emulator
  does not show the keyboard, safe areas, stuck hover or a slow graphics chip. If you did not, say so.

## A phone app, any framework

- It is not a web page. Use the platform's own pieces for moving between screens, sheets, tabs, lists and menus. **iOS:** a
  tab bar of 2 to 5 places, never actions; pushing, sheets, swipe back. **Android:** a navigation bar of 3 to 5 places, on
  wide screens a rail; one main round button; a short message at the bottom. Bringing a website or the other platform's app
  over means building the navigation anew.
- Text in the system's own styles (Dynamic Type, `sp`), colours by their role, icons of the platform. An own typeface and
  colour come on top.
- Tablets, foldables and split screens: decide by the width class, never by the name of the device. List and record stand
  side by side.
- Android's back button and iOS's swipe back work on every new screen. Safe areas, dark mode and large system text from the
  first screen on. Try the largest text setting, and never fix a height around text.
- Targets of 44pt on iOS and 48dp on Android. Draw the icon small and make the touch area large.
- Long lists use the lazy list, with a stable id for each row.
- A screen's state is one value with cases (loading, data, empty, error, offline), not three booleans. A permission has at
  least four: not asked, refused, partly given (some photos, rough location), given. Ask at the moment it is needed, and say
  why.
- Everything has a spoken label. No "image of".
- The network drops all the time: show what is stored, mark what is old, queue or refuse changes openly.
- Vibration once for a meaningful event, never while scrolling, never as the only sign.
- Secrets, links that open the app and sign-in: `security` skill, `references/by-stack.md`.
- Look at it: `xcrun simctl io booted screenshot f.png` or `adb exec-out screencap -p > f.png`, also dark, with large text
  and on a tablet. A picture proves the arrangement, not a gesture: say what you tried on which device.
- Judge speed on a middling Android phone with a release build, never in a development build.

## Expo and React Native

- `npx expo install` picks matching versions. Check that a library supports the current architecture before you add it.
- `FlatList` or FlashList, never `.map` over a long list inside a scroll view.
- **Movement** with Reanimated and Gesture Handler, on the native side. Cheapest first: a transition in the style (press,
  switch), then layout animations (added, removed), then a shared value with a gesture.
  - No `setState` in a gesture or scroll handler, and no shared value read or written while drawing. Back to React only at
    the end, with `scheduleOnRN` (earlier `runOnJS`).
  - `GestureHandlerRootView` once around the app, or gestures silently do nothing. A pan inside a list names its direction
    (`activeOffsetX`). When it starts, stop the running animation and remember the present value.
  - No `entering` on rows of a recycled list: they would enter again on every scroll. Never animate height, margin or
    `elevation`.
  - Pressed: scale 0.97 with `hitSlop`. A light tick when something snaps in, a stronger one before something heavy, on the
    same frame.
  - `useReducedMotion`, and screens then only fade.
- Screens change through the native stack, sheets through its `formSheet`. The keyboard is followed with
  `react-native-keyboard-controller`.
- Route files stay thin: read and check the parameters, then show a screen component. Data from the server lives in a query
  cache.
- What must be in the store build (native code, permissions) cannot be sent as an over-the-air update.

## Flutter

- After an `await`, check `context.mounted` before you touch `context`.
- Split into widget classes with `const`, not into `_buildX()` methods. No fetching or sorting inside `build()`.
- Close controllers, subscriptions and timers in `dispose()`. `flutter analyze` runs in CI.

## SwiftUI

- `@Observable`, held with `@State` by the view that owns it (iOS 17 and later). Start work in `.task {}`, which ends with
  the view.
- `struct` and `enum` first. One enum for states that exclude each other.
- The new glass material belongs on bars and controls. Check contrast in light, dark and tinted mode.

## Jetpack Compose

- `collectAsStateWithLifecycle()` for flows. State goes down, events go up; do not pass the navigation controller along.
- The order of modifiers matters: padding before background is not the same as after it.
- A one-time event in a `SharedFlow` without replay is lost when nobody listens. Put it in the state.

## Before the store

Icon and screenshots in all sizes, a privacy text that matches what the app really collects, a test account for the reviewer,
a way to delete the account from inside the app, and a slow first rollout. Rules and dates change: read the store's current
page.
