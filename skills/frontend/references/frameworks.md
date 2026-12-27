# Frameworks other than React

Look at the files before you give advice: `package.json` (react, vue, nuxt, svelte, @angular/core, astro), `composer.json`,
`pubspec.yaml`. Then read the installed version. Never assume React, and never move a project to another framework unasked.
The rules for data, address state, lists and server rendering in `react.md` hold everywhere; only the names differ.

## Anything rendered on the server first

- The first picture in the browser must equal the one from the server. Time, random values, storage and `window` come after
  mounting, or in a part that only runs in the browser. Turning server rendering off is the last resort.
- Page data is loaded once on the server and handed over. A plain fetch at the top runs twice.
- What a page's data holds is visible in the HTML. Send only what is shown.

## Vite

- `vite build` does **not** check types. Run `tsc -b`, `vue-tsc --build` or `svelte-check` as well. Plain `tsc --noEmit`
  checks **nothing** when `tsconfig.json` only has `references`, as in Vite's own templates.
- Values starting with `VITE_` are public.
- After a release, open tabs ask for script files that are gone. Keep old ones for a while, and on `vite:preloadError` show a
  bar "New version, reload". Never reload by yourself: somebody may be typing.
- `vite preview` is only for a look, not a live server. In a container set `server.host: true`.

## Vue and Nuxt

- `ref` for state, `computed` for anything that follows from it, `watch` only for effects outside.
- Taking a prop apart loses the connection in older versions. Watch it through a function: `watch(() => props.id, ...)`.
- A stable `:key`, never the index. No `v-if` on the same element as `v-for`. `v-html` only with sanitized text.
- Cancel old requests when the input changes (`onWatcherCleanup` from 3.5).
- Nuxt: page data through `useFetch` or `useAsyncData` with a stable key and no side effects. `$fetch` is for clicks and
  saving. `routeRules` decide for each group of pages: built once, refreshed, or browser only.

## Svelte and SvelteKit

- From version 5: `$state` for state, `$derived` for what follows from it, `$props` for input. `$effect` only for things
  outside, never to set other state.
- `+page.server.js` runs only on the server and may use secrets (`$app/env/private` from version 3, `$env/static/private`
  before). `+page.js` runs in **both** places, so no secrets there.
- Saving goes through form actions, which work without JavaScript as well. `{@html}` only with sanitized text.
- State in a module on the server is shared by all visitors. Keep it in the page's data or in context.

## Angular

- Versions differ a lot: read yours first, and follow the project's way with forms and state.
- `computed()` for derived values, `effect()` rarely. `@if`, `@for` with `track`, `@switch` in new templates. `inject()` only
  while something is being created.
- Make files with `ng generate`. Run `ng build` after changes; it finds what the editor misses. End subscriptions with
  `takeUntilDestroyed()`.

## Astro and plain HTML

- For pages of content this is the fastest choice. Add JavaScript only to the part that needs it (`client:visible`, a small
  module script).
- The browser can do more than most think: `<dialog>`, `<details>`, popovers, form checks, `position: sticky`, container
  queries, view transitions. Check support, then use them before a library.

## Server pages (Django, Rails, Laravel, Phoenix)

- Render on the server and add a little on top (htmx, Hotwire, Livewire, LiveView, Alpine). For forms and tables this is less
  code and faster than a separate browser app.
- Return a part of the page for small changes, and the whole page when JavaScript is missing.
- The same rules for states, focus and messages apply after a part was replaced: move the focus, announce the result.
