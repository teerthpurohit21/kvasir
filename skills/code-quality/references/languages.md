# Rules by language

The project's own style and commands come first. Where it is silent, use this. Read "Any language", then only the section you
need: Python, TypeScript, Go, Rust, Java, Kotlin, C#, Swift, PHP, Ruby, C and C++, Others. Tools for each language are in
`tooling.md`, frameworks for screens in the `frontend` skill, security settings of frameworks in the `security` skill.

## Any language

**Names**
- Say what it is or does in the words of the business: `days_overdue`, not `d`, `data2` or `processInfo`.
- Put the unit in the name when there is one: `timeout_ms`, `price_cents`.
- One word per idea in the whole project: not `fetch`, `get` and `load` for the same thing.
- A function that asks starts with `is`, `has`, `get`; one that changes something says so. Never both in one.

**Functions**
- One job at one level of detail. `close_day()` calls three clear steps; it does not also parse dates.
- Split when a part has its own name and could be tested or reused alone. Do not split to make it short.
- Up to three arguments. Beyond that, or for two of the same type side by side, use named arguments or a small type.
- Return early for the odd cases, so the normal path stays at the left edge.
- Do not change arguments you were given, unless that is the function's stated job.
- Keep actions out of the arguments of an optional call: `onSaved?.(await save())` saves nothing if nobody listens.
- Try rules on minimum, maximum and sum for every count from zero to the largest. Where they clash, relax one openly.

**Data**
- One meaning per value. Do not use `-1`, `""` or `None` for both "nothing" and "failed". Only "missing" lifts a limit:
  `if not limit` turns a limit of 0 into "no limit".
- A state travels as a code, with its label beside it. Compare codes and ids, never sentences for people or positions.
- Read settings when they are used, not while a file is imported. Start each script alone once to see that it works.
- Keep what belongs together in one type, and keep decisions about it next to it.
- Do not reach through things: `order.customer.address.city` ties you to three shapes. Ask the order.

**Errors**
- Fail where the problem is, with what was being done and which item: `could not load rate for order 812: timeout`.
- Catch only what you can handle, as close as possible. Otherwise let it go up to one place that logs it once.
- Keep the original error attached when you wrap it.
- Code inside an error handler must not fail itself: guard each value it prints, and try it once with a hostile one.
- Release files, locks and connections with the language's own construct, so that an error cannot leak them.

**Comments**
- Say why: a limit, a strange case, a decision, a link to the reason. The code already says what.
- Where the project asks for headers or a comment on every function, follow that and keep them true when you edit.

**Shared state and concurrency**
- Avoid sharing. Copy, pass messages, or give each piece one owner.
- When you must share, one lock per piece of data, always taken in the same order, held briefly, never during a slow
  call or a call to something that takes the same lock.
- Limit how much runs at once. Every task you start has someone who waits for it, cancels it and sees its error.

**Outside libraries**
- Wrap one you use in many places in a few functions named after your need. Write a small test of what you rely on.
- Read the documentation for the installed version. Do not trust memory for names and options.
- An unknown package name: look it up first. Models invent names, and attackers register them.

**Moving code to another language**
- First record what the old code answers: many inputs, odd ones included, saved to a file. Move it as it is, faults too, and
  compare until all answers match. Fix the faults only then, one by one, each with a test. Doing both at once hides new faults.
- Open a copy of real old data with the new program and compare the figures, before the old program goes.

**Text from people**
- Compare and store it in one Unicode form (NFC), or two names that look the same do not match.
- Match whole words or ids, not pieces: "hi" is in "highest". Fold capitals and accents first, on both sides.
- Text out of a PDF holds joined letters such as "ﬁ". Bring it to NFKC before you search or compare.
- Cut and count by visible characters (`Intl.Segmenter` in JavaScript), or an emoji is split in half. Sort names with the user's
  language (`Intl.Collator`), not by code number.

## Python

- Type hints on every function others call, and a type checker in the project's checks.
- `dataclass(frozen=True)` for values, a validated model (Pydantic) where outside data enters, an enum for fixed sets.
- Never a mutable default argument. Use `None` and create it inside.
- Keyword-only arguments (`*,`) for options, so that calls read clearly.
- Generators for large inputs. A generator can be read once: do not loop over it twice.
- `with` for anything that must be closed. `pathlib` for paths. Time-zone-aware datetimes only.
- `raise NewError(...) from error`. Raise for "it failed", return `None` only for a normal "there is none".
- Loops with `zip(..., strict=True)` when lengths must match. Comprehensions with at most two parts.
- `asyncio`: one blocking call stops everybody. Use an async library or `asyncio.to_thread`. Use `TaskGroup` so that one
  failure cancels the rest, put a timeout on every outside wait, and re-raise `CancelledError`.
- Threads for waiting, processes for heavy calculation.
- `subprocess.run([...], check=True, timeout=...)` with a list, never `shell=True` with outside text.
- Text from the world: `\d` and `isdigit()` accept digits of other scripts, so write `[0-9]`. `\w` leaves out the vowel signs
  of Hindi and its relatives and cuts words in pieces. `re.ASCII` also narrows `\s`: a no-break space no longer counts.
