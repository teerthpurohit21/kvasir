# Components that last

From the ideas in *Frontend Architecture for Design Systems*, applied to React, Tailwind and shadcn. A design system rests on
code, process, testing and documentation.

## When to make a component

- Search the shared folder and `components/ui` first. Extend what exists.
- Make one when the same markup and behaviour appears a second time with the same meaning, or one part has its own state. Two
  things that only look alike today but mean different things stay separate.
- Do not hand-build dialogs, menus, toasts, date pickers, command menus, drag and drop or very long lists: focus and keyboard
  take weeks. Use what is installed, or a well-kept headless library (Radix, Base UI, React Aria and the like). No library
  for a fade.
- **Which library, when nothing is installed** (releases looked up in December 2026, look again): toasts Sonner; command menu
  cmdk; codes input-otp; sheets the drawer of Base UI; dragging dnd-kit; very long lists TanStack Virtual or Virtuoso;
  rolling digits NumberFlow; charts Recharts; theme next-themes; code colours Shiki. Name the job, read `package.json`,
  recommend one with one reason. What is installed stays.
- One job each. If the name needs "and", or props switch between unrelated layouts, split it.
- Prefer `children` and slots to a growing list of `showX` booleans.

## Code

- A component's look is decided in its own file. A parent positions it (margin, grid place, width) and does not restyle its
  insides.
- No styles that depend on location: avoid `.sidebar h2` and `[&_h2]:text-sm` from a parent. A different look in a different
  place is a named variant the caller opts into.
- Variants live in one place (`cva`), and combine caller classes with the project's `cn`:

```tsx
const badge = cva('inline-flex items-center rounded-md px-2 text-xs font-medium', {
  variants: { tone: { good: 'bg-good-soft text-good', bad: 'bg-bad-soft text-bad', idle: 'bg-muted' } },
  defaultVariants: { tone: 'idle' },
})
```

- Look for existing tokens (`:root` variables, Tailwind `@theme` or config) before you add any. Never overwrite them unasked.
- Sizes, colours and type of a design file are read from it, and each maps to a token. Ask when the nearest is more than 2px
  or a step off.
- Tokens only: no hex, no `text-[13px]`, no `bg-blue-600` in a feature file. A missing role becomes a token.
- Write class names whole. `bg-${tone}-soft` is invisible to Tailwind's scanner. It also drops theme colours that no class
  names: colours chosen from data need `@theme static`. A theme that starts with `--color-*: initial` has no black or white.
  `bg-black/50` then does nothing and says nothing, and the dialog stands there without a shade. After changing a theme, open
  one dialog, one menu and one message.
- Map domain values to variants in one function (order status to tone), used by every screen.
- Primitives in `ui/` forward native props, `className` and ref. A product part gets a `className` when a caller first needs
  one. Keep shadcn's underlying primitive (Radix or Base UI) so focus and keyboard behaviour survive.
- Shared components take data and callbacks; they do not fetch. Feature components fetch and compose them.

- **See every state:** a throwaway page that shows the real component in each state its code can reach, one address each.
  Find them in the branches of the code: loading, empty, failed, one, many, loading again, each role, plan and flag, a limit
  reached. The data comes through props or intercepted requests, never by editing the component. Delete the page afterwards.
- From a design file: build what it draws, no wider. List the states it leaves out and values that have no source.

## Naming and folders

```
src/components/ui/        primitives (shadcn): button, input, dialog
src/components/           shared product parts: data-table, side-panel, filter-bar, empty-state
src/features/<area>/      screens and parts used by one area only
```

- Name by role, not look or place: `StatusBadge`, not `GreenPill` or `SidebarThing`.
- Same prop word for the same idea everywhere (`tone`, `size`, `onSelect`).
- A part moves up to shared when a second area needs it, not before. Keep the existing layout if it differs.

## Process

- A change goes in with its story or demo, its states and its tests, so review sees all of it.
- Try hard cases in the real app with real data, not only the design file.
- A bug fixed on one screen is fixed in the component, then every caller is checked.
- Lint what people keep breaking (raw colours, deep imports) instead of writing a reminder.

## Testing

- Behaviour: tests that act as a user (find by role and name, click, type). Do not assert class strings.
- Accessibility: keyboard path and accessible names for each interactive component.
- Visual regression for shared components and key screens:

```ts
await expect(page.getByTestId('invoice-table')).toHaveScreenshot('invoice-table.png')
```

- Freeze what varies: fixed data and clock, animations disabled, same browser and OS as the baselines.
- Cover each variant, both themes if shipped, a narrow width and the longest realistic text.
- A changed screenshot is read and then accepted on purpose. Never update baselines just to make CI pass.

## Documentation

- Show the real component (story, demo route or gallery page), never pasted markup, which drifts.
- Per component: what it is for, when to use something else, variants, states, one short example.
- Keep the note beside the code. Document what the types cannot say; skip restating prop types.
- Add nothing heavy: if the project has no Storybook, one internal gallery page is enough.

## Changing a shared component safely

1. Find every caller (search the import and any re-export).
2. Decide: a fix for everyone, or a need of one caller. One caller gets an opt-in variant or prop, with the default
   unchanged.
3. Screenshot the callers before the change.
4. Make the smallest change. Keep old prop names working, or update every caller in the same change.
5. Compare screenshots, run type check and tests, try keyboard on one caller.
6. Retiring a part: mark it deprecated with its replacement, move callers, delete it when none are left.
7. Say in the summary which screens change in appearance.
