# React and Next.js speed

Measure first (network panel, React profiler, bundle analyzer). Fix in this order, which follows payoff: request chains,
server work, bundle size, then rendering. Check the installed versions; APIs differ.

## 1. Request chains

Each `await` that did not need to wait costs a full round trip.

```ts
const user = getUser(id)                      // start both
const orders = getOrders(id)
const [u, o] = await Promise.all([user, orders])
```

- Test cheap local conditions before awaiting anything remote, and await inside the branch that uses it.
- One request depends on another: chain per item inside `Promise.all`, not list-wide then list-wide.
- Parent fetches, then child fetches, is also a chain. Fetch both high up or move them into one endpoint.
- Stream slow parts behind `<Suspense>` with a skeleton of the same size, so the rest shows at once.

## 2. Server work

- Server actions and route handlers are public endpoints: check sign-in, permission and input inside each one.
- `React.cache()` removes duplicate reads within one request (same arguments, so pass ids, not new objects). A cross-request
  cache needs a size limit, an expiry and a key that includes the user or tenant.
- Never keep request data in a module-level variable; requests share it.
- Send client components only the fields they draw. The whole record is slow and can leak data.
- Logging, analytics and other after-work go in `after()` so the response does not wait.

## 3. Bundle size

```ts
import Check from 'lucide-react/dist/esm/icons/check'   // only if the bundler does not optimize barrels
const Editor = dynamic(() => import('./editor'), { ssr: false, loading: () => <EditorSkeleton /> })
```

- Next can rewrite barrel imports with `optimizePackageImports`; use that before deep paths.
- `import()` gets a written path, or a table of them, never a variable: else the whole folder comes along.
- Editors, charts, PDF and map viewers load when first shown. Preload on hover or focus of the button.
- Analytics, chat widgets and error reporting load after hydration.
- `ssr: false` works only inside a client component.

## 4. Data fetching and cache

Use the project's library (TanStack Query, SWR, the framework loader). No hand-written `useEffect` fetching: it races,
repeats and caches nothing.

```ts
const { data, isPending, error } = useQuery({
  queryKey: ['orders', filters],                 // every input the result depends on
  queryFn: ({ signal }) => fetchOrders(filters, signal),
  placeholderData: keepPreviousData,             // for the next page of the same list only, never across tabs or records
  staleTime: 30_000,
})
```

- Pass `signal` through so stale requests are cancelled. Debounce typed search by about 250ms.
- Prefetch on intent with `queryClient.prefetchQuery` (same key and `staleTime`).
- Clear the cache on sign-in and sign-out.
- An answer that can be overtaken carries the number of its request; only the newest is written into state.

## Optimistic update with rollback

```ts
const save = useMutation({
  mutationFn: patchOrder,
  onMutate: async (next) => {
    await qc.cancelQueries({ queryKey: ['orders'] })
    const before = qc.getQueriesData<Page>({ queryKey: ['orders'] })
    qc.setQueriesData<Page>({ queryKey: ['orders'] }, (p) =>
      p && { ...p, rows: p.rows.map((r) => (r.id === next.id ? { ...r, ...next } : r)) })
    return { before }
  },
  onError: (_e, _next, ctx) => {
    ctx?.before.forEach(([key, data]) => qc.setQueryData(key, data))
    toast.error('Not saved. Your change was undone.')
  },
  onSettled: () => qc.invalidateQueries({ queryKey: ['orders'] }),
})
```

Do not use it for sends, payments or deletes that cannot be undone; show progress and wait for the server.

## URL state for filters

Sort, filters, search and page live in the URL, so back, reload and shared links work.

```ts
const params = useSearchParams(), router = useRouter(), path = usePathname()
function setParam(key: string, value: string) {
  const next = new URLSearchParams(params)
  value ? next.set(key, value) : next.delete(key)
  if (key !== 'page') next.delete('page')
  router.replace(`${path}?${next}`, { scroll: false })
}
```

- `replace` for filter tweaks, `push` when the person would expect Back to undo it.
- Read multi-select values with `getAll`. Treat URL values as untrusted input on the server.
- In Next, `useSearchParams` needs a `<Suspense>` boundary on statically rendered pages.

## Long lists

- Page on the server (15 to 25 rows). That solves most of it.
- Hundreds of rows that must scroll: virtualize (TanStack Virtual). Find-in-page and screen readers then see only what is
  mounted, so keep search in the app.
- Cheaper for long static content: `content-visibility: auto; contain-intrinsic-size: auto 40px`.
- Stable keys from the data, never the index for a list that sorts or filters.

## 5. Rendering and effects

| Instead of | Do |
|---|---|
| Effect that copies props or state into state | Compute it during render |
| Effect that reacts to a click or submit | Do the work in the handler |
| Effect to reset a form for a new record | `<Form key={record.id} />` |
| `useState(expensive())` | `useState(() => expensive())` |
| `setItems([...items, x])` in async code | `setItems((cur) => [...cur, x])` |
| Component defined inside a component | Define it at module level (else it remounts and loses focus) |
| `{count && <X />}` | `{count > 0 && <X />}` |
| Fast values (pointer, scroll) in state | A ref and direct style update |
| `rows.sort()` on props, state or cached data | `rows.toSorted()`, or React sees the same array and draws nothing |
| `find()` inside `map()` over two long lists | A `Map` by id, built once |
| `Math.max(...values)` on data | A loop: it throws from about 100,000 values |
| `new RegExp(typed)` | Escape what was typed: "(" crashes the search |
| An effect that must run once for the whole app | The entry module: Strict Mode and coming back run an effect again |
| A socket or timer that restarts on each render | `useEffectEvent` for its callback (React 19.2 and later), else a ref |

- Typing lags behind a heavy list: keep input state local and render the list from `useDeferredValue(query)`.
- `memo` only for a measured slow child, with stable props. With the React Compiler on, skip hand memoizing.
- One context per concern. From a store, select the smallest value you need (`cart.length > 0`), not the whole object.
- An error boundary catches faults while drawing, not in click handlers or async code. Handle those where they happen.
- `localStorage` can be blocked or full: every read and write stands in `try`. What you keep has a version number, and is
  never a token or a whole user record.
- Tabs that are opened again and again keep their input and place inside `<Activity mode="hidden">` (React 19.2 and later).
- Effects stay for outside systems (subscriptions, timers, third-party widgets) and always clean up.

## Forms

A form with steps, repeated rows or rules between fields uses the project's form library with a schema. Two fields need only
a form element and one check. The server checks again with the same schema.

## Server and client components (Next.js app router)

- Server by default. Put `'use client'` on the smallest leaf needing state, effects, events or browser APIs.
- Pass server-rendered content into a client wrapper as `children` to keep it off the client bundle.
- Props across the boundary must be serializable: no functions (except server actions) or class instances.
- Keep secrets and database code in files that import `server-only`.
- Fetch in server components; do not call your own route handlers from them.
- Hydration mismatch usually means time, locale, random or `window` used during render. Render a stable value first, or
  `suppressHydrationWarning` on that one element. A stored theme or density is set by a small script in the head before the
  first drawing, not in an effect, which shows the wrong one first.
- Page props `params` and `searchParams` are promises in Next 15 and later: `await` them.
- `middleware.ts` is called `proxy.ts` from Next 16. Look at the installed version before you rename either way.