- `round()` rounds a half to the even digit: `round(2.5)` is 2. Money: `Decimal` with `ROUND_HALF_UP`, or whole cents.
- A file from a bank or from Excel: try `utf-8-sig`, then the old code page. That one can fail as well.
- Profile before you make it faster (`cProfile`, `py-spy`).
- **Django:** `select_related` and `prefetch_related` stop a query per row. Writes to several tables go in one function with
  `transaction.atomic`. Start with your own user model; changing it later is painful. Send jobs with `transaction.on_commit`.
- **FastAPI:** a return type or `response_model` on every route, so that internal fields cannot slip out. A blocking call inside
  an `async def` route stops everyone; use a plain `def` route for blocking libraries.
  A model as `Query()` that forbids extra fields refuses every other query parameter beside it: put them into the model.
  A dependency with `yield` finishes after the answer is sent, so a failed commit looks like a success. Commit before you
  answer, or use `Depends(..., scope="function")` in versions that have it.

## TypeScript

- `strict` on, plus `noUncheckedIndexedAccess` in new projects. `unknown` at the edge, narrowed by a schema. No `any`.
- One type per state, told apart by a field: `{ status: "ok", data } | { status: "error", message }`. End the `switch` with
  a `never` check, so that a new state fails to compile.
- Derive types from the schema or the data; do not keep two copies in step by hand.
- `as` and `!` are promises the compiler cannot check. Use them at a proven spot, with the reason.
- `??` for missing values. `||` also swallows `0` and `""`.
- Await or handle every promise. Independent work goes in `Promise.all`, with a limit when the list can be long.
- `Promise.allSettled` when one failure must not throw away the other results.
- `AbortSignal` for cancelling and timeouts. `fetch` does not throw on a 404 or 500: check `response.ok`.
- Wrap an error with `new Error("could not load order", { cause: error })`.
- `satisfies` checks a table against a type and keeps its own, narrower type. Add `as const` for the exact values.
- An id that code names (a role, a plan, a category) gets its type from the list that defines it: `(typeof PLANS)[number]['id']`.
  A typing mistake then fails to compile. As a plain string it passes every check and breaks for the user.
- Money and large ids do not fit safely in `number`: whole cents, strings or `bigint`.
- **NestJS:** one global `ValidationPipe` with `whitelist` and `forbidNonWhitelisted`, or extra fields go straight into the
  database. Its implicit conversion turns the text "false" into `true`.
- **Node servers:** one long calculation stops every request. Move it to a worker.

## Go

- Wrap errors with `%w` and test them with `errors.Is` and `errors.As`, never by their text. Handle an error once: return it or
  log it, not both.
- `context.Context` is the first argument of anything that waits. The default HTTP client has **no timeout**: set one, and
  `defer cancel()`.
- Every goroutine needs a way to end. A send nobody receives blocks for ever.
- Small interfaces, defined where they are used. Take interfaces, return concrete types.
- A nil pointer inside an interface is not equal to `nil`. Return a plain `nil`.
- Two slices can share memory, so `append` on one may change the other. Copy when you keep it.
- Before Go 1.22 the loop variable was shared by all rounds. Look at the version in `go.mod`.

## Rust

- Let types carry the rules: an enum with data per state, a newtype for each kind of id or unit. Match without a catch-all
  arm on your own enums, so that a new case fails to compile.
- `Option` and `Result` with `?` and the combinators. `unwrap` only in tests; `expect("why this cannot fail")` when true.
- Libraries: an error enum (`thiserror`). Programs: context at each layer (`anyhow`), or what the project uses.
- Borrow in arguments (`&str`, `&[T]`), own in structs. Fight the borrow checker by changing who owns the data, not with
  `clone`, `Rc` or `RefCell` as a first reaction. A cheap clone is fine when it makes the code simple.
- `From` for conversions that cannot fail, `TryFrom` for those that can. Avoid `as` for numbers: it cuts silently.
- Tie clean-up to `Drop`. Iterators over index loops. Generics by default, `dyn` when types are mixed at run time.
- Implement the usual traits (`Debug`, `Clone`, `PartialEq`, `Default`) where they make sense, and no more.
- Async: never hold a `std` lock across `.await`, never block the runtime (`spawn_blocking`), and remember that any await
  can be the last one if the task is dropped.
- `unsafe`: as small as possible, behind a safe function, with a `SAFETY:` note, checked with Miri.
- Keep public things few. Clippy clean, warnings are errors, `cargo-deny` or similar for dependencies.

## Java

- Read the build file first: Spring and Quarkus have different habits. Do not mix them.
- Constructor injection, `record` for data, `Optional` only as the answer of a lookup, `BigDecimal` made from text for money.
- **Spring:** `@Transactional` does nothing when a method calls another in the same class, and by default a checked exception
  does not roll back. `@Async`, `@Cacheable` and `@Scheduled` do nothing until they are switched on.
