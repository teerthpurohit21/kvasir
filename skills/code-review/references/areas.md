# What to check by area

Open the parts that match the files in the change. These are questions, not findings: each still needs a real case.

**HTTP endpoints.** Who may call it, and on whose records? Is every input checked and limited in size? Is there a page
limit? What does a repeated POST do? Do error answers leak internals? Did the shape change for existing callers?

**Database.** Does the migration run before the code that needs it? What does it lock, and for how long? Null, empty
and duplicate rows? A query per row? An index for the new filter? Read, then write, without a constraint or a lock?
Is every read limited? See the `database` skill.

**Background jobs and syncs.** What happens if it runs twice, at once, or stops half way? Are the items it could not do
counted and visible? Does an empty source wipe good data? Do removed items leave? Is there a stop switch?

**Calls to other services.** Timeout set? Retry only where repeating is safe, with a limit and a growing wait? What does
the user see when it is down? Is the result of a paid call saved before anything else can fail? Is every page read, and
does anything notice a name that is missing on all items?

**AI features.** Is output length capped? Do steps, cost and time have a limit in code? Is a rule in the prompt that
belongs in code? Does it ask for what the data holds or code can count? Is the answer checked against a schema and real
ids? Is a cut-off answer an error, and can one see that a fallback answered? Can text from outside steer it? What does
one run cost at full volume? Is the same input paid for twice?

**Messages to people.** Can it send twice, to the wrong person, or at the wrong hour? Is there a dry run? Do tests and
staging have any way to send for real?

**React and screens.** Loading, empty, error and very long content? Does a save refresh every place that shows the
value? Effects that set state from state? Stable list keys? Old answers arriving after new ones? Keyboard and focus? In
the removed lines: a label, an `alt`, a focus style, a state, a reduced-motion rule, a translation, a `button` that
became a `div`? Each is a step back unless it now stands elsewhere. A shared part or colour changed: which screens use
it, and did anyone look at them?

**Login and permissions.** Checked on the server, for this record, in every route that reaches it? Do tokens expire? Are
secrets out of code, logs, URLs and the browser bundle?

**Money, dates, numbers.** Decimal, not float? Rounded once, at the end? Day boundaries in the right time zone? Null kept
apart from zero? One definition for each figure?

**Concurrency.** Shared state without a lock, locks taken in different orders, a lock held during a network call, tasks
nobody waits for or cancels, blocking work on an event loop?

**C, C++, Rust.** Bounds, ownership, integer overflow, every error return checked, `unsafe` with its reason written
down, `unwrap` on data from outside?

**Shell and deployment.** Quoted variables, stop on error, safe to run twice, a way back, settings present on every
service that needs them?

**Dependencies.** Is it needed, maintained and correctly named? Do licence and lock file fit? Do a few lines do the same?
