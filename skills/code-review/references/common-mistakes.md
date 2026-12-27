# What AI-written code gets wrong most

From reading about 2,000 commits in 29 repositories, private and public, and notes on what a person had to put right.
Much of that code was written with an AI agent. Grouped by hand, so the order means something and the exact places do
not.

Use it before you judge a change, as the first things to try when you test, and on your own work before you say "done".
Take the rows that this change could cause and carry out the middle column. Nodding at a row finds nothing.

| The mistake, most common first | How to find it | The rule is in |
|---|---|---|
| A new filter, block or text pattern never run over real data, so it stops or drops good cases | Run it read-only over all stored rows. Count the hits, read twenty, blank and odd values first | `build`, `database` |
| A failure that comes out as "none", 0 or success | Break the source on purpose: wrong key, timeout, cut-off answer. Search for `catch`, `or []`, `?? 0`, fallbacks | `backend`, `code-quality` |
| Code that reads names, shapes or meanings the other side does not send | Count each name in saved real answers. After a load, list the columns that are empty or the same on every new row | `backend` |
| Too slow on real data: a query per item, reads one after another, waiting for an outside service | Count the queries and requests of one page load. Try the largest account | `database`, `backend` |
| A rule changed on one route while bulk, retry, import or a second copy keep the old one | Search for the rule's values and words, not its name. List all that makes, shows or sends it | `build`, `code-quality` |
| What runs is not what was tested: a column without its migration, an older build, a package only you have | Build what will be shipped, load every entry point, ask the running app for its commit | `ship`, `database` |
| A model is asked for what the data holds or code can compute: copies, counts, dates, sums | For each field in the prompt: is it in the source, or is it arithmetic? | `backend` |
| A long job that loses everything when it stops, or stops at one bad item | Kill it half way and start it again. Put one broken item in the middle | `backend` |
| One thing under two keys, so it is stored, counted or sent twice | Give it the same item with a slash, a capital, a space. Do the same run twice. Count rows per real thing | `database` |
| "Unknown" stored as 0, false, "" or a likely default, or an empty answer written over a good value | Feed it a record with nothing in it and read the row. Then load a poorer copy after a good one | `database` |
| Retries hidden in a library, a guessed timeout, a limit read wrongly | Time one failing call from start to end. Look up who is limited, per what, counted in which unit | `backend` |
| A gate on dangerous commands or input that lists what is forbidden | Say the same thing another way: a script file, a pipe, another shell, a setting in the project folder | `security` |
| A model that fills a gap: copies the example from the prompt, guesses from a name, judges what it was never shown | Print the prompt as it is sent. Take one fact out and read what comes back | `backend` |
| The first page, or part of an answer, taken for everything | Compare with the total the source states. See what happens to items that are missing from the answer | `backend`, `database` |
| One record's state shown on the next, or typed text overwritten by a refresh, a late answer or AI | Type, switch the record, come back. Slow the answer down and switch while it runs | `frontend` |
| A sentence on a screen, in a README or a commit that is not true: "test mode", "runs every night", "fixed" | Hold each one against the setting, the schedule and the diff | `frontend`, `build` |
| A test, a dry run or a developer's machine that reaches or changes live data | Run the tests with the network off and without `.env`. Compare the stored state before and after a dry run | `code-quality`, `yama` |
| Tests green, the real thing broken: the stand-in answers what its author imagined | Make one real call or click and read the whole result. Does all that is replaced exist on the real thing? | `code-quality` |
| Built and never called: a route without a button, a job without a schedule | Search for the caller of each new function, route and file. Send one new record through the front door | `build`, `yama` |
| A new screen that looks like another product | Put the nearest finished screen beside it: same header, rows, sizes and words? | `frontend` |