- `@Valid` on every request body. Without it the limits on the fields are decoration.
- Return your own response type, not the database entity. Lazy relations in a loop are a query per row.
- Close things with try-with-resources. Never catch `Exception` and go on. Restore the interrupt flag if you catch it.

## Kotlin

- No `!!`. Treat values that come from Java as possibly null. `val` and `copy()` before `var`.
- Start coroutines in a scope tied to a lifetime, never `GlobalScope`.
- **Never swallow `CancellationException`.** `runCatching` and `catch (e: Exception)` around a suspend call do. Rethrow it.
- Long loops check for cancelling (`ensureActive()`). `supervisorScope` only when one failure should not stop the others.
- `when` on a sealed type without `else`, so that a new case fails to compile.

## C#

- Never `.Result` or `.Wait()` on a task: it can lock up. `async void` only for event handlers.
- Take a `CancellationToken` in async methods and pass it on.
- Nullable reference types on, warnings as errors. `decimal` for money.
- Never `new HttpClient()` per call: ask `IHttpClientFactory` each time, or keep one with `PooledConnectionLifetime`
  set. One `DbContext` per request, never shared between tasks.
- LINQ runs when it is read, and again each time. Call `ToList()` once when you need the result twice.

## Swift

- `struct` and `enum` first, a class when identity matters. One enum for states that exclude each other. No `!` on outside data.
- Shared changing state goes in an `actor`. Whatever you read before an `await` may have changed after it.
- A data race error points at a real problem. `@unchecked Sendable` and `nonisolated(unsafe)` only silence it.
- Which thread async code runs on depends on the project's concurrency settings. Read them before moving work around.
- `[weak self]` in closures that are kept.

## PHP

- `declare(strict_types=1)`, typed properties, `===`, prepared statements, `password_hash`.
- **Laravel:** call `env()` only inside `config/` files, because it no longer reads `.env` once the settings are cached. Use
  `$request->validated()`, never `$request->all()`. List `$fillable`. Load relations with `with()`. Keep `{{ }}`, since
  `{!! !!}` prints raw HTML.

## Ruby

- Controllers receive and answer. Work in several steps goes in a plain object, in a transaction.
- Callbacks only tidy data. Mails, jobs and calls to others belong where a reader can see them.
- `includes` against a query per row, `strict_loading` to catch them. Avoid `default_scope`: it hides rows everywhere.
- Jobs take ids, not objects, and may run twice.

## C and C++

- Decide who owns each piece of memory and write it at the function. In C++ let types do it: `unique_ptr`, `vector`, `span`.
- Every buffer travels with its size. Check lengths before copying. Check every return value, `malloc` included.
- Signed overflow, reading uninitialised memory and use after free are undefined: the program may do anything, and
  may work in debug. Build tests with the address and undefined-behaviour sanitizers. Uninitialised reads need
  Valgrind or Clang's memory sanitizer.
- Mind the types in arithmetic: unsigned minus one wraps, mixed signed and unsigned compares as unsigned, `size_t` for sizes.
- One clean-up path at the end (`goto out` in C, destructors in C++).
- C++: write no destructor, copy or move yourself if members can do it. If you need one, decide all five. A base class with
  virtual functions has a virtual destructor. `override` on overrides, `explicit` on constructors with one argument.
- `string_view` and `span` own nothing: do not keep them after the owner is gone. Never return a reference to a local.
- Give every lock guard a name; one without a name unlocks at once. `volatile` is not for threads.
- `const` where nothing changes, `static` for what stays in the file, full parentheses in macros, or no macro.

## Others

- **Shell:** `set -euo pipefail`, quote every variable (`"$file"`), run ShellCheck. Past about 50 lines, use a real language.
- **SQL:** see the `database` skill. Name the columns, never `select *` in code.
- **Elixir:** let a process crash and its supervisor restart it; do not rescue everything. Never make atoms from outside text.
- **Dart, Flutter, Android, SwiftUI screens:** see the `frontend` skill, `references/mobile.md`.
- **F#:** states as unions, expected failures as `Result`, incomplete matches as errors. File order matters.
- **Perl:** `use v5.36`, `open` with three arguments, placeholders in DBI, `RaiseError => 1`.
- **Godot:** type everything, game rules in plain classes that run without a window, `duplicate()` a shared resource before
  changing it, check `is_instance_valid()` after an `await`. Save player data as JSON: loading a resource file can run code.
- **A language not listed:** find its official style guide, formatter, linter and test tool, and look at two well-kept projects
  before writing.

## When speed matters

1. Measure with real data. Improve only the biggest part, then measure again. Making a part that takes 10% of the time
   infinitely fast saves 10%.
2. Do less: skip work, cache, ask once instead of many times, use a better algorithm or index.
3. Then the machine: memory access costs more than arithmetic. Walk data in the order it lies, keep hot data small and
   together, allocate outside the loop, batch system calls and network trips.
4. Only then small tricks, each with a benchmark and a comment, because they make the code harder to read.
